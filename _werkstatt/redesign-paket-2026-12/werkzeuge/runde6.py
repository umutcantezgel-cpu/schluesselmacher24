#!/usr/bin/env python3
"""Runde 6 der Bildprompts (Paket BP-JSON-5, Stand 11.12.2026, A-129).

Ziel: Jede Stelle, die heute auf der Seite einen Platzhalter zeigt, bekommt ein echt wirkendes Bild.
  * Teil 1, neu: Symbolbilder der Bauform für die Shop-Artikel ohne Foto (K22 bis K28): BKS PZ88 mit
    Lieferumfang der Preisliste vom 11.12.2026 und die Herstellerartikel auf Anfrage. Keine Marke, keine Schrift,
    keine Nachbildung eines echten Herstellerfotos (R7, R11, R12); auf der Seite steht „Symbolbild“.
  * Teil 2 und 3, überarbeitet: die Live-Platzhalter A04a, L32a, L36b, R03a, R05a, R10a, F01a, F02a und DE-H1.
    Grundlage ist der Prompt der Runde 5 (runde5/reihe.json); geändert wird nur, was die Ausschüsse zeigen. R03a
    bekommt nach 11 Ausschüssen ein einfacheres Motiv, F01a und F02a die reine Seitenansicht.

Aufruf (aus der Repository-Wurzel):
  python3 _werkstatt/redesign-paket-2026-12/werkzeuge/runde6.py [--pruefen]

Schreibt runde6/p/<ID>.txt (reines ASCII-JSON mit dem Präfix der Runden 4 und 5), runde6/reihe.json und
runde6/UEBERSICHT.md. --pruefen schreibt nichts und prüft nur (ASCII, Länge, Pflichtfelder, Verbote).
"""
from __future__ import annotations

import argparse
import copy
import hashlib
import json
import sys
from pathlib import Path

WURZEL = Path(__file__).resolve().parents[3]
GJ = WURZEL / "_werkstatt" / "redesign-paket-2026-12" / "gemini-json"
ZIEL = GJ / "runde6"
RUNDE5 = GJ / "runde5" / "reihe.json"
PRAEFIX = "Generate exactly one image that follows this JSON specification precisely: "
URL = "https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/main/_werkstatt/redesign-paket-2026-12/gemini-json/runde6/p/"

PFLICHT = [
    "image_type", "scene", "critical_details", "camera", "composition", "background", "lighting", "colour_palette",
    "materials", "people", "hardware_rules", "realism_and_quality", "must_show", "checkpoints", "strictly_forbidden",
    "avoid", "extra_safeguards", "output",
]

# ---------------------------------------------------------------- gemeinsame Blöcke

HARDWARE = [
    "Mechanically plausible hardware: every key has a bow, a shoulder and a blade with clean cuts along the edge (or "
    "round drilled dimples on the flat sides for reversible keys), and the blade fits the keyway shown.",
    "Profile cylinders show the correct European profile cylinder outline (round upper body, narrower lower web), a "
    "visible keyway on the face and a cam in the middle.",
    "No impossible shapes, no duplicated parts, no fused parts, no floating parts.",
]
ECHT = [
    "Premium commercial image quality with true-to-life materials and believable reflections.",
    "It must look like a genuine photograph from a professional full-frame camera: natural micro-contrast, very fine "
    "sensor grain, real material imperfections such as faint fingerprints, fine dust and tiny machining marks on "
    "metal, slightly uneven real-world light falloff; nothing waxy, plastic, airbrushed, over-sharpened or perfectly "
    "symmetrical, no HDR look, no 3D-render look.",
]
VERBOTEN = [
    "Absolutely no text, letters, numbers, digits, logos, brand names, emblems, badges, trademarks, watermarks, "
    "signatures, license plates, house numbers or name plates anywhere in the image.",
    "No stamped, engraved or embossed characters or marks on any metal or plastic surface.",
    "No recognizable human faces and no persons.",
]
VERMEIDEN = [
    "cartoon or comic look", "plastic CGI look", "oversaturated colours", "gradient backdrops", "lens flares",
    "bokeh balls", "distorted or melted geometry", "extra or merged fingers", "packaging, labels, price tags or stickers",
]
KEIN_MENSCH = "No people and no hands."
MARKENFREI = (
    "This is a neutral symbol image of a product type, not a picture of a specific product: an invented, plain "
    "design that does not copy the shape, colour scheme or details of any real manufacturer's product."
)
WEISS_GRUND = (
    "Pure white background (#FFFFFF) right up to all four edges: no grey floor, no horizon line, no vignette, no "
    "gradient, no frame; only a soft, short contact shadow directly beneath the objects."
)
WEISS_SCHUTZ = (
    "The white background must stay pure white (#FFFFFF) right up to all four image edges; no softbox, reflector, "
    "lamp or other lighting equipment is visible, only its soft reflection in the metal."
)
PACKSHOT_TYP = (
    "Photorealistic e-commerce packshot, photographed with a full-frame camera and a 100 mm macro lens at f/11, deep "
    "focus over the whole product, true-to-life materials."
)
PACKSHOT_LICHT = [
    "Large soft daylight-balanced light from the upper left and a white fill from the right, 5500 K, even and "
    "shadow-poor, with gentle elongated highlights along metal edges."
]
ORT_TYP = "Photorealistic close-up product photo in its place of use."
ORT_KAMERA = [
    "Full-frame camera, 85 mm lens at f/5.6, ISO 200; the product in sharp focus, the surroundings fall gradually "
    "out of focus."
]
ORT_LICHT = [
    "Soft natural window daylight from the left, neutral-warm 5200 K, bright and airy, no harsh shadows; objects show "
    "soft shading on their right sides and a fine dark contact shadow where they touch a surface."
]
UMGEBUNG = "a tidy modern German home in white, light grey and natural oak"


