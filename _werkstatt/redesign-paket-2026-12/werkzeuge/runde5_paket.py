#!/usr/bin/env python3
"""Runde 5 (BP-JSON-4, 8. Dezember 2026): Bildaufträge für alle offenen Bildstellen ohne Inhaberfoto.

Kopie von runde4_paket.py, angepasst (A-119):
  - Die Reihe folgt der Priorität aus der Bildinventur (fünf Teile), nicht mehr den Teilen der Runde 4.
  - Die offenen Runde-4-Zeilen behalten ihren Prompt: Das Werkzeug baut sie mit denselben Bausteinen und Daten wie
    Runde 4 und prüft jeden Einzeiler Zeichen für Zeichen gegen gemini-json/runde4/p/<ID>.txt.
  - L20a steht nicht in der Reihe: Der Runde-3-Kandidat L20na liegt im Eingang und wird nur eingelesen.
  - Neu sind L55a bis L58a für die vier Objektseiten der Zutrittslösungen. Es sind Szenen im Format 4:3 nach der
    Vorlage L52a: Die Familienblöcke stammen wörtlich aus gemini-json/auftraege/L52a.json, nur die Motivfelder sind neu.
  - Die Katalogzeilen L55 bis L58 werden an auftraege.csv nur angehängt (--katalog, idempotent).
  - START-CHROME.md nennt keine Kontoadressen (G13). Sie stehen schon in runde4/START-CHROME.md, Abschnitt 1.

Erzeugt gemini-json/runde5/:
  README.md         Ziel, Reihenfolge nach Priorität, Sonderpflege für Ausschussmotive, Ausschlüsse
  START-CHROME.md   Text zum Einfügen in Claude in Chrome (Ablauf wie Runde 4)
  UEBERSICHT.md     je Zeile Nr, ID, Fassung, Format, Ziel im Code, Priorität, Lieferdatei und der ganze Prompt
  reihe.json        dieselbe Reihe maschinenlesbar, Zeilenfelder wie Runde 4 (für CODE beim Einlesen)
  p/<ID>.txt        je Auftrag der Einzeiler (Gemini-Prompt)

Aufruf aus dem Repo-Wurzelordner:
  _werkstatt/ausbau/werkzeuge/sicher.sh [--als-root] -- python3 -B <dieses Skript> [Schalter]
  ohne Schalter   bauen und schreiben
  --katalog       zuerst L55 bis L58 an auftraege.csv anhängen (idempotent), dann bauen
  --pruefen       nur prüfen: Dateien auf der Platte gleich Bau, Prompts gleich Runde 4, Katalog passend
  --selbsttest    Unit-Tests der reinen Funktionen
"""
from __future__ import annotations

import argparse
import copy
import csv
import hashlib
import importlib.util
import io
import json
import re
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

HIER = Path(__file__).resolve().parent
PAKET = HIER.parent
REPO = PAKET.parent.parent
QUELLE = PAKET / "gemini-json" / "auftraege"
RUNDE4 = PAKET / "gemini-json" / "runde4"
ZIEL = PAKET / "gemini-json" / "runde5"
KATALOG = PAKET / "auftraege.csv"
DESIGNELEMENTE = PAKET / "fusion" / "GEMINI-DESIGNELEMENTE.md"
REGISTER = REPO / "src" / "bilder" / "register.ts"

# Runde 5 liegt auf main (Livegang 24, A-119); das Startblatt der Runde 4 mit der Kontentabelle nur auf dem alten
# Arbeitsbranch. Ein Branch ohne runde5/ ergäbe tote Prompt-Adressen (404).
BRANCH = "main"
BRANCH4 = "claude/charming-heisenberg-q4ocfc"
ROH_GITHUB = "https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/"
ROH_PFAD = "/_werkstatt/redesign-paket-2026-12/gemini-json/"
ROH_BASIS = ROH_GITHUB + BRANCH + ROH_PFAD
ROH = ROH_BASIS + "runde5/"
ROH4 = ROH_GITHUB + BRANCH4 + ROH_PFAD + "runde4/"
PRAEFIX = "Generate exactly one image that follows this JSON specification precisely: "
KENNUNG = "BP-JSON-4"
RUNDE = 5
STAND = "8.12.2026"
FASSUNG = 1

# Gemini kennt beim Seitenverhältnis 1:1, 9:16, 3:4, 4:3 und 16:9 (wie Runde 3 und 4).
REGLER = {"1:1": "1:1", "4:3": "4:3", "3:2": "4:3", "16:9": "16:9", "21:9": "16:9", "9:16": "9:16", "3:4": "3:4"}

# Kontoadressen bleiben in runde4/START-CHROME.md, Abschnitt 1 (G13: keine Kontodaten in einem neuen Paket).
KONTEN = [("K1", ""), ("K2", ""), ("K3", "macht weiße Hintergründe grau: nie für Zeilen mit W"), ("K4", ""), ("K5", "")]
KONTO_ADRESSE = "wie Runde 4: runde4/START-CHROME.md, Abschnitt 1"

# Bild-IDs, die _werkstatt/ausbau/werkzeuge/bilder-einlesen.mjs annimmt (dort idAusText).
ID_REGEL = re.compile(r"^(DE-?(?:H[1-5]|T1|\d{2})|[ABCFHKLR]\d{2})$", re.I)

TEILE = {
    1: "Köpfe im ersten Bildschirm: DE-H1 und die Mobil-Köpfe im Hochformat",
    2: "Live-Platzhalter mit Bild-ID: Aufgaben-Kachel, Türtechnik, Ratgeber, Tutorial",
    3: "Live-Platzhalter mit vielen Ausschüssen in Runde 3 (F01, F02, K17, L05) und die Messhilfe-Zeichnung DE-06",
    4: "Zusatz: CODE baut nach dem Bestehen ein (Zeichnungen, Partnerband, Zutritt-Objektseiten, dunkle Fläche)",
    5: "Zuletzt: Bild ohne entschiedenen Einbauort",
}
PRIORITAET = {1: "hoch", 2: "hoch", 3: "mittel", 4: "niedrig", 5: "niedrig, nur mit Einbauort"}
ZUGABE_TEILE = (1, 2)

# ---------------------------------------------------------------------------------------------- Bausteine (Englisch)

LICHT = {
    "S": ("The daylight comes from the left, as in the lighting line: objects show soft shading on their right sides and "
          "soft-edged shadows falling to the right; where an object touches a surface there is a fine, dark contact "
          "shadow; the bright surroundings add gentle bounce light; metal reflects the window as soft, elongated "
          "highlights."),
    "K": ("The light is large and soft, coming from above and from both sides: smooth tonal gradation models the form of "
          "the product, and metal edges and glossy plastic show long, soft, natural highlights. The background renders "
          "as clean pure white; the product casts no shadow and no reflection."),
    "F": ("The light is large and soft, coming from above and from both sides: long, smooth reflections flow along the "
          "body and reveal its shape, paint and glass show deep, clean highlights, and the soft floor shadow lies "
          "directly under the vehicle and fades out smoothly into the pure white."),
    "H": ("Cool blue-hour skylight gives soft, low ambient light; the single warm light source of about 2700 K falls "
          "off quickly with distance from its source, grazes the surfaces close to it and reveals their texture; "
          "everything outside its reach stays in deep, cool shadow, and no light or highlight reaches the empty area "
          "reserved for text."),
}

ECHT = {
    "S": ("This must look like a real, unretouched-looking editorial photograph, not like a 3D render or a composite: "
          "natural lens rendering with a smooth, gradual focus falloff and very gentle vignetting; a very fine, even "
          "sensor grain; natural dynamic range without HDR look, halos or over-sharpening; true-to-life colours; tiny "
          "real-world imperfections such as a few dust specks, faint fingerprints on glossy parts and slight "
          "irregularities in wood and paint, kept subtle so that everything looks clean and well kept; nothing waxy, "
          "plastic, airbrushed or perfectly symmetrical."),
    "K": ("This must look like a real high-end studio packshot by a professional product photographer, not like a 3D "
          "render: crisp, true-to-scale geometry; real micro-texture on every surface; slight, natural irregularities "
          "in the highlights; no waxy, plastic or airbrushed surfaces and no over-sharpened edges; the white background "
          "stays perfectly clean, without grain, vignette or gradient."),
    "F": ("This must look like a real automotive studio photograph, not like a 3D render or a toy model: true "
          "proportions and panel gaps, real paint depth, real rubber and glass, slight natural irregularities in the "
          "reflections; no waxy or plastic surfaces and no over-sharpened edges; the white background stays perfectly "
          "clean, without grain, vignette or gradient."),
    "H": ("This must look like a real long-exposure architectural photograph, not like a 3D visualisation: true "
          "verticals; natural luminance noise only in the deepest shadows; real materials with subtle weathering where "
          "the light falls; light sources stay crisp, without a hazy glow around them, halos or starbursts; no HDR "
          "look, nothing over-smoothed or too perfect."),
    "T": ("This must look like a real photograph of a real wall: the grain is irregular and natural and never repeats as "
          "a pattern; nothing looks generated, smoothed or tiled."),
}

ZEICHNEN = ("Draw it like a skilled technical catalogue illustrator: accurate proportions and correct mechanical detail; "
            "confident, clean contour lines of even weight; delicate hatching that follows the form; shading as if the "
            "light came from the upper left; clear, simple forms that stay recognisable at a very small size, without "
            "fussy small detail; it must look hand-drawn with ink, pencil and watercolour on paper, not like a "
            "photograph, a 3D render or a flat vector icon.")

HAENDE = {
    1: ("The one hand is a real adult hand with natural skin texture, fine creases at the knuckles and short, clean "
        "natural nails; it has five fingers with natural joints and a relaxed, natural grip; no ring, no watch, no "
        "tattoo, no nail polish; cropped at the wrist."),
    2: ("Both hands are real adult hands with natural skin texture, fine creases at the knuckles and short, clean "
        "natural nails; each hand has five fingers with natural joints and a relaxed, natural grip; no rings, no watch, "
        "no tattoos, no nail polish; both cropped at the wrist."),
}

FOTO_H = ("Long-exposure architectural photograph: full-frame camera on a tripod, 35 mm shift lens kept perfectly level, "
          "f/8, ISO 100, an exposure of a few seconds; true verticals and no perspective distortion.")
FOTO_H_MOBIL = ("The lens is shifted upward as described, so the subject group sits low in the frame while all verticals "
                "stay perfectly vertical.")

# Oberflächen, die in mehreren Motiven vorkommen
SCHALE = ("The car key shells are black injection-moulded plastic with a fine satin texture, softly rounded edges and a "
          "faint mould parting line along the side.")
SCHALE_RUECKEN = ("The car key shells are black injection-moulded plastic with a fine satin texture and softly rounded "
                  "edges; their plain back sides face up.")
TASTEN = "The buttons are matte rubber pads, smooth and completely blank."
BART = "The key blades are polished steel with crisp, freshly milled cuts that show fine machining marks."
EICHE = "The light oak shows natural grain, fine open pores and gentle colour variation in a matte oiled finish."
PFLANZE = "The small green plant is a real plant with natural, slightly irregular leaves."
ZYLINDER = ("The profile cylinders have a satin nickel finish with soft metallic reflections, crisp machined edges and a "
            "cleanly cut keyway.")
STAHL = "Brushed stainless steel shows fine parallel brushing lines, soft elongated highlights and crisp edges."
LACK_WEISS = "The white lacquered door has a smooth satin finish with soft reflections."
WAND = "The walls are matte paint with a very fine, even texture."

FLIPKEY = "Each flip key is about 10 cm long with its blade folded out: the head about 6 cm long and 3 cm wide, the blade about 4.5 cm."

# Lage der Mobil-Köpfe (deutsch, für die Prüfspalte)
LAGE = "Motiv zwischen 66 und 92 % der Bildhöhe, obere 65 % leer und dunkel"

# ---------------------------------------------------------------------------------------------- Reihe und Daten je Auftrag

REIHE: list[tuple[int, str]] = [
    (1, "DE-H1"), (1, "DE-H1-mobil"), (1, "H01a-M"), (1, "DE-H2-mobil"), (1, "DE-H3-mobil"), (1, "DE-H4-mobil"),
    (1, "DE-H5-mobil"),
    (2, "A04a"), (2, "L32a"), (2, "L36b"), (2, "R03a"), (2, "R05a"), (2, "R10a"),
    (3, "F01a"), (3, "F02a"), (3, "K17a"), (3, "L05a"), (3, "DE-06"),
    (4, "DE-02"), (4, "DE-04"), (4, "DE-08"), (4, "B03a"), (4, "L55a"), (4, "L56a"), (4, "L57a"), (4, "L58a"),
    (4, "DE-T1"),
    (5, "L27a"),
]

# Runde 4: geliefert und eingelesen laut A-116; vorhanden aus Runde 3 (nur einlesen, nicht neu erzeugen).
GELIEFERT_A116 = ("L06a", "L08a", "L24a", "L29a", "L52a", "R07a", "DE-01", "DE-03", "DE-05", "DE-07", "DE-10")
VORHANDEN = ("L20a",)

# Neu in Runde 5: Szenen nach der Vorlage L52a (Familie S), je Objektseite der Zutrittslösungen eine.
NEU = ("L55a", "L56a", "L57a", "L58a")
VORLAGE_SZENE = "L52a"
MOTIV_FELDER = ("scene", "critical_details", "must_show", "checkpoints", "extra_safeguards")

CAMERA_ERSATZ = {
    "L05a": ["50 to 85 mm lens used as an overhead flat-lay camera: the bare light oak workbench fills the whole frame, "
             "so no room or background is visible."],
}

