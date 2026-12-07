#!/usr/bin/env python3
"""Runde 4 (BP-JSON-4, 7. Dezember 2026): einfache, fotorealistisch geschärfte Prompt-Reihe für alle fehlenden Bilder.

Grundlage sind die gehärteten Aufträge der Runde 3 (Fassung 2) in gemini-json/auftraege/. Je Bildstelle genau ein
Auftrag. Die Familienblöcke der Stilbibel (Dokument 13) bleiben wörtlich; neu kommen je Auftrag fünf Felder dazu:
  photography      Aufnahmetechnik wie bei einem echten Foto (Objektiv, Blende, ISO, Standpunkt, Schärfe)
  true_scale       echte Größen der Dinge im Bild (gegen falsche Proportionen)
  light_behaviour  wie das Licht der Familie physikalisch wirkt (nur Wirkung, keine Lichttechnik benennen)
  surface_detail   Oberflächen genau der Materialien, die im Motiv vorkommen
  authenticity     Echtheit je Familie (gegen Render-Look); bei Zeichnungen statt dessen drawing_precision
  hands_detail     nur wo Hände verlangt sind
Einzige Änderung an einem bestehenden Feld: L05a, Feld camera (Draufsicht statt Hintergrundunschärfe, A-113).

Erzeugt gemini-json/runde4/:
  START-CHROME.md   Text zum Einfügen in Claude in Chrome (Ablauf, Konten, Prüfung, Korrektursätze, Liste)
  p/<ID>.txt        je Auftrag der Einzeiler (Gemini-Prompt)
  reihe.json        dieselbe Reihe maschinenlesbar (für CODE beim Einlesen)
  ALLE-PROMPTS.md   alle Einzeiler in einer Datei (zum Kopieren von Hand)
  README.md         Auswahl, Ausschlüsse, Änderungen gegenüber Runde 3

Aufruf aus dem Repo-Wurzelordner:
  python3 _werkstatt/redesign-paket-2026-12/werkzeuge/runde4_paket.py [--pruefen]
"""
from __future__ import annotations

import argparse
import hashlib
import importlib.util
import json
import re
import shutil
import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
PAKET = HIER.parent
QUELLE = PAKET / "gemini-json" / "auftraege"
ZIEL = PAKET / "gemini-json" / "runde4"

BRANCH = "claude/charming-heisenberg-q4ocfc"
ROH = ("https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/" + BRANCH +
       "/_werkstatt/redesign-paket-2026-12/gemini-json/runde4/")
PRAEFIX = "Generate exactly one image that follows this JSON specification precisely: "
STAND = "7.12.2026"
FASSUNG = 2

# Gemini kennt beim Seitenverhältnis 1:1, 9:16, 3:4, 4:3 und 16:9 (wie Runde 3).
REGLER = {"1:1": "1:1", "4:3": "4:3", "3:2": "4:3", "16:9": "16:9", "21:9": "16:9", "9:16": "9:16", "3:4": "3:4"}

KONTEN = [("K1", "gemini.google.com/u/2/app", ""), ("K2", "gemini.google.com/u/7/app", ""),
          ("K3", "gemini.google.com/u/9/app", "macht weiße Hintergründe grau: nie für Zeilen mit W"),
          ("K4", "gemini.google.com/u/1/app", ""), ("K5", "gemini.google.com/u/8/app", "")]

TEILE = {
    1: "Pflicht: Bildstellen, die heute live einen Platzhalter zeigen",
    2: "Mobil-Köpfe im Hochformat (der Code zeigt sie unter 768 px statt des beschnittenen Querbilds)",
    3: "Zusatz: geplante Bilder ohne Bildstelle im Code (CODE bindet sie nach Bestehen ein)",
}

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
    (1, "DE-H1"), (1, "A04a"), (1, "F01a"), (1, "F02a"), (1, "K17a"), (1, "L08a"), (1, "L06a"), (1, "L52a"),
    (1, "L05a"), (1, "R10a"), (1, "L29a"), (1, "L24a"), (1, "L32a"), (1, "L36b"), (1, "R03a"), (1, "R05a"),
    (1, "R07a"),
    (2, "H01a-M"), (2, "DE-H1-mobil"), (2, "DE-H2-mobil"), (2, "DE-H3-mobil"), (2, "DE-H4-mobil"), (2, "DE-H5-mobil"),
    (3, "B03a"), (3, "L20a"), (3, "L27a"), (3, "DE-01"), (3, "DE-02"), (3, "DE-03"), (3, "DE-04"), (3, "DE-05"),
    (3, "DE-06"), (3, "DE-07"), (3, "DE-08"), (3, "DE-10"), (3, "DE-T1"),
]