def ausgabe(verhaeltnis: str) -> dict:
    lage = {"1:1": "square", "4:3": "landscape", "16:9": "landscape", "21:9": "landscape"}[verhaeltnis]
    satz = {"square": "Square image", "landscape": "Landscape image"}[lage]
    return {"aspect_ratio": verhaeltnis, "orientation": lage, "number_of_images": 1,
            "sentence": f"{satz}, aspect ratio {verhaeltnis}."}


def packshot(*, scene, critical, must, checks, safeguards, camera, colour, materials, verhaeltnis="4:3") -> dict:
    return {
        "image_type": PACKSHOT_TYP,
        "scene": scene,
        "critical_details": critical + [MARKENFREI],
        "camera": camera,
        "composition": ["One clear product group, calm and uncluttered, centred with an even white margin of about "
                        "8 percent on all sides so that it survives a square crop."],
        "background": WEISS_GRUND,
        "lighting": PACKSHOT_LICHT,
        "colour_palette": colour,
        "materials": materials,
        "people": KEIN_MENSCH,
        "hardware_rules": HARDWARE,
        "realism_and_quality": ECHT,
        "must_show": must,
        "checkpoints": checks,
        "strictly_forbidden": VERBOTEN,
        "avoid": VERMEIDEN,
        "extra_safeguards": safeguards + [WEISS_SCHUTZ],
        "output": ausgabe(verhaeltnis),
    }


def am_ort(*, scene, critical, must, checks, safeguards, camera, colour, materials, background, verhaeltnis="4:3") -> dict:
    return {
        "image_type": ORT_TYP,
        "scene": scene,
        "critical_details": critical + [MARKENFREI],
        "camera": camera,
        "composition": ["The product sits in the centre third of the frame so that it survives a tighter crop on all "
                        "sides; one clear subject, calm and uncluttered."],
        "background": background,
        "lighting": ORT_LICHT,
        "colour_palette": colour,
        "materials": materials,
        "people": KEIN_MENSCH,
        "hardware_rules": HARDWARE,
        "realism_and_quality": ECHT,
        "must_show": must,
        "checkpoints": checks,
        "strictly_forbidden": VERBOTEN,
        "avoid": VERMEIDEN,
        "extra_safeguards": safeguards,
        "output": ausgabe(verhaeltnis),
    }


# ---------------------------------------------------------------- Teil 1: Symbolbilder der Bauform (neu)