DATEN: dict[str, dict] = {
    # ------------------------------------------------------------------ offen aus Runde 4 (wörtlich übernommen)
    "DE-H1": {
        "pruefen": "Schlüssel mit glatter Rückseite oben, keine Tasten; Auto ohne Marke; linke 55–60 % leer und dunkel",
        "foto": [FOTO_H, "Deep focus from the keys on the pillar in the foreground to the wheel of the car behind them."],
        "licht": ["The single warm light comes from outside the right edge of the frame, low, at about the height of "
                  "the pillar top, and its source is never visible; it grazes the top of the pillar and the two keys "
                  "and reaches the rear wheel, while the window line, the roof and the rear end of the car stay in "
                  "deep shadow."],
        "masse": ["The stone pillar is about 1 m high and 40 cm wide; each key is a small hand-held object about 6 to "
                  "10 cm long lying flat on top of the pillar; the rear wheel of the car is about 65 cm in diameter."],
        "oberflaeche": [SCHALE_RUECKEN, BART, "The smart key fob is smooth black plastic with a soft satin sheen.",
                        "The pillar is dark natural stone with a finely honed surface and subtle natural variation.",
                        "The car paint is a deep dark grey metallic finish with fine flake under a glossy clear coat.",
                        "The wheel is dark painted alloy with soft reflections, in a matte black tyre with a plain "
                        "sidewall."],
    },
    "A04a": {
        "pruefen": ("genau vier Hausschlüssel gleicher Form mit sichtbar verschiedenen Einschnitten am flach liegenden "
                    "Ring; Zeichnung wie die übrigen Aufgaben-Kacheln"),
        "masse": ["The architectural model is a small desk model about 20 cm tall; each house key is about 6 cm long, "
                  "about a third of the height of the model; the split ring is about 3 cm across, and the ring and the "
                  "keys lie flat on the paper in front of the model."],
    },
    "F01a": {
        "pruefen": "Auto erinnert an keine Marke; Front ohne Grill-Logo, Kennzeichenfeld leer; weicher Bodenschatten",
        "foto": ["Automotive studio photograph: full-frame camera on a tripod with a 70 mm lens, far enough from the car "
                 "that its proportions look natural and undistorted; f/11, ISO 100; the whole car is sharp.",
                 "Viewpoint as described: three-quarter front view from the front left, slightly from above."],
        "masse": ["A compact five-door hatchback about 4.1 m long, 1.8 m wide and 1.5 m high, with wheels of about 65 cm "
                  "diameter and realistic proportions of windows, doors and overhangs."],
        "oberflaeche": ["Metallic silver-grey paint with fine metallic flake under a deep, glossy clear coat with a faint "
                        "orange-peel texture.",
                        "Slightly tinted glass with real reflections and slim black window seals.",
                        "Dark grey alloy wheels with soft reflections; matte black tyres with a fine tread and plain "
                        "sidewalls."],
    },
    "F02a": {
        "pruefen": "Motorrad lehnt leicht nach links auf dem Seitenständer; keine Marke, keine Schrift",
        "foto": ["Studio photograph: full-frame camera on a tripod with a 70 mm lens, far enough away for natural, "
                 "undistorted proportions; f/11, ISO 100; the whole motorcycle is sharp.",
                 "Viewpoint as described: three-quarter front view from the right."],
        "masse": ["A naked motorcycle about 2.1 m long and 1.1 m high, with 17-inch wheels and a realistic relation "
                  "between tank, seat, handlebar and engine."],
        "oberflaeche": ["Graphite grey paint with fine flake on the tank and side covers.",
                        "Matte dark grey engine castings with a fine cast texture; a brushed steel exhaust with a satin "
                        "sheen; a black tubular steel frame where it is visible.",
                        "Black cast wheels; matte black tyres with a fine tread and plain sidewalls."],
    },
    "K17a": {
        "pruefen": "zweimal derselbe Schlüssel: links zugeklappt, rechts ausgeklappt; Tasten leer; Bart gefräst",
        "foto": ["Studio packshot: full-frame camera on a tripod, 100 mm macro lens at f/11, ISO 100, camera at the "
                 "height of the keys and square to them, so there is no perspective distortion; focus stacking keeps "
                 "both keys sharp from edge to edge."],
        "masse": ["Each key head is about 6 cm long, 3 cm wide and 1.5 cm thick; the folded-out blade is about 4.5 cm "
                  "long; the small release button is about 8 mm across."],
        "oberflaeche": [SCHALE, TASTEN, "The folded-out blade is polished steel with crisp, freshly milled cuts that show "
                        "fine machining marks.", "The small release button is polished metal."],
    },
    "L05a": {
        "pruefen": "genau sechs Teile in einer Reihe, genau von oben; Bart gefräst; Tasten leer",
        "foto": ["Overhead flat-lay photograph: full-frame camera on a copy stand looking straight down, 60 mm macro lens "
                 "at f/8, ISO 200, so all six parts are equally sharp from end to end."],
        "masse": ["The shell halves are each about 6 cm long and 3 cm wide, the circuit board about 4 by 2.5 cm, the "
                  "coin cell 2 cm in diameter, the button pad about 3 by 2 cm, and the blade with its hinge block about "
                  "6 cm long."],
        "oberflaeche": ["The shell halves are black injection-moulded plastic with a fine satin texture outside and small "
                        "moulded ribs on the inside.",
                        "The circuit board is a real dark green board with small surface-mounted components and fine "
                        "copper traces.",
                        "The coin cell is plain stainless steel with a finely brushed surface.",
                        "The button pad is matte black silicone rubber.",
                        "The blade is polished steel with crisp, freshly milled cuts that show fine machining marks.",
                        EICHE],
    },
    "R10a": {
        "pruefen": ("Handy waagerecht über dem Schlüssel, Schlüssel auf dem Papier sichtbar, Bildschirm zeigt nur den "
                    "Schlüssel, kein Text; eine Hand"),
        "foto": ["Photograph: full-frame camera, 50 mm lens at f/8, ISO 200, about 70 cm from the phone, seen from "
                 "behind and above it, looking down at about 45 degrees, so that in the picture the key on the paper "
                 "shows just below the near edge of the phone and is not hidden by it.",
                 "At f/8 both the phone screen and the key below it are sharp, while the room behind falls out of "
                 "focus."],
        "masse": ["The smartphone is about 15 cm long and 7 cm wide; the flip key is about 10 cm long with its blade "
                  "folded out; the phone is held about 10 cm above the key; the sheet of paper is A4."],
        "oberflaeche": ["The phone has a slim satin metal frame and a glass screen with a faint natural reflection at "
                        "one edge.", SCHALE_RUECKEN, BART,
                        "The paper is matte white with a faint fibre texture; the table is light grey with a fine matte "
                        "finish."],
        "licht": ["The phone and the hand cast only a faint, soft shadow onto the paper, so the key stays clearly lit."],
        "haende": 1,
    },
    "L32a": {
        "pruefen": "alle Riegel nur aus dem Stulp an der Türkante; kein Zylinder im Stulp",
        "foto": ["Close-up photograph: full-frame camera, 50 mm lens at f/5.6, ISO 200, looking along the door edge from "
                 "slightly above as described.",
                 "Focus on the main lock in the middle of the faceplate; the upper and lower locking bolts grow "
                 "gradually softer with distance."],
        "masse": ["The faceplate is a strip about 2 cm wide running the full height of a 2 m door; the round locking "
                  "bolts are about 1.5 cm in diameter; the door leaf is about 7 cm thick."],
        "oberflaeche": ["The door is natural oak with visible grain in a warm satin finish.",
                        "The faceplate is brushed stainless steel with fine parallel brushing lines, fixed with plain "
                        "countersunk screws.",
                        "The latch, the square bolt and the round locking bolts are solid steel with a slight satin "
                        "sheen.",
                        "The hall behind has white matte walls and a light oak floor."],
    },
    "L36b": {
        "pruefen": "Panikstange kürzer als das Türblatt; keine Schilder oder Piktogramme",
        "foto": ["Photograph: full-frame camera, 50 mm lens at f/5.6, ISO 200, at the height of the push bar from a "
                 "three-quarter angle from the left as described.",
                 "Focus on the panic bar; the corridor and the window behind fall gradually out of focus."],
        "masse": ["The steel door is about 2 m high and 1 m wide; the panic bar is about 80 cm long and mounted at about "
                  "1 m height."],
        "oberflaeche": ["The door is powder-coated grey steel with a fine, even satin texture.",
                        "The panic bar is brushed stainless steel with fine parallel brushing lines and soft, elongated "
                        "highlights.",
                        "The walls are matte white paint; the light grey floor has a soft sheen."],
    },
    "R03a": {
        "pruefen": "Zollstock zusammengeklappt, flach auf dem Riegel; keine Zahlen; keine Hände",
        "foto": ["Close-up photograph: full-frame camera, 50 mm lens at f/5.6, ISO 200, at lock height from a "
                 "three-quarter angle as described.",
                 "Focus on the faceplate, the cylinder end and the folding rule; the hallway falls gradually out of "
                 "focus."],
        "masse": ["The folded folding rule is about 23 cm long and 1.6 cm wide; the faceplate is about 2 cm wide; the "
                  "cylinder protrudes only a few millimetres from the escutcheon; the dead bolt is about 2 cm wide."],
        "oberflaeche": ["The folding rule is light wood with a satin varnish and small metal joints; it carries only "
                        "black tick marks.",
                        "The faceplate and the dead bolt are brushed stainless steel.", ZYLINDER,
                        "The door is white lacquer with a smooth satin finish; the floor is light oak."],
    },
    "R05a": {
        "pruefen": "Schloss scharf, Schlüssel davor unscharf und flach auf der Schubladenkante; Prägung unlesbar",
        "foto": ["Macro close-up photograph: full-frame camera, 85 mm lens at f/4, ISO 200, from slightly above at "
                 "drawer height as described.",
                 "Focus exactly on the round lock in the drawer front; the key head in front of it lies outside the depth "
                 "of field and is clearly blurred."],
        "masse": ["The furniture key is about 4 cm long; the round lock is about 2 cm in diameter; the drawer front is "
                  "about 15 cm high."],
        "oberflaeche": ["The furniture key is nickel-plated with a soft metallic sheen.",
                        "The round lock has a nickel face with a cleanly cut keyway.", EICHE, PFLANZE],
    },
    "H01a-M": {
        "pruefen": LAGE + "; Tür nachtblau-anthrazit mit Edelstahlgriff; nur eine warme Lichtquelle",
        "foto": [FOTO_H, FOTO_H_MOBIL],
        "masse": ["The front door is about 2.1 m high and 1.1 m wide; the pull bar is about 1.2 m long; the planter is "
                  "about 70 cm high; the canopy is a thin concrete slab."],
        "oberflaeche": ["The door panel is smooth night-blue anthracite with a few fine grooves; the pull bar is brushed "
                        "stainless steel with soft highlights from the downlight.",
                        "The clinker bricks vary slightly in colour and surface, with fine light grey joints.",
                        "The canopy is smooth exposed concrete with fine pores; the floor slab is dark stone.",
                        "The render is a fine mineral plaster with subtle irregularities.",
                        "The ornamental grasses are real, soft and slightly irregular."],
    },
    "DE-H1-mobil": {
        "pruefen": LAGE + "; Schlüssel mit glatter Rückseite oben; Auto ohne Marke",
        "licht": ["The single warm light comes from outside the right edge of the frame, low, at about the height of "
                  "the pillar top, and its source is never visible; it grazes the top of the pillar and the two keys "
                  "and reaches the rear wheel, while the back wall and the roof of the carport above stay dark and "
                  "unlit."],
        "foto": [FOTO_H, FOTO_H_MOBIL],
        "masse": ["The stone pillar is about 1 m high and 40 cm wide; each key is a small hand-held object about 6 to "
                  "10 cm long lying flat on top of the pillar; the rear wheel of the car is about 65 cm in diameter."],
        "oberflaeche": [SCHALE_RUECKEN, BART, "The smart key fob is smooth black plastic with a soft satin sheen.",
                        "The pillar is dark natural stone with a finely honed surface and subtle natural variation.",
                        "The wheel is dark painted alloy with soft reflections, in a matte black tyre with a plain "
                        "sidewall."],
    },
    "DE-H2-mobil": {
        "pruefen": LAGE + "; zwei gleiche Türen, je ein Zylinder unter dem Drücker",
        "foto": [FOTO_H, FOTO_H_MOBIL],
        "masse": ["Each apartment door is about 2 m high and 90 cm wide; the lever handles are about 13 cm long at about "
                  "1.05 m height."],
        "oberflaeche": ["The door leaves have a smooth satin finish; the lever handles and cylinders are brushed steel "
                        "with soft highlights from the downlight.",
                        "The hallway walls are dark matte paint with a very fine texture."],
    },
    "DE-H3-mobil": {
        "pruefen": LAGE + "; drei Glastüren in die Tiefe, warmes Licht ganz hinten",
        "foto": [FOTO_H, FOTO_H_MOBIL],
        "masse": ["The office doors are about 2.1 m high; the corridor is about 2 m wide and about 3 m high."],
        "oberflaeche": ["The doors are glass in slim steel frames; the glass shows real, subtle reflections.",
                        "The walls and the ceiling are dark anthracite matte paint with a very fine texture; the floor "
                        "has a soft sheen."],
    },
    "DE-H4-mobil": {
        "pruefen": LAGE + "; Leser ohne Bildschirm, Text oder Logo",
        "licht": ["Here the single warm light source is only the small status light on the reader: a tiny warm point "
                  "of light on the otherwise dark, blank reader, while the glass door and the facade receive only the "
                  "cool blue-hour light."],
        "foto": [FOTO_H, FOTO_H_MOBIL],
        "masse": ["The glass entrance door is about 2.1 m high; the wall reader is about 15 cm high and 8 cm wide, "
                  "mounted beside the door at about 1.05 m."],
        "oberflaeche": ["The door is dark glass in a slim dark metal frame, with real, subtle reflections.",
                        "The wall reader is smooth dark plastic with one small warm status light.",
                        "The facade is a fine dark mineral render with subtle irregularities."],
    },
    "DE-H5-mobil": {
        "pruefen": LAGE + "; Tür steht einen Spalt offen, Licht fällt durch den Spalt auf der Drückerseite",
        "foto": [FOTO_H, FOTO_H_MOBIL],
        "masse": ["The wooden door is about 2 m high, 90 cm wide and about 4 cm thick; the lever handle is about 13 cm "
                  "long on an escutcheon plate about 24 cm long."],
        "oberflaeche": ["The heavy door is solid wood with fine natural grain in a dark satin finish.",
                        "The lever handle and the escutcheon plate are brushed steel."],
    },
    "B03a": {
        "pruefen": "nur Hände, je fünf Finger; Gerät ohne Symbole, Bildschirm dunkel; Tasten leer",
        "foto": ["Photograph: full-frame camera, 50 mm lens at f/4, ISO 200, from the front and slightly above as "
                 "described.",
                 "Focus on the key and the reading coil of the device; the hands stay sharp enough to look natural, and "
                 "the room behind falls out of focus."],
        "masse": ["The handheld programming device is about 20 cm long and 10 cm wide; each car key is about 10 cm long "
                  "with its blade folded out; the screwdriver is about 15 cm long."],
        "oberflaeche": ["The programming device is matte grey plastic with slightly rounded edges and a dark, blank "
                        "glass screen.", SCHALE, TASTEN, BART, EICHE,
                        "The screwdriver has a plain grey handle and a steel shaft."],
        "haende": 2,
    },
    "L27a": {
        "pruefen": "Schwenkriegel vor dem Schließblech; keine Prägung",
        "foto": ["Close-up photograph: full-frame camera, 85 mm lens at f/4, ISO 200, close to the gap between door edge "
                 "and frame at bolt height as described.",
                 "Focus on the hook bolt and the strike plate; the rest of the faceplate and the hallway fall gradually "
                 "out of focus."],
        "masse": ["The hook bolt is about 3 cm long and 1 cm thick; the faceplate is about 2 cm wide; the strike plate is "
                  "about 2.5 cm wide and 20 cm long."],
        "oberflaeche": ["The hook bolt and the faceplate are stainless steel with crisp machined edges and fine parallel "
                        "brushing lines.",
                        "The strike plate is solid steel with crisp punched edges and a satin finish.",
                        "The door and the frame are white lacquer with a smooth satin finish."],
    },
    "DE-02": {"pruefen": "nur Spannbacken, Rohling und Fräser, ohne Maschine; Zeichnung",
              "masse": ["The house key blank is about 6 cm long; the cutter wheel is about 6 cm in diameter; the clamp "
                        "jaws are a few centimetres wide."]},
    "DE-04": {"pruefen": "Block leer; Hausschlüssel, Autoschlüssel und Zylinder; Zeichnung",
              "masse": ["The notepad is about 15 by 10 cm; the pencil about 17 cm; the house key about 6 cm; the flip car "
                        "key about 10 cm with its blade folded out; the profile cylinder about 7 cm long."]},
    "DE-06": {"pruefen": "Zylinder liegend, Längsseite quer im Bild (leichte Schrägsicht von oben links wie bei allen "
                         "Zeichnungen ist richtig), Maßlinien ohne Zahlen; Zeichnung",
              "masse": ["The profile cylinder is about 7 cm long and 1.7 cm wide, with the cam in the middle; it lies with "
                        "its long side across the frame, so that the dimension lines run parallel to it, from the cam to "
                        "each end face."]},
    "DE-08": {"pruefen": "Lupe über einem Hausschlüssel, darunter leicht vergrößert; Zeichnung",
              "masse": ["The lens of the magnifying glass is about 7 cm across; the house key is about 6 cm long.",
                        "Only the part of the key seen through the lens appears slightly magnified, and only inside the "
                        "rim of the lens; outside the lens the key keeps its true size, and it stays one single key."]},
    "DE-T1": {
        "pruefen": "gleichmäßig dunkle Putzfläche ohne Kanten, Lichtflecken oder Vignette",
        "foto": ["Material photograph: full-frame camera on a tripod, 50 mm macro lens square to the wall, f/8, ISO 100; "
                 "the whole surface is evenly sharp."],
    },
    # ------------------------------------------------------------------ neu in Runde 5 (A-119)
    "L55a": {
        "pruefen": "Wandleser scharf an der Schlossseite; Drücker zur Bandseite; Milchglas ohne Muster; keine Schilder, "
                   "keine Personen",
        "foto": ["Photograph: full-frame camera, 50 mm lens at f/5.6, ISO 200, about three metres from the door at eye "
                 "level, slightly from the left as described.",
                 "Focus on the wall reader and the door; the bench in front stays sharp and the corridor behind falls "
                 "gradually out of focus."],
        "masse": ["The door is about 2.1 m high and 1 m wide; the frosted glass strip is about 15 cm wide; the wall reader "
                  "is about 15 cm high and 8 cm wide, mounted at handle height, about 1.05 m above the floor; the lever "
                  "handle is about 13 cm long; the bench is about 45 cm high."],
        "oberflaeche": ["The wall reader is smooth white plastic with a dark, glossy reading field.",
                        "The lever handle is brushed stainless steel with soft elongated highlights.",
                        EICHE,
                        "The frosted glass is evenly matte and softly translucent.",
                        "The folded towels are soft white cotton terry with a fine looped texture.",
                        "The light stone tiles have a fine natural grain and a soft matte sheen.", WAND],
    },
    "L56a": {
        "pruefen": "elektronischer Beschlag am Türblatt, Lesefeld über dem Drücker, Drücker zur Bandseite; kein Wandleser; "
                   "keine Schilder, Betten oder Personen",
        "foto": ["Photograph: full-frame camera, 50 mm lens at f/5.6, ISO 200, about three metres from the door at eye "
                 "level, slightly from the left as described.",
                 "Focus on the door fitting and the door; the corridor behind falls gradually out of focus."],
        "masse": ["The door is about 2.1 m high and 1 m wide; the door fitting plate is about 28 cm high and 5 cm wide, "
                  "with the lever handle about 1.05 m above the floor; the lever handle is about 13 cm long; the "
                  "handrail runs at about 90 cm height."],
        "oberflaeche": ["The door fitting is brushed stainless steel with fine parallel brushing lines; its reading field is "
                        "dark, smooth and slightly glossy.",
                        "The lever handle is brushed stainless steel with soft elongated highlights.",
                        LACK_WEISS, EICHE,
                        "The pale grey floor has a soft sheen.", WAND],
    },
    "L57a": {
        "pruefen": "Wandleser scharf an der Schlossseite; Drücker zur Bandseite, Zylinder darunter; Tür ohne Schilder und "
                   "Warnaufkleber; keine Personen",
        "foto": ["Photograph: full-frame camera, 50 mm lens at f/5.6, ISO 200, about three metres from the door at eye "
                 "level, slightly from the left as described.",
                 "Focus on the wall reader and the steel door; the corridor behind falls gradually out of focus."],
        "masse": ["The steel door is about 2.1 m high and 1 m wide; the wall reader is about 12 cm high and 8 cm wide, "
                  "mounted at handle height, about 1.05 m above the floor; the lever handle is about 13 cm long; the "
                  "profile cylinder face is about 3 cm tall."],
        "oberflaeche": ["The steel door is powder-coated light grey with a fine, even satin texture.",
                        "The wall reader is dark grey matte plastic with a black, slightly glossy reading field.",
                        "The lever handle is brushed stainless steel with soft elongated highlights.",
                        "The profile cylinder has a satin nickel finish with soft metallic reflections and a cleanly cut "
                        "keyway.",
                        "The pale grey floor has a soft sheen.", WAND],
    },
    "L58a": {
        "pruefen": "Rolltor geschlossen, Stahltür rechts daneben, Wandleser dazwischen und scharf; Drücker zur Bandseite; "
                   "keine Schilder, Markierungen, Fahrzeuge oder Personen",
        "foto": ["Photograph: full-frame camera, 50 mm lens at f/5.6, ISO 200, about six metres from the back wall at eye "
                 "level, slightly from the left as described.",
                 "Focus on the wall reader and the personnel door; the roller shutter door in the same plane is equally "
                 "sharp, and the floor in the foreground falls gently out of focus."],
        "masse": ["The roller shutter door is about 4 m wide and 4 m high; the personnel door is about 2.1 m high and 1 m "
                  "wide; the wall reader is about 12 cm high and 8 cm wide, mounted at handle height, about 1.05 m above "
                  "the floor; the lever handle is about 13 cm long."],
        "oberflaeche": ["The roller shutter door is light grey coated steel with fine horizontal slats and a soft satin "
                        "sheen.",
                        "The personnel door is powder-coated light grey steel with a fine, even satin texture.",
                        "The wall reader is dark grey matte plastic with a black, slightly glossy reading field.",
                        "The lever handle is brushed stainless steel with soft elongated highlights.",
                        "The light grey concrete floor is smooth, with a fine natural texture and a soft sheen.", WAND],
    },
}

