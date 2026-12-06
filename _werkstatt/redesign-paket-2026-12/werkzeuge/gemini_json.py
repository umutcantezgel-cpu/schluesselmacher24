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
        if feld in ("must_show", "checkpoints", "extra_safeguards"):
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
        },
        "gemini_prompt": a["gemini_prompt"],
        "prompt_text": a["prompt"] + (
            " " + " ".join(a["gemini_prompt"].get("extra_safeguards", [])) if a["gemini_prompt"].get("extra_safeguards") else ""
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