NEU: list[dict] = [
    {
        "id": "K22a", "titel": "Profil-Doppelzylinder mit Lieferumfang", "ziel": "Shop: BKS PZ88 Profilzylinder (Karte und Galerie)",
        "datei": "sm24-k22-profilzylinder-lieferumfang.webp", "weiss": True,
        "alt": "Profil-Doppelzylinder mit drei Schlüsseln und Befestigungsschraube (Symbolbild, KI-generiert)",
        "pruefen": "genau drei gleiche Schlüssel mit gefrästem Bart, genau eine lange Schraube, Zylinder ohne Prägung",
        "korrektur": ["SCHRIFT", "WEISS", "BART", "AUFLAGE"],
        "prompt": packshot(
            scene=[
                "One euro profile double cylinder lock in brass with a satin matt nickel finish lies horizontally on "
                "its side in the upper half of the frame, its keyway face pointing to the left.",
                "In front of it lie exactly three identical cut house keys with plain, rounded nickel-silver bows, "
                "fanned out slightly side by side with all blades pointing to the left.",
                "Below the keys lies exactly one long steel fixing screw with a plain slotted cheese head, parallel "
                "to the cylinder.",
            ],
            critical=[
                "The cylinder has two halves of equal length joined in the middle by a slot in which the small flat "
                "cam sits; directly below the cam, in the narrow lower web, is the threaded hole for the fixing screw.",
                "The three keys are exactly the same key three times: same bow, same blade, same milled cuts along "
                "the upper edge of the blade; no key is cut on both edges.",
                "The fixing screw is about as long as the whole cylinder (about 70 mm), with a fine machine thread "
                "over its full length and a plain slotted head.",
            ],
            must=[
                "one euro profile double cylinder with a visible keyway, the cam in the middle and the threaded hole below it",
                "exactly three identical keys with milled cuts",
                "exactly one long slotted fixing screw",
            ],
            checks=[
                "Exactly three keys and exactly one screw; nothing else in the image.",
                "Cylinder, keys and screw without any embossing, engraving or number.",
                "The keys plausibly fit the keyway of the cylinder.",
            ],
            safeguards=[
                "Count before you finish: one cylinder, three keys, one screw.",
                "Key bows are plain rounded shapes with a simple round hole: no keyhole-shaped cut-outs, no plastic "
                "caps, no coloured rings, no shape that resembles a known lock brand.",
            ],
            camera=["Three-quarter view from the front left and slightly above, about 30 degrees, all parts in sharp focus."],
            colour="Neutral silver, nickel and steel grey on white.",
            materials=["Satin matt nickel-plated brass for the cylinder, polished nickel-silver for the keys, bright zinc-plated steel for the screw."],
        ),
    },
    {
        "id": "K23a", "titel": "Profilzylinder mit Wendeschlüsseln", "ziel": "Shop: Herstellerartikel Schließzylinder mit Wendeschlüssel",
        "datei": "sm24-k23-profilzylinder-wendeschluessel.webp", "weiss": True,
        "alt": "Profilzylinder mit zwei Wendeschlüsseln mit Bohrmulden (Symbolbild, KI-generiert)",
        "pruefen": "Wendeschlüssel mit runden Bohrmulden auf der flachen Seite, kein Zackenbart; Zylinder ohne Prägung",
        "korrektur": ["SCHRIFT", "WEISS", "AUFLAGE"],
        "prompt": packshot(
            scene=[
                "One euro profile double cylinder in satin nickel stands upright on the short end of its lower web, "
                "slightly turned so that the keyway face and the long side are both visible.",
                "In front of it lie two identical reversible dimple keys flat on the surface, side by side, blades "
                "pointing to the right.",
            ],
            critical=[
                "Each reversible key has a flat, straight blade of even width with a row of small round drilled "
                "dimples of different depths on its flat face; both long edges of the blade are straight and smooth, "
                "without any serrated cuts.",
                "Both keys are the same key twice, with plain rounded nickel bows and a simple round hole.",
                "The keyway on the cylinder face is a straight vertical slot that fits a flat dimple key.",
            ],
            must=["one euro profile double cylinder with a straight vertical keyway", "two identical reversible dimple keys with round drilled dimples"],
            checks=[
                "The keys show dimples on the flat side and no serrated edge cuts.",
                "Exactly one cylinder and exactly two keys.",
                "No marks or engraving on cylinder or keys.",
            ],
            safeguards=["The cylinder stands stable on its lower web with a matching contact shadow; nothing leans or floats."],
            camera=["Three-quarter view from the front right and slightly above, about 25 degrees, all parts in sharp focus."],
            colour="Neutral silver and nickel on white.",
            materials=["Satin nickel-plated brass for the cylinder, polished nickel-silver for the keys."],
        ),
    },
    {
        "id": "K24a", "titel": "Elektronischer Knaufzylinder", "ziel": "Shop: Herstellerartikel elektronischer Schließzylinder",
        "datei": "sm24-k24-elektronischer-zylinder.webp", "weiss": True,
        "alt": "Elektronischer Profilzylinder mit glattem Knauf ohne Tasten (Symbolbild, KI-generiert)",
        "pruefen": "Knauf glatt ohne Tasten, Anzeige, Symbole oder Leuchten; Profilzylinder-Körper erkennbar",
        "korrektur": ["SCHRIFT", "TASTEN", "WEISS", "AUFLAGE"],
        "prompt": packshot(
            scene=[
                "One electronic euro profile cylinder lies horizontally: on the right side a cylindrical knob of "
                "satin stainless steel about 3 cm in diameter and 4 cm long, on the left side a slightly larger "
                "smooth cylindrical knob that holds the battery, both on a satin nickel euro profile cylinder body.",
            ],
            critical=[
                "Both knobs are completely smooth and closed: no buttons, no display, no symbols, no lights, no "
                "seams except one fine ring groove each.",
                "The euro profile cylinder body between the knobs shows the round upper body, the narrower lower web, "
                "the cam slot in the middle and the threaded hole for the fixing screw below the cam.",
                "There is no key and no keyway anywhere.",
            ],
            must=["a satin nickel euro profile cylinder body with a cam in the middle", "a smooth stainless steel knob on each side, one slightly larger"],
            checks=["No buttons, display, symbols or lights.", "No key and no keyway.", "No marks or engraving."],
            safeguards=["Keep it a clean industrial product: no wires, no packaging, no app screen, no phone."],
            camera=["Exact side view at the height of the cylinder axis, slightly from above, the whole product in sharp focus."],
            colour="Satin stainless steel and nickel on white, with one dark grey rubber ring on each knob.",
            materials=["Satin brushed stainless steel knobs, satin nickel-plated cylinder body."],
        ),
    },
    {
        "id": "K25a", "titel": "Fenster-Zusatzschloss", "ziel": "Shop: Herstellerartikel Fenster-Zusatzschloss",
        "datei": "sm24-k25-fenster-zusatzschloss.webp", "weiss": False,
        "alt": "Abschließbares Fenster-Zusatzschloss auf einem weißen Fensterflügel (Symbolbild, KI-generiert)",
        "pruefen": "Schloss auf dem Flügel, Gegenstück auf dem Blendrahmen, Fenstergriff zeigt nach unten",
        "korrektur": ["SCHRIFT", "AUFLAGE", "PERSON"],
        "prompt": am_ort(
            scene=[
                "Inside view of a closed white uPVC window in a bright living room: on the opening side of the sash, "
                "level with the window handle, a compact surface-mounted window lock in white powder-coated metal "
                "is screwed onto the sash, and its matching locking counterpart is screwed onto the window frame "
                "right next to it.",
                "The window handle points straight down, in the closed position.",
                "A small round key cylinder sits in the front of the lock body, and a small plain key is inserted.",
            ],
            critical=[
                "The lock body sits only on the sash and the counterpart only on the fixed frame; the gap between "
                "sash and frame runs between them, and the locking bar of the lock reaches into the counterpart.",
                "Both parts are fixed with plain countersunk screws and rest flush on the white surfaces.",
                "Through the window glass only soft daylight and a blurred green garden are visible.",
            ],
            must=["a white window sash and frame seen from the inside", "a surface-mounted lock on the sash and its counterpart on the frame", "the window handle pointing down", "a small key inserted in the lock"],
            checks=["Handle points down.", "Lock and counterpart sit on different parts (sash and frame).", "No marks on lock, key or window."],
            safeguards=["The lock is small compared with the window: about 12 cm long, beside a handle of the usual size."],
            camera=ORT_KAMERA + ["Three-quarter view from the room side, at the height of the window handle."],
            colour="White, light grey and soft green from the blurred garden.",
            materials=["White uPVC window profile, white powder-coated metal lock, nickel key."],
            background=f"The rest of the window and {UMGEBUNG}, softly blurred.",
        ),
    },
    {
        "id": "K26a", "titel": "Vorhangschloss aus Messing", "ziel": "Shop: Herstellerartikel Vorhangschloss",
        "datei": "sm24-k26-vorhangschloss-messing.webp", "weiss": True,
        "alt": "Vorhangschloss aus Messing mit geschlossenem Bügel und zwei Schlüsseln (Symbolbild, KI-generiert)",
        "pruefen": "Messingkörper ohne Prägung, Bügel geschlossen, zwei gleiche Schlüssel",
        "korrektur": ["SCHRIFT", "WEISS", "BART", "AUFLAGE"],
        "prompt": packshot(
            scene=[
                "One solid brass padlock with a rectangular body with softly rounded edges stands upright, its "
                "hardened steel shackle closed.",
                "In front of it lie two identical small cut keys with plain brass bows, side by side.",
            ],
            critical=[
                "The front face of the brass body is completely smooth and plain: no embossed or engraved logo, "
                "letters or numbers.",
                "The keyway sits on the underside of the body and is only hinted at; the two keys are the same key "
                "twice, with milled cuts along one edge.",
                "The shackle is a single round steel bar bent into a U, both ends disappearing into the top of the body.",
            ],
            must=["one brass padlock with a closed steel shackle", "two identical small keys"],
            checks=["Body front without any marks.", "Shackle closed.", "Exactly two keys."],
            safeguards=["The padlock stands stable on its flat underside with a matching contact shadow."],
            camera=["Three-quarter view from the front left and slightly above, about 20 degrees."],
            colour="Warm polished brass, steel grey and white.",
            materials=["Solid satin-polished brass body, bright hardened steel shackle, brass keys."],
        ),
    },
    {
        "id": "K27a", "titel": "Schlüsseltresor an der Hauswand", "ziel": "Shop: Herstellerartikel Schlüsseltresor",
        "datei": "sm24-k27-schluesseltresor.webp", "weiss": False,
        "alt": "Kleiner Schlüsseltresor mit geschlossener Abdeckung an einer Hauswand neben der Haustür (Symbolbild, KI-generiert)",
        "pruefen": "Abdeckung geschlossen, keine Ziffern sichtbar; Box fest an der Wand verschraubt",
        "korrektur": ["SCHRIFT", "AUFLAGE", "PERSON"],
        "prompt": am_ort(
            scene=[
                "A small rectangular key safe of dark anthracite metal, about the size of a hand, is screwed to a "
                "light grey rendered house wall at chest height, right next to the frame of a white front door.",
                "Its hinged front cover is closed, so that the combination dials and the inside are hidden.",
            ],
            critical=[
                "Because the cover is closed, no dials, digits, buttons or keys are visible at all.",
                "The box sits flush on the wall with a fine contact shadow; it is fixed to the wall, not standing or hanging on a hook.",
                "The door frame occupies only the right edge of the image; no house number, doorbell or name plate.",
            ],
            must=["a small anthracite key safe with a closed front cover, screwed to a light grey rendered wall", "the edge of a white front door frame on the right"],
            checks=["No digits, dials or buttons visible.", "Box firmly on the wall.", "No house number, bell or name plate."],
            safeguards=["The key safe is small: about 12 cm wide and 9 cm high, a third of the width of a door frame profile plus the wall beside it."],
            camera=ORT_KAMERA + ["Three-quarter view from the left at the height of the key safe."],
            colour="Anthracite, light grey render, white door frame, a touch of green from a blurred hedge.",
            materials=["Powder-coated anthracite steel with a slight satin sheen, fine-grained mineral render."],
            background="The wall continues to the left and is softly blurred, with a blurred green hedge at the far left edge.",
        ),
    },
    {
        "id": "K28a", "titel": "Türschlossantrieb auf dem Zylinder", "ziel": "Shop: Herstellerartikel Türschlossantrieb",
        "datei": "sm24-k28-tuerschlossantrieb.webp", "weiss": False,
        "alt": "Motorischer Türschlossantrieb auf der Innenseite einer weißen Haustür unter dem Türdrücker (Symbolbild, KI-generiert)",
        "pruefen": "Antrieb sitzt unter dem Drücker auf dem Zylinder, Drücker zeigt zur Bandseite, keine Tasten oder Symbole",
        "korrektur": ["SCHRIFT", "TASTEN", "AUFLAGE", "PERSON"],
        "prompt": am_ort(
            scene=[
                "Inside of a closed white front door: below the lever handle, a compact motorised door lock drive in "
                "satin silver-grey sits on the inner escutcheon over the profile cylinder, as a smooth upright housing "
                "with a large round turning knob on its front.",
                "The lever handle above it points toward the hinge side of the door.",
            ],
            critical=[
                "The drive housing is smooth and closed: no buttons, no display, no symbols, no lights, no visible screws on the front.",
                "The drive sits exactly in line below the lever handle, on the narrow escutcheon at the lock edge of the door.",
                "The lever handle's free end points toward the hinges, away from the door edge with the lock.",
            ],
            must=["a white front door seen from the inside", "a lever handle pointing toward the hinge side", "a compact silver-grey motor drive with a round knob below the handle"],
            checks=["No buttons, symbols or lights on the drive.", "Handle points toward the hinge side.", "No marks or labels anywhere."],
            safeguards=["The drive is compact: about 6 cm wide and 13 cm high, clearly smaller than the length of the lever handle."],
            camera=ORT_KAMERA + ["Three-quarter view from the hinge side at the height of the drive."],
            colour="White, satin silver-grey and light oak.",
            materials=["Satin anodised aluminium housing, brushed stainless steel handle and escutcheon, white lacquered door."],
            background=f"A bright hallway, {UMGEBUNG}, softly blurred.",
        ),
    },
]