# Gemeinsame Sätze der vier neuen Motive (aus L24a: Leser ohne Zeichen; neu: kein echtes Gebäude).
LESER_LEER = ("Reader faces, keypads and displays stay blank and dark: no ring symbols, no icons, no characters, no status "
              "pictograms.")
LESER_PRUEFEN = "Show a brand-neutral wall reader, with no illuminated display showing characters."


def erfunden(gebaeude: str) -> str:
    return (f"The interior is a generic, invented space that does not resemble any real, identifiable {gebaeude}; "
            "there are no people and no recognizable faces, not even in reflections.")


NEU_MOTIV: dict[str, dict[str, list[str]]] = {
    "L55a": {
        "scene": [
            "A calm, bright corridor in the wellness area of a hotel, with a light stone-tile floor and warm white walls, "
            "seen at eye level from slightly to the left.",
            "In the centre stands a single light oak door with a narrow vertical strip of plain frosted glass and a "
            "brushed stainless-steel lever handle; beside it, on the wall on the latch side at door handle height, hangs "
            "a slim white wall reader with a dark reading field, razor-sharp in focus.",
            "In front of the wall next to the door stands a low oak bench with a neat stack of folded white towels; the "
            "corridor behind falls into soft blur, with daylight from a window on the left.",
            "There are no people and no signs, pictograms, room numbers or notices anywhere.",
        ],
        "critical_details": [
            "The lever handle sits near the latch edge of the door and points toward the hinge side; the wall reader "
            "hangs on the wall beside the latch edge, not on the hinge side.",
            "The frosted glass strip is plain and even, with no pattern, etching, lettering or symbol.",
            erfunden("hotel"),
        ],
        "must_show": [
            "a calm, bright hotel wellness corridor with a light stone-tile floor and warm white walls, seen at eye level "
            "from slightly to the left",
            "one single light oak door in the centre with a narrow vertical strip of plain frosted glass and a brushed "
            "stainless-steel lever handle",
            "beside it on the latch side, at door handle height, a slim white wall reader with a dark reading field, "
            "razor-sharp in focus",
            "a low oak bench with folded white towels in front of the wall, and the corridor behind in soft blur with "
            "daylight from a window on the left",
        ],
        "checkpoints": [
            "Show no signs, pictograms, room numbers, notices or stickers anywhere.",
            "Show no people.",
            LESER_PRUEFEN,
        ],
        "extra_safeguards": [LESER_LEER],
    },
    "L56a": {
        "scene": [
            "A bright, quiet corridor in a care home with a pale grey floor, white walls and a light oak handrail running "
            "along the wall at hip height, seen at eye level from slightly to the left.",
            "In the centre is a single white room door with a slim stainless-steel electronic door fitting: a narrow "
            "upright plate on the door leaf with a dark reading field above the lever handle, razor-sharp in focus.",
            "The corridor behind falls into soft blur, with daylight from a window on the left.",
            "There are no beds, no wheelchairs, no medical equipment, no people and no signs, pictograms, room numbers "
            "or notices anywhere.",
        ],
        "critical_details": [
            "The electronic door fitting is one narrow, upright stainless-steel plate on the door leaf near the latch "
            "edge; the dark reading field sits on the plate above the lever handle, and the lever points toward the "
            "hinge side of the door.",
            "There is no separate reader on the wall: the reading field on the door fitting is the only reader in the "
            "picture.",
            erfunden("clinic or care home"),
        ],
        "must_show": [
            "a bright, quiet care home corridor with a pale grey floor, white walls and a light oak handrail at hip "
            "height, seen at eye level from slightly to the left",
            "one single white room door in the centre",
            "a slim stainless-steel electronic door fitting on the door leaf: a narrow upright plate with a dark reading "
            "field above the lever handle, razor-sharp in focus",
            "the corridor behind in soft blur with daylight from a window on the left",
        ],
        "checkpoints": [
            "Show no signs, pictograms, room numbers, name plates, notices or stickers.",
            "Show no people, no beds, no wheelchairs and no medical equipment.",
            "Show a brand-neutral door fitting, with no illuminated display showing characters.",
        ],
        "extra_safeguards": [LESER_LEER],
    },
    "L57a": {
        "scene": [
            "A quiet, bright corridor in an administration building with a pale grey floor and white walls, seen at eye "
            "level from slightly to the left.",
            "In the centre is a single light grey steel door to a technical room, with a brushed stainless-steel lever "
            "handle and a profile cylinder below it; beside it, on the wall on the latch side at door handle height, "
            "hangs a compact dark grey wall reader with a black reading field, razor-sharp in focus.",
            "The corridor behind falls into soft blur, with daylight from a window on the left.",
            "There are no people and no signs, pictograms, room numbers, warning labels or notices anywhere.",
        ],
        "critical_details": [
            "The lever handle sits near the latch edge and points toward the hinge side of the door; the profile "
            "cylinder sits directly below the lever handle; the wall reader hangs beside the latch edge.",
            "The steel door is plain and flat, with a steel frame and no vision panel, no ventilation grille and no "
            "stickers.",
            erfunden("public building"),
        ],
        "must_show": [
            "a quiet, bright administration corridor with a pale grey floor and white walls, seen at eye level from "
            "slightly to the left",
            "one single light grey steel door in the centre with a brushed stainless-steel lever handle and a profile "
            "cylinder below it",
            "beside it on the latch side, at door handle height, a compact dark grey wall reader with a black reading "
            "field, razor-sharp in focus",
            "the corridor behind in soft blur with daylight from a window on the left",
        ],
        "checkpoints": [
            "Show no signs, pictograms, warning labels, room numbers, notices or stickers.",
            "Show no people.",
            LESER_PRUEFEN,
        ],
        "extra_safeguards": [LESER_LEER],
    },
    "L58a": {
        "scene": [
            "A bright, tidy warehouse hall with a light grey concrete floor and white walls, seen at eye level from "
            "slightly to the left.",
            "On the back wall are a closed light grey roller shutter door with fine horizontal slats and, to its right, "
            "a single light grey steel personnel door with a brushed stainless-steel lever handle; on the wall between "
            "them, at door handle height, hangs a compact dark grey wall reader with a black reading field, razor-sharp "
            "in focus.",
            "The hall is empty and tidy, with daylight from high windows on the left.",
            "There are no people, no vehicles, no forklifts and no signs, pictograms, floor markings, warning stripes or "
            "notices anywhere.",
        ],
        "critical_details": [
            "The personnel door is hinged on its right side: its lever handle sits near the left edge and points to the "
            "right, toward the hinges, and the wall reader hangs to the left of it, between the personnel door and the "
            "roller shutter door.",
            "The roller shutter door is fully closed, with plain horizontal slats and no window strip, handle or "
            "lettering.",
            erfunden("company building"),
        ],
        "must_show": [
            "a bright, tidy warehouse hall with a light grey concrete floor and white walls, seen at eye level from "
            "slightly to the left",
            "a closed light grey roller shutter door with fine horizontal slats on the back wall",
            "to its right a single light grey steel personnel door with a brushed stainless-steel lever handle",
            "between the two doors, at door handle height, a compact dark grey wall reader with a black reading field, "
            "razor-sharp in focus",
            "daylight from high windows on the left",
        ],
        "checkpoints": [
            "Show no signs, pictograms, floor markings, warning stripes, notices or stickers.",
            "Show no people, no vehicles and no forklifts.",
            LESER_PRUEFEN,
        ],
        "extra_safeguards": [LESER_LEER],
    },
}

# Katalog- und Auftragsdaten der neuen Zeilen (Deutsch). Alt-Text sachlich, ohne Herkunftszusatz.
NEU_META: dict[str, dict[str, str]] = {
    "L55a": {"bild_id": "L55", "titel": "Hoteltür zum Wellnessbereich mit Wandleser",
             "datei": "sm24-l55-zutritt-hotel-wellness.webp",
             "alt": "Holztür mit Milchglasstreifen im Wellnessbereich eines Hotels, daneben ein Wandleser und eine Bank "
                    "mit Handtüchern, ohne Personen",
             "stelle": "zutritt-hotels", "seite": "/elektronische-zutrittsloesungen/hotels"},
    "L56a": {"bild_id": "L56", "titel": "Pflegeflur mit elektronischem Türbeschlag",
             "datei": "sm24-l56-zutritt-pflege-tuer.webp",
             "alt": "Weiße Zimmertür mit elektronischem Türbeschlag in einem hellen Pflegeflur mit Handlauf, ohne Personen",
             "stelle": "zutritt-klinik", "seite": "/elektronische-zutrittsloesungen/klinik-und-pflege"},
    "L57a": {"bild_id": "L57", "titel": "Stahltür zum Technikraum mit Wandleser",
             "datei": "sm24-l57-zutritt-verwaltung-technikraum.webp",
             "alt": "Hellgraue Stahltür zu einem Technikraum mit Wandleser daneben in einem ruhigen Verwaltungsflur, ohne "
                    "Personen",
             "stelle": "zutritt-behoerden", "seite": "/elektronische-zutrittsloesungen/behoerden-und-verwaltung"},
    "L58a": {"bild_id": "L58", "titel": "Hallentür und Rolltor mit Wandleser",
             "datei": "sm24-l58-zutritt-gewerbe-halle.webp",
             "alt": "Stahltür und geschlossenes Rolltor in einer hellen Halle, dazwischen ein Wandleser, ohne Personen",
             "stelle": "zutritt-gewerbe", "seite": "/elektronische-zutrittsloesungen/gewerbe-und-betriebe"},
}
NEU_ORDNER = "src/bilder/leistungen/"
NEU_LOS = "R5-NEU"
NEU_PRIORITAET = "P3"
NEU_FORMAT = "4:3"