# Bewusst nicht in der Reihe (README): E01–E08 (nur echte Fotos des Inhabers), K20/K21 (live, MA-73), H02-M und H03-M
# (keine Bildstelle), Varianten b/c der Runde 3 (je Bildstelle genügt ein Auftrag).

CAMERA_ERSATZ = {
    "L05a": ["50 to 85 mm lens used as an overhead flat-lay camera: the bare light oak workbench fills the whole frame, "
             "so no room or background is visible."],
}

DATEN: dict[str, dict] = {
    # ------------------------------------------------------------------ Teil 1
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
    "L08a": {
        "pruefen": "beide Bärte mit gleicher Spur; links abgenutzt, rechts neu; Tasten leer",
        "foto": ["Close-up photograph: full-frame camera, 85 mm lens at f/11, ISO 200, about 1 m from the keys, "
                 "viewpoint as described in the scene.",
                 "Focus on the two key blades, which lie in the same plane, so both cut patterns are equally sharp; the "
                 "workbench and the room behind them fall gradually out of focus."],
        "masse": [FLIPKEY, "The metal shavings are tiny, about 1 to 3 mm."],
        "oberflaeche": [SCHALE, TASTEN, "The original shell shows fine scuffs and its blade is slightly dulled with fine "
                        "scratches; the new blade is bright, with fresh, crisp cut edges.", EICHE, PFLANZE],
    },
    "L06a": {
        "pruefen": "Original und Rohling parallel, gleiche Richtung; Taster am Original, Fräser am Rohling",
        "foto": ["Close-up photograph: full-frame camera, 85 mm lens at f/5.6, ISO 200, viewpoint as described in the "
                 "scene.",
                 "Focus on the two vices, the tracer and the cutter wheel; the rest of the machine and the workbench fall "
                 "gradually out of focus."],
        "masse": ["The machine is a compact bench-top key copying machine about 35 cm wide; each vice is a few "
                  "centimetres wide and holds a car key whose blade is about 4.5 cm long; the cutter wheel is about 6 cm "
                  "in diameter."],
        "oberflaeche": ["The machine body is light grey powder-coated metal; the vices are hardened steel with fine "
                        "machining marks; the cutter wheel has fine, sharp teeth and the tracer a polished steel tip.",
                        "Both key heads are black plastic with a fine satin texture.",
                        "The original blade has crisp cut notches; the blank blade is smooth, bright and uncut."],
    },
    "L52a": {
        "pruefen": "beide Schlüssel gleiches Modell und gleiche Spur; links abgenutzt, rechts neues Gehäuse",
        "foto": ["Close-up photograph: full-frame camera, 85 mm lens at f/11, ISO 200, about 1 m from the keys, seen from "
                 "above at about forty degrees as described.",
                 "Focus on both keys, which lie in the same plane, so both shells and blades are equally sharp; the "
                 "workbench edge and the plant behind fall gradually out of focus."],
        "masse": [FLIPKEY],
        "oberflaeche": ["The old shell is black plastic with real wear: fine scratches, rubbed, slightly shiny edges and "
                        "dull, slightly greyish buttons; the new shell is crisp matte black plastic with a fine, even "
                        "texture.",
                        "Both blades are polished steel with the same crisp, milled wavy track.",
                        "The work mat is light grey matte rubber.", EICHE, PFLANZE],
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
    "L29a": {
        "pruefen": "Zylinder mit Profilumriss, Schließbart nach unten; Schraubendreher in der Stulpschraube; zwei Hände",
        "foto": ["Close-up photograph: full-frame camera, 50 mm lens at f/4, ISO 200, on the stairwell side at lock "
                 "height as described.",
                 "Focus on the faceplate, the screwdriver tip and the new cylinder; the door leaf and the stairwell wall "
                 "fall gradually out of focus."],
        "masse": ["The euro profile cylinder is about 7 cm long and 1.7 cm wide; the faceplate on the door edge is about "
                  "2 cm wide; the screwdriver is about 20 cm long; the hands are adult hands in natural proportion to "
                  "these parts."],
        "oberflaeche": [ZYLINDER, "The faceplate is brushed stainless steel with fine parallel brushing lines.",
                        "The screwdriver has a hardened steel shaft and a grey and black plastic handle.",
                        "The key in the cylinder is nickel-silver with a soft metallic sheen.",
                        "The door leaf is light grey with a smooth satin finish.", WAND],
        "haende": 2,
    },
    "L24a": {
        "pruefen": "Wandleser scharf; Drücker spiegelbildlich, jeder zur Bandseite; keine Schilder, keine Betten",
        "foto": ["Photograph: full-frame camera, 50 mm lens at f/5.6, ISO 200, about four metres from the door at eye "
                 "level, slightly from the left as described.",
                 "Focus on the wall reader and the double door; the corridor behind falls gradually out of focus."],
        "masse": ["The double door is about 2.1 m high and 1.6 m wide in total; the wall reader is about 15 cm high and "
                  "8 cm wide, mounted at handle height, about 1.05 m above the floor; the lever handles are about 13 cm "
                  "long."],
        "oberflaeche": ["The wall reader is smooth white plastic with a dark, glossy reading field.",
                        "The lever handles are brushed stainless steel with soft elongated highlights.",
                        "The door leaves are white with a smooth satin finish; the narrow glass panels show real, subtle "
                        "reflections.",
                        "The pale grey floor has a soft sheen.", WAND],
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
    "R07a": {
        "pruefen": "geschlossene Wohnungstür von innen; Drücker zeigt zur Bandseite; kein Schild",
        "foto": ["Photograph: full-frame camera, 50 mm lens at f/4, ISO 200, at handle height from a three-quarter angle "
                 "from the left as described.",
                 "Focus on the lever handle and the cylinder; the hallway falls gradually out of focus."],
        "masse": ["The door leaf is about 2 m high and 90 cm wide; the lever handle is about 13 cm long at about 1.05 m "
                  "height; the round rose and the round escutcheon are each about 5 cm across."],
        "oberflaeche": [LACK_WEISS, "The lever handle and its rose are brushed stainless steel.", ZYLINDER,
                        "The hallway walls are matte white; the coat rail is slim matte metal.", PFLANZE],
    },
    # ------------------------------------------------------------------ Teil 2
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
    # ------------------------------------------------------------------ Teil 3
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
    "L20a": {
        "pruefen": "Plan nur Raster mit Punkten, keine Zeichen; Zylinder nach Länge sortiert, Kanal aufrecht",
        "foto": ["Photograph: full-frame camera, 50 mm lens at f/5.6, ISO 200, three-quarter view from the front left "
                 "and slightly above as described.",
                 "Focus on the cylinders in the tray; the plan sheet at the side is slightly softer."],
        "masse": ["The profile cylinders are about 6 to 9 cm long and 1.7 cm wide; the tray compartments fit them; the "
                  "plan sheet is an A4 sheet."],
        "oberflaeche": [ZYLINDER, "The tray is matte light grey plastic.",
                        "The plan sheet is matte white paper with a faint fibre texture, printed only with a clean grid "
                        "and small black dots.", EICHE, PFLANZE],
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
    "DE-01": {"pruefen": "Schlüssel gleitet aus dem Umschlag, Anhänger leer; Zeichnung",
              "masse": ["The padded envelope is about 16 by 11 cm; the house key is about 6 cm long; the paper tag is "
                        "about 4 cm long."]},
    "DE-02": {"pruefen": "nur Spannbacken, Rohling und Fräser, ohne Maschine; Zeichnung",
              "masse": ["The house key blank is about 6 cm long; the cutter wheel is about 6 cm in diameter; the clamp "
                        "jaws are a few centimetres wide."]},
    "DE-03": {"pruefen": "Karton ohne Aufdruck oder Etikett; Schlüssel am Ring; Zeichnung",
              "masse": ["The shipping box is small, about 15 by 10 by 6 cm; the house key is about 6 cm long; the split "
                        "ring is about 2.5 cm across."]},
    "DE-04": {"pruefen": "Block leer; Hausschlüssel, Autoschlüssel und Zylinder; Zeichnung",
              "masse": ["The notepad is about 15 by 10 cm; the pencil about 17 cm; the house key about 6 cm; the flip car "
                        "key about 10 cm with its blade folded out; the profile cylinder about 7 cm long."]},
    "DE-05": {"pruefen": "Karte ohne Zeichen; Schlüssel und passender Zylinder; Zeichnung",
              "masse": ["The plastic card has the size of a bank card, about 8.6 by 5.4 cm; the house key is about 6 cm "
                        "long; the profile cylinder about 7 cm."]},
    "DE-06": {"pruefen": "Zylinder liegend, Längsseite quer im Bild (leichte Schrägsicht von oben links wie bei allen "
                         "Zeichnungen ist richtig), Maßlinien ohne Zahlen; Zeichnung",
              "masse": ["The profile cylinder is about 7 cm long and 1.7 cm wide, with the cam in the middle; it lies with "
                        "its long side across the frame, so that the dimension lines run parallel to it, from the cam to "
                        "each end face."]},
    "DE-07": {"pruefen": "leerer Drahtkorb mit zwei Henkeln; Zeichnung",
              "masse": ["The wire shopping basket is about 35 cm wide and 20 cm high."]},
    "DE-08": {"pruefen": "Lupe über einem Hausschlüssel, darunter leicht vergrößert; Zeichnung",
              "masse": ["The lens of the magnifying glass is about 7 cm across; the house key is about 6 cm long.",
                        "Only the part of the key seen through the lens appears slightly magnified, and only inside the "
                        "rim of the lens; outside the lens the key keeps its true size, and it stays one single key."]},
    "DE-10": {"pruefen": "Karte ohne Gesicht, Text und Symbole; Zeichnung",
              "masse": ["The card has the size of a bank card, about 8.6 by 5.4 cm; the car key and the house key are "
                        "each about 6 to 10 cm long."]},
    "DE-T1": {
        "pruefen": "gleichmäßig dunkle Putzfläche ohne Kanten, Lichtflecken oder Vignette",
        "foto": ["Material photograph: full-frame camera on a tripod, 50 mm macro lens square to the wall, f/8, ISO 100; "
                 "the whole surface is evenly sharp."],
    },
}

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


# ---------------------------------------------------------------------------------------------- Reihe bauen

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


def reihe_bauen() -> list[dict]:
    ids = [aid for _, aid in REIHE]
    doppelt = sorted({x for x in ids if ids.count(x) > 1})
    ohne_daten = sorted(set(ids) - set(DATEN))
    zuviel_daten = sorted(set(DATEN) - set(ids))
    if doppelt or ohne_daten or zuviel_daten:
        raise SystemExit(f"Reihe und Daten passen nicht: doppelt {doppelt}, ohne Daten {ohne_daten}, Daten ohne Zeile "
                         f"{zuviel_daten}")
    liste = []
    for nr, (teil, aid) in enumerate(REIHE, 1):
        j = json.loads((QUELLE / f"{aid}.json").read_text(encoding="utf-8"))
        a, gp = j["auftrag"], j["gemini_prompt"]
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


def tabelle(liste: list[dict]) -> str:
    z = ["| Nr | ID | Format | W | Motiv | Besonders prüfen | Korrektur |", "|---|---|---|---|---|---|---|"]
    teil = 0
    for a in liste:
        if a["teil"] != teil:
            teil = a["teil"]
            z.append(f"| | **Teil {teil}** | | | {TEILE[teil]} | | |")
        ks = ", ".join(k.removeprefix("KS-") for k in a["korrektur_erlaubt"])
        z.append(f"| {a['nr']} | {a['auftrag_id']} | {a['regler']} | {'W' if a['weissgrund'] else ''} | "
                 f"{a['titel']} | {a['pruefen']} | {ks} |")
    return "\n".join(z)


def katalog(mod) -> str:
    z = ["| Kürzel | Fehler (genau dieser eine) | Satz, wörtlich im selben Chat senden |", "|---|---|---|"]
    for k, wann in KS_WANN.items():
        z.append(f"| {k.removeprefix('KS-')} | {wann} | {mod.KORREKTUREN[k]} |")
    return "\n".join(z)


def start_md(liste: list[dict], mod) -> str:
    pflicht = sum(1 for a in liste if a["teil"] == 1)
    konten = "\n".join(f"| {k} | `{u}` | {h} |" for k, u, h in KONTEN)
    t = START.replace("<<ANZAHL>>", str(len(liste))).replace("<<PFLICHT>>", str(pflicht))
    t = t.replace("<<KONTEN>>", konten).replace("<<KATALOG>>", katalog(mod)).replace("<<ROH>>", ROH + "p/")
    t = t.replace("<<TABELLE>>", tabelle(liste)).replace("<<STAND>>", STAND).replace("<<FASSUNG>>", str(FASSUNG))
    return t


def alle_md(liste: list[dict]) -> str:
    z = [f"# Runde 4 · alle Prompts (BP-JSON-4, Stand {STAND})", "",
         "Zum Kopieren von Hand, falls die Erweiterung eine Adresse nicht öffnen kann. Je Auftrag: Format einstellen, "
         "den Einzeiler vollständig einfügen, senden. Ablauf und Prüfung stehen in `START-CHROME.md`.", ""]
    for a in liste:
        z += [f"## {a['nr']} · {a['auftrag_id']} · {a['titel']}", "",
              f"Format **{a['regler']}**{' · W (nicht in K3)' if a['weissgrund'] else ''} · {a['familie']} · "
              f"Besonders prüfen: {a['pruefen']}", "", "```text", a["prompt"], "```", ""]
    return "\n".join(z)


def readme_md(liste: list[dict]) -> str:
    zeichen = sorted(a["zeichen"] for a in liste)
    anzahl = {t: sum(1 for a in liste if a["teil"] == t) for t in TEILE}
    t = README.replace("<<ANZAHL>>", str(len(liste))).replace("<<T1>>", str(anzahl[1]))
    t = t.replace("<<T2>>", str(anzahl[2])).replace("<<T3>>", str(anzahl[3]))
    t = t.replace("<<ZMIN>>", str(zeichen[0])).replace("<<ZMAX>>", str(zeichen[-1])).replace("<<STAND>>", STAND)
    t = t.replace("<<FASSUNG>>", str(FASSUNG))
    return t


def schreiben(liste: list[dict], mod) -> dict[str, str]:
    dateien = {
        "START-CHROME.md": start_md(liste, mod),
        "ALLE-PROMPTS.md": alle_md(liste),
        "README.md": readme_md(liste),
        "reihe.json": json.dumps({"paket": "BP-JSON-4", "fassung": FASSUNG, "stand": STAND, "teile": TEILE,
                                  "konten": [{"konto": k, "adresse": u, "hinweis": h} for k, u, h in KONTEN],
                                  "regler": REGLER, "korrekturen": {k: mod.KORREKTUREN[k] for k in KS_WANN},
                                  "auftraege": liste}, ensure_ascii=False, indent=1),
    }
    for a in liste:
        dateien[f"p/{a['auftrag_id']}.txt"] = a["prompt"] + "\n"
    return dateien


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--pruefen", action="store_true", help="nur bauen und prüfen, nichts schreiben")
    args = p.parse_args()
    mod = generator()
    liste = reihe_bauen()
    dateien = schreiben(liste, mod)
    na = "".join(sorted({c for a in liste for c in a["nicht_ascii"]}))
    print(f"Aufträge {len(liste)} · Teile " + ", ".join(f"{t}: {sum(1 for a in liste if a['teil'] == t)}" for t in TEILE)
          + f" · Zeichen {min(a['zeichen'] for a in liste)}–{max(a['zeichen'] for a in liste)}"
          + (f" · Nicht-ASCII in alten Feldern: {na}" if na else ""))
    if args.pruefen:
        return
    if ZIEL.exists():
        shutil.rmtree(ZIEL)
    for name, inhalt in dateien.items():
        pfad = ZIEL / name
        pfad.parent.mkdir(parents=True, exist_ok=True)
        pfad.write_text(inhalt, encoding="utf-8")
    print(f"geschrieben: {len(dateien)} Dateien nach {ZIEL.relative_to(PAKET.parent.parent)}")


START = r"""# Bilder erzeugen · Runde 4 (Fassung <<FASSUNG>>, Stand <<STAND>>)

Diesen ganzen Text in Claude in Chrome einfügen. Die fünf Gemini-Konten bleiben in Chrome angemeldet.

**Auftrag:** Erzeuge mit Gemini für jede Zeile der Liste (Abschnitt 6) genau ein gutes Bild und lade es herunter.
Sonst nichts: nichts hochladen, nichts teilen, keine Einstellungen ändern, keine E-Mail-Adressen notieren. Arbeite ohne
Rückfragen durch, bis die Liste fertig ist oder alle fünf Konten ihr Limit erreicht haben. Ich beauftrage ausdrücklich,
dafür reihum zwischen den fünf Konten zu wechseln. Es sind <<ANZAHL>> Zeilen; die ersten <<PFLICHT>> sind die
wichtigsten.

## 1 · Konten

| Konto | Adresse | Hinweis |
|---|---|---|
<<KONTEN>>

Je Konto ein eigener Tab, dazu ein Tab „Prompt“. Steht in der Adresse eines Konto-Tabs nach dem Laden nicht mehr
dieselbe Nummer wie in der Tabelle (bei K3 etwa /u/9/), nutzt du dieses Konto nicht und notierst das. Vor dem ersten
Bild in einem Konto liest du das angezeigte Modell. Steht dort „Lite“ oder „Flash-Lite“, ruht das Konto wie bei einer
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

1. **Keine Schrift und keine Zeichen:** keine Buchstaben, Ziffern, Logos, Embleme, Symbole auf Tasten, Kennzeichen
   oder Hausnummern; kein Wasserzeichen und kein Stern in den Ecken.
2. **Keine Personen, keine Gesichter**, auch nicht gespiegelt. Hände nur, wo die Zeile sie nennt: je fünf Finger,
   keine Ringe, keine Uhr.
3. **Mechanik stimmt:** Schlüssel mit Reide und gefrästem Bart (nur der Rohling in L06a und DE-02 darf glatt sein);
   nichts doppelt, verschmolzen oder schwebend (ein Freisteller ohne Schatten wie K17a schwebt nicht); die Anzahl
   stimmt.
4. **Motiv, Blickwinkel und Format** wie bestellt, und „Besonders prüfen“ der Zeile ist erfüllt. Beim Format gilt
   die Spalte „Format“ oder das Seitenverhältnis am Ende des Prompts (DE-H1 also 16:9 oder 21:9, L05a 4:3 oder 3:2).
5. **Wirkt echt:** Ein Foto sieht aus wie ein echtes Foto, nicht wie ein 3D-Render, ohne Wachs- oder Plastikglanz,
   ohne Studiolicht oder andere Lichttechnik im Bild (eine Leuchte, die die Zeile zeigen soll, wie in H01a-M und
   DE-H2-mobil, ist richtig). Eine Zeichnung sieht aus wie Tusche und Bleistift auf Papier. Bei **W** ist
   der Hintergrund bis an alle Ränder rein weiß.
6. **Keine Marke erkennbar:** Auto, Motorrad und Schlüsselköpfe erinnern an kein echtes Modell.

Im Zweifel gilt ein Bild als nicht bestanden.

## 4 · Korrektursätze

Nur bei genau einem dieser Fehler, einmal je Versuch, wörtlich im selben Chat, und nur, wenn sein Kürzel in der
Spalte „Korrektur“ der Zeile steht (Abschnitt 6):

<<KATALOG>>

Bei F01a und F02a gehört ein weicher Schatten direkt unter dem Fahrzeug zum Bild; er ist kein Boden. Dort hängst
du an den WEISS-Satz, ebenfalls wörtlich, diesen Satz an:
`Keep the soft shadow directly under the vehicle; everything else around the vehicle is pure white.`

Bei R10a, L29a und B03a gehören die Hände zum Motiv. Dort hängst du an den PERSON-Satz, ebenfalls wörtlich, diesen
Satz an: `Keep the hand or hands exactly as they are.`

Kein Korrektursatz, sondern gleich der zweite Versuch: falsches Motiv, falscher Blickwinkel, falsche Anzahl, Marke
erkennbar, mehrere Fehler zugleich oder ein Fehler, dessen Kürzel nicht in der Spalte „Korrektur“ der Zeile steht.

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

README = r"""# Runde 4 · Bilderzeugung, fotorealistisch geschärft (BP-JSON-4, Fassung <<FASSUNG>>, Stand <<STAND>>)

**Wozu:** Mit diesem Paket erzeugt Claude in Chrome über die fünf Gemini-Konten alle Bilder, die der Seite heute noch
fehlen. Es macht nur das: Bilder erzeugen, prüfen und herunterladen. **Start:** den ganzen Text aus `START-CHROME.md`
in Claude in Chrome einfügen.

## Inhalt

| Datei | Zweck |
|---|---|
| `START-CHROME.md` | Text für Claude in Chrome: Ablauf, Konten, Prüfung, Korrektursätze und die Liste mit <<ANZAHL>> Zeilen |
| `p/<ID>.txt` | je Zeile der Gemini-Prompt als Einzeiler; die Erweiterung liest ihn über die Rohadresse |
| `ALLE-PROMPTS.md` | alle Einzeiler in einer Datei, falls man von Hand kopieren will |
| `reihe.json` | dieselbe Reihe maschinenlesbar, mit Zieldatei, Alt-Text und Bildstelle (für CODE beim Einlesen) |

## Auswahl: je Bildstelle genau ein Auftrag

- **Teil 1, <<T1>> Zeilen (Pflicht):** Bildstellen, die heute live einen Platzhalter zeigen: DE-H1, A04, F01, F02,
  K17, L08, L06, L52, L05, R10, L29, L24, L32, L36, R03, R05 und R07. Die Liste ist gegen den Code geprüft:
  Bildverweise in `src/` minus `src/bilder/register.ts`.
- **Teil 2, <<T2>> Zeilen:** Mobil-Köpfe im Hochformat 9:16 für H01 und DE-H1 bis DE-H5. Der Code kann sie zeigen
  (`HeroBild` mit `mobil`, Einlesen mit Endung `-mobil`); heute sieht man mobil das beschnittene Querbild.
- **Teil 3, <<T3>> Zeilen (Zusatz):** geplante Bilder ohne Bildstelle im Code: B03, L20, L27, DE-01 bis DE-08, DE-10
  und DE-T1. CODE bindet sie ein, wenn sie bestehen.

**Bewusst nicht dabei:**
- E01 bis E08: Das sind echte Fotos des Inhabers. Sie werden nie erzeugt (R4, R12, MA-72).
- K20 und K21: Beide sind live. Neu erzeugt werden sie nur, wenn der Inhaber das bei MA-73 so entscheidet.
- H02 und H03 mobil: Beide Bilder haben keine Bildstelle.
- Varianten b und c der Runde 3: Je Bildstelle reicht ein Auftrag. Wenn am Ende noch Kontingent frei ist, gibt es für
  Teil 1 ein Zweitbild als Auswahl („Zugabe“).

## Was an den Prompts neu ist

Grundlage sind die gehärteten Prompts der Runde 3 (Fassung 2) mit allen `critical_details`. Die Familienblöcke der
Stilbibel bleiben wörtlich, damit neue Bilder zu den Bildern passen, die schon live sind. Neu sind diese Felder:

| Feld | Inhalt |
|---|---|
| `photography` | Aufnahme wie bei einem echten Foto: Kamera, Brennweite, Blende, ISO, Standpunkt, worauf scharf gestellt ist |
| `true_scale` | echte Maße der Dinge im Bild (Schlüssel etwa 10 cm, Profilzylinder etwa 7 × 1,7 cm, Tür 2 m) gegen falsche Proportionen |
| `light_behaviour` | wie das Licht der Familie wirkt (Schattierung, Kontaktschatten, Abfall); Lichttechnik wird nie benannt, weil sie sonst im Bild erscheint |
| `surface_detail` | Oberflächen genau der Materialien im Motiv: Eiche mit Poren, gebürsteter Edelstahl, satiniertes Nickel, Kunststoff mit Formnaht |
| `authenticity` | Echtheit je Familie: feines Korn, natürlicher Schärfeverlauf, kein HDR, kein Wachs- oder Render-Look; bei Weißgrund ohne Korn und Vignette |
| `hands_detail` | nur bei Händen (L29, R10, B03): Hautstruktur, fünf Finger, ohne Ringe und Uhr |
| `drawing_precision` | bei Zeichnungen statt `authenticity`: genaue Proportionen, klare Formen, die auch bei 88 px erkennbar bleiben |

- **Zeichnungen bleiben Zeichnungen.** A04 steht in der Reihe der Aufgaben-Kacheln neben A01, A02, A03, A05 und A06,
  die alle gezeichnet sind. DE-01 bis DE-08 und DE-10 gehören zur selben Zeichnungsfamilie wie DE-09, das schon live
  ist. Ein Foto würde dort aus der Reihe fallen.
- **Keine Reizwörter.** Wörter wie „hyperrealistic“, „8K“ oder „masterpiece“ kommen nicht vor, weil sie Generatoren in
  den überzeichneten Render-Look treiben. Echt wirkt ein Bild durch Fotosprache (Objektiv, Blende, Licht, Material).
  Das Werkzeug lehnt diese Wörter und alle Lichttechnik-Wörter in den neuen Feldern ab.
- **Eine Berichtigung:** L05 ist eine Draufsicht. Dort hieß das Feld `camera` bisher „Hintergrund weich“, und dieser
  Hintergrund widersprach der Draufsicht. Jetzt füllt die Werkbank das ganze Bild.
- Die Einzeiler haben <<ZMIN>> bis <<ZMAX>> Zeichen.

## Gegenprüfung (Fassung 2)

Sechs Prüfer haben Fassung 1 gegengelesen: Szenen, Köpfe, Freisteller und Zeichnungen, Startblatt, Vollständigkeit.
Eine Jury hat jeden ihrer 30 Befunde entschieden (14 angepasst übernommen, 16 abgelehnt) und 5 eigene ergänzt.
Geändert:

- **Schärfe passend zur Optik:** L08 und L52 mit f/11 aus etwa 1 m. R10 aus etwa 70 cm unter 45 Grad, damit der
  Schlüssel unter dem Handy sichtbar bleibt.
- **Köpfe:** Der Lichtsatz verweist nicht mehr auf eine Lampe „in der Szene“. DE-H1 bekommt in beiden Fassungen eine
  Lichtquelle rechts außerhalb des Bildes, DE-H4 mobil nur das Statuslicht. Lichtquellen bleiben klar, ohne Dunsthof.
- **Zeichnungen:** DE-06 liegt mit der Längsseite quer im Bild, DE-08 vergrößert nur innerhalb der Lupe. A04 zeigt
  vier Schlüssel gleicher Form mit verschiedenen Einschnitten, flach vor dem Modell.
- **Startblatt:**
  - Den Prompt über die Zwischenablage einfügen.
  - Die Kontonummer im Tab prüfen.
  - „Lite“ ruht wie ein Limit.
  - Ein technischer Fehler läuft im nächsten Konto weiter; nach drei Fehlern ist die Zeile zurückgestellt.
  - Ausnahmen gelten für die Rohlinge (L06, DE-02), den Freisteller (K17) und die gewollten Leuchten (H01, DE-H2 mobil).
  - Die Zugabe ist ein eigener Durchgang.
  - Korrektursätze gelten nur mit einem Kürzel aus der Spalte „Korrektur“ der Zeile (wie in Runde 3).
- **Abgelehnt** unter anderem: der Nocken am Zylinderende (beim Doppelzylinder sitzt er in der Mitte), ein
  Kontaktschatten bei K17 (Stilbibel: Freisteller ohne Schatten) und Dateinamen im Protokoll (Claude in Chrome sieht
  die Downloadliste nicht).
- **Schlussprüfung von Fassung 2:**
  - Drei Prüfer haben die geänderten Prompts, einen Trockenlauf des Startblatts und die Konsistenz geprüft und
    16 Befunde gemeldet. Die Jury hat 3 übernommen und 13 abgelehnt.
  - Übernommen sind die Formatregel für DE-H1 (16:9 oder 21:9) und L05 (4:3 oder 3:2) und zwei Zusatzsätze:
    Bei WEISS bleibt der Schatten unter F01 und F02, bei PERSON bleiben die Hände in R10, L29 und B03.
  - Bei DE-H4 mobil beleuchtet das Statuslicht den Leser nicht mehr. Der Satz widersprach „Reader faces … stay blank
    and dark“.

## Nach dem Lauf (CODE)

Der Nutzer gibt die heruntergeladenen `Gemini_Generated_Image_*` als ZIP und das Chat-Protokoll an CODE. CODE ordnet
jede Datei über die Reihenfolge der Downloads, die Uhrzeit und die Sichtmerkmale zu (wie Runde 3, Betriebsart B). Dann
liest CODE die Bilder mit `_werkstatt/ausbau/werkzeuge/bilder-einlesen.mjs` ein. Zieldatei, Alt-Text und Bildstelle
jeder Zeile stehen in `reihe.json`. Ein Bild geht erst nach CODEs eigener Prüfung live.

## Neu bauen

```bash
python3 _werkstatt/redesign-paket-2026-12/werkzeuge/runde4_paket.py
```
"""


if __name__ == "__main__":
    main()