# ---------------------------------------------------------------- Teil 2 und 3: überarbeitete Live-Platzhalter

# Neues Motiv für R03a: die bisherige Szene (Zollstock auf dem Riegel) fiel elfmal durch.
R03A_NEU = am_ort(
    scene=[
        "On a light oak table lies a euro profile double cylinder that has just been removed from a door, "
        "horizontally, with its long fixing screw lying parallel just below it.",
        "Directly above the cylinder lies a closed wooden folding rule, folded into one short straight stack and "
        "lying on its narrow edge, so that only its plain side edges and the small metal joints are visible.",
        "In the softly blurred background on the right, the open edge of a white front door with its stainless steel faceplate.",
    ],
    critical=[
        "Because the folding rule lies on its narrow edge, none of its printed faces is visible: no scale, no numbers, no marks.",
        "The cylinder has two halves of equal length, the cam in the middle and the threaded hole for the screw below the cam; "
        "the screw is about as long as the cylinder.",
        "Folding rule, cylinder and screw lie flat on the table with fine contact shadows.",
    ],
    must=[
        "a removed euro profile double cylinder lying on a light oak table",
        "its long fixing screw parallel below it",
        "a closed wooden folding rule lying on its narrow edge above the cylinder",
        "the blurred edge of an open white front door in the background",
    ],
    checks=["No numbers or scale marks visible anywhere.", "No hands.", "Exactly one cylinder, one screw and one folding rule."],
    safeguards=["If the folding rule shows any printed face, lay it on its edge: only the plain wooden edges may be visible."],
    camera=["Full-frame camera, 85 mm lens at f/6.3, ISO 200, three-quarter view from the front and about 35 degrees above; "
            "cylinder, screw and folding rule in sharp focus, the door in the background softly blurred."],
    colour="Light oak, satin nickel, warm natural wood and white.",
    materials=["Satin nickel-plated brass cylinder, zinc-plated steel screw, varnished light wood folding rule with small steel joints."],
    background=f"The far end of the table and the edge of an open white front door in {UMGEBUNG}, softly blurred.",
    verhaeltnis="16:9",
)