# Ziel im Code je Zeile (Bildinventur vom 8.12.2026 mit den Korrekturen der Lückenprüfung).
ZIEL5: dict[str, str] = {
    "DE-H1": "/autoschluessel, Kopf: autoschluessel/page.tsx:322 (PageHeader bildId DE-H1); kein Code nötig",
    "DE-H1-mobil": "/autoschluessel, Kopf unter 768 px (HeroBild mobil); einlesbar nur mit dem Desktop-Master DE-H1",
    "H01a-M": "/, Startseitenkopf: components/start/start-hero.tsx:56 (bildId H01, mobil); kein Code nötig",
    "DE-H2-mobil": "/gleichschliessende-zylinder, Kopf unter 768 px (page.tsx:141); kein Code nötig",
    "DE-H3-mobil": "/schliessanlagen, Kopf unter 768 px (page.tsx:238); kein Code nötig",
    "DE-H4-mobil": "/elektronische-zutrittsloesungen, Kopf unter 768 px (page.tsx:310); kein Code nötig",
    "DE-H5-mobil": "/tuer-und-schliesstechnik, Kopf unter 768 px (page.tsx:168); kein Code nötig",
    "A04a": "/, Aufgaben-Kachel Schließanlage: lib/start/aufgaben.ts:21 (bildId A04); kein Code nötig",
    "L32a": "Kachel /tuer-und-schliesstechnik (page.tsx:45) und Kopf /tuer-und-schliesstechnik/mehrfachverriegelungen "
            "([slug]/page.tsx:44); kein Code nötig",
    "L36b": "Kachel /tuer-und-schliesstechnik (page.tsx:45) und Kopf /tuer-und-schliesstechnik/panik-und-fluchttuertechnik "
            "([slug]/page.tsx:44); kein Code nötig",
    "R03a": "Ratgeber zylinder-richtig-ausmessen (lib/ratgeber-bilder.ts): Karten auf / und /ratgeber, Kopf der "
            "Ratgeberseite; kein Code nötig",
    "R05a": "Ratgeber schluesselcode-finden (lib/ratgeber-bilder.ts): Karte /ratgeber, Kopf der Ratgeberseite; kein Code "
            "nötig",
    "R10a": "Tutorial autoschluessel-richtig-fotografieren (lib/ratgeber-bilder.ts): /tutorials, Tutorial-Kopf, "
            "Ratgeberkarten auf /autoschluessel/kopieren, /nachmachen, /schluesselbart-fraesen; kein Code nötig",
    "F01a": "/, Fahrzeugklassen-Kachel (page.tsx:89-96, bildId F01); kein Code nötig",
    "F02a": "/ und /autoschluessel, Fahrzeugklassen (page.tsx:89-96, autoschluessel/page.tsx:217); kein Code nötig",
    "K17a": "/autoschluessel, Schlüsselarten (autoschluessel/page.tsx:213); im Anfrage-Assistenten erst nach einem "
            "Codepunkt",
    "L05a": "/autoschluessel, Bildrahmen Aufbau (page.tsx:450, 3/2); auf /autoschluessel/funkschluessel erst nach einem "
            "Codepunkt (page.tsx:24-35 und :92)",
    "DE-06": "Codepunkt: kleine Zeichnung neben dem Messhilfe-Text auf /gleichschliessende-zylinder, /bks-pz-88, "
             "/abus-magtec; die Messfigur mit Maß A/B bleibt (A-092-41)",
    "DE-02": "Codepunkt: /schluessel-einschicken, Reihe data-einsendeweg zwischen DE-01 und DE-03 (page.tsx:211-218); "
             "zweiter Ort /schluessel-nach-vorlage",
    "DE-04": "Codepunkt: nur /beratung (heller Arbeitskopf), nicht im dunklen Beratungsband",
    "DE-08": "Codepunkt: Null-Treffer-Box auf /suche (suche/page.tsx:140-155) und ArtikelLeer "
             "(artikel/artikel-ansicht.tsx:95-114)",
    "B03a": "Codepunkt: heller Abschnitt auf /partner-werden, nicht im dunklen Kopf (A-092-33)",
    "DE-T1": "Sonderweg per Denkprotokoll: statischer Import mit leerem Alt-Text in AbschlussBand und BandDunkel (das "
             "Register nimmt DE-T1 ohne Alt-Text nicht auf); nachrangig",
    "L27a": "kein Einbauort: Kopf /tuer-und-schliesstechnik ist DE-H5; nur erzeugen, wenn ein Abschnittsplatz entschieden ist",
}
for _aid, _m in NEU_META.items():
    ZIEL5[_aid] = (f"Codepunkt: Bildstelle {_m['stelle']} auf {_m['seite']}, Abschnitt „Welche Bereiche wir betrachten“ "
                   "(components/zutritt/objekt-seite.tsx:114); Rückfall hinter dem Inhaberfoto")

# Sonderpflege für die Motive mit den meisten Ausschüssen in Runde 3: (Befund, worauf achten, Korrektur)
SONDERPFLEGE: dict[str, tuple[str, str, str]] = {
    "DE-H1": ("4 Ausschüsse",
              "Linke 55 bis 60 % sehr dunkel und leer, ohne Licht; Auto ohne Marke und Kennzeichen; Schlüssel liegen mit "
              "glatter Rückseite oben. Format 16:9 oder 21:9.",
              "TASTEN, SCHRIFT, BART, AUFLAGE, PERSON. Licht in der linken Zone oder Marke erkennbar: zweiter Versuch. "
              "LAGE gilt nur für DE-H1-mobil."),
    "R03a": ("11 Ausschüsse, das schwierigste Motiv",
             "Zollstock zusammengeklappt, flach und quer auf dem ausgefahrenen Riegel; nur Striche, keine Zahlen; keine "
             "Hände.",
             "SCHRIFT gegen Ziffern auf dem Zollstock, AUFLAGE wenn er schwebt oder steht, PERSON. Zollstock aufgeklappt "
             "oder Riegel fehlt: zweiter Versuch."),
    "F01a": ("9 Ausschüsse",
             "Reines Weiß bis an alle Ränder, nur der weiche Schatten direkt unter dem Auto; keine Marke, Front ohne Logo, "
             "Kennzeichenfeld leer. Nie in K3.",
             "WEISS mit dem Schattensatz, SCHRIFT, PERSON. Auto erinnert an ein echtes Modell: zweiter Versuch."),
    "F02a": ("5 Ausschüsse",
             "Reines Weiß wie bei F01a; das Motorrad lehnt leicht nach links auf dem Seitenständer; Tank und Verkleidung "
             "ohne Schrift. Nie in K3.",
             "WEISS mit dem Schattensatz, SCHRIFT, PERSON. Marke erkennbar: zweiter Versuch."),
    "K17a": ("10 Versuche, alle Ausschuss",
             "Zweimal derselbe Schlüssel, links zu, rechts auf; Tasten leer, Bart gefräst; Freisteller ohne Schatten auf "
             "reinem Weiß. Nie in K3. Der Prompt nennt Spiegelungen von Studiolicht im Metall; ist das Licht selbst im "
             "Bild, gilt WEISS.",
             "TASTEN, BART, WEISS, SCHRIFT, PERSON. Zwei verschiedene Schlüssel: zweiter Versuch."),
    "L05a": ("4 Ausschüsse",
             "Genau sechs Teile in einer Reihe, genau von oben, die Werkbank füllt das Bild; Bart gefräst, Tasten leer. "
             "Beim Einlesen wird 4:3 auf 3:2 beschnitten (oben und unten je etwa 6 %).",
             "TASTEN, BART, AUFLAGE, SCHRIFT, PERSON. Falsche Anzahl oder Schrägsicht: zweiter Versuch. LAGE gilt hier "
             "nicht, nur für Mobil-Köpfe."),
}

# Runde-3-Kandidaten aus der Empfehlung der Bildinventur, im Eingang nur angesehen (nichts verschoben).
RUNDE3_KANDIDATEN: list[dict[str, str]] = [
    {"kandidat": "L20na", "bild_id": "L20", "befund": "vorhanden, nur einlesen",
     "datei": "Gemini_Generated_Image_h9sdiqh9sdiqh9sd.jpeg", "sha256_12": "4874999b1cc5", "masse": "2752 x 1536",
     "sicht": "fünf Profil-Doppelzylinder nebeneinander auf einem hellen Holztisch, davor ein Schlüssel mit leerem grauem "
              "Anhänger; heller Raum im Hintergrund unscharf",
     "folge": "L20a wird nicht neu erzeugt. Einlesen erst, wenn ein Einbauort entschieden ist (Kopf /schliessanlagen ist "
              "DE-H3). Der Katalog-Alt-Text beschreibt einen Schließplan, den das Bild nicht zeigt: vor dem Einlesen "
              "anpassen. Bei der Sichtprüfung die Schlüsselkanäle ansehen.",
     "alt_vorschlag": "Fünf Profil-Doppelzylinder nebeneinander auf einem hellen Holztisch, davor ein Schlüssel mit "
                      "leerem Anhänger"},
    {"kandidat": "A04c", "bild_id": "A04", "befund": "vorhanden, passt nicht",
     "datei": "Gemini_Generated_Image_u854jmu854jmu854.jpeg", "sha256_12": "cd836447011c", "masse": "2048 x 2048",
     "sicht": "Render statt Zeichnung, der Schlüsselring steht aufrecht; auch die übrigen A04-Dateien im Eingang sind "
              "Renders",
     "folge": "A04a wird als Zeichnung neu erzeugt (A-113: die Aufgaben-Kacheln A01 bis A06 sind gezeichnet)."},
    {"kandidat": "L27c", "bild_id": "L27", "befund": "nicht gefunden", "datei": "", "sha256_12": "", "masse": "",
     "sicht": "unter den nicht eingelesenen 4:3-Bildern im Eingang ist kein Schwenkriegel am Schließblech",
     "folge": "L27a bleibt in Teil 5."},
    {"kandidat": "R05b", "bild_id": "R05", "befund": "nicht eindeutig gefunden",
     "datei": "Gemini_Generated_Image_is18xwis18xwis18.jpeg", "sha256_12": "cee36432ac4c", "masse": "2752 x 1536",
     "sicht": "nächster Kandidat zeigt einen Schlüssel im Schloss, aber keine Schublade",
     "folge": "R05a wird neu erzeugt."},
]

# Bewusst nicht beauftragt, mit Grund.
NICHT_BEAUFTRAGT: list[tuple[str, str]] = [
    ("H04 bis H10 (Köpfe weiterer Themenwelten)",
     "A-092-33: Im dunklen Kopf steht nur die Hero-Familie DE-H1 bis DE-H5; Sicherheitstechnik, Service und Termin, "
     "Partner werden, Shop, Standorte, BKS PZ 88 und ABUS Magtec behalten die ruhige dunkle Fläche. Neue Kopf-IDs erst "
     "nach einem neuen A-Eintrag."),
    ("H02 und H03 als Übergangskopf oder mobil", "Reserve nach D-HERO; beide haben keine Bildstelle."),
    ("E01 bis E08 und alle Inhaberfotos",
     "Eingang, Anfahrt, Produktfotos E03 und E04, Marken- und Modellseiten E08, Tutorial-Schritte E07 und die "
     "Beispielfotos auf /schluessel-nach-vorlage: nur echte Fotos des Inhabers (R4, R7, R12). E-IDs nimmt "
     "bilder-einlesen.mjs nicht an."),
    ("DE-06 als Ersatz der Messfigur",
     "Die Messfigur bleibt Funktionszeichnung mit Maß A/B (A-092-41). DE-06 kommt nur als kleine Zeichnung daneben."),
    ("DE-11 und höher für Info-Symbole",
     "Info-Symbole zeigen bewusst ein Fach-Icon (E7-L-42); ein Auftrag erst nach Entscheid des Orchestrators."),
    ("K15, K16, K18, K19, K20, L13 und K01 an neuen Stellen",
     "Die Bilder liegen im Register; es fehlen nur Codepunkte (Assistent, Warenkorb, Startseite)."),
    ("K20 und K21 neu", "Beide sind live; neu nur, wenn der Inhaber das bei MA-73 so entscheidet."),
    ("Codelinien- und Artikelbilder",
     "Produktfotos kommen vom Inhaber beim Livegang mit Datenbank; Kategoriebilder stehen nie in Produktkarten "
     "(lib/shop/kategorie-bild.ts)."),
    ("B02, B05, H02, H03 und L19 (im Register, unbenutzt)",
     "Kein neues Bild nötig; B02 erst nach Freigabe F-15-7."),
    ("L20a", "Der Runde-3-Kandidat L20na liegt im Eingang: einlesen statt neu erzeugen."),
    ("Geliefert laut A-116", "L06, L08, L24, L29, L52, R07, DE-01, DE-03, DE-05, DE-07 und DE-10."),
    ("Varianten b und c", "Je Bildstelle genügt ein Auftrag."),
]

# ---------------------------------------------------------------------------------------------- Umbau eines Prompts

FAMILIEN = [
    ("Refined hand-drawn catalogue product illustration", "Z"),
    ("Photorealistic e-commerce packshot", "K"),
    ("Photorealistic close-up product photo in its place of use", "S"),
    ("Photorealistic architectural photograph at blue hour", "H"),
    ("Photorealistic studio photograph of a generic, unbranded vehicle", "F"),
    ("Photorealistic material photograph", "T"),
]

REIHENFOLGE = ["image_type", "scene", "critical_details", "camera", "photography", "true_scale", "composition",
               "lighting", "light_behaviour", "materials", "surface_detail", "background", "colour_palette", "people",
               "hands_detail", "hardware_rules", "realism_and_quality", "authenticity", "drawing_precision", "must_show",
               "checkpoints", "strictly_forbidden", "avoid", "extra_safeguards", "output"]
NEUE_FELDER = {"photography", "true_scale", "light_behaviour", "surface_detail", "hands_detail", "authenticity",
               "drawing_precision"}
# Wörter, die in neuen Feldern nicht vorkommen dürfen: Lichttechnik lockt sie ins Bild (KL-6), Reizwörter kippen in
# den Render-Look.
VERBOTEN = re.compile(r"softbox|strip ?light|light panel|reflector|tripod in|hyper|8k|4k|masterpiece|award|octane|"
                      r"unreal|cinematic", re.I)


def familie(gp: dict) -> str:
    for anfang, f in FAMILIEN:
        if gp["image_type"].startswith(anfang):
            return f
    raise SystemExit(f"unbekannte Bildfamilie: {gp['image_type'][:80]}")


