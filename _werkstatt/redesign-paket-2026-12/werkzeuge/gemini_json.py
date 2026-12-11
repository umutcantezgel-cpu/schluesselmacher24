#!/usr/bin/env python3
"""JSON-Prompts für alle noch fehlenden Bilder (Paket BP-JSON, 6. Dezember 2026).

Quelle bleiben die wortgleichen Prompts aus `prompts/*.txt` (Dokumente 14 und 15) und
`fusion/GEMINI-DESIGNELEMENTE.md`. Jeder Satz des Originals steht genau einmal im JSON, nur nach
Aufgabe gegliedert (Szene, Kamera, Licht, Material, Verbote …). Dazu kommen
  * `must_show`: Pflichtelemente, nur aus den Sätzen des Bildauftrags abgeleitet (Anreicherung),
  * `checkpoints`: die Prüfpunkte des Eintrags als Vorgaben (Anreicherung),
  * `extra_safeguards`: Lehren aus den Ausschussgründen von F5 und F5b (Bibliothek unten).

Fehlend heißt: Bild-ID ohne Eintrag in `src/bilder/register.ts`; bei den Köpfen H01 bis H03 und
DE-H1 bis DE-H5 zählt die Fassung (Desktop, Mobil) einzeln. A03 bis A06 nur als Zeichnung (D-KACHELSTIL).
Dazu kommen Nachbesserungen: Bild-IDs aus `NACHBESSERUNG`, die im Register stehen, deren Master aber neu erzeugt
werden soll (Befund mit Entscheidung). Sie bekommen Aufträge wie fehlende IDs, mit dem Feld `nachbesserung`.

Aufruf (aus der Repository-Wurzel):
  python3 _werkstatt/redesign-paket-2026-12/werkzeuge/gemini_json.py [--anreicherung <datei.json>] [--lose-fest <index.json>] [--pruefen]

--lose-fest hält Los und Nummer der Aufträge aus einem früheren Lauf fest; neue Aufträge kommen in neue Lose am Ende.

--pruefen schreibt nichts und prüft nur: Treue (jeder Originalsatz genau einmal), Schema, Vollständigkeit.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
import re
import sys
from pathlib import Path

WURZEL = Path(__file__).resolve().parents[3]
PAKET = WURZEL / "_werkstatt" / "redesign-paket-2026-12"
ZIEL = PAKET / "gemini-json"
REGISTER = WURZEL / "src" / "bilder" / "register.ts"

LOS_GROESSE = 10

# Bild-IDs mit Master im Register, die neu erzeugt werden sollen: Grund und Entscheidung (A-101, A-102).
NACHBESSERUNG: dict[str, str] = {
    "K20": "Ersetzt den Master von Livegang 14 (F5 Nr. 087): Er zeigt den Knaufzylinder leicht schräg statt in exakter Seitenansicht (Sichtprüfung Livegang 15, A-101; Rückfrage MA-73).",
    "K21": "Ersetzt den Master von Livegang 14 (F5 Nr. 035): Er zeigt den Halbzylinder in Dreiviertelansicht statt in exakter Seitenansicht (Sichtprüfung Livegang 15, A-101; Rückfrage MA-73).",
}

# ---------------------------------------------------------------- Sätze und Familienblock

FAMILY_STARTS = [
    "Photorealistic architectural photograph at blue hour",
    "Refined hand-drawn catalogue product illustration",
    "Photorealistic studio product render",
    "Photorealistic e-commerce packshot",
    "Photorealistic studio photograph of a generic",
    "Photorealistic close-up product photo in its place of use",
    "Photorealistic material photograph",
]

SATZ_RE = re.compile(r"(?<=[.!?])\s+(?=[A-Z0-9])")


def saetze(text: str) -> list[str]:
    text = " ".join(text.split())
    teile = [s for s in SATZ_RE.split(text) if s]
    if " ".join(teile) != text:
        raise ValueError("Satzzerlegung nicht umkehrbar")
    return teile


# Familiensätze nach Anfang → Feld im JSON. Reihenfolge der Felder: siehe FELDER.
KLASSEN: list[tuple[str, str]] = [
    ("Photorealistic close-up product photo in its place of use", "image_type"),
    ("Photorealistic e-commerce packshot", "image_type"),
    ("Refined hand-drawn catalogue product illustration", "image_type"),
    ("Photorealistic studio product render", "image_type"),
    ("Photorealistic architectural photograph at blue hour", "image_type"),
    ("Photorealistic studio photograph of a generic", "image_type"),
    ("Photorealistic material photograph", "image_type"),
    ("Almost monochrome grey and silver", "colour_palette"),
    ("The main subject is centred", "composition"),
    ("The product group is centred", "composition"),
    ("The subject group occupies only the right third", "composition"),
    ("The subject group sits low in the frame", "composition"),
    ("One clear subject", "composition"),
    ("Three-quarter view from the upper left", "camera"),
    ("Isolated on a pure white seamless background", "background"),
    ("Pure white paper background", "background"),
    ("Soft natural window daylight", "lighting"),
    ("50 to 85 mm lens", "camera"),
    ("Even soft studio lighting", "lighting"),
    ("Large softbox light", "lighting"),
    ("Cool, dim ambient dusk light", "lighting"),
    ("Even studio lighting", "lighting"),
    ("Realistic brushed stainless steel", "materials"),
    ("Materials:", "materials"),
    ("No people; hands only", "people"),
    ("No people.", "people"),
    ("Mechanically plausible hardware", "hardware_rules"),
    ("Profile cylinders show", "hardware_rules"),
    ("No impossible shapes", "hardware_rules"),
    ("Premium commercial image quality", "realism_and_quality"),
    ("It must look like a genuine", "realism_and_quality"),
    ("Absolutely no text", "strictly_forbidden"),
    ("No recognizable human faces", "strictly_forbidden"),
    ("No badges, no emblems", "strictly_forbidden"),
    ("Avoid:", "avoid"),
    ("Landscape image, aspect ratio", "format"),
    ("Square image, aspect ratio", "format"),
    ("Wide panoramic landscape image, aspect ratio", "format"),
    ("Wide landscape image, aspect ratio", "format"),
    ("Vertical portrait image, aspect ratio", "format"),
]

FELDER = [
    "image_type",
    "scene",
    "critical_details",
    "camera",
    "composition",
    "background",
    "lighting",
    "colour_palette",
    "materials",
    "people",
    "hardware_rules",
    "realism_and_quality",
    "must_show",
    "checkpoints",
    "strictly_forbidden",
    "avoid",
    "extra_safeguards",
    "format",
]


def klasse(satz: str) -> str | None:
    for anfang, feld in KLASSEN:
        if satz.startswith(anfang):
            return feld
    return None


def zerlegen(prompt: str) -> tuple[list[str], dict[str, list[str]], list[str]]:
    """Bildauftrag (Szene), Familienfelder und unbekannte Familiensätze."""
    alle = saetze(prompt)
    start = None
    for i, s in enumerate(alle):
        if any(s.startswith(f) for f in FAMILY_STARTS):
            start = i
            break
    if start is None or start == 0:
        raise ValueError("Familienblock nicht gefunden")
    szene, familie = alle[:start], alle[start:]
    felder: dict[str, list[str]] = {}
    unbekannt: list[str] = []
    for s in familie:
        k = klasse(s)
        if k is None:
            unbekannt.append(s)
            k = "scene_extra"
        felder.setdefault(k, []).append(s)
    return szene, felder, unbekannt


def avoid_liste(satz: str) -> list[str]:
    assert satz.startswith("Avoid: ") and satz.endswith(".")
    return [t.strip() for t in satz[len("Avoid: "):-1].split(", ")]


def format_von(satz: str) -> dict:
    m = re.search(r"aspect ratio (\d+):(\d+)\.$", satz)
    if not m:
        raise ValueError(f"Formatsatz ohne Seitenverhältnis: {satz}")
    b, h = int(m.group(1)), int(m.group(2))
    lage = "landscape" if b > h else "portrait" if h > b else "square"
    return {"aspect_ratio": f"{b}:{h}", "orientation": lage, "number_of_images": 1, "sentence": satz}


# ---------------------------------------------------------------- Lehren aus F5 und F5b

# Allgemeine Lehren je Familie (Ausschussgründe in _werkstatt/ausbau/bilder/arbeit/f5/gruende.json
# und ENTSCHEIDUNGEN A-095/A-096). Englisch, als zusätzliche Vorgaben im Prompt.
LEHREN_FAMILIE = {
    "zeichnung": [
        "This must be a hand-drawn ink and watercolour illustration on white paper, not a photograph and not a 3D render: visible ink contour lines, pencil hatching and a soft grey wash.",
        "Keep the paper pure white right up to all four image edges (no grey paper tone, no vignette, no frame, no border) and keep the drawing almost colourless in grey and silver.",
    ],
    "packshot": [
        "The white background must stay pure white (#FFFFFF) right up to all four image edges: no grey floor, no vignette, no gradient at the border; only a soft contact shadow directly beneath the product.",
    ],
    # Fassung für Bildaufträge, die „no shadow“ verlangen (E-Commerce-Packshot zum Freistellen, A-102):
    # Die Fassung oben erlaubte dort einen Kontaktschatten und widersprach dem Original.
    "packshot_ohne_schatten": [
        "The white background must stay pure white (#FFFFFF) right up to all four image edges: no grey floor, no vignette, no gradient at the border, and no shadow at all, not even a contact shadow beneath the product.",
    ],
    # Exakte Seitenansicht eines Profilzylinders (K19 bis K21; Befund der Sichtprüfung LG15, A-101): Der Mechanik-Satz
    # „a visible keyway on the face“ ließ Gemini den Zylinder drehen. Dokument 14 gibt dem Bildauftrag Vorrang
    # (Prüfpunkt 1 bei K19); das steht hier im Prompt selbst.
    "seitenansicht_zylinder": [
        "Camera exactly level with the cylinder axis and square to its long side, like a technical side elevation shot from a distance with a long telephoto lens: no perspective, no three-quarter view, no view from above or below.",
        "Neither end face is visible: both ends of the body, and the knob if there is one, show only their straight side outline, never an ellipse or a circle; the top and bottom outlines of the body run perfectly horizontal and parallel over the full length.",
        "In this exact side view the keyway on the end face cannot be seen; the general rule about a visible keyway on the face gives way to the exact side view, and the cylinder must never be turned to show the keyway.",
    ],
    "hero_desktop": [
        "Keep the whole left 55 to 60 percent of the image very dark and calm (deep blue-anthracite): no sky, no windows, no lamps, no bright reflections, no light spots and no light cone may fall into this zone; all light sources and highlights stay inside the subject group on the right.",
    ],
    "hero_mobil": [
        "Keep the whole upper 65 percent of the image very dark and calm (deep blue-anthracite): no sky, no windows, no lamps, no bright reflections, no light spots and no light cone may reach into this zone; all light sources and highlights stay inside the subject group at the bottom.",
    ],
    "schluessel": [
        "Key heads and fobs are plain and generic: no keyhole-shaped cut-outs, no head shape that resembles a known car or lock brand, no emblem recess.",
    ],
    "tasten": [
        "All buttons are completely blank: no lock or unlock pictograms, no padlock icons, no arrows, no dots, no raised or printed symbols of any kind.",
    ],
    "leser": [
        "Reader faces, keypads and displays stay blank and dark: no ring symbols, no icons, no characters, no status pictograms.",
    ],
}

# Lehren für einzelne Bild-IDs (Ausschuss in F5 oder F5b, Prüfpunkte mit besonderem Risiko).
LEHREN_ID = {
    "A03": [
        "Exactly one double cylinder and exactly two keys, nothing else: never two cylinders, never a single key.",
    ],
    "K04": [
        "The rubber button pad has exactly three completely blank buttons: no lock, unlock or trunk pictograms, no raised symbols.",
    ],
    "L08": [
        "The two key blades must have exactly the same cut pattern, notch for notch, so that the new key is visibly an exact copy of the original.",
        # Lehre aus der Jury F5c (A-103): Nr. 207, 215 und 238 zeigten verschiedene Spuren, der Kopie fehlte die Taste.
        "Both blades carry the same track: the same length along the blade, the same number of waves and the same edge profile; the new copy has the same round release button as the original.",
    ],
    "L13": [
        "The emergency key is still inserted in the fob and only pulled halfway out of its slot; it must not lie separately beside the fob.",
        "The buttons of the fob are flat and blank: no raised or printed symbols.",
    ],
    # Lehren aus der Jury F5c (A-103): R07 Nr. 164 zeigte die Tür offen mit Blick in den Flur, L32 Nr. 183 Prägezeichen auf dem Stulp.
    "R07": [
        "The door is fully closed and sits flush in its frame: no gap, no visible free door edge with a protruding latch, no view past the door into another room; coat rail and plant stand in the apartment hallway on the viewer's side of the door.",
    ],
    "L32": [
        "The faceplate is completely smooth metal: no stamped, engraved or embossed characters, numbers, marks or logos anywhere on it, also not below the bolts or the latch.",
    ],
    "R05": [
        "Keep to exactly this motif: one small flat furniture key on the edge of a half-open wooden drawer and the small round lock in the drawer front; no other keys, no other furniture, no cabinet doors.",
    ],
    "K21": [
        "Clearly a half cylinder: only one body half with the keyway on the outer face and the cam at the inner end; it must not look like a double cylinder.",
        # Härtung aus der Jury zu A-102: Dokument 14, K21 Prüfpunkt (1) „Schließbart am inneren Ende“.
        "For this half cylinder the general rule of a cam in the middle gives way: the cam sits at the inner end, exactly as the scene describes.",
    ],
}

# Sonderfassungen aus der Gegenprüfung BP-JSON: eine allgemeine Lehre passt dem Wortlaut nach nicht zum Motiv.
LEHRE_BARTSCHLUESSEL = (
    "The ornate round bow of the bit key stays unbranded: no keyhole-shaped cut-out in the bow, no bow shape that "
    "resembles a known lock brand, no emblem recess; the only keyhole in the image is the opening in the escutcheon plate."
)
LEHRE_HANDY_KAMERA = "The phone screen shows only the camera view of the key: no icons, no characters, no status pictograms."
# Lehre je ID, die entfällt, wenn der Szenentext das Gegenteil verlangt (Variante b von L13 legt den Notschlüssel ab).
LEHREN_ID_AUSSER = {
    LEHREN_ID["L13"][0]: r"fully removed|next to the fob|beside the fob",
}
# Verneinte Schlüssel („with no key inserted“, „without a key“) zählen nicht als Schlüssel im Bild.
VERNEINT_RE = re.compile(r"\b(?:no|without(?: a| any)?)\s+(?:\w+\s+)?keys?\b(?:\s+inserted)?")


# ---------------------------------------------------------------- Runde 3 (BP-JSON-3, 7. Dezember 2026)

# Gezielte Vorgaben aus den Ausschussgründen der J-Lose (bildprotokoll-2026-12-07-0030.csv, Zeilen 594 bis 748), der
# Läufe davor (eingang/STAND.md) und aus F5c (A-103). Sie stehen als `critical_details` direkt hinter der Szene, damit
# Gemini sie früh liest. Jeder Satz präzisiert die Szene; keiner widerspricht ihr oder bringt einen neuen Gegenstand.

# Mobile Köpfe: In 14 von 14 Versuchen saß die Motivgruppe bei 33 bis 58 % statt ab 66 % der Bildhöhe (KL-5).
R3_MOBIL_LAGE = (
    "Vertical layout, measured from the top edge of the image: from 0 to 65 percent of the height there is only {oben}; "
    "{gruppe} {beginnt} at about 66 percent of the height and {endet} at about 92 percent, above a narrow calm dark floor strip."
)
# Fassung 2 (Gegenprüfung, A-109, Befund hoch): Waagerechte Kamera ohne Shift legt die Kamerahöhe auf die Bildmitte, und
# „eye level“ legt sie in die Motivgruppe; nur ein nach oben verschobenes Shift-Objektiv bringt die Gruppe ins untere Drittel.
R3_MOBIL_KAMERA = (
    "The camera stays level and the 35 mm lens is an architectural shift lens shifted upward, so the frame shows a tall stretch "
    "of the dark empty area above the subject group; the group appears small in the lowest third of the image, between about 66 "
    "and 92 percent of the image height."
)
# Motivgruppe, Ruhezone darüber und, wenn die Gruppe in der Mehrzahl steht, True (Verben „begin“ und „end“).
R3_MOBIL: dict[str, tuple[str, str] | tuple[str, str, bool]] = {
    "H01": ("the entrance group (canopy, door, clinker side wall and planter)",
            "the plain, dark, finely textured rendered facade above the canopy, without windows, lamps, sky or openings"),
    "H02": ("the key cutting machine on the workbench with its work lamp",
            "the plain dark blue-anthracite workshop wall, without shelves, tools, signs or light spots"),
    "H03": ("the stone shelf slab with the three keys on it",
            "the plain dark blue-anthracite wall above the slab, without objects, lamps or light spots"),
    "DE-H1": ("the stone pillar with the two keys and the rear wheel of the car behind it",
              "the dark, unlit back wall and roof of the carport, without lamps, sky or light spots"),
    # Fassung 2 (A-109): Ein Downlight „just above“ verlangt eine Decke direkt über den Türen (Zeile 603: Deckenkante in
    # Bildmitte); die Leuchte sitzt deshalb an der Wand zwischen den Türen, und die Wand läuft über den oberen Bildrand.
    "DE-H2": ("the two identical doors with their lever handles and cylinders, together with the single small warm downlight "
              "mounted on the wall between them at the height of the door tops,",
              "the plain, dark wall of a tall hallway above the doors, one bare surface that continues beyond the top edge of the "
              "image, without lamps, windows or objects", True),
    "DE-H3": ("the corridor floor with the three glass-and-steel doors receding into depth and the warm light far behind",
              "the dark, plain ceiling and upper walls of the corridor, without lamps or windows"),
    "DE-H4": ("the dark glass entrance door with the slim wall reader beside it",
              "the plain, dark facade wall above the door, without lamps, windows or signs"),
    # Dreiteilige Gruppe, deshalb Mehrzahl (Gegenprüfung von Fassung 2).
    "DE-H5": ("the heavy wooden door standing slightly ajar, its lever handle and the warm light falling through the gap",
              "the plain, dark wall above the door frame, without lamps or objects", True),
}

# Zusätze nur für die mobile Fassung (Fassung 2, Gegenprüfung A-109): Bildränder bei H01 (Zeilen 743, 744, 746), ein Zylinder je
# Tür bei DE-H2 (Zeile 603), Kamera im Flur bei DE-H3 (Zeilen 737, 738), Lichtspalt nur an der freien Türkante bei DE-H5 (Zeile 742).
R3_MOBIL_ZUSATZ: dict[str, list[str]] = {
    "H01": [
        "The whole entrance group sits inside the frame with plain dark render visible to its left and right, so the canopy, the "
        "clinker side wall and the planter all end well inside the left and right edges of the image.",
    ],
    "DE-H2": [
        "Each door has exactly one flush profile cylinder, set directly below its lever handle, and the door leaf above the handle "
        "is smooth and plain.",
    ],
    "DE-H3": [
        "The camera stands inside the corridor and looks straight along its length toward the warm light of the open office far "
        "behind, so the three glass-and-steel doors line the corridor wall one behind another, each appearing smaller than the one "
        "before.",
    ],
    "DE-H5": [
        "The warm light falls through one narrow vertical gap along the free edge of the door on the handle side, so the door "
        "clearly reads as standing ajar, and the hinge side stays dark.",
    ],
}

# Rückfall für Prompts mit „softbox“ ohne eigenen Lichtsatz (seit Fassung 2 ungenutzt).
R3_LICHTTECHNIK = (
    "No lighting equipment appears anywhere in the image: no softbox, umbrella, lamp, stand or light panel, "
    "only soft reflections of the light on the product."
)
# Fassung 2 (Gegenprüfung, A-109): Die Aufzählung im Rückfallsatz nennt die Lichtformer erneut und steht bei F01 und F02 neben
# Pflichtteilen (Scheinwerfer, Seitenständer, Lichtleiste); positiv gefasst: Licht nur als Glanz auf dem Produkt, Weißgrund leer.
# K20 und K21 tragen denselben Satz und sind sinngemäß übertragen (nicht eigens gegengeprüft).
R3_LICHT: dict[str, str] = {
    "K17": "The light shows only as soft, even highlights on the black plastic and the metal of the keys, while the pure white "
           "background around them stays completely empty.",
    "F01": "The light shows only as soft highlights on the paint, glass and wheels of the car, while around it there is only the "
           "pure white background and the car's soft floor shadow.",
    "F02": "The light shows only as soft highlights on the paint, metal and tyres of the motorcycle, while around it there is only "
           "the pure white background and the motorcycle's soft floor shadow.",
    "K20": "The light shows only as soft, even highlights on the satin metal of the cylinder and its knob, while the pure white "
           "background around it stays completely empty.",
    "K21": "The light shows only as soft, even highlights on the satin metal of the cylinder, while the pure white background "
           "around it stays completely empty.",
}

# Sätze, die eine Variante in Fassung 2 über R3_ERSATZ austauscht (Wortlaut der übrigen Varianten).
F01_SCHEINWERFER = (
    "The headlights are plain, simple light units without inner graphics, without a light signature and without a characteristic "
    "outline; nothing on the front resembles a brand-typical grille shape."
)
L20_RAND = "The whole tray and the plan sheet sit inside the frame with a margin; nothing is cut off at the image edges."
L27_HAKEN = (
    "The hook bolt is a flat, solid stainless-steel hook plate about one centimetre thick with crisp machined edges that swings out "
    "of a slot in the faceplate; its hook tip points toward the opening of the strike plate in the frame, ready to hook behind its edge."
)

# Je Bild-ID (alle Varianten und Fassungen).
R3_ID: dict[str, list[str]] = {
    # A04: Ring stand in 5 von 5 J-Versuchen senkrecht; einmal nur drei Schlüssel (Zeilen 608 bis 671). Fassung 2 (A-109): Ring
    # durch jede Reide (Zeile 669), ohne das Hängebild von „hang“.
    "A04": [
        "Exactly four keys are on the ring, no more and no fewer, and the ring passes through the hole in the bow of each of the "
        "four keys. All four are the same kind of flat house key (cylinder key) with the same plain round metal bow and the same "
        "size; only the cuts along their blades differ.",
        "The steel split ring lies flat on the paper in the same plane as the keys; it never stands upright, and nothing floats above the paper.",
    ],
    # F01, F02, DE-H1: Fahrzeuge in 12 von 12 Versuchen nah an einem Serienmodell (KL-8).
    "F01": [
        "This car is an invented, anonymous design that does not look like any real make or model: deliberately plain and simplified "
        "like a neutral configurator base model, with calm surfaces, no sharp character lines, no sculpted creases and no brand-typical front.",
        F01_SCHEINWERFER,
        "The wheel centres are plain, smooth caps without any emblem; there is no badge, lettering or emblem anywhere on the body, "
        "the glass, the wheels or the tyres.",
    ],
    "F02": [
        "This motorcycle is an invented, anonymous design that does not look like any real make or model: simple, plain shapes for tank, "
        "side covers, headlight and exhaust, without the characteristic tank shape, frame layout or exhaust of any known manufacturer.",
        "The side stand is on the motorcycle's left side: standing on it, the motorcycle leans slightly to its left onto the stand, as in "
        "reality; it never stands perfectly upright on a folded-out side stand.",
        "There is no lettering, number or emblem on tank, side covers, engine, exhaust, wheels or tyres.",
    ],
    "DE-H1": [
        "The wheel is a plain dark multi-spoke wheel with a smooth, plain centre cap without any emblem.",
        "Both keys lie on the pillar with their smooth back sides facing up, so that no buttons are visible: the flip key shows its "
        "plain back shell and its folded-out metal blade with clearly milled cuts; the smart key fob shows its plain, smooth back.",
    ],
    # K17: Bart ungeschnitten, Gelenk und Löseknopf an verschiedenen Enden, Bart beim eingeklappten Schlüssel sichtbar.
    # Fassung 2 (A-109): Größe und Umriss nur für die Kopfschale (aufgeklappt ist der Umriss anders); ein Bart je Schlüssel (Zeile 618).
    "K17": [
        "The two keys are exact copies of one key and differ only in the position of the blade: the same black head shell with "
        "identical size and outline, the same three buttons in the same layout and the same small metal release button at the same place.",
        "The blade is hinged at the end of the key head from which it folds out, and the small metal release button sits right next to "
        "this hinge; folded in, the blade lies completely inside a slot along the head, so that no metal blade is visible on the folded "
        "key, only the slot line.",
        "Each key has exactly one blade; on the key with the folded-out blade, the slot along the head is empty.",
        "The folded-out blade is a real cut key blade with a clearly milled wavy track along its length, not a smooth uncut blank.",
    ],
    # L08: Spur verschieden (Leiterkerben, Kammkerben), Kopie ungefräst, Tastensymbole (F5c und J-Lose). Fassung 2 (A-109):
    # Abnutzung nur an Schale und Bart wie in der Szene, weil „abgenutzte Tasten“ zu verblassten Zeichen werden (Zeilen 398, 512).
    "L08": [
        "Both blades show the same laser-cut wavy groove along the blade, with the same number of waves at the same positions, like "
        "two copies of one key; on the new key the cut edges are bright and fresh.",
        "All buttons on both keys are smooth and completely blank; the original shows its age only on its scuffed shell and slightly "
        "dulled blade, and its buttons are as smooth and blank as those of the new key.",
    ],
    # L05: Tastensymbole, Bart als gegabeltes Blech, Schrägsicht, Platine schwarz, Werkzeug im Bild. Fassung 2 (A-109): Fehlbilder
    # (Gabelblech, Werkzeug, Schrauben) nicht mehr nennen, sondern positiv beschreiben (Zeilen 704, 705).
    "L05": [
        "Camera exactly overhead, looking straight down at the workbench: a true flat lay, every part seen from directly above, "
        "without perspective or tilt.",
        "The button tops on the rubber pad are smooth and completely blank, without any symbol, pictogram or embossed mark.",
        "The folding metal blade is a real cut car key blade: a single solid, straight steel blade with a clearly milled wavy track "
        "along its length and a small hinge block at one end.",
        "The circuit board is dark green with small plain components and no printed letters or numbers; the coin cell is plain metal "
        "without any printing.",
        "The six parts are the only objects in the picture; they lie on the bare light oak surface with even gaps between them.",
    ],
    # L06: Original und Rohling verschieden geformt, gegenläufig oder Spitze an Spitze eingespannt.
    "L06": [
        "The original and the blank are the same car key type with the same black plastic head and the same blade shape; the only "
        "difference is that the original blade has cut notches and the blank blade is smooth and uncut.",
        "Both keys lie parallel and point in the same direction, each clamped in its own vice, heads on the same side and blade tips "
        "on the same side; never tip to tip and never mirrored.",
        "The fine steel tracer touches the cut edge of the original blade, and the small cutter wheel sits right above the uncut edge "
        "of the blank, both at the same height.",
    ],
    # L29: kein Europrofil, Zylinder schwebt oder klebt an der Tür, Zylinderloch im Stulp, Draht über dem Schraubendreher.
    "L29": [
        "The lock opening for the cylinder goes through the face of the door leaf, through the round escutcheon, perpendicular to the "
        "leaf; the narrow edge with the faceplate shows only the latch, the bolt and the head of the long fixing screw, never a "
        "cylinder or a keyway.",
        "Exactly two hands with five fingers each, no rings, no tattoos; no other loose parts, wires or pins anywhere in the frame.",
    ],
    # L32: doppelte Verriegelungen, Zylinder im Stulp, Prägezeichen (F5c), Hauptschloss ohne Falle.
    "L32": [
        "All locking parts come out of the one faceplate on the narrow door edge only: in the middle the bevelled latch at the height "
        "of the lever handle and the square bolt a little below it, one round steel locking bolt above and one below; nothing protrudes "
        "anywhere else on the door.",
        "The faceplate never shows a cylinder or a keyway: the profile cylinder sits in the escutcheon on the face of the door leaf below "
        "the lever handle, and from this angle it is only partly visible or not at all.",
        "The faceplate is one continuous, smooth stainless steel strip from top to bottom, fixed with a few plain countersunk screws.",
    ],
    # L36: Stange über die Türkante hinaus, Tür ohne Zarge, Drücker und zweiter Zylinder auf der Stangenseite. Fassung 2 (A-109):
    # kein „hand's width“ (der Auftrag hat keine Hände) und keine Liste der Fehlteile (Zeilen 176, 353, 354, 639).
    "L36": [
        "The panic bar is mounted on this face of the door leaf and is shorter than the leaf: both end housings sit on the door leaf, "
        "about ten centimetres inside its vertical edges; it never reaches onto the frame or the wall.",
        "The door is a full-height single steel door, about two metres high, in a steel frame set into the white wall; the wall continues "
        "on both sides of the door and above it.",
        "On this side the panic bar is the only door hardware, and the grey steel leaf around it is plain and smooth.",
    ],
    # L52: Tastensymbole, Tastenzahl, Bartlänge und Spur verschieden, markennahe Schale. Fassung 2 (A-109): „faded“ als stumpfere
    # Farbe bei gleich glatter Oberfläche, weil der alte Schlüssel in 4 von 4 Versuchen Zeichen trug (Zeilen 643, 644, 727, 728).
    "L52": [
        "Both keys are the same model: the same simple oval shell outline and size, exactly three buttons in the same layout, the same "
        "blade length and the same milled wavy track; only the shell surfaces differ (left scratched and rubbed, right clean matte black).",
        "All buttons on both keys are smooth, blank pads; on the old key the faded rubber is simply duller and slightly greyish, with "
        "the same even surface as the buttons of the new key.",
        "The shell outline is plain and neutral and does not resemble the key of any car brand.",
    ],
    # R03: Zollstock schwebt in 9 von 9 Versuchen; Riegel und Falle in falscher Höhe. Fassung 2 (A-109, Befund hoch): Der
    # Zylinder war als zweite Auflage hinzugedichtet und liegt geometrisch nicht in einer Ebene mit dem Riegel; Auflage nur der Riegel.
    "R03": [
        "The lock is correct: the bevelled latch comes out of the faceplate at the height of the lever handle, and the extended square "
        "dead bolt comes out lower down, at the height of the cylinder.",
        "The folding rule is folded closed into one short straight stack that lies flat and level across the top of the extended dead "
        "bolt, at a right angle to the door leaf and centred on the bolt, so that its weight rests on the bolt and equal lengths reach "
        "past the inner and the outer face of the door.",
    ],
    # R05: Schloss im Korpus statt in der Schubladenfront, Schlüssel steht hochkant, Blick über die Rückwand (F5c, J-Lose).
    "R05": [
        "Clear furniture geometry: a light oak chest of drawers seen from the front, its top drawer pulled out halfway toward the camera. "
        "The drawer front is the panel facing the camera; the small round lock is set into the outer face of this front panel, centred "
        "just below its top edge, with its keyway facing the camera.",
        "The small flat key lies flat across the top edge of this drawer front, its head overhanging slightly toward the camera directly "
        "above the lock; it does not stand upright, lean or balance on its edge.",
    ],
    # R07: Tür offen mit Blick in den Flur (F5c, A-103), Drücker über die Türkante. Fassung 2 (A-109): Blattbreite und
    # Drückerrichtung (Zeilen 201, 202).
    "R07": [
        "It is the apartment's entrance door: a solid white door leaf without glass, surrounded by its visible white door frame, fully "
        "closed, with no name plate, number or lettering.",
        "The door leaf has the full width of an entrance door, about ninety centimetres, and the lever handle points from its rose "
        "toward the hinge side of the door, ending well inside the leaf.",
    ],
    # L24: Drücker der Doppeltür nicht gespiegelt, rechter Drücker über den Mittelstoß.
    "L24": [
        "The two lever handles of the double door are mirror images of each other: each lever points away from the central joint "
        "toward the hinge side of its own leaf; neither lever reaches across the joint.",
    ],
    # R10: Telefon nicht über dem Schlüssel, hochkant, Bild seitenverkehrt, Tastensymbol. Fassung 2 (A-109): „flat“ wie in der
    # Szene, weil „horizontally“ beim Telefon Querformat heißt (Abgrenzung zu C04 und R09).
    "R10": [
        "The smartphone is held flat, parallel to the table, about a hand's width directly above the key, its screen facing up "
        "toward the camera and its rear camera facing down at the key.",
        "The screen shows the key from above exactly as it lies below the phone, the same way round and slightly enlarged.",
        "The flip key lies with its plain back side up, so that no buttons are visible, and its folded-out blade shows clearly milled cuts.",
        "Exactly one hand, cropped at the wrist, with five fingers, no rings and no tattoos.",
    ],
    # B03: Pfeilsymbole auf den Gerätetasten, Symbole auf den liegenden Schlüsseln.
    "B03": [
        "The device buttons are plain and blank, its screen is dark and empty, and all buttons on the keys are smooth and blank.",
    ],
    # L20: Schale angeschnitten, Schließkanäle ohne Schlüssel verdreht, Schlüssel neben dem Kanal.
    "L20": [
        "Every keyway stands in its normal upright position, because a cylinder core can only turn with a key inserted.",
        L20_RAND,
    ],
    # L27: Haken als Rundstab oder Garderobenhaken, zeigt vom Schließblech weg. Fassung 2 (A-109): etwa 1 cm statt „finger“ (kein
    # Körperteil ohne Hände im Auftrag) und ohne Liste der Fehlformen (Zeilen 117, 118, 320); L27c über R3_ERSATZ.
    "L27": [L27_HAKEN],
}

# Je Auftrag (Variante oder Fassung).
R3_AUFTRAG: dict[str, list[str]] = {
    # Fassung 2 (A-109): Fensterlinie und Heck prägen die Form am stärksten (KL-8, Zeilen 599, 600); sichtbar nur Rad und Flanke.
    "DE-H1": [
        "The car is an invented, anonymous design that matches no real make or model; only the lower rear part of its side is "
        "visible, the rear wheel and the lower body panel beside it, while the window line, the roof and the rear end of the car "
        "stay in deep shadow.",
    ],
    "DE-H1-mobil": [
        "The car is an invented, anonymous design that matches no real make or model; only its rear wheel and the lower edge of its side "
        "are visible behind the pillar, and the rest of the car disappears into deep darkness: no tail light, no badge and no lettering.",
    ],
    "F01c": ["The thin horizontal light strip is a single plain line without any pattern, segments or emblem."],
    "L29a": [
        "The new cylinder is a real euro profile cylinder: a long body with a round upper part and a narrower lower web, the key inserted "
        "in the keyway on its end face; the hand holds it by its body just in front of the escutcheon opening, ready to push it in.",
        # Fassung 2 (A-109): Schließbart statt schwarzem Ring (Zeile 634).
        "Halfway along the cylinder body sits the flat steel cam, turned down in line with the narrow web, so that the cylinder can "
        "slide into the lock.",
        "The screwdriver tip sits in the head of the long fixing screw in the faceplate below the latch, and its shaft is straight and free; "
        "nothing else crosses it.",
    ],
    "L29b": [
        "There is exactly one cylinder in the picture: the old euro profile cylinder that one hand pulls out of the escutcheon opening by "
        "its inserted key; the new cylinder named for the sharp focus is this same cylinder. No second cylinder, nothing stuck to the door surface.",
    ],
    "L36a": [
        "The small green rescue sign hangs on the white wall above the door frame, completely inside the picture with space above it; "
        "it is never on the door leaf.",
    ],
    # Fassung 2 (A-109): Werkbankkante und Pflanze brauchen einen Ort, sonst weicht Gemini in die Schrägsicht aus (Zeile 728).
    "L52b": [
        "Camera exactly overhead, looking straight down onto the mat as a true flat lay; the light oak workbench edge and the small "
        "green plant appear only at the edges of the picture, softly out of focus."
    ],
    "L20c": ["Each key sits in the keyway on the end face of its cylinder, in line with the cylinder axis."],
}

# Fassung 2 (Gegenprüfung, A-109): Austausch eines gemeinsamen Satzes nur für eine Variante, deren Szene davon abweicht.
#   F01c: Die Pflicht-Lichtleiste ist selbst eine Lichtsignatur (Zeilen 682, 683).
#   L20c: keine Schale in der Szene, sondern eine Reihe Zylinder (der Satz brachte einen neuen Gegenstand).
#   L27c: Der Haken greift laut Szene schon in die Öffnung (Zeile 119).
R3_ERSATZ: dict[str, dict[str, str]] = {
    "F01c": {
        F01_SCHEINWERFER: "The headlights are plain, simple light units without inner graphics and without a characteristic outline, "
                          "joined only by the thin plain light strip; nothing on the front resembles a brand-typical grille shape.",
    },
    "L20c": {
        L20_RAND: "The whole row of cylinders and the plan sheet sit inside the frame with a margin; nothing is cut off at the image edges.",
    },
    "L27c": {
        L27_HAKEN: "The hook bolt is a flat, solid stainless-steel hook plate about one centimetre thick with crisp machined edges that "
                   "swings out of a slot in the faceplate and already reaches into the opening of the strike plate in the frame, its "
                   "hook tip about to catch behind the edge of that opening.",
    },
}


def r3_details(a: dict) -> list[str]:
    """Vorgaben der Runde 3 für einen Auftrag (leer, wenn es keine gibt)."""
    bid, fassung, aid = a["bild_id"], a["fassung"], a["auftrag_id"]
    out: list[str] = []
    if fassung == "mobil" and bid in R3_MOBIL:
        gruppe, oben, *mehrzahl = R3_MOBIL[bid]
        viele = bool(mehrzahl and mehrzahl[0])
        lage = R3_MOBIL_LAGE.format(
            gruppe=gruppe, oben=oben, beginnt="begin" if viele else "begins", endet="end" if viele else "ends"
        )
        out += [lage, R3_MOBIL_KAMERA, *R3_MOBIL_ZUSATZ.get(bid, [])]
    out += R3_AUFTRAG.get(aid, [])
    out += R3_ID.get(bid, [])
    if "softbox" in a["prompt"].lower():
        out.append(R3_LICHT.get(bid, R3_LICHTTECHNIK))
    for alt, neu in R3_ERSATZ.get(aid, {}).items():
        if alt not in out:
            raise ValueError(f"{aid}: Satz für den Austausch fehlt in den Vorgaben: {alt[:60]} …")
        out[out.index(alt)] = neu
    return out


# Korrekturkatalog (Runde 3): höchstens eine Korrektur je Versuch im selben Chat, nur bei genau einem Fehler aus dieser Liste.
# Grundlage: In den Läufen am 6.12. beseitigten Korrekturrunden Tastensymbole, ungefräste Bärte und falsche Teile zuverlässig
# (eingang/STAND.md, 16:10 und 17:23); wirkungslos blieben sie bei aufrecht stehenden Schlüsseln.
KORREKTUREN: dict[str, str] = {
    "KS-TASTEN": "Please edit this image: keep everything exactly as it is, but make every button completely smooth and blank. "
                 "Remove all symbols, pictograms, arrows, dots, letters and embossed marks from all buttons.",
    "KS-SCHRIFT": "Please edit this image: keep everything exactly as it is, but remove every letter, number, logo, emblem and stamped "
                  "or engraved mark from all surfaces; the surfaces stay plain.",
    "KS-BART": "Please edit this image: keep everything exactly as it is, but give the folded-out key blade clearly milled cuts: a "
               "distinct wavy track along the blade like a real cut car key, not a smooth blank.",
    "KS-SPUR": "Please edit this image: keep everything exactly as it is, but make the cut pattern on both key blades identical: the "
               "same wavy track, the same length and the same number and position of waves, like an exact copy.",
    "KS-RING": "Please edit this image: keep everything exactly as it is, but let the steel key ring lie flat on the paper in the same "
               "plane as the keys, not standing upright.",
    "KS-AUFLAGE": "Please edit this image: keep everything exactly as it is, but make sure nothing floats: every object rests on a "
                  "surface or is mounted in a physically plausible way, with a matching contact shadow.",
    "KS-WEISS": "Please edit this image: keep the subject exactly as it is, but make the whole background pure white (#FFFFFF) right "
                "up to all four edges, with no grey floor, no vignette and no visible lighting equipment.",
    "KS-LAGE": "Please edit this image: zoom out and move the whole scene down. Keep the scene exactly as it is, but make it smaller "
               "so that its highest point sits at two thirds of the image height and its base rests just above the lower edge. Fill "
               "the entire upper two thirds with more of the same very dark, plain, empty wall: no lamps, no windows, no sky, no "
               "light spots, no objects.",
    "KS-PERSON": "Please edit this image: keep everything exactly as it is, but remove every person and every face completely, also "
                 "in reflections and in the background.",
    "KS-DRUECKER": "Please edit this image: keep everything exactly as it is, but mirror the lever handle of the right door leaf so "
                   "that it points to the right, away from the central joint; each lever points toward the hinge side of its own leaf "
                   "and neither crosses the joint.",
}

R3_MIT_BART = {"K17", "L05", "L08", "L52", "R10", "DE-H1", "H03", "B03"}


def korrekturen_fuer(a: dict, szene: str) -> list[str]:
    """Erlaubte Korrektursätze je Auftrag (Reihenfolge wie im Katalog)."""
    bid, t = a["bild_id"], szene.lower()
    packshot = bool(re.fullmatch(r"[KF]\d\d", bid))
    zeichnung = bool(re.fullmatch(r"A\d\d|DE-(?:0[1-9]|10)", bid))
    erlaubt = {"KS-SCHRIFT", "KS-PERSON"}
    if re.search(r"button|remote|smart key|key fob|flip", t):
        erlaubt.add("KS-TASTEN")
    if bid in R3_MIT_BART:
        erlaubt.add("KS-BART")
    if bid in ("L08", "L52"):
        erlaubt.add("KS-SPUR")
    if bid == "A04":
        erlaubt.add("KS-RING")
    if packshot or zeichnung:
        erlaubt.add("KS-WEISS")
    elif bid != "DE-T1":
        erlaubt.add("KS-AUFLAGE")
    if a["fassung"] == "mobil" and bid in R3_MOBIL:
        erlaubt.add("KS-LAGE")
    if bid == "L24":
        erlaubt.add("KS-DRUECKER")
    return [k for k in KORREKTUREN if k in erlaubt]


def lehren_fuer(bid: str, fassung: str, szene_text: str, ohne_schatten: bool = False) -> list[str]:
    lehren: list[str] = []
    if re.fullmatch(r"A\d\d|DE-(?:0[1-9]|10)", bid):
        lehren += LEHREN_FAMILIE["zeichnung"]
    if re.fullmatch(r"[KF]\d\d", bid):
        lehren += LEHREN_FAMILIE["packshot_ohne_schatten" if ohne_schatten else "packshot"]
    if re.fullmatch(r"H\d\d|DE-H\d", bid):
        lehren += LEHREN_FAMILIE["hero_mobil" if fassung == "mobil" else "hero_desktop"]
    t = szene_text.lower()
    if re.search(r"exact side view perpendicular to the cylinder axis", t):
        lehren += LEHREN_FAMILIE["seitenansicht_zylinder"]
    # Ein Schlüsselzylinder ist kein Schlüssel im Bild (L42: Fenstergriff mit Zylinder, ohne Schlüssel).
    t_schluessel = re.sub(r"\bkey cylinders?\b", " ", VERNEINT_RE.sub(" ", t))
    if re.search(r"\bkey\b|\bkeys\b|key fob|smart key|remote", t_schluessel):
        lehren += [LEHRE_BARTSCHLUESSEL] if re.search(r"ornate[^.]*\bbow\b|\bbit key\b", t) else LEHREN_FAMILIE["schluessel"]
    if re.search(r"button", t):
        lehren += LEHREN_FAMILIE["tasten"]
    if re.search(r"phone screen shows only the camera view", t):
        lehren.append(LEHRE_HANDY_KAMERA)
    elif re.search(r"reader|keypad|display|code lock|wall reader", t) or (
        re.search(r"\bscreen\b", t) and not re.search(r"\b(?:smart)?phone\b", t)
    ):
        lehren += LEHREN_FAMILIE["leser"]
    for lehre in LEHREN_ID.get(bid, []):
        ausser = LEHREN_ID_AUSSER.get(lehre)
        if ausser and re.search(ausser, t):
            continue
        lehren.append(lehre)
    return lehren


# ---------------------------------------------------------------- Quellen lesen

def register_ids() -> tuple[set[str], set[str]]:
    text = REGISTER.read_text(encoding="utf-8")
    ids = set(re.findall(r"^  (?:'?)([A-Z]+(?:-[A-Z0-9]+)?\d*)(?:'?): \{", text, re.M))
    ids |= set(re.findall(r"id: '([A-Z]+-?[A-Z0-9]+)'", text))
    mobil = set()
    for m in re.finditer(r"id: '([A-Z]+-?[A-Z0-9]+)',\n    datei: \w+,\n    mobil: ", text):
        mobil.add(m.group(1))
    return ids, mobil


def doku_eintraege() -> dict[str, dict]:
    """Ziel, Alt-Text und Prüfpunkte je Bild-ID aus den Dokumenten 14 und 15."""
    out: dict[str, dict] = {}
    for name in ("14-GEMINI-PROMPTS-TEIL-1.md", "15-GEMINI-PROMPTS-TEIL-2.md"):
        text = (PAKET / name).read_text(encoding="utf-8")
        for m in re.finditer(r"^### ([A-Z]\d\d) · (.+?)\n(.*?)(?=^### |^## |\Z)", text, re.M | re.S):
            bid, titel, rumpf = m.group(1), m.group(2).strip(), m.group(3)
            if bid in out:
                continue
            def feld(muster: str) -> str:
                f = re.search(muster, rumpf, re.S)
                return " ".join(f.group(1).split()) if f else ""
            out[bid] = {
                "titel": titel,
                "ziel": feld(r"\*\*Ziel:\*\*\s*(.+?)\s*·\s*\*\*Priorität"),
                "alt_text": feld(r"\*\*Alt-Text \(DE\):\*\*\s*(.+?)\n"),
                "pruefpunkte": feld(r"\*\*Prüfpunkte:\*\*\s*(.+?)\n(?:\n|- \*\*|###|$)"),
                "endformat": feld(r"\*\*Endformat:\*\*\s*(.+?)\s*·\s*\*\*Datei final"),
            }
    return out


def designelemente() -> list[dict]:
    text = (PAKET / "fusion" / "GEMINI-DESIGNELEMENTE.md").read_text(encoding="utf-8")
    out = []
    for m in re.finditer(r"^## (DE-[A-Z0-9]+) · (.+?)\n(.*?)(?=^## |\Z)", text, re.M | re.S):
        bid, titel, rumpf = m.group(1), m.group(2).strip(), m.group(3)
        def feld(muster: str) -> str:
            f = re.search(muster, rumpf)
            return " ".join(f.group(1).split()) if f else ""
        meta = {
            "titel": titel,
            "familie": feld(r"\*\*Familie:\*\*\s*(.+?)\s*·"),
            "einsatz": feld(r"\*\*Einsatz:\*\*\s*(.+?)\n"),
            "zieldatei": feld(r"\*\*Zieldatei:\*\*\s*`([^`]+)`"),
            "alt_text": feld(r"\*\*Alt-Text:\*\*\s*(.+?)\n"),
        }
        bloecke = re.findall(r"(?:\*\*" + re.escape(bid) + r" (Desktop|Mobil):\*\*\s*\n\s*)?```text\n(.*?)\n```", rumpf, re.S)
        for label, prompt in bloecke:
            fassung = "mobil" if label == "Mobil" else "desktop"
            out.append({"bild_id": bid, "fassung": fassung, "prompt": prompt.strip(), **meta})
    return out


# ---------------------------------------------------------------- Aufträge zusammenstellen

PRIO_ORDNUNG = {"P1": 1, "P2": 2, "P3": 3}


def lose_zuweisen(liste: list[dict], fest: dict[str, tuple[str, int]]) -> None:
    """Los und Nummer je Auftrag (Liste nach Rang sortiert).

    Aufträge aus `fest` (index.json eines früheren Laufs) behalten Los und Nummer, damit begonnene Lose gültig
    bleiben; gelieferte fallen heraus und hinterlassen eine Lücke. Neue Aufträge kommen nach Rang in neue Lose hinter
    dem letzten bisherigen. Ohne `fest` werden alle Aufträge der Reihe nach in Lose zu je LOS_GROESSE verteilt.
    """
    letztes = max((int(los[2:]) for los, _ in fest.values()), default=0)
    neu = [a for a in liste if a["auftrag_id"] not in fest]
    for a in liste:
        if a["auftrag_id"] in fest:
            a["los"], a["nr_im_los"] = fest[a["auftrag_id"]]
    for i, a in enumerate(neu):
        a["los"] = f"J-{letztes + i // LOS_GROESSE + 1:02d}"
        a["nr_im_los"] = i % LOS_GROESSE + 1


def auftraege(anreicherung: dict, lose_fest: dict[str, tuple[str, int]] | None = None) -> tuple[list[dict], list[str]]:
    probleme: list[str] = []
    vorhanden, mit_mobil = register_ids()
    doku = doku_eintraege()
    liste: list[dict] = []

    with open(PAKET / "auftraege.csv", encoding="utf-8") as f:
        zeilen = list(csv.DictReader(f))
    for z in zeilen:
        bid = z["bild_id"]
        mobil = z["auftrag_id"].endswith("-M")
        fassung = "mobil" if mobil else "desktop"
        if bid.startswith("A") and z["stil"] != "Z":
            continue  # D-KACHELSTIL: nur Zeichnung
        if bid.startswith("H"):
            if mobil and bid in mit_mobil:
                continue
            if not mobil and bid in vorhanden:
                continue
        elif bid in vorhanden and bid not in NACHBESSERUNG:
            continue
        prompt = (PAKET / z["prompt_datei"]).read_text(encoding="utf-8").strip()
        d = doku.get(bid, {})
        liste.append({
            "auftrag_id": z["auftrag_id"],
            "bild_id": bid,
            "variante": z["variante"],
            "fassung": fassung,
            "titel": z["titel"],
            "prioritaet": z["prioritaet"],
            "ziel": d.get("ziel", ""),
            "endformat": d.get("endformat", ""),
            "datei_final": (z["ordner_final"] + z["datei_final"]) if z["ordner_final"] else z["datei_final"],
            "alt_text": z["alt_text"] or d.get("alt_text", ""),
            "pruefpunkte": d.get("pruefpunkte", ""),
            "quelle": z["prompt_datei"],
            "seitenverhaeltnis": z["seitenverhaeltnis_soll"],
            "prompt": prompt,
            "nachbesserung": NACHBESSERUNG.get(bid) if bid in vorhanden else None,
        })

    for de in designelemente():
        bid, fassung = de["bild_id"], de["fassung"]
        if bid in vorhanden and (fassung == "desktop" or bid in mit_mobil):
            continue
        auftrag_id = bid + ("-mobil" if fassung == "mobil" else "")
        fmt = re.search(r"aspect ratio (\d+:\d+)\.\s*$", de["prompt"])
        liste.append({
            "auftrag_id": auftrag_id,
            "bild_id": bid,
            "variante": "",
            "fassung": fassung,
            "titel": de["titel"],
            "prioritaet": "P1" if bid.startswith("DE-H") else "P2",
            "ziel": de["einsatz"],
            "endformat": "",
            "datei_final": de["zieldatei"].replace(".webp", "-mobil.webp") if fassung == "mobil" else de["zieldatei"],
            "alt_text": de["alt_text"],
            "pruefpunkte": "",
            "quelle": "fusion/GEMINI-DESIGNELEMENTE.md",
            "seitenverhaeltnis": fmt.group(1) if fmt else "?",
            "prompt": de["prompt"],
        })

    # Reihenfolge: zuerst das Sichtbarste (Startseite mobil, Themenwelt-Köpfe), dann nach Priorität.
    def rang(a: dict) -> tuple:
        bid = a["bild_id"]
        if bid == "H01":
            gruppe = 0
        elif bid.startswith("DE-H"):
            gruppe = 1
        elif bid in ("H02", "H03"):
            gruppe = 6
        elif bid.startswith("DE-"):
            gruppe = 3
        else:
            gruppe = {1: 2, 2: 4, 3: 5}[PRIO_ORDNUNG[a["prioritaet"]]]
        return (gruppe, bid, a["fassung"] != "desktop", a["variante"])

    liste.sort(key=rang)
    lose_zuweisen(liste, lose_fest or {})
    for a in liste:
        a["lieferdatei"] = lieferdatei(a)
        anr = anreicherung.get(a["auftrag_id"]) or anreicherung.get(a["bild_id"], {})
        a["gemini_prompt"], unbekannt = gemini_prompt(a, anr)
        for s in unbekannt:
            probleme.append(f"{a['auftrag_id']}: Familiensatz ohne Feld: {s[:70]}")
    liste.sort(key=lambda a: (a["los"], a["nr_im_los"]))
    return liste, probleme


def lieferdatei(a: dict) -> str:
    if a["bild_id"].startswith("DE-"):
        return a["auftrag_id"] + ".png"
    stamm = a["auftrag_id"].removesuffix("-M")
    return stamm + ("-mobil" if a["fassung"] == "mobil" else "") + ".png"


def gemini_prompt(a: dict, anr: dict) -> tuple[dict, list[str]]:
    szene, felder, unbekannt = zerlegen(a["prompt"])
    lehren = lehren_fuer(a["bild_id"], a["fassung"], " ".join(szene), ohne_schatten=bool(re.search(r"\bno shadow\b", a["prompt"])))
    obj: dict = {}
    for feld in FELDER:
        if feld == "scene":
            obj["scene"] = szene + felder.get("scene_extra", [])
        elif feld == "critical_details":
            r3 = r3_details(a)
            if r3:
                obj["critical_details"] = r3
        elif feld == "avoid":
            if "avoid" in felder:
                obj["avoid"] = [t for s in felder["avoid"] for t in avoid_liste(s)]
        elif feld == "format":
            obj["output"] = format_von(felder["format"][-1])
        elif feld == "must_show":
            if anr.get("must_show"):
                obj["must_show"] = anr["must_show"]
        elif feld == "checkpoints":
            if anr.get("checkpoints"):
                obj["checkpoints"] = anr["checkpoints"]
        elif feld == "extra_safeguards":
            extra = lehren + [s for s in anr.get("extra_safeguards", []) if s not in lehren]
            if extra:
                obj["extra_safeguards"] = extra
        elif feld in felder:
            werte = felder[feld]
            obj[feld] = werte[0] if len(werte) == 1 and feld in ("image_type", "people", "colour_palette", "background") else werte
    return obj, unbekannt


# ---------------------------------------------------------------- Prüfung

def treue(a: dict) -> list[str]:
    """Jeder Satz des Originals steht genau einmal im JSON, in Originalreihenfolge je Feld."""
    probleme = []
    original = saetze(a["prompt"])
    gp = a["gemini_prompt"]
    gesammelt: list[str] = []
    for feld, wert in gp.items():
        if feld in ("must_show", "checkpoints", "extra_safeguards", "critical_details"):
            continue
        if feld == "avoid":
            gesammelt.append("Avoid: " + ", ".join(wert) + ".")
        elif feld == "output":
            gesammelt.append(wert["sentence"])
        elif isinstance(wert, list):
            gesammelt.extend(wert)
        else:
            gesammelt.append(wert)
    if sorted(gesammelt) != sorted(original):
        fehlt = [s for s in original if s not in gesammelt]
        zuviel = [s for s in gesammelt if s not in original]
        probleme.append(f"{a['auftrag_id']}: Treue verletzt, fehlt {fehlt[:2]}, zu viel {zuviel[:2]}")
    # Szene vollständig und in Reihenfolge
    n = len(gp["scene"])
    if gp["scene"] != original[:n]:
        probleme.append(f"{a['auftrag_id']}: Szene nicht in Originalreihenfolge")
    return probleme


def pruefen(liste: list[dict], anreicherung: dict) -> list[str]:
    probleme: list[str] = []
    for a in liste:
        probleme += treue(a)
        gp = a["gemini_prompt"]
        if gp["output"]["aspect_ratio"] != a["seitenverhaeltnis"]:
            probleme.append(f"{a['auftrag_id']}: Format {gp['output']['aspect_ratio']} ≠ Soll {a['seitenverhaeltnis']}")
        if anreicherung and a["auftrag_id"] not in anreicherung and a["bild_id"] not in anreicherung:
            probleme.append(f"{a['auftrag_id']}: keine Anreicherung")
        try:
            json.dumps(gp, ensure_ascii=False)
        except TypeError as e:
            probleme.append(f"{a['auftrag_id']}: JSON {e}")
    ids = [a["auftrag_id"] for a in liste]
    if len(ids) != len(set(ids)):
        probleme.append("doppelte Auftrags-IDs")
    namen = [a["lieferdatei"] for a in liste]
    if len(namen) != len(set(namen)):
        probleme.append("doppelte Lieferdateinamen")
    plaetze = [(a["los"], a["nr_im_los"]) for a in liste]
    if len(plaetze) != len(set(plaetze)):
        probleme.append("zwei Aufträge auf demselben Platz eines Loses")
    return probleme


# ---------------------------------------------------------------- Schreiben

def sha(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()[:12]


def auftrag_json(a: dict) -> dict:
    return {
        "auftrag": {
            "auftrag_id": a["auftrag_id"],
            "bild_id": a["bild_id"],
            "variante": a["variante"] or None,
            "fassung": a["fassung"],
            "titel": a["titel"],
            "prioritaet": a["prioritaet"],
            "los": a["los"],
            "nr_im_los": a["nr_im_los"],
            "ziel": a["ziel"],
            "seitenverhaeltnis_erzeugen": a["seitenverhaeltnis"],
            "endformat": a["endformat"] or None,
            "datei_final": a["datei_final"],
            "lieferdatei": a["lieferdatei"],
            "alt_text": a["alt_text"],
            "pruefpunkte": a["pruefpunkte"] or None,
            "quelle": a["quelle"],
            "quelle_sha256_12": sha(a["prompt"]),
            **({"nachbesserung": a["nachbesserung"]} if a.get("nachbesserung") else {}),
            "korrektur_erlaubt": korrekturen_fuer(a, " ".join(a["gemini_prompt"]["scene"])),
        },
        "gemini_prompt": a["gemini_prompt"],
        "prompt_text": " ".join(
            [a["prompt"]]
            + a["gemini_prompt"].get("critical_details", [])
            + a["gemini_prompt"].get("extra_safeguards", [])
        ),
    }


def los_markdown(los: str, eintraege: list[dict]) -> str:
    z = [f"# Los {los} · JSON-Prompts ({len(eintraege)} Aufträge)", ""]
    z.append("Je Auftrag: neuer Chat, den JSON-Block **vollständig** einfügen, absenden. Nur das erste Bild zählt.")
    z.append("Speichern als **Lieferdatei** (Name unten), Prüfung mit KL-1 bis KL-10 und den Prüfpunkten. Anleitung: `../README.md`.")
    z.append("")
    for a in eintraege:
        z.append(f"## {a['nr_im_los']}. {a['auftrag_id']} · {a['titel']}" + (" (Mobil)" if a["fassung"] == "mobil" else ""))
        z.append("")
        z.append(f"- **Lieferdatei:** `{a['lieferdatei']}` · **Format:** {a['seitenverhaeltnis']} · **Priorität:** {a['prioritaet']}")
        if a["ziel"]:
            z.append(f"- **Ziel:** {a['ziel']}")
        if a.get("nachbesserung"):
            z.append(f"- **Nachbesserung:** {a['nachbesserung']}")
        z.append(f"- **Datei final:** `{a['datei_final']}` · **Alt-Text:** {a['alt_text']}")
        if a["pruefpunkte"]:
            z.append(f"- **Prüfpunkte:** {a['pruefpunkte']}")
        z.append("")
        z.append("```json")
        z.append(json.dumps(a["gemini_prompt"], ensure_ascii=False, indent=2))
        z.append("```")
        z.append("")
    return "\n".join(z)


def schreiben(liste: list[dict]) -> None:
    (ZIEL / "auftraege").mkdir(parents=True, exist_ok=True)
    (ZIEL / "lose").mkdir(parents=True, exist_ok=True)
    for alt in (ZIEL / "auftraege").glob("*.json"):
        alt.unlink()
    for alt in (ZIEL / "lose").glob("J-*.md"):
        alt.unlink()
    for a in liste:
        (ZIEL / "auftraege" / f"{a['auftrag_id']}.json").write_text(
            json.dumps(auftrag_json(a), ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
    lose: dict[str, list[dict]] = {}
    for a in liste:
        lose.setdefault(a["los"], []).append(a)
    for los, eintraege in lose.items():
        (ZIEL / "lose" / f"{los}.md").write_text(los_markdown(los, eintraege) + "\n", encoding="utf-8")
    index = [
        {k: a[k] for k in ("auftrag_id", "bild_id", "variante", "fassung", "titel", "prioritaet", "los", "nr_im_los", "lieferdatei", "datei_final", "seitenverhaeltnis", "quelle")}
        | ({"nachbesserung": True} if a.get("nachbesserung") else {})
        for a in liste
    ]
    (ZIEL / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    (ZIEL / "alle-prompts.json").write_text(
        json.dumps({a["auftrag_id"]: a["gemini_prompt"] for a in liste}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"
    )


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--anreicherung", type=Path)
    ap.add_argument("--pruefen", action="store_true")
    ap.add_argument("--liste", action="store_true", help="nur Bild-IDs und Aufträge ausgeben")
    ap.add_argument("--lose-fest", type=Path, help="index.json eines früheren Laufs: bestehende Aufträge behalten Los und Nummer")
    args = ap.parse_args()
    anreicherung = json.loads(args.anreicherung.read_text(encoding="utf-8")) if args.anreicherung else {}
    lose_fest = None
    if args.lose_fest:
        lose_fest = {e["auftrag_id"]: (e["los"], e["nr_im_los"]) for e in json.loads(args.lose_fest.read_text(encoding="utf-8"))}
    liste, probleme = auftraege(anreicherung, lose_fest)
    probleme += pruefen(liste, anreicherung)
    if args.liste:
        for a in liste:
            print(a["los"], a["auftrag_id"], a["bild_id"], a["fassung"], a["prioritaet"], a["seitenverhaeltnis"], len(a["gemini_prompt"].get("extra_safeguards", [])))
    print(f"Aufträge {len(liste)} · Bild-IDs {len({(a['bild_id'], a['fassung']) for a in liste})} · Lose {len({a['los'] for a in liste})} · Probleme {len(probleme)}")
    for p in probleme:
        print("  -", p)
    if not args.pruefen and not args.liste:
        schreiben(liste)
    return 1 if probleme else 0


if __name__ == "__main__":
    sys.exit(main())