ZUSATZ: dict[str, dict] = {
    "A04a": {
        "pruefen": "Zeichnung wie die übrigen Aufgaben-Kacheln (Tusche, Bleistift, Aquarell); genau vier Schlüssel am flach liegenden Ring",
        "korrektur": ["RING", "SCHRIFT", "AUFLAGE"],
        "safeguards": [
            "If in doubt, draw less: fewer hatching lines and more white paper; at thumbnail size it must still read as an ink drawing, never as a photo or a render.",
            "No smooth digital gradients and no ray-traced reflections: shading only by hatching and a light grey wash.",
        ],
    },
    "L32a": {
        "pruefen": "alle Riegel nur aus dem Stulp an der Türkante; kein Zylinder im Stulp; Stulp ohne jedes Zeichen",
        "korrektur": ["SCHRIFT", "AUFLAGE", "PERSON"],
        "safeguards": [
            "Stamped or embossed characters on the faceplate are the most common error for this motif: the faceplate, the latch, "
            "the bolts and the screw heads are completely blank metal; if anything looks like a character, it must not be there.",
        ],
    },
    "L36b": {
        "pruefen": "Panikstange auf dem Türblatt, kürzer als das Blatt; keine Schilder, Piktogramme oder Notausgangszeichen",
        "korrektur": ["SCHRIFT", "AUFLAGE", "PERSON"],
        "safeguards": [
            "No emergency exit sign, no running-man pictogram, no arrow and no green sign anywhere: not above the door, not on the "
            "door and not on the walls; the walls are plain white.",
        ],
    },
    "R03a": {
        "pruefen": "Zylinder ausgebaut auf dem Tisch, Schraube darunter; Zollstock zusammengeklappt auf der schmalen Kante: keine Skala, keine Zahlen; keine Hände",
        "korrektur": ["SCHRIFT", "AUFLAGE", "PERSON"],
    },
    "R05a": {
        "pruefen": "Schloss scharf, Schlüssel flach auf der Schubladenkante und unscharf; keine lesbaren Zeichen",
        "korrektur": ["SCHRIFT", "AUFLAGE", "PERSON"],
        "safeguards": ["Rather no marking at all on the key head than a legible one: the key head may be completely plain."],
    },
    "R10a": {
        "pruefen": "eine Hand, Handy waagerecht über dem Schlüssel, Bildschirm zeigt nur den Schlüssel; Tasten leer",
        "korrektur": ["TASTEN", "SCHRIFT", "BART", "PERSON"],
        "safeguards": ["The phone is a plain dark slab with thin bezels and no camera bump design of a known brand; its back is not visible."],
    },
    "F01a": {
        "pruefen": "reine Seitenansicht; Auto erinnert an keine Marke; reines Weiß bis an alle Ränder, nur Schatten unter dem Auto",
        "korrektur": ["WEISS", "SCHRIFT", "PERSON"],
        "seite": "The car is seen in an exact side view from the left at the height of the wheel hubs, nose pointing left; "
                 "the front face and the rear face of the car are not visible.",
        "szene_plus": ["The wheels are simple dark grey five-spoke alloys with plain, smooth centre caps."],
        "safeguards": ["The exact side view is chosen on purpose: it shows no grille, no headlight signature and no emblem area."],
    },
    "F02a": {
        "pruefen": "reine Seitenansicht von links; lehnt leicht auf dem Seitenständer; keine Marke, keine Schrift; reines Weiß",
        "korrektur": ["WEISS", "SCHRIFT", "PERSON"],
        "seite": "The motorcycle is seen in an exact side view from its left side at the height of the wheel hubs, front wheel "
                 "pointing left, standing on its side stand.",
        "safeguards": ["The exact side view is chosen on purpose: tank and side covers stay plain surfaces without any graphics."],
    },
    "DE-H1": {
        "pruefen": "Schlüssel mit glatter Rückseite oben, keine Tasten; Auto ohne Marke; linke 55-60 % leer und dunkel",
        "korrektur": ["TASTEN", "SCHRIFT", "BART", "AUFLAGE", "PERSON"],
        "safeguards": ["The car stays a dark, anonymous shape in the background: only the rear wheel and the lower side panel catch a little light."],
    },
}