def umbau(aid: str, gp: dict) -> tuple[dict, str]:
    f = familie(gp)
    d = DATEN[aid]
    neu: dict = {}
    if f == "Z":
        neu["true_scale"] = d["masse"]
        neu["drawing_precision"] = [ZEICHNEN]
    else:
        neu["photography"] = d["foto"]
        if d.get("masse"):
            neu["true_scale"] = d["masse"]
        if f in LICHT:
            neu["light_behaviour"] = [LICHT[f]] + d.get("licht", [])
        if d.get("oberflaeche"):
            neu["surface_detail"] = d["oberflaeche"]
        if d.get("haende"):
            neu["hands_detail"] = HAENDE[d["haende"]]
        neu["authenticity"] = [ECHT[f]]
    alt = dict(gp)
    if aid in CAMERA_ERSATZ:
        alt["camera"] = CAMERA_ERSATZ[aid]
    aus: dict = {}
    for k in REIHENFOLGE:
        if k == "output":
            for rest in alt:
                if rest not in REIHENFOLGE:
                    aus[rest] = alt[rest]
        if k in neu:
            aus[k] = neu[k]
        elif k in alt:
            aus[k] = alt[k]
    for k in neu:
        text = json.dumps(neu[k], ensure_ascii=False)
        if any(ord(c) > 127 for c in text):
            raise SystemExit(f"{aid}: Nicht-ASCII im neuen Feld {k}")
        if VERBOTEN.search(text):
            raise SystemExit(f"{aid}: verbotenes Wort im neuen Feld {k}: {VERBOTEN.search(text).group(0)}")
    return aus, f

def generator():
    spec = importlib.util.spec_from_file_location("gemini_json", HIER / "gemini_json.py")
    mod = importlib.util.module_from_spec(spec)
    alt = sys.argv
    sys.argv = [str(HIER / "gemini_json.py")]
    try:
        spec.loader.exec_module(mod)
    finally:
        sys.argv = alt
    return mod


def weissgrund(bid: str) -> bool:
    return bool(re.fullmatch(r"[KF]\d\d|A\d\d|DE-(?:0[1-9]|10)", bid))


# ---------------------------------------------------------------------------------------------- Neue reine Funktionen

AUSGABE = {
    "1:1": ("square", "Square image, aspect ratio 1:1."),
    "4:3": ("landscape", "Landscape image, aspect ratio 4:3."),
    "3:2": ("landscape", "Landscape image, aspect ratio 3:2."),
    "16:9": ("landscape", "Landscape image, aspect ratio 16:9."),
    "21:9": ("landscape", "Wide panoramic landscape image, aspect ratio 21:9."),
    "9:16": ("portrait", "Vertical portrait image, aspect ratio 9:16."),
}
# Lichtquellen, die in einer neuen Szene nicht genannt werden (sie erschienen sonst im Bild, KL-6).
LICHTQUELLE = re.compile(r"\b(?:lamps?|spot ?lights?|downlights?|leds?|bulbs?|flash(?:light)?|ceiling lights?|"
                         r"light fixtures?|luminaires?|lanterns?)\b", re.I)
KOPF = ["los", "nr_im_los", "auftrag_id", "stil", "akzent", "prompt_ref", "prompt_datei", "seitenverhaeltnis_soll",
        "bild_id", "variante", "titel", "prioritaet", "datei_final", "ordner_final", "alt_text", "hinweis"]
AKZENT_ZEICHNUNG = "ORANGE"  # wie bilder-einlesen.mjs (A-094)


def id_gueltig(bid: str) -> bool:
    """Wie idAusText in bilder-einlesen.mjs: nur diese Bild-IDs lassen sich einlesen."""
    return bool(ID_REGEL.match(bid or ""))


def output_block(verh: str) -> dict:
    """Feld output einer Szene im Wortlaut der Runde 4."""
    if verh not in AUSGABE:
        raise ValueError(f"Seitenverhältnis {verh} ohne Ausgabesatz")
    richtung, satz = AUSGABE[verh]
    return {"aspect_ratio": verh, "orientation": richtung, "number_of_images": 1, "sentence": satz}


def neues_motiv(vorlage: dict, motiv: dict, verh: str) -> dict:
    """Familienblöcke der Vorlage wörtlich, Motivfelder und Format neu; fremde oder fehlende Motivfelder sind Fehler."""
    fremd = sorted(set(motiv) - set(MOTIV_FELDER))
    fehlt = sorted(set(MOTIV_FELDER) - set(motiv))
    if fremd or fehlt:
        raise ValueError(f"Motivfelder falsch: fremd {fremd}, fehlt {fehlt}")
    gp = copy.deepcopy(vorlage)
    for k in MOTIV_FELDER:
        gp[k] = list(motiv[k])
    gp["output"] = output_block(verh)
    return gp


def neuer_auftrag(aid: str, meta: dict, korrekturen: list[str]) -> dict:
    """Auftragsdaten einer neuen Zeile in der Form von gemini-json/auftraege/<ID>.json (Feld auftrag)."""
    return {
        "auftrag_id": aid,
        "bild_id": meta["bild_id"],
        "variante": aid[len(meta["bild_id"]):] or "a",
        "fassung": "desktop",
        "titel": meta["titel"],
        "prioritaet": NEU_PRIORITAET,
        "ziel": f"Bildstelle `{meta['stelle']}` (Objektseite {meta['seite']}; Rückfall hinter dem Inhaberfoto, Einbau "
                "ist ein Codepunkt)",
        "seitenverhaeltnis_erzeugen": NEU_FORMAT,
        "datei_final": NEU_ORDNER + meta["datei"],
        "lieferdatei": f"{aid}.png",
        "alt_text": meta["alt"],
        "korrektur_erlaubt": list(korrekturen),
    }


def felder(prompt: str) -> list[str]:
    """Feldnamen eines Einzeilers in ihrer Reihenfolge."""
    return list(json.loads(prompt[len(PRAEFIX):]))


def prompt_pruefen(aid: str, prompt: str, verh: str, neu: bool) -> list[str]:
    """Formprüfung eines Einzeilers. Neue Zeilen zusätzlich: keine Reizwörter, keine Lichtquellen."""
    p: list[str] = []
    if not prompt.startswith(PRAEFIX):
        p.append(f"{aid}: Präfix fehlt")
    if "\n" in prompt or "\r" in prompt:
        p.append(f"{aid}: kein Einzeiler")
    if not prompt.endswith("}"):
        p.append(f"{aid}: endet nicht mit }}")
    nicht = "".join(sorted({c for c in prompt if ord(c) > 127}))
    if nicht:
        p.append(f"{aid}: Nicht-ASCII im Prompt: {nicht}")
    try:
        spec = json.loads(prompt[len(PRAEFIX):]) if prompt.startswith(PRAEFIX) else None
    except ValueError as e:
        return p + [f"{aid}: JSON ungültig ({e})"]
    if not isinstance(spec, dict):
        return p + [f"{aid}: kein JSON-Objekt"]
    if (spec.get("output") or {}).get("aspect_ratio") != verh:
        p.append(f"{aid}: output.aspect_ratio ist nicht {verh}")
    if neu:
        for name, rx in (("Reizwort oder Lichttechnik", VERBOTEN), ("Lichtquelle", LICHTQUELLE)):
            m = rx.search(prompt)
            if m:
                p.append(f"{aid}: {name} im Prompt: {m.group(0)}")
    return p


def alt_bereinigen(text: str) -> str:
    """Wie altBereinigen in bilder-einlesen.mjs."""
    t = (text or "").strip()
    teile = [re.match(r"^(Zeichnung|Render)(?: ([A-ZÄÖÜ]+))?: (.+)$", x, re.S) for x in t.split(" · ")]
    if len(teile) > 1 and all(teile):
        zeichnungen = [m for m in teile if m.group(1) == "Zeichnung"]
        wahl = (next((m for m in zeichnungen if m.group(2) == AKZENT_ZEICHNUNG), None)
                or next((m for m in zeichnungen if not m.group(2)), None)
                or (zeichnungen[0] if zeichnungen else None))
        if wahl:
            t = wahl.group(3)
    t = re.sub(r"\s*\([^()]*\)", "", t)
    t = re.sub(r"^Symbolbild:\s*", "", t)
    return re.sub(r"\s+", " ", t).strip()


def katalog_lesen(text: str) -> dict[str, dict]:
    """Wie leseAuftraege in bilder-einlesen.mjs: je bild_id die Zeile mit stil Z, sonst die erste."""
    gruppen: dict[str, list[dict]] = {}
    for r in csv.DictReader(io.StringIO(text)):
        bid = (r.get("bild_id") or "").strip()
        if bid:
            gruppen.setdefault(bid, []).append(r)
    aus = {}
    for bid, liste in gruppen.items():
        z = next((x for x in liste if x["stil"] == "Z"), liste[0])
        ordner = re.sub(r"/?$", "/", z["ordner_final"], count=1)  # wie replace ohne g in JS
        aus[bid] = {"pfad": re.sub(r"-mobil\.webp$", ".webp", ordner + z["datei_final"]),
                    "alt": alt_bereinigen(z["alt_text"]), "seitenverhaeltnis": z["seitenverhaeltnis_soll"]}
    return aus


def designelemente_lesen(text: str) -> dict[str, dict]:
    """Wie leseDesignelemente in bilder-einlesen.mjs (Abschnitte „## DE-… ·“)."""
    aus = {}
    for teil in re.split(r"^## ", text, flags=re.M)[1:]:
        kopf = re.match(r"^(DE-(?:H\d|T\d|\d{2}))\b", teil)
        ziel = re.search(r"\*\*Zieldatei:\*\*\s*`([^`]+)`", teil)
        if not kopf or not ziel:
            continue
        roh = (re.search(r"\*\*Alt-Text:\*\*\s*(.+)", teil) or [None, ""])[1].strip()
        aus[kopf.group(1)] = {"pfad": ziel.group(1), "alt": "" if re.match(r"^leer\b", roh) else alt_bereinigen(roh),
                              "seitenverhaeltnis": ""}
    return aus


def katalog_zeile(aid: str, nr: int, meta: dict) -> dict[str, str]:
    """Neue Zeile für auftraege.csv in den Spalten der Datei."""
    bid = meta["bild_id"]
    return {
        "los": NEU_LOS, "nr_im_los": str(nr), "auftrag_id": aid, "stil": "-", "akzent": "-",
        "prompt_ref": f"R5:{bid}:S:{aid[len(bid):]}", "prompt_datei": f"gemini-json/runde5/p/{aid}.txt",
        "seitenverhaeltnis_soll": NEU_FORMAT, "bild_id": bid, "variante": aid[len(bid):], "titel": meta["titel"],
        "prioritaet": NEU_PRIORITAET, "datei_final": meta["datei"], "ordner_final": NEU_ORDNER, "alt_text": meta["alt"],
        "hinweis": f"Runde 5 (A-119): Bildstelle {meta['stelle']} auf {meta['seite']}; Einbau als Rückfall hinter dem "
                   "Inhaberfoto ist ein Codepunkt",
    }


def katalog_zeilen_neu() -> list[dict[str, str]]:
    return [katalog_zeile(aid, i, NEU_META[aid]) for i, aid in enumerate(NEU, 1)]


def csv_text(zeilen: list[dict[str, str]]) -> str:
    """CSV wie auftraege.csv: CRLF, Anführungszeichen nur wo nötig."""
    puffer = io.StringIO()
    w = csv.DictWriter(puffer, fieldnames=KOPF, lineterminator="\r\n")
    for z in zeilen:
        w.writerow(z)
    return puffer.getvalue()


def katalog_ergaenzen(pfad: Path, zeilen: list[dict[str, str]]) -> list[str]:
    """Hängt nur fehlende Zeilen an (idempotent). Bestehende Zeilen bleiben Byte für Byte unverändert."""
    text = pfad.read_bytes().decode("utf-8")
    if not text.endswith("\r\n"):
        raise SystemExit(f"{pfad.name}: letzte Zeile endet nicht mit CRLF")
    if next(csv.reader(io.StringIO(text))) != KOPF:
        raise SystemExit(f"{pfad.name}: Spalten weichen ab")
    alt = list(csv.DictReader(io.StringIO(text)))
    auftraege = {r["auftrag_id"] for r in alt}
    belegt = {r["bild_id"] for r in alt}
    neu = [z for z in zeilen if z["auftrag_id"] not in auftraege]
    for z in neu:
        if z["bild_id"] in belegt:
            raise SystemExit(f"{pfad.name}: Bild-ID {z['bild_id']} ist schon belegt")
        if not id_gueltig(z["bild_id"]):
            raise SystemExit(f"{pfad.name}: Bild-ID {z['bild_id']} verletzt die ID-Regel")
    if neu:
        with open(pfad, "ab") as f:
            f.write(csv_text(neu).encode("utf-8"))
    return [z["auftrag_id"] for z in neu]


def register_ids(text: str) -> tuple[set[str], set[str]]:
    """IDs im Bildregister und IDs mit Mobilfassung (Eintrag mit Feld mobil)."""
    ids: set[str] = set()
    mobil: set[str] = set()
    aktuell = None
    for zeile in text.splitlines():
        m = re.match(r"\s+id: '([^']+)',", zeile)
        if m:
            aktuell = m.group(1)
            ids.add(aktuell)
        elif aktuell and re.match(r"\s+mobil: ", zeile):
            mobil.add(aktuell)
    return ids, mobil


def offen_laut_register(auftraege: list[dict], ids: set[str], mobil: set[str]) -> list[str]:
    """Aufträge, deren Bild noch nicht im Register ist (Mobilfassung zählt nur mit Feld mobil)."""
    return [a["auftrag_id"] for a in auftraege
            if (a["bild_id"] not in mobil if a["fassung"] == "mobil" else a["bild_id"] not in ids)]


def md_zelle(text: str) -> str:
    return str(text).replace("|", "/").replace("\n", " ")


# ---------------------------------------------------------------------------------------------- Reihe bauen

def quelle_laden(aid: str, mod) -> tuple[dict, dict]:
    if aid in NEU:
        vorlage = json.loads((QUELLE / f"{VORLAGE_SZENE}.json").read_text(encoding="utf-8"))["gemini_prompt"]
        gp = neues_motiv(vorlage, NEU_MOTIV[aid], NEU_FORMAT)
        meta = NEU_META[aid]
        ks = mod.korrekturen_fuer({"bild_id": meta["bild_id"], "fassung": "desktop"}, " ".join(gp["scene"]))
        return neuer_auftrag(aid, meta, ks), gp
    j = json.loads((QUELLE / f"{aid}.json").read_text(encoding="utf-8"))
    return j["auftrag"], j["gemini_prompt"]


def reihe_bauen(mod) -> list[dict]:
    ids = [aid for _, aid in REIHE]
    doppelt = sorted({x for x in ids if ids.count(x) > 1})
    ohne_daten = sorted(set(ids) - set(DATEN))
    zuviel_daten = sorted(set(DATEN) - set(ids))
    if doppelt or ohne_daten or zuviel_daten:
        raise SystemExit(f"Reihe und Daten passen nicht: doppelt {doppelt}, ohne Daten {ohne_daten}, Daten ohne Zeile "
                         f"{zuviel_daten}")
    if sorted(t for t, _ in REIHE) != [t for t, _ in REIHE] or set(t for t, _ in REIHE) != set(TEILE):
        raise SystemExit("Reihe nicht nach Teilen geordnet oder Teil ohne Zeile")
    liste = []
    for nr, (teil, aid) in enumerate(REIHE, 1):
        a, gp = quelle_laden(aid, mod)
        neu, fam = umbau(aid, gp)
        verh = a["seitenverhaeltnis_erzeugen"]
        if verh not in REGLER:
            raise SystemExit(f"{aid}: Seitenverhältnis {verh} ohne Regler")
        prompt = PRAEFIX + json.dumps(neu, ensure_ascii=False, separators=(",", ":"))
        if "\n" in prompt or not prompt.endswith("}"):
            raise SystemExit(f"{aid}: Einzeiler ungültig")
        liste.append({
            "nr": nr,
            "teil": teil,
            "auftrag_id": aid,
            "bild_id": a["bild_id"],
            "variante": a["variante"],
            "fassung": a["fassung"],
            "familie": {"Z": "Zeichnung", "K": "Packshot", "S": "Szene", "H": "Kopf blaue Stunde",
                        "F": "Fahrzeug", "T": "Fläche"}[fam],
            "titel": a["titel"],
            "ziel": a["ziel"],
            "datei_final": a["datei_final"],
            "lieferdatei": a["lieferdatei"],
            "alt_text": a["alt_text"],
            "seitenverhaeltnis": verh,
            "regler": REGLER[verh],
            "weissgrund": weissgrund(a["bild_id"]),
            "pruefen": DATEN[aid]["pruefen"],
            "korrektur_erlaubt": a["korrektur_erlaubt"],
            "grundlage_sha256_12": hashlib.sha256(json.dumps(gp, ensure_ascii=False, sort_keys=True)
                                                  .encode("utf-8")).hexdigest()[:12],
            "prompt_datei": f"p/{aid}.txt",
            "prompt_url": ROH + f"p/{aid}.txt",
            "zeichen": len(prompt),
            "nicht_ascii": "".join(sorted({c for c in prompt if ord(c) > 127})),
            "prompt": prompt,
        })
    return liste


# ---------------------------------------------------------------------------------------------- Prüfungen

def pruefen_alles(liste: list[dict]) -> tuple[list[str], list[str]]:
    """Harte Befunde (Abbruch) und Hinweise. Liest Runde 4, Katalog und Designelemente."""
    fehler: list[str] = []
    hinweise: list[str] = []
    r4_daten = json.loads((RUNDE4 / "reihe.json").read_text(encoding="utf-8"))
    r4 = {a["auftrag_id"]: a for a in r4_daten["auftraege"]}
    # 1. Vollständigkeit: offen aus Runde 4 = Reihe ohne neue Zeilen + vorhanden
    offen4 = set(r4) - set(GELIEFERT_A116)
    alt_in_reihe = {aid for _, aid in REIHE if aid not in NEU}
    if offen4 != alt_in_reihe | set(VORHANDEN):
        fehler.append(f"offene Runde-4-Zeilen passen nicht: fehlen {sorted(offen4 - alt_in_reihe - set(VORHANDEN))}, "
                      f"zuviel {sorted((alt_in_reihe | set(VORHANDEN)) - offen4)}")
    # 2. Prompts der offenen Zeilen unverändert, Felder wie Runde 4
    szene_felder = felder((RUNDE4 / "p" / f"{VORLAGE_SZENE}.txt").read_text(encoding="utf-8").rstrip("\n"))
    for a in liste:
        aid = a["auftrag_id"]
        neu = aid in NEU
        fehler += prompt_pruefen(aid, a["prompt"], a["seitenverhaeltnis"], neu)
        if not id_gueltig(a["bild_id"]):
            fehler.append(f"{aid}: Bild-ID {a['bild_id']} verletzt die ID-Regel von bilder-einlesen.mjs")
        if neu:
            if felder(a["prompt"]) != szene_felder:
                fehler.append(f"{aid}: Felder weichen von der Vorlage {VORLAGE_SZENE} ab")
            if re.search(r"\bKI\b", a["alt_text"]):
                fehler.append(f"{aid}: Alt-Text nennt KI")
            continue
        p4 = RUNDE4 / "p" / f"{aid}.txt"
        if not p4.exists() or p4.read_text(encoding="utf-8") != a["prompt"] + "\n":
            fehler.append(f"{aid}: Prompt weicht von runde4/p/{aid}.txt ab")
        for k, v in a.items():
            if k not in ("nr", "teil", "prompt_url") and r4.get(aid, {}).get(k) != v:
                fehler.append(f"{aid}: Feld {k} weicht von Runde 4 ab")
        m = VERBOTEN.search(a["prompt"])
        if m:
            hinweise.append(f"{aid}: altes Feld enthält „{m.group(0)}“ (aus Runde 3, unverändert übernommen)")
    # 3. Katalog: jede Bild-ID bekannt; neue Zeilen mit Pfad, Alt-Text und Format
    katalog = katalog_lesen(KATALOG.read_bytes().decode("utf-8"))
    design = designelemente_lesen(DESIGNELEMENTE.read_text(encoding="utf-8"))
    for a in liste:
        aid, bid = a["auftrag_id"], a["bild_id"]
        e = design.get(bid) or katalog.get(bid)
        if not e:
            zusatz = " (mit --katalog anhängen)" if aid in NEU else ""
            fehler.append(f"{aid}: Bild-ID {bid} fehlt im Katalog{zusatz}")
            continue
        soll = re.sub(r"-mobil\.webp$", ".webp", a["datei_final"])
        if aid in NEU:
            if e["pfad"] != soll or e["alt"] != a["alt_text"] or e["seitenverhaeltnis"] != a["seitenverhaeltnis"]:
                fehler.append(f"{aid}: Katalogzeile passt nicht zu Pfad, Alt-Text oder Format")
        elif e["pfad"] != soll:
            hinweise.append(f"{aid}: Katalogpfad {e['pfad']} weicht von {soll} ab")
    # 4. Register (nur Hinweis: nach dem Einlesen der Runde 5 ändert es sich)
    if REGISTER.exists():
        ids, mobil = register_ids(REGISTER.read_text(encoding="utf-8"))
        offen = set(offen_laut_register(list(r4.values()), ids, mobil))
        if offen != offen4:
            hinweise.append(f"Register: offen laut Register {sorted(offen)} statt {sorted(offen4)}")
        for aid in NEU:
            if NEU_META[aid]["bild_id"] in ids:
                hinweise.append(f"{aid}: {NEU_META[aid]['bild_id']} ist schon im Register")
    return fehler, hinweise


# ---------------------------------------------------------------------------------------------- Texte (Deutsch)

KS_WANN = {
    "KS-TASTEN": "Symbole, Pfeile oder Punkte auf Tasten",
    "KS-SCHRIFT": "Schrift, Ziffern, Logo oder Emblem irgendwo",
    "KS-WEISS": "Hintergrund grau, mit Boden, Verlauf oder Lichttechnik (nur W-Zeilen)",
    "KS-LAGE": "Mobil-Kopf: Motiv sitzt zu hoch, obere 65 % nicht leer",
    "KS-PERSON": "Person, Gesicht oder Spiegelbild",
    "KS-BART": "Schlüsselbart glatt, ohne Fräsung",
    "KS-SPUR": "zwei Bärte mit verschiedener Spur (L08, L52)",
    "KS-RING": "Schlüsselring steht aufrecht (A04)",
    "KS-AUFLAGE": "ein Teil schwebt oder liegt unmöglich",
    "KS-DRUECKER": "ein Drücker zeigt zur Mittelfuge (L24)",
}


def benutzte_korrekturen(liste: list[dict]) -> list[str]:
    alle = {k for a in liste for k in a["korrektur_erlaubt"]}
    return [k for k in KS_WANN if k in alle]


def katalog(mod, liste: list[dict]) -> str:
    z = ["| Kürzel | Fehler (genau dieser eine) | Satz, wörtlich im selben Chat senden |", "|---|---|---|"]
    for k in benutzte_korrekturen(liste):
        z.append(f"| {k.removeprefix('KS-')} | {KS_WANN[k]} | {mod.KORREKTUREN[k]} |")
    return "\n".join(z)


def tabelle(liste: list[dict]) -> str:
    z = ["| Nr | ID | Format | W | Motiv | Besonders prüfen | Korrektur |", "|---|---|---|---|---|---|---|"]
    teil = 0
    for a in liste:
        if a["teil"] != teil:
            teil = a["teil"]
            z.append(f"| | **Teil {teil}** | | | {TEILE[teil]} | | |")
        ks = ", ".join(k.removeprefix("KS-") for k in a["korrektur_erlaubt"])
        z.append(f"| {a['nr']} | {a['auftrag_id']} | {a['regler']} | {'W' if a['weissgrund'] else ''} | "
                 f"{md_zelle(a['titel'])} | {md_zelle(a['pruefen'])} | {ks} |")
    return "\n".join(z)


def sonderpflege_tabelle() -> str:
    z = ["| ID | Runde 3 | Worauf achten | Korrektur |", "|---|---|---|---|"]
    for aid, (befund, achten, ks) in SONDERPFLEGE.items():
        z.append(f"| {aid} | {befund} | {achten} | {ks} |")
    return "\n".join(z)


def pflicht(liste: list[dict]) -> int:
    return sum(1 for a in liste if a["teil"] in ZUGABE_TEILE)


def start_md(liste: list[dict], mod) -> str:
    konten = "\n".join(f"| {k} | {h} |" for k, h in KONTEN)
    t = START.replace("<<ANZAHL>>", str(len(liste))).replace("<<PFLICHT>>", str(pflicht(liste)))
    t = t.replace("<<KONTEN>>", konten).replace("<<KATALOG>>", katalog(mod, liste)).replace("<<ROH>>", ROH + "p/")
    t = t.replace("<<ROH4>>", ROH4).replace("<<SONDERPFLEGE>>", sonderpflege_tabelle())
    t = t.replace("<<TABELLE>>", tabelle(liste)).replace("<<STAND>>", STAND).replace("<<FASSUNG>>", str(FASSUNG))
    return t


def reihenfolge_tabelle(liste: list[dict]) -> str:
    z = ["| Teil | Priorität | Zeilen | Inhalt |", "|---|---|---|---|"]
    for t, text in TEILE.items():
        ids = ", ".join(a["auftrag_id"] for a in liste if a["teil"] == t)
        z.append(f"| {t} | {PRIORITAET[t]} | {ids} | {text} |")
    return "\n".join(z)


def readme_md(liste: list[dict], mod) -> str:
    zeichen = sorted(a["zeichen"] for a in liste)
    saetze = "\n".join(f"- **{k.removeprefix('KS-')}:** `{mod.KORREKTUREN[k]}`"
                       for k in ("KS-TASTEN", "KS-SCHRIFT", "KS-BART", "KS-AUFLAGE", "KS-WEISS", "KS-PERSON"))
    nicht = "\n".join(f"- **{was}:** {grund}" for was, grund in NICHT_BEAUFTRAGT)
    t = README.replace("<<ANZAHL>>", str(len(liste))).replace("<<REIHENFOLGE>>", reihenfolge_tabelle(liste))
    t = t.replace("<<ALT>>", str(sum(1 for a in liste if a["auftrag_id"] not in NEU)))
    t = t.replace("<<SONDERPFLEGE>>", sonderpflege_tabelle()).replace("<<SAETZE>>", saetze)
    t = t.replace("<<NICHT>>", nicht).replace("<<PFLICHT>>", str(pflicht(liste)))
    t = t.replace("<<ZMIN>>", str(zeichen[0])).replace("<<ZMAX>>", str(zeichen[-1])).replace("<<STAND>>", STAND)
    t = t.replace("<<FASSUNG>>", str(FASSUNG))
    return t


def herkunft(aid: str, r4_nr: dict[str, int]) -> str:
    if aid in NEU:
        return f"neu in Runde 5 (A-119), Vorlage {VORLAGE_SZENE}"
    return f"Runde 4 Nr. {r4_nr[aid]}, Prompt unverändert"


def uebersicht_md(liste: list[dict], r4_nr: dict[str, int]) -> str:
    z = [f"# Runde 5 · Übersicht aller Aufträge ({KENNUNG}, Fassung {FASSUNG}, Stand {STAND})", "",
         "Je Zeile: Nummer, ID, Fassung, Seitenverhältnis (Soll, in Klammern die Einstellung in Gemini), Ziel im "
         "Code oder auf der Seite, Priorität und Name der Lieferdatei. Darunter steht jeder Prompt vollständig zum "
         "Kopieren; er ist derselbe wie in `p/<ID>.txt`. Ablauf und Prüfung stehen in `START-CHROME.md`.", "",
         "| Nr | ID | Fassung | Format | Ziel im Code / Seite | Priorität | Lieferdatei |",
         "|---|---|---|---|---|---|---|"]
    for a in liste:
        fmt = a["seitenverhaeltnis"] + (f" ({a['regler']})" if a["regler"] != a["seitenverhaeltnis"] else "")
        z.append(f"| {a['nr']} | {a['auftrag_id']} | {a['fassung']} | {fmt} | {md_zelle(ZIEL5[a['auftrag_id']])} | "
                 f"{a['teil']} · {PRIORITAET[a['teil']]} | `{a['lieferdatei']}` |")
    z += ["", "## Prompts", ""]
    for a in liste:
        aid = a["auftrag_id"]
        z += [f"### {a['nr']} · {aid} · {a['titel']}", "",
              f"- Fassung {a['fassung']} · Format {a['seitenverhaeltnis']}, in Gemini {a['regler']}"
              f"{' · W (nie in K3)' if a['weissgrund'] else ''} · {a['familie']} · Teil {a['teil']}, Priorität "
              f"{PRIORITAET[a['teil']]}",
              f"- Lieferdatei `{a['lieferdatei']}` · Zieldatei `{a['datei_final']}`",
              f"- Ziel: {ZIEL5[aid]}",
              f"- Besonders prüfen: {a['pruefen']}",
              f"- Herkunft: {herkunft(aid, r4_nr)}", "", "```text", a["prompt"], "```", ""]
    z += ["## Vorhanden aus Runde 3 (nur einlesen oder verworfen)", "",
          "| Kandidat | Befund | Datei im Eingang (SHA-256, 12 Zeichen) | Was zu sehen ist | Folge |",
          "|---|---|---|---|---|"]
    for k in RUNDE3_KANDIDATEN:
        datei = f"`{k['datei']}` ({k['sha256_12']})" if k["datei"] else "–"
        z.append(f"| {k['kandidat']} | {k['befund']} | {datei} | {md_zelle(k['sicht'])} | {md_zelle(k['folge'])} |")
    z += ["", "Vorschlag Alt-Text für L20 nach dem Einlesen von L20na: „"
          + RUNDE3_KANDIDATEN[0]["alt_vorschlag"] + "“.", "", "## Nicht beauftragt", ""]
    z += [f"- **{was}:** {grund}" for was, grund in NICHT_BEAUFTRAGT]
    return "\n".join(z) + "\n"


def schreiben(liste: list[dict], mod) -> dict[str, str]:
    r4 = json.loads((RUNDE4 / "reihe.json").read_text(encoding="utf-8"))["auftraege"]
    r4_nr = {a["auftrag_id"]: a["nr"] for a in r4}
    zusatz = {a["auftrag_id"]: {"prioritaet": f"{a['teil']} · {PRIORITAET[a['teil']]}",
                                "ziel_im_code": ZIEL5[a["auftrag_id"]],
                                "herkunft": herkunft(a["auftrag_id"], r4_nr),
                                "sonderpflege": " ".join(SONDERPFLEGE.get(a["auftrag_id"], ()))} for a in liste}
    dateien = {
        "START-CHROME.md": start_md(liste, mod),
        "README.md": readme_md(liste, mod),
        "UEBERSICHT.md": uebersicht_md(liste, r4_nr),
        "reihe.json": json.dumps({
            "paket": KENNUNG, "runde": RUNDE, "fassung": FASSUNG, "stand": STAND, "teile": TEILE,
            "konten": [{"konto": k, "adresse": KONTO_ADRESSE, "hinweis": h} for k, h in KONTEN],
            "regler": REGLER, "korrekturen": {k: mod.KORREKTUREN[k] for k in benutzte_korrekturen(liste)},
            "auftraege": liste, "zusatz": zusatz,
            "vorhanden": [{"auftrag_id": "L20a", "kandidat": "L20na", "status": "vorhanden, nur einlesen"}],
            "runde3_kandidaten": RUNDE3_KANDIDATEN,
            "nicht_beauftragt": [{"was": w, "grund": g} for w, g in NICHT_BEAUFTRAGT],
        }, ensure_ascii=False, indent=1) + "\n",
    }
    for a in liste:
        dateien[f"p/{a['auftrag_id']}.txt"] = a["prompt"] + "\n"
    return dateien