def ueberarbeitet(r5: dict) -> dict:
    """Prompt der Runde 5 mit den Ergänzungen der Runde 6."""
    rid = r5["auftrag_id"]
    roh = r5["prompt"]
    j = json.loads(roh[roh.index("{"):])
    z = ZUSATZ.get(rid, {})
    if rid == "R03a":
        j = copy.deepcopy(R03A_NEU)
    else:
        j.setdefault("extra_safeguards", [])
        j["extra_safeguards"] = list(j["extra_safeguards"]) + z.get("safeguards", [])
        if "seite" in z:
            # Seitenansicht statt Dreiviertelansicht: jeden Satz zum alten Blickwinkel ersetzen oder streichen.
            def alt_blick(satz: str) -> bool:
                t = satz.lower()
                return any(w in t for w in ("three-quarter", "seen from the front", "front left", "view from the right"))

            def vorn(satz: str) -> bool:
                t = satz.lower()
                return any(w in t for w in ("front number plate", "round headlight at the front", "headlights and a plain closed panel"))

            j["scene"] = [x for x in j["scene"] if not alt_blick(x) and not vorn(x)] + z.get("szene_plus", []) + [z["seite"]]
            if "photography" in j:
                j["photography"] = [("Viewpoint as described: exact side view at the height of the wheel hubs." if alt_blick(x) else x)
                                    for x in j["photography"]]
            j["must_show"] = [x for x in j.get("must_show", []) if not alt_blick(x) and not vorn(x)] + ["an exact side view at the height of the wheel hubs"]
            j["background"] = ("Isolated on a pure white seamless background with only a soft shadow directly under the wheels, "
                               "exact side view, the vehicle fills about 80 percent of the frame width.")
            j["checkpoints"] = [("Exact side view; the side stand is plausible." if alt_blick(c) else c) for c in j.get("checkpoints", [])]
            for feld, werte in list(j.items()):
                if isinstance(werte, list) and any(isinstance(x, str) and alt_blick(x) for x in werte):
                    raise SystemExit(f"{rid}: alter Blickwinkel in {feld}")
    for feld in ("strictly_forbidden",):
        j[feld] = list(dict.fromkeys(list(j.get(feld, [])) + VERBOTEN[:2]))
    return {
        "id": rid,
        "bild_id": r5["bild_id"],
        "titel": r5["titel"] if rid != "R03a" else "Ausgebauter Profilzylinder mit Zollstock",
        "ziel": r5["ziel"],
        "datei_final": r5["datei_final"],
        "lieferdatei": r5["lieferdatei"],
        "alt": r5["alt_text"] if rid != "R03a" else
        "Ausgebauter Profilzylinder mit Befestigungsschraube und zusammengeklapptem Zollstock auf einem Holztisch (KI-generiert)",
        "format": r5["seitenverhaeltnis"],
        "regler": r5["regler"],
        "weiss": r5["weissgrund"],
        "pruefen": z.get("pruefen", r5["pruefen"]),
        "korrektur": z.get("korrektur", []),
        "prompt": j,
        "grundlage": "runde5/" + r5["prompt_datei"],
    }


TEILE = {
    1: "Shop: Symbolbilder der Bauform für die Artikel ohne Foto (BKS PZ88 und Herstellerartikel auf Anfrage)",
    2: "Live-Platzhalter mit Bild-ID: Aufgaben-Kachel, Türtechnik, Ratgeber, Tutorial",
    3: "Fahrzeugklassen in reiner Seitenansicht und der Kopf der Themenwelt Autoschlüssel",
}
REIHE2 = ["A04a", "L32a", "L36b", "R03a", "R05a", "R10a"]
REIHE3 = ["F01a", "F02a", "DE-H1"]


def zeilen() -> list[dict]:
    r5 = {r["auftrag_id"]: r for r in json.loads(RUNDE5.read_text("utf-8"))["auftraege"]}
    liste: list[dict] = []
    for e in NEU:
        liste.append({
            "teil": 1, "id": e["id"], "bild_id": e["id"][:-1], "titel": e["titel"], "ziel": e["ziel"],
            "datei_final": f"src/bilder/kategorien/{e['datei']}", "lieferdatei": f"{e['id']}.png", "alt": e["alt"],
            "format": e["prompt"]["output"]["aspect_ratio"], "regler": e["prompt"]["output"]["aspect_ratio"],
            "weiss": e["weiss"], "pruefen": e["pruefen"], "korrektur": e["korrektur"], "prompt": e["prompt"],
            "grundlage": "neu (A-129)",
        })
    for teil, ids in ((2, REIHE2), (3, REIHE3)):
        for rid in ids:
            z = ueberarbeitet(r5[rid])
            z["teil"] = teil
            liste.append(z)
    for nr, z in enumerate(liste, 1):
        z["nr"] = nr
    return liste


def einzeiler(prompt: dict) -> str:
    return PRAEFIX + json.dumps(prompt, ensure_ascii=True, separators=(",", ":"))


def pruefen(liste: list[dict]) -> list[str]:
    fehler: list[str] = []
    ids = [z["id"] for z in liste]
    if len(set(ids)) != len(ids):
        fehler.append("doppelte ID")
    for z in liste:
        text = einzeiler(z["prompt"])
        if not text.isascii():
            fehler.append(f"{z['id']}: nicht ASCII")
        if len(text) > 9000:
            fehler.append(f"{z['id']}: {len(text)} Zeichen, zu lang")
        if z["teil"] == 1:
            fehlend = [f for f in PFLICHT if f not in z["prompt"]]
            if fehlend:
                fehler.append(f"{z['id']}: Pflichtfelder fehlen: {', '.join(fehlend)}")
        if not any("no text" in s.lower() for s in z["prompt"].get("strictly_forbidden", [])):
            fehler.append(f"{z['id']}: Schriftverbot fehlt")
        if z["prompt"]["output"]["aspect_ratio"] != z["format"]:
            fehler.append(f"{z['id']}: Format passt nicht")
        # Neue Alt-Texte tragen die Kennzeichnung; übernommene (DE-H1 aus den Designelementen) bleiben wortgleich.
        if z["teil"] == 1 and "KI-generiert" not in z["alt"]:
            fehler.append(f"{z['id']}: Alt-Text ohne Kennzeichnung")
    return fehler


def uebersicht(liste: list[dict]) -> str:
    kopf = [
        "# Runde 6 · Übersicht (Paket BP-JSON-5, Stand 11.12.2026)", "",
        "Je Zeile: Nr, ID, Format, W (weißer Hintergrund), Ziel im Code, Besonders prüfen, Korrektur, Lieferdatei und",
        "der ganze Prompt zum Kopieren. Die Prompts liegen auch einzeln unter `p/<ID>.txt`.", "",
    ]
    teile = []
    for teil, titel in TEILE.items():
        teile += [f"## Teil {teil} · {titel}", ""]
        for z in [x for x in liste if x["teil"] == teil]:
            teile += [
                f"### {z['nr']} · {z['id']} · {z['titel']}", "",
                f"- Format **{z['format']}**{' · **W**' if z['weiss'] else ''} · Ziel: {z['ziel']}",
                f"- Besonders prüfen: {z['pruefen']}",
                f"- Korrektur: {', '.join(z['korrektur']) or 'keine'} · Lieferdatei `{z['lieferdatei']}` · Grundlage: {z['grundlage']}",
                f"- Alt-Text: {z['alt']}", "",
                "```text", einzeiler(z["prompt"]), "```", "",
            ]
    return "\n".join(kopf + teile)