def abweichungen(dateien: dict[str, str], ordner: Path) -> list[str]:
    """Vergleicht den Bau mit den Dateien auf der Platte (für --pruefen)."""
    aus = []
    for name, inhalt in dateien.items():
        pfad = ordner / name
        if not pfad.exists():
            aus.append(f"fehlt: {name}")
        elif pfad.read_text(encoding="utf-8") != inhalt:
            aus.append(f"weicht ab: {name}")
    if ordner.exists():
        for pfad in sorted(ordner.rglob("*")):
            if pfad.is_file() and pfad.relative_to(ordner).as_posix() not in dateien:
                aus.append(f"übrig: {pfad.relative_to(ordner).as_posix()}")
    return aus


# ---------------------------------------------------------------------------------------------- Selbsttest

class TestReineFunktionen(unittest.TestCase):
    def test_id_gueltig(self):
        for gut in ("L55", "L58", "DE-H1", "DE-06", "DE-T1", "A04", "H01", "de-h2"):
            self.assertTrue(id_gueltig(gut), gut)
        for schlecht in ("E01", "DE-H6", "L5", "L555", "H01a", "", "X01", "DE-T2"):
            self.assertFalse(id_gueltig(schlecht), schlecht)

    def test_weissgrund(self):
        self.assertTrue(weissgrund("K17") and weissgrund("F01") and weissgrund("A04") and weissgrund("DE-06"))
        self.assertFalse(weissgrund("L55") or weissgrund("DE-H1") or weissgrund("DE-T1") or weissgrund("DE-11"))

    def test_output_block(self):
        self.assertEqual(output_block("4:3"), {"aspect_ratio": "4:3", "orientation": "landscape", "number_of_images": 1,
                                               "sentence": "Landscape image, aspect ratio 4:3."})
        self.assertEqual(output_block("9:16")["orientation"], "portrait")
        with self.assertRaises(ValueError):
            output_block("5:4")

    def test_neues_motiv(self):
        vorlage = {"image_type": "X.", "scene": ["alt"], "critical_details": ["alt"], "camera": ["c"],
                   "must_show": ["alt"], "checkpoints": ["alt"], "extra_safeguards": ["alt"], "output": {}}
        motiv = {k: [k + " neu"] for k in MOTIV_FELDER}
        gp = neues_motiv(vorlage, motiv, "4:3")
        self.assertEqual(gp["scene"], ["scene neu"])
        self.assertEqual(gp["camera"], ["c"])
        self.assertEqual(gp["output"]["aspect_ratio"], "4:3")
        self.assertEqual(vorlage["scene"], ["alt"], "Vorlage bleibt unverändert")
        with self.assertRaises(ValueError):
            neues_motiv(vorlage, {"scene": ["x"]}, "4:3")
        with self.assertRaises(ValueError):
            neues_motiv(vorlage, dict(motiv, lighting=["x"]), "4:3")

    def test_neuer_auftrag(self):
        a = neuer_auftrag("L55a", NEU_META["L55a"], ["KS-SCHRIFT"])
        self.assertEqual((a["bild_id"], a["variante"], a["fassung"]), ("L55", "a", "desktop"))
        self.assertEqual(a["datei_final"], "src/bilder/leistungen/sm24-l55-zutritt-hotel-wellness.webp")
        self.assertEqual((a["lieferdatei"], a["seitenverhaeltnis_erzeugen"]), ("L55a.png", "4:3"))

    def test_prompt_pruefen(self):
        gut = PRAEFIX + json.dumps({"scene": ["a door"], "output": output_block("4:3")}, separators=(",", ":"))
        self.assertEqual(prompt_pruefen("X", gut, "4:3", True), [])
        self.assertTrue(any("aspect_ratio" in p for p in prompt_pruefen("X", gut, "16:9", True)))
        self.assertTrue(any("Präfix" in p for p in prompt_pruefen("X", gut[5:], "4:3", True)))
        self.assertTrue(any("Nicht-ASCII" in p for p in prompt_pruefen("X", gut.replace("door", "Tür"), "4:3", True)))
        self.assertTrue(any("Lichtquelle" in p for p in prompt_pruefen("X", gut.replace("door", "lamp"), "4:3", True)))
        self.assertTrue(any("Reizwort" in p for p in prompt_pruefen("X", gut.replace("door", "softbox"), "4:3", True)))
        self.assertEqual(prompt_pruefen("X", gut.replace("door", "softbox"), "4:3", False), [])
        self.assertTrue(any("JSON" in p for p in prompt_pruefen("X", PRAEFIX + "{kaputt}", "4:3", False)))
        self.assertTrue(any("Einzeiler" in p for p in prompt_pruefen("X", gut.replace(",", ",\n", 1), "4:3", False)))

    def test_alt_bereinigen(self):
        self.assertEqual(alt_bereinigen("Heller Flur, ohne Personen (KI-generiert)"), "Heller Flur, ohne Personen")
        mehrfach = "Zeichnung ORANGE: A (KI-generiert) · Zeichnung BLAU: B · Render ORANGE: C"
        self.assertEqual(alt_bereinigen(mehrfach), "A")
        self.assertEqual(alt_bereinigen("Symbolbild:  Schlüssel  "), "Schlüssel")

    def test_katalog_zeile_und_csv(self):
        zeilen = katalog_zeilen_neu()
        self.assertEqual([z["bild_id"] for z in zeilen], ["L55", "L56", "L57", "L58"])
        text = ",".join(KOPF) + "\r\n" + csv_text(zeilen)
        self.assertTrue(text.endswith("\r\n"))
        zurueck = list(csv.DictReader(io.StringIO(text)))
        self.assertEqual(zurueck, zeilen)
        kat = katalog_lesen(text)
        self.assertEqual(kat["L55"]["pfad"], "src/bilder/leistungen/sm24-l55-zutritt-hotel-wellness.webp")
        self.assertEqual(kat["L55"]["alt"], NEU_META["L55a"]["alt"])
        for z in zeilen:
            self.assertTrue(id_gueltig(z["bild_id"]))
            self.assertNotRegex(z["alt_text"], r"\bKI\b")
            self.assertTrue(z["datei_final"].startswith(f"sm24-{z['bild_id'].lower()}-"))

    def test_katalog_lesen_z_gewinnt(self):
        text = (",".join(KOPF) + "\r\n"
                + "a,1,A01a,R,-,p,p,1:1,A01,a,T,P1,sm24-a01.webp,src/bilder/aufgaben,Render-Text,\r\n"
                + "a,2,A01a,Z,-,p,p,1:1,A01,a,T,P1,sm24-a01.webp,src/bilder/aufgaben/,"
                + "Zeichnung-Text (KI-generiert),\r\n"
                + "a,3,H01a-M,-,-,p,p,9:16,H01,a,T,P1,sm24-h01-mobil.webp,src/bilder/hero/,Tür,\r\n")
        kat = katalog_lesen(text)
        self.assertEqual(kat["A01"], {"pfad": "src/bilder/aufgaben/sm24-a01.webp", "alt": "Zeichnung-Text",
                                      "seitenverhaeltnis": "1:1"})
        self.assertEqual(kat["H01"]["pfad"], "src/bilder/hero/sm24-h01.webp")

    def test_designelemente_lesen(self):
        text = ("# Kopf\n\n## DE-02 · Schlüssel fertigen\n\n- **Zieldatei:** `src/bilder/x/de02.webp`\n"
                "- **Alt-Text:** Rohling in der Spannbacke (KI-generiert)\n\n## DE-T1 · Fläche\n\n"
                "- **Zieldatei:** `src/bilder/f/t1.webp`\n- **Alt-Text:** leer (dekorativ)\n\n## Anhang\n")
        d = designelemente_lesen(text)
        self.assertEqual(d["DE-02"], {"pfad": "src/bilder/x/de02.webp", "alt": "Rohling in der Spannbacke",
                                      "seitenverhaeltnis": ""})
        self.assertEqual(d["DE-T1"]["alt"], "")
        self.assertEqual(set(d), {"DE-02", "DE-T1"})

    def test_katalog_ergaenzen_idempotent(self):
        with tempfile.TemporaryDirectory() as tmp:
            pfad = Path(tmp) / "auftraege.csv"
            alt = (",".join(KOPF) + "\r\n"
                   + 'x,1,L24a,-,-,p,p,4:3,L24,a,T,P3,a.webp,src/bilder/leistungen/,"A, B",\r\n')
            pfad.write_bytes(alt.encode("utf-8"))
            self.assertEqual(katalog_ergaenzen(pfad, katalog_zeilen_neu()), list(NEU))
            nachher = pfad.read_bytes().decode("utf-8")
            self.assertTrue(nachher.startswith(alt))
            self.assertEqual(katalog_ergaenzen(pfad, katalog_zeilen_neu()), [])
            self.assertEqual(pfad.read_bytes().decode("utf-8"), nachher)
            pfad.write_bytes(alt.encode("utf-8"))
            belegt = [dict(katalog_zeilen_neu()[0], auftrag_id="L24b", bild_id="L24")]
            with self.assertRaises(SystemExit):
                katalog_ergaenzen(pfad, belegt)
            pfad.write_bytes(alt.rstrip("\r\n").encode("utf-8"))
            with self.assertRaises(SystemExit):
                katalog_ergaenzen(pfad, katalog_zeilen_neu())

    def test_register(self):
        text = ("export const R = {\n  H01: {\n    id: 'H01',\n    datei: a,\n    mobil: b,\n  },\n"
                "  'DE-H2': {\n    id: 'DE-H2',\n    datei: c,\n  },\n};\n  mobil?: StaticImageData;\n")
        ids, mobil = register_ids(text)
        self.assertEqual((ids, mobil), ({"H01", "DE-H2"}, {"H01"}))
        auftraege = [{"auftrag_id": "H01a-M", "bild_id": "H01", "fassung": "mobil"},
                     {"auftrag_id": "DE-H2-mobil", "bild_id": "DE-H2", "fassung": "mobil"},
                     {"auftrag_id": "DE-H2", "bild_id": "DE-H2", "fassung": "desktop"},
                     {"auftrag_id": "L55a", "bild_id": "L55", "fassung": "desktop"}]
        self.assertEqual(offen_laut_register(auftraege, ids, mobil), ["DE-H2-mobil", "L55a"])

    def test_md_zelle(self):
        self.assertEqual(md_zelle("a | b\nc"), "a / b c")


class TestReihe(unittest.TestCase):
    def test_reihe_und_daten(self):
        ids = [aid for _, aid in REIHE]
        self.assertEqual(len(ids), len(set(ids)))
        self.assertEqual(set(ids), set(DATEN))
        self.assertEqual([t for t, _ in REIHE], sorted(t for t, _ in REIHE))
        self.assertFalse(set(ids) & set(GELIEFERT_A116))
        self.assertFalse(set(ids) & set(VORHANDEN))
        self.assertTrue(set(NEU) <= set(ids))
        self.assertEqual(set(ZIEL5), set(ids))
        self.assertTrue(set(SONDERPFLEGE) <= set(ids))

    def test_neue_motive_ascii_und_ohne_lichtquelle(self):
        for aid in NEU:
            text = json.dumps(NEU_MOTIV[aid], ensure_ascii=False) + json.dumps(
                {k: DATEN[aid][k] for k in ("foto", "masse", "oberflaeche")}, ensure_ascii=False)
            self.assertTrue(text.isascii(), aid)
            self.assertIsNone(VERBOTEN.search(text), aid)
            self.assertIsNone(LICHTQUELLE.search(text), aid)
            self.assertEqual(set(NEU_MOTIV[aid]), set(MOTIV_FELDER))
            self.assertIn("invented", " ".join(NEU_MOTIV[aid]["critical_details"]))

    def test_nicht_beauftragt_nennt_ausschluesse(self):
        text = " ".join(w + " " + g for w, g in NICHT_BEAUFTRAGT)
        for muss in ("H04 bis H10", "A-092-33", "E01 bis E08", "R7", "DE-06", "A-092-41"):
            self.assertIn(muss, text)
        self.assertNotIn("DE-H6", " ".join(a for _, a in REIHE))


def selbsttest() -> int:
    tests = unittest.defaultTestLoader.loadTestsFromModule(sys.modules[__name__])
    lauf = unittest.TextTestRunner(verbosity=1).run(tests)
    return 0 if lauf.wasSuccessful() else 1


# ---------------------------------------------------------------------------------------------- Ablauf

def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--pruefen", action="store_true",
                   help="nur bauen und prüfen; die Dateien auf der Platte müssen gleich sein")
    p.add_argument("--katalog", action="store_true", help="neue Katalogzeilen L55 bis L58 an auftraege.csv anhängen")
    p.add_argument("--selbsttest", action="store_true", help="Unit-Tests der reinen Funktionen")
    args = p.parse_args()
    if args.selbsttest:
        raise SystemExit(selbsttest())
    mod = generator()
    if args.katalog and not args.pruefen:
        neu = katalog_ergaenzen(KATALOG, katalog_zeilen_neu())
        print("Katalog: " + (f"angehängt {', '.join(neu)}" if neu else "nichts anzuhängen"))
    liste = reihe_bauen(mod)
    fehler, hinweise = pruefen_alles(liste)
    dateien = schreiben(liste, mod)
    teile = ", ".join(f"{t}: {sum(1 for a in liste if a['teil'] == t)}" for t in TEILE)
    print(f"Aufträge {len(liste)} · Teile {teile}"
          + f" · Zeichen {min(a['zeichen'] for a in liste)}–{max(a['zeichen'] for a in liste)}"
          + f" · neu {len(NEU)} · aus Runde 4 {len(liste) - len(NEU)}")
    for h in hinweise:
        print("Hinweis:", h)
    if fehler:
        for f in fehler:
            print("FEHLER:", f)
        raise SystemExit(1)
    if args.pruefen:
        diff = abweichungen(dateien, ZIEL)
        for d in diff:
            print("ABWEICHUNG:", d)
        if diff:
            raise SystemExit(1)
        print(f"geprüft: {len(dateien)} Dateien in {ZIEL.relative_to(REPO)} stimmen mit dem Bau überein")
        return
    if ZIEL.exists():
        shutil.rmtree(ZIEL)
    for name, inhalt in dateien.items():
        pfad = ZIEL / name
        pfad.parent.mkdir(parents=True, exist_ok=True)
        pfad.write_text(inhalt, encoding="utf-8")
    print(f"geschrieben: {len(dateien)} Dateien nach {ZIEL.relative_to(REPO)}")


START = r"""# Bilder erzeugen · Runde 5 (Fassung <<FASSUNG>>, Stand <<STAND>>)

Diesen ganzen Text in Claude in Chrome einfügen. Die fünf Gemini-Konten bleiben in Chrome angemeldet.

**Auftrag:** Erzeuge mit Gemini für jede Zeile der Liste (Abschnitt 6) genau ein gutes Bild und lade es herunter.
Sonst nichts: nichts hochladen, nichts teilen, keine Einstellungen ändern, keine E-Mail-Adressen notieren. Arbeite ohne
Rückfragen durch, bis die Liste fertig ist oder alle fünf Konten ihr Limit erreicht haben. Ich beauftrage ausdrücklich,
dafür reihum zwischen den fünf Konten zu wechseln. Es sind <<ANZAHL>> Zeilen; die ersten <<PFLICHT>> sind die
wichtigsten.

## 1 · Konten

Es sind dieselben fünf Konten wie in Runde 4. Ihre Adressen stehen nur im Startblatt der Runde 4: im Tab „Prompt“
`<<ROH4>>START-CHROME.md` öffnen und dort nur die Tabelle in Abschnitt 1 lesen. Alles andere in jenem Text gilt für
diese Runde nicht.

| Konto | Hinweis |
|---|---|
<<KONTEN>>

Je Konto ein eigener Tab, dazu ein Tab „Prompt“. Steht in der Adresse eines Konto-Tabs nach dem Laden nicht mehr
dieselbe Nummer wie in der Tabelle der Runde 4, nutzt du dieses Konto nicht und notierst das. Vor dem ersten Bild in
einem Konto liest du das angezeigte Modell. Steht dort „Lite“ oder „Flash-Lite“, ruht das Konto wie bei einer
Limit-Meldung (Abschnitt 2, Limits).

## 2 · Ablauf je Zeile

1. **Konto:** reihum K1, K2, K3, K4, K5, dann wieder K1. Zeilen mit **W** (weißer Hintergrund) nie in K3: dann das
   nächste Konto.
2. **Prompt holen:** im Tab „Prompt“ die Prompt-Adresse der Zeile öffnen (Abschnitt 6) und den ganzen Text lesen.
   Er beginnt mit „Generate exactly one image“ und endet mit `}`.
3. **Neuer Chat** im Tab des Kontos, dann „Bild erstellen“ wählen (über „+“ oder „Tools“). Gibt es eine Auswahl für
   das Seitenverhältnis, stellst du das **Format** der Zeile ein.
4. Den Prompt **vollständig und unverändert** einfügen, ohne Zusatz: im Tab „Prompt“ den ganzen Text markieren und
   kopieren (Strg+A, Strg+C; am Mac Cmd statt Strg) und im Eingabefeld mit Strg+V einfügen. Nie in Teilen abschreiben,
   nie kürzen. Nur wenn Kopieren nicht geht, gibst du den ganzen Text in einem Stück unverändert ein. Anfang und Ende
   im Eingabefeld prüfen, senden.
5. Warten, bis das Bild ganz geladen ist, höchstens 3 Minuten. Nur das erste Bild zählt.
6. **Prüfen** nach Abschnitt 3.
   - **Bestanden:** über den Download-Pfeil am Bild herunterladen (nie ins Bild klicken, das öffnet den Editor);
     fragt Gemini nach der Größe, die Originalgröße wählen. Sofort die Protokollzeile schreiben (Abschnitt 5).
   - **Genau ein Fehler aus Abschnitt 4,** dessen Kürzel in der Spalte „Korrektur“ der Zeile steht: den passenden
     Satz einmal im selben Chat senden und das neue Bild wie ein erstes prüfen.
   - **Sonst:** zweiter Versuch in einem neuen Chat im nächsten Konto. Fällt auch er durch, ist die Zeile
     zurückgestellt. Weiter mit der nächsten.

**Technischer Fehler** (Fehlermeldung, nur Text, Rückfrage, nach 3 Minuten kein Bild): zählt nicht als Versuch; neuer
Chat im nächsten Konto, gleiche Zeile. Nach drei technischen Fehlern derselben Zeile ist sie zurückgestellt (Grund:
technischer Fehler). Auf Rückfragen von Gemini antwortest du nicht. **Ablehnung** wegen Richtlinien: einmal neu in einem
neuen Chat; bei der zweiten Ablehnung ist die Zeile zurückgestellt (Wortlaut notieren).

**Limits:** Bei einer Limit-Meldung oder wenn die Anzeige auf „Lite“ wechselt, ruht das Konto bis zur angezeigten
Zeit (ohne Anzeige 5 Stunden). Bei Captcha oder „ungewöhnlicher Datenverkehr“ ruht es bis morgen. Dann arbeitest du
mit den anderen Konten weiter. Ruhen alle fünf, schreibst du die Übergabe (Abschnitt 5) und hältst an.

## 3 · Prüfen

Großansicht ohne Klick ins Bild (Tab zoomen ist erlaubt). Ein Bild besteht nur, wenn alles stimmt:

1. **Keine Schrift und keine Zeichen:** keine Buchstaben, Ziffern, Logos, Embleme, Symbole auf Tasten, Kennzeichen,
   Schilder oder Hausnummern; kein Wasserzeichen und kein Stern in den Ecken.
2. **Keine Personen, keine Gesichter**, auch nicht gespiegelt. Hände nur, wo die Zeile sie nennt: je fünf Finger,
   keine Ringe, keine Uhr.
3. **Mechanik stimmt:** Schlüssel mit Reide und gefrästem Bart (nur der Rohling in DE-02 darf glatt sein); nichts
   doppelt, verschmolzen oder schwebend (ein Freisteller ohne Schatten wie K17a schwebt nicht); die Anzahl stimmt.
   Ein Türdrücker zeigt zur Bandseite der Tür, nie zur Schlossseite.
4. **Motiv, Blickwinkel und Format** wie bestellt, und „Besonders prüfen“ der Zeile ist erfüllt. Beim Format gilt
   die Spalte „Format“ oder das Seitenverhältnis am Ende des Prompts (DE-H1 also 16:9 oder 21:9, L05a 4:3 oder 3:2).
5. **Wirkt echt:** Ein Foto sieht aus wie ein echtes Foto, nicht wie ein 3D-Render, ohne Wachs- oder Plastikglanz,
   ohne Studiolicht oder andere Lichttechnik im Bild (eine Leuchte, die die Zeile zeigen soll, wie in H01a-M und
   DE-H2-mobil, ist richtig). Eine Zeichnung sieht aus wie Tusche und Bleistift auf Papier. Bei **W** ist
   der Hintergrund bis an alle Ränder rein weiß.
6. **Keine Marke erkennbar:** Auto, Motorrad, Schlüsselköpfe, Leser und Beschläge erinnern an kein echtes Modell; ein
   Gebäude erinnert an kein echtes Haus.

Im Zweifel gilt ein Bild als nicht bestanden.

## 4 · Korrektursätze

Nur bei genau einem dieser Fehler, einmal je Versuch, wörtlich im selben Chat, und nur, wenn sein Kürzel in der
Spalte „Korrektur“ der Zeile steht (Abschnitt 6):

<<KATALOG>>

Bei F01a und F02a gehört ein weicher Schatten direkt unter dem Fahrzeug zum Bild; er ist kein Boden. Dort hängst
du an den WEISS-Satz, ebenfalls wörtlich, diesen Satz an:
`Keep the soft shadow directly under the vehicle; everything else around the vehicle is pure white.`

Bei R10a und B03a gehören die Hände zum Motiv. Dort hängst du an den PERSON-Satz, ebenfalls wörtlich, diesen Satz an:
`Keep the hand or hands exactly as they are.`

Kein Korrektursatz, sondern gleich der zweite Versuch: falsches Motiv, falscher Blickwinkel, falsche Anzahl, Marke
erkennbar, mehrere Fehler zugleich oder ein Fehler, dessen Kürzel nicht in der Spalte „Korrektur“ der Zeile steht.

**Besonders anfällig** (in Runde 3 oft Ausschuss). Hier genau prüfen; die Korrektur gilt wie oben:

<<SONDERPFLEGE>>

## 5 · Protokoll und Übergabe

- Lade nur bestandene Bilder herunter, je Zeile genau eins. Die Reihenfolge der Downloads ordnet später die Dateien zu.
- Nach jedem Download sofort eine Zeile hier im Chat: `Nr · ID · Konto · ok · hh:mm:ss · was man sieht (5 bis 8 Wörter)`.
- Zurückgestellt: `Nr · ID · zurückgestellt · Grund`.
- **Übergabe** am Ende (Liste fertig oder alle Konten ruhen): alle Zeilen mit ok, zurückgestellt oder offen, dazu die
  Ruhezeiten der Konten. Dann bittest du mich, die heruntergeladenen Dateien `Gemini_Generated_Image_*` als ZIP an
  Claude Code zu geben.
- **Fortsetzen:** Schreibe ich „weiter ab Nr. N“, beginnst du bei Zeile N.
- **Zugabe:** Sind alle Zeilen erledigt und noch Konten frei, folgt ein eigener Durchgang für die Zeilen 1 bis
  <<PFLICHT>>: je Zeile ein weiteres Bild (gleicher Prompt, neuer Chat), geprüft nach Abschnitt 3. Nur ein bestandenes
  Bild lädst du herunter und protokollierst es als `ID-2`; „je Zeile genau eins“ gilt für den ersten Durchgang.

## 6 · Liste

Von oben nach unten abarbeiten. **Prompt-Adresse** einer Zeile: `<<ROH>>` + ID + `.txt`, für Zeile 1 also
`<<ROH>>DE-H1.txt`.

<<TABELLE>>
"""

README = r"""# Runde 5 · offene Bildstellen schließen (BP-JSON-4, Fassung <<FASSUNG>>, Stand <<STAND>>)

**Ziel:** Jede Bildstelle, die heute einen Platzhalter zeigt und sich ohne den Inhaber schließen lässt, bekommt ein
Bild. Claude in Chrome erzeugt dafür <<ANZAHL>> Bilder über die fünf Gemini-Konten, mit demselben Ablauf wie in Runde 4.
**Start:** den ganzen Text aus `START-CHROME.md` in Claude in Chrome einfügen. Die Prompt-Adressen funktionieren erst,
wenn der Arbeitsbranch gepusht ist.

| Datei | Zweck |
|---|---|
| `START-CHROME.md` | Text für Claude in Chrome: Ablauf, Prüfung, Korrektursätze, Sonderpflege und die Liste |
| `p/<ID>.txt` | je Zeile der Gemini-Prompt als Einzeiler (reines ASCII-JSON, Präfix wie Runde 4) |
| `UEBERSICHT.md` | je Zeile Nr, ID, Fassung, Format, Ziel im Code, Priorität, Lieferdatei und der ganze Prompt zum Kopieren |
| `reihe.json` | dieselbe Reihe für CODE beim Einlesen; Zeilenfelder wie Runde 4, dazu `zusatz`, `runde3_kandidaten`, `nicht_beauftragt` |

## Reihenfolge nach Priorität

<<REIHENFOLGE>>

- **<<ALT>> Zeilen** sind die offenen Zeilen der Runde 4. Ihr Prompt ist unverändert; das Werkzeug prüft jeden
  Einzeiler Zeichen für Zeichen gegen `runde4/p/`. Seit A-116 geliefert sind L06, L08, L24, L29, L52, R07, DE-01,
  DE-03, DE-05, DE-07 und DE-10.
- **Neu sind L55a bis L58a** für die vier Objektseiten der Zutrittslösungen: Hotels (Wellnesstür mit Wandleser),
  Klinik und Pflege (Zimmertür mit elektronischem Beschlag), Behörden und Verwaltung (Technikraumtür mit Wandleser),
  Gewerbe und Betriebe (Stahltür und Rolltor mit Wandleser). Es sind Szenen im Format 4:3 nach der Vorlage L52a: Die
  Familienblöcke sind wörtlich übernommen, nur das Motiv ist neu. Sie zeigen keine Schrift, keine Marke, kein Gesicht
  und kein echtes Gebäude, und sie unterscheiden sich von den Kopfbildern L22, L24, L25 und L26. Die Katalogzeilen
  stehen in `auftraege.csv`. Den Einbau übernimmt CODE als Codepunkt in `objekt-seite.tsx`: Das Bild ist dort nur
  Rückfall hinter dem Inhaberfoto.
- **L20 wird nicht neu erzeugt.** Der Runde-3-Kandidat L20na liegt im Eingang und wird nur eingelesen, sobald ein
  Einbauort feststeht. A04c gibt es im Eingang nur als Render, L27c gar nicht, R05b nicht eindeutig; deshalb
  werden A04a, L27a und R05a erzeugt. Einzelheiten stehen in `UEBERSICHT.md`.
- **Zugabe:** Bleibt Kontingent übrig, gibt es für die Zeilen 1 bis <<PFLICHT>> je ein Zweitbild zur Auswahl.
- Die Einzeiler sind <<ZMIN>> bis <<ZMAX>> Zeichen lang.

## Sonderpflege für die Ausschussmotive

<<SONDERPFLEGE>>

Diese Korrektursätze werden wörtlich gesendet, jeweils nur bei genau einem Fehler. Den ganzen Katalog enthält
`START-CHROME.md` in Abschnitt 4.

<<SAETZE>>

Bei WEISS für F01a und F02a hängst du an: `Keep the soft shadow directly under the vehicle; everything else around the
vehicle is pure white.` KS-LAGE schiebt ein Motiv nach unten und gilt deshalb nur für die Mobil-Köpfe, nicht für L05a
und nicht für DE-H1 im Querformat. Bei F01a, F02a und K17a nennt ein altes Feld „faint real softbox reflections“, also
Spiegelungen im Metall. Das Feld ist unverändert übernommen. Ist ein Leuchtkasten selbst im Bild, gilt WEISS.

## Bewusst nicht beauftragt

<<NICHT>>

## Nach dem Lauf (CODE)

1. Die ZIP kommt in einen neuen Scratchpad-Ordner, nie ins Repo. CODE ordnet jede Datei über die Reihenfolge der
   Downloads, die Uhrzeit und die Sichtmerkmale zu.
2. Die Auswahl kommt nach `_werkstatt/ausbau/bilder/arbeit/runde5/eingang-auswahl/`, zusammen mit `zuordnung.csv`
   (`fassung=mobil` für 9:16).
3. CODE liest zuerst mit `--trocken` ein, dann richtig, mit `_werkstatt/ausbau/werkzeuge/bilder-einlesen.mjs`.
   Zieldatei, Alt-Text und Bildstelle stehen in `reihe.json`.
4. Die Codepunkte aus „Ziel im Code“ (`UEBERSICHT.md`) setzt CODE erst, wenn das Bild besteht.

## Neu bauen

Über die Datenweiche, aus dem Repo-Wurzelordner (`--als-root` nur, wenn Schreibrechte fehlen):

```bash
S=_werkstatt/ausbau/werkzeuge/sicher.sh; W=_werkstatt/redesign-paket-2026-12/werkzeuge/runde5_paket.py
$S --als-root -- python3 -B $W --katalog   # L55 bis L58 anhängen (idempotent) und bauen
$S --als-root -- python3 -B $W             # nur bauen
$S -- python3 -B $W --pruefen              # Platte gleich Bau? Prompts gleich Runde 4? Katalog passend?
$S -- python3 -B $W --selbsttest           # Unit-Tests der reinen Funktionen
```
"""


if __name__ == "__main__":
    main()