def reihe(liste: list[dict]) -> dict:
    return {
        "paket": "BP-JSON-5", "runde": 6, "fassung": 1, "stand": "11.12.2026", "teile": {str(k): v for k, v in TEILE.items()},
        "regler": {"1:1": "1:1", "4:3": "4:3", "16:9": "16:9", "21:9": "16:9"},
        "auftraege": [
            {
                "nr": z["nr"], "teil": z["teil"], "auftrag_id": z["id"], "bild_id": z["bild_id"], "titel": z["titel"],
                "ziel": z["ziel"], "datei_final": z["datei_final"], "lieferdatei": z["lieferdatei"], "alt_text": z["alt"],
                "seitenverhaeltnis": z["format"], "regler": z["regler"], "weissgrund": z["weiss"], "pruefen": z["pruefen"],
                "korrektur_erlaubt": ["KS-" + k for k in z["korrektur"]], "grundlage": z["grundlage"],
                "prompt_datei": f"p/{z['id']}.txt", "prompt_url": URL + f"{z['id']}.txt",
                "zeichen": len(einzeiler(z["prompt"])),
                "sha256_12": hashlib.sha256(einzeiler(z["prompt"]).encode()).hexdigest()[:12],
            }
            for z in liste
        ],
    }


ANFAELLIG = [
    ("K22a", "neu", "Genau drei gleiche Schlüssel und genau eine lange Schraube; Zylinder mit Mitnehmer und Gewindeloch darunter; "
     "Schlüsselreiden schlicht, ohne Kappe. Nie in K3.", "SCHRIFT, WEISS, BART, AUFLAGE. Falsche Anzahl: zweiter Versuch."),
    ("K27a", "neu", "Abdeckung geschlossen, keine Ziffern; Box an der Wand verschraubt.", "SCHRIFT, AUFLAGE, PERSON. Ziffernräder sichtbar: zweiter Versuch."),
    ("R03a", "11 Ausschüsse, jetzt neues Motiv", "Zylinder ausgebaut auf dem Tisch, Schraube darunter, Zollstock zusammengeklappt auf der Kante: "
     "keine Skala, keine Zahlen; keine Hände.", "SCHRIFT, AUFLAGE, PERSON. Zollstock zeigt seine bedruckte Seite: zweiter Versuch."),
    ("F01a", "9 Ausschüsse, jetzt Seitenansicht", "Reine Seitenansicht von links; reines Weiß bis an alle Ränder, nur der weiche Schatten "
     "unter den Rädern; keine Marke. Nie in K3.", "WEISS mit dem Schattensatz, SCHRIFT, PERSON. Auto erinnert an ein echtes Modell: zweiter Versuch."),
    ("F02a", "5 Ausschüsse, jetzt Seitenansicht", "Reine Seitenansicht von links, lehnt leicht auf dem Seitenständer; Tank ohne Schrift; "
     "reines Weiß. Nie in K3.", "WEISS mit dem Schattensatz, SCHRIFT, PERSON. Marke erkennbar: zweiter Versuch."),
    ("DE-H1", "4 Ausschüsse", "Linke 55 bis 60 % sehr dunkel und leer, ohne Licht; Auto ohne Marke und Kennzeichen; Schlüssel mit glatter "
     "Rückseite oben. Format 16:9 oder 21:9.", "TASTEN, SCHRIFT, BART, AUFLAGE, PERSON. Licht in der linken Zone: zweiter Versuch."),
]


def start_chrome(liste: list[dict]) -> str:
    alt = (GJ / "runde5" / "START-CHROME.md").read_text("utf-8")
    ablauf = alt[alt.index("## 2 · Ablauf je Zeile"):alt.index("## 4 · Korrektursätze")]
    for weg, neu in (
        (" (nur der Rohling in DE-02 darf glatt sein)", ""),
        (" (ein Freisteller ohne Schatten wie K17a schwebt nicht)", ""),
        ("(DE-H1 also 16:9 oder 21:9, L05a 4:3 oder 3:2)", "(DE-H1 also 16:9 oder 21:9)"),
        ("ohne Studiolicht oder andere Lichttechnik im Bild (eine Leuchte, die die Zeile zeigen soll, wie in H01a-M und\n   DE-H2-mobil, ist richtig).",
         "ohne Studiolicht oder andere Lichttechnik im Bild."),
    ):
        if weg not in ablauf:
            raise SystemExit(f"Runde-5-Text geändert: {weg[:40]}")
        ablauf = ablauf.replace(weg, neu)
    ablauf = ablauf.replace("Im Zweifel gilt ein Bild als nicht bestanden.",
                            "7. **Teil 1 (Symbolbilder):** Das Produkt sieht aus wie ein echtes Produkt dieser Bauform, aber wie keins "
                            "eines bestimmten Herstellers; die Anzahl der Teile stimmt genau.\n\nIm Zweifel gilt ein Bild als nicht bestanden.")
    korrektur = alt[alt.index("## 4 · Korrektursätze"):alt.index("**Besonders anfällig**")]
    korrektur = korrektur.replace("Bei R10a und B03a gehören die Hände", "Bei R10a gehört die Hand").replace(
        "Dort hängst du an den PERSON-Satz", "Dort hängst du an den PERSON-Satz")
    k = [
        f"# Bilder erzeugen · Runde 6 (Fassung 1, Stand 11.12.2026)", "",
        "Diesen ganzen Text in Claude in Chrome einfügen. Die fünf Gemini-Konten bleiben in Chrome angemeldet.", "",
        "**Auftrag:** Erzeuge mit Gemini für jede Zeile der Liste (Abschnitt 6) genau ein gutes, echt wirkendes Bild und lade "
        "es herunter. Sonst nichts: nichts hochladen, nichts teilen, keine Einstellungen ändern, keine E-Mail-Adressen "
        "notieren. Arbeite ohne Rückfragen durch, bis die Liste fertig ist oder alle fünf Konten ihr Limit erreicht haben. "
        f"Ich beauftrage ausdrücklich, dafür reihum zwischen den fünf Konten zu wechseln. Es sind {len(liste)} Zeilen; die "
        "ersten 7 (Shop) sind die wichtigsten.", "",
        "## 1 · Konten", "",
        "Es sind dieselben fünf Konten wie in Runde 4 und 5. Ihre Adressen stehen nur im Startblatt der Runde 4: im Tab "
        "„Prompt“ `https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/main/_werkstatt/"
        "redesign-paket-2026-12/gemini-json/runde4/START-CHROME.md` öffnen und dort nur die Tabelle in Abschnitt 1 lesen. "
        "Alles andere in jenem Text gilt für diese Runde nicht.", "",
        "| Konto | Hinweis |", "|---|---|", "| K1 |  |", "| K2 |  |",
        "| K3 | macht weiße Hintergründe grau: nie für Zeilen mit W |", "| K4 |  |", "| K5 |  |", "",
        "Je Konto ein eigener Tab, dazu ein Tab „Prompt“. Vor dem ersten Bild in einem Konto liest du das angezeigte Modell "
        "und wählst das stärkste angebotene Pro-Modell. Steht dort nur „Lite“ oder „Flash-Lite“, ruht das Konto wie bei "
        "einer Limit-Meldung (Abschnitt 2, Limits).", "",
        ablauf.rstrip(), "",
        korrektur.rstrip(), "",
        "**Besonders anfällig.** Hier genau prüfen; die Korrektur gilt wie oben:", "",
        "| ID | Stand | Worauf achten | Korrektur |", "|---|---|---|---|",
    ]
    k += [f"| {i} | {st} | {w} | {kr} |" for i, st, w, kr in ANFAELLIG]
    k += [
        "", "## 5 · Protokoll und Übergabe", "",
        "- Lade nur bestandene Bilder herunter, je Zeile genau eins. Die Reihenfolge der Downloads ordnet später die Dateien zu.",
        "- Nach jedem Download sofort eine Zeile hier im Chat: `Nr · ID · Konto · ok · hh:mm:ss · was man sieht (5 bis 8 Wörter)`.",
        "- Zurückgestellt: `Nr · ID · zurückgestellt · Grund`.",
        "- **Übergabe** am Ende (Liste fertig oder alle Konten ruhen): alle Zeilen mit ok, zurückgestellt oder offen, dazu die "
        "Ruhezeiten der Konten. Dann bittest du mich, die heruntergeladenen Dateien `Gemini_Generated_Image_*` zusammen mit "
        "diesem Protokoll als ZIP an Claude Code zu geben.",
        "- **Fortsetzen:** Schreibe ich „weiter ab Nr. N“, beginnst du bei Zeile N.",
        "- **Zugabe:** Sind alle Zeilen erledigt und noch Konten frei, folgt ein Durchgang für die Zeilen 1 bis 7: je Zeile ein "
        "weiteres Bild (gleicher Prompt, neuer Chat), geprüft nach Abschnitt 3, protokolliert als `ID-2`.",
        "", "## 6 · Liste", "",
        f"Von oben nach unten abarbeiten. **Prompt-Adresse** einer Zeile: `{URL}` + ID + `.txt`, für Zeile 1 also `{URL}{liste[0]['id']}.txt`.",
        "", "| Nr | ID | Format | W | Motiv | Besonders prüfen | Korrektur |", "|---|---|---|---|---|---|---|",
    ]
    for teil, titel in TEILE.items():
        k.append(f"| | **Teil {teil}** | | | {titel} | | |")
        for z in [x for x in liste if x["teil"] == teil]:
            regler = z["regler"]
            k.append(f"| {z['nr']} | {z['id']} | {regler} | {'W' if z['weiss'] else ''} | {z['titel']} | {z['pruefen']} | "
                     f"{', '.join(z['korrektur'])} |")
    return "\n".join(k) + "\n"


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--pruefen", action="store_true")
    args = ap.parse_args()
    liste = zeilen()
    fehler = pruefen(liste)
    for f in fehler:
        print("FEHLER", f)
    if fehler:
        return 1
    start_chrome(liste)
    if args.pruefen:
        print(f"ok: {len(liste)} Prompts, {min(len(einzeiler(z['prompt'])) for z in liste)} bis "
              f"{max(len(einzeiler(z['prompt'])) for z in liste)} Zeichen")
        return 0
    (ZIEL / "p").mkdir(parents=True, exist_ok=True)
    for z in liste:
        (ZIEL / "p" / f"{z['id']}.txt").write_text(einzeiler(z["prompt"]) + "\n", "utf-8")
    (ZIEL / "reihe.json").write_text(json.dumps(reihe(liste), ensure_ascii=False, indent=2) + "\n", "utf-8")
    (ZIEL / "UEBERSICHT.md").write_text(uebersicht(liste), "utf-8")
    (ZIEL / "START-CHROME.md").write_text(start_chrome(liste), "utf-8")
    alle = {"paket": "BP-JSON-5", "runde": 6, "stand": "11.12.2026", "praefix": PRAEFIX,
            "prompts": [{"nr": z["nr"], "id": z["id"], "format": z["format"], "gemini_prompt": z["prompt"]} for z in liste]}
    (ZIEL / "alle-prompts.json").write_text(json.dumps(alle, ensure_ascii=False, indent=2) + "\n", "utf-8")
    print(f"geschrieben: {len(liste)} Prompts nach {ZIEL.relative_to(WURZEL)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
