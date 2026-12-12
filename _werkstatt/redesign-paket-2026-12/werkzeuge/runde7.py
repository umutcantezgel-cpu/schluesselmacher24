#!/usr/bin/env python3
"""Runde 7 der Bildprompts: Gestaltungselemente (Paket BP-GE-1, Stand 12.12.2026).

Auftrag des Nutzers vom 12.12.2026: Gestaltungselemente, keine hyperrealistischen Szenen, sondern Formen, Licht,
Material und Struktur, wie Webdesigner sie nutzen, damit die Seite lebhafter und eigener wirkt. Erzeugt werden sie
mit Claude in Chrome über die fünf Gemini-Konten (Ablauf der Runden 4 bis 6).

Formsprache (KONZEPT.md): Jedes Element stammt aus der Schließtechnik (Stift, Feder, Kern, Schließbart, Schlüsselbart,
Profilnut, Rändel, Fräser, Ring). Alle Bilder sind Graustufen auf reinem Schwarz. CODE macht daraus Alphamasken
und färbt sie über die Tokens der Seite (Markenfarbe, Bereichsakzent, Bühne). So passen sie zu Orange wie zu
Dunkelblau (MA-61, MA-65). Strukturen füllen das ganze Bild und laufen als leise Fläche.

Aufruf (aus der Repository-Wurzel):
  python3 _werkstatt/redesign-paket-2026-12/werkzeuge/runde7.py [--pruefen]

Schreibt runde7/p/<ID>.txt (reines ASCII-JSON mit dem Präfix der Runden 4 bis 6), runde7/reihe.json,
runde7/UEBERSICHT.md, runde7/START-CHROME.md (Startblatt ohne Liste), runde7/LISTE.md (Liste als reine Daten) und
runde7/alle-prompts.json. --pruefen schreibt nichts.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

WURZEL = Path(__file__).resolve().parents[3]
GJ = WURZEL / "_werkstatt" / "redesign-paket-2026-12" / "gemini-json"
ZIEL = GJ / "runde7"
PRAEFIX = "Generate exactly one image that follows this JSON specification precisely: "
BRANCH = "claude/charming-heisenberg-q4ocfc"
ROH = f"https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/{BRANCH}/"
URL = ROH + "_werkstatt/redesign-paket-2026-12/gemini-json/runde7/p/"
LISTE_URL = ROH + "_werkstatt/redesign-paket-2026-12/gemini-json/runde7/LISTE.md"
KONTEN_URL = ("https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/main/_werkstatt/"
              "redesign-paket-2026-12/gemini-json/runde4/START-CHROME.md")
STAND = "12.12.2026"

# Seitenverhältnis im Prompt -> Einstellung im Regler von Gemini (21:9 gibt es dort nicht).
REGLER = {"1:1": "1:1", "4:3": "4:3", "16:9": "16:9", "21:9": "16:9", "9:16": "9:16"}
LAGE = {"1:1": "square", "4:3": "landscape", "16:9": "landscape", "21:9": "landscape", "9:16": "portrait"}

PFLICHT = [
    "image_type", "purpose", "subject", "composition", "background", "lighting", "colour_palette", "materials",
    "style", "quality", "strictly_forbidden", "avoid", "self_check_before_output", "output",
]

# ---------------------------------------------------------------- gemeinsame Blöcke

ZWECK_MASKE = (
    "Decorative design element for the website of a premium German locksmith. The web designer will turn the "
    "brightness of this image into a transparency mask and tint it in the brand colour, so it must be a clean "
    "greyscale image: the subject in light tones, everything else pure black."
)
ZWECK_STRUKTUR = (
    "Decorative surface texture for the website of a premium German locksmith. The web designer will make it "
    "seamless and lay it very faintly over coloured areas, so it must be an evenly lit greyscale texture that fills "
    "the whole frame."
)
SCHWARZ = (
    "Pure black (#000000) everywhere outside the subject, right up to all four edges: no grey haze, no fog, no "
    "vignette, no gradient, no floor, no horizon, no reflections of the subject on a surface, no dust and no specks."
)
STRUKTUR_GRUND = (
    "No background: the texture itself fills the entire frame from edge to edge, with no object, no border, no "
    "frame and no empty area."
)
GRAU = (
    "Strictly neutral greyscale: only black, graphite, grey, silver and white. No colour at all, no warm or cool "
    "tint, no coloured light, no coloured reflections."
)
STAHL = ["Polished and brushed stainless steel with crisp machined edges; every surface is plain metal."]
LICHT_MAT = ["Pure light: thin, crisp lines of white light with a narrow soft glow; no physical object is visible."]
STIL_OBJEKT = [
    "Abstract, sculptural and precise, like the key visual of a high-end industrial design studio: one clear idea, "
    "generous negative space, nothing decorative added.",
    "Invented, generic lock parts derived from the mechanics of a pin tumbler lock; no real product, no "
    "manufacturer design, no recognisable brand features.",
]
STIL_LICHT = [
    "Abstract long-exposure light painting with a calm, precise, technical character: smooth, continuous, "
    "confident strokes, like a light drawing made by an engineer.",
    "Elegant and minimal: one clear idea, generous empty black space, nothing decorative added.",
]
STIL_STRUKTUR = [
    "Close, frontal, perfectly flat macro photograph of a real machined or worked surface, like a material sample "
    "in an industrial design library.",
    "Subtle and refined: medium-low contrast, fine detail, no dominant single feature that would repeat visibly.",
]
GUETE = [
    "Very high resolution, razor-sharp where in focus, smooth tonal gradations, no noise, no banding, no "
    "compression artefacts, no jagged or stair-stepped edges.",
    "Clean and premium: it must look intentional and expensive, never like clip art, a stock 3D render or a "
    "sci-fi wallpaper.",
]
VERBOTEN = [
    "Absolutely no text, letters, numbers, digits, symbols, logos, brand names, emblems, trademarks, watermarks, "
    "signatures, scales, markings or labels anywhere in the image.",
    "No stamped, engraved or embossed characters or marks on any surface.",
    "No people, no faces, no hands, no fingers, no body parts, also not in reflections.",
    "No lock picks, tension tools, drills, crowbars, broken locks, damaged doors or anything suggesting a break-in.",
    "No real product: nothing may resemble the shape or details of a specific manufacturer's key, cylinder or lock.",
]
VERMEIDEN = [
    "colour of any kind", "neon", "sci-fi HUD or interface graphics", "sparks", "glitter", "particles", "smoke",
    "fog", "bokeh balls", "lens flares", "stars, planets or galaxies", "fantasy glow", "cyberpunk", "clip art",
    "flat cartoon style", "plastic CGI look", "busy or cluttered composition", "gradient backdrops", "vignette",
    "frames or borders", "duplicated or melted geometry",
]
PRUEFEN_MASKE = [
    "Is the background pure black right up to all four edges, with no haze, floor or specks?",
    "Is the whole image neutral greyscale without any colour tint?",
    "Is there no text, number, symbol, logo, watermark, person or hand anywhere?",
    "Does the composition leave exactly the empty black space that is asked for?",
    "Is every edge clean and is the subject exactly what is described, nothing more?",
]
PRUEFEN_STRUKTUR = [
    "Does the texture fill the entire frame edge to edge, with no object, border or empty area?",
    "Is the lighting perfectly even, without vignette, bright centre or dark corners?",
    "Is the whole image neutral greyscale without any colour tint?",
    "Is there no text, number, symbol, logo, watermark, person or hand anywhere?",
]

KOMP = {
    # Teil 1: Kopf der Startseite und der Themenwelten
    "kopf_desktop": [
        "The subject sits in the right 45 percent of the frame; the left 55 percent stays completely black and empty, "
        "because the headline will be placed there.",
        "Keep all important parts inside the middle 70 percent of the image height, so that a wider 21:9 crop still "
        "shows the whole subject.",
    ],
    "kopf_mobil": [
        "The subject sits in the lower third of the frame, between about 66 and 92 percent of the image height; the "
        "upper two thirds stay completely black and empty, because the headline will be placed there.",
    ],
    "mitte": ["The subject is centred with a pure black margin of at least 12 percent on all four sides."],
    "mitte_eng": ["The subject is centred with a pure black margin of at least 8 percent on all four sides."],
    "ecke": ["The subject sits in the top right quarter of the frame and may run off the top and right edges; the "
             "rest of the image stays completely black and empty."],
    "band_unten": ["The subject forms a long horizontal band along the bottom 25 percent of the frame and runs off "
                   "the left and right edges; the upper 75 percent stays completely black and empty."],
    "band_oben": ["The subject forms a long horizontal band along the top 25 percent of the frame and runs off the "
                  "left and right edges; the lower 75 percent stays completely black and empty."],
    "band_mitte": ["The subject forms a long horizontal band through the vertical centre of the frame and runs off "
                   "the left and right edges; above and below it the image stays completely black."],
    "rechts_seite": ["The subject runs vertically along the right 30 percent of the frame from top to bottom; the "
                     "left 70 percent stays completely black and empty."],
    "voll": ["The texture covers the whole frame evenly; there is no centre of attention."],
    "diagonal": ["The subject crosses the frame diagonally from the lower left to the upper right and may run off "
                 "both of these edges; the other two corners stay black."],
}

LEER_DESKTOP = "linke 55 % schwarz und leer"
LEER_MOBIL = "obere zwei Drittel schwarz und leer"


def ausgabe(verhaeltnis: str) -> dict:
    lage = LAGE[verhaeltnis]
    satz = {"square": "Square image", "landscape": "Landscape image", "portrait": "Portrait image"}[lage]
    return {"aspect_ratio": verhaeltnis, "orientation": lage, "number_of_images": 1,
            "sentence": f"{satz}, aspect ratio {verhaeltnis}."}


# ---------------------------------------------------------------- Bausteine je Art

AUFNAHME_OBJEKT = ("Monochrome studio macro photograph of an abstract metal object on pure black, shot with a "
                   "full-frame camera and a 100 mm macro lens at f/11 with deep focus.")
AUFNAHME_FLACH = ("Monochrome studio macro photograph of an abstract metal object on pure black, shot with a "
                  "full-frame camera and a 100 mm macro lens at f/4 with a shallow depth of field.")
AUFNAHME_SPUR = ("Monochrome long-exposure studio photograph of a moving metal object on pure black, shot with a "
                 "full-frame camera and a 100 mm macro lens at f/11.")
AUFNAHME_GLAS = ("Monochrome studio macro photograph of a small glass object on pure black, shot with a full-frame "
                 "camera and a 100 mm macro lens at f/11 with deep focus.")

# Kantenlicht: Körper dunkel, nur Kanten hell (Bänder, Bart im Gegenlicht).
LICHT_KANTE = ["One large soft light from above and behind plus a thin rim light, so the metal edges glow in bright "
               "silver lines while the body falls into deep graphite shadow; no light spills onto the background."]
# Körperlicht (Jury A-133): Die Helligkeit wird später Deckkraft der Maske; der Körper muss als helle Form stehen.
LICHT_KOERPER = ["One large soft light from above and behind plus a thin rim light, so the metal edges glow in bright "
                 "silver lines and the body stays clearly visible in soft silver and mid-grey tones that model its "
                 "shape; no light spills onto the background."]


def objekt(subject: list[str], komp: str, verhaeltnis: str, *, licht: list[str] | None = None,
           material: list[str] | None = None, extra: list[str] | None = None, aufnahme: str | None = None) -> dict:
    return {
        "image_type": aufnahme or AUFNAHME_OBJEKT,
        "purpose": ZWECK_MASKE,
        "subject": subject + ["Only what is described here is in the image, in exactly the stated number."],
        "composition": KOMP[komp] + (extra or []),
        "background": SCHWARZ,
        "lighting": licht or LICHT_KANTE,
        "colour_palette": GRAU,
        "materials": material or STAHL,
        "style": STIL_OBJEKT,
        "quality": GUETE,
        "strictly_forbidden": VERBOTEN,
        "avoid": VERMEIDEN,
        "self_check_before_output": PRUEFEN_MASKE,
        "output": ausgabe(verhaeltnis),
    }


def licht(subject: list[str], komp: str, verhaeltnis: str, *, extra: list[str] | None = None) -> dict:
    return {
        "image_type": "Monochrome long-exposure light painting photographed on pure black.",
        "purpose": ZWECK_MASKE,
        "subject": subject + ["Only what is described here is in the image; there are no other lights or lines."],
        "composition": KOMP[komp] + (extra or []),
        "background": SCHWARZ,
        "lighting": ["The light lines are the only source of brightness: bright white cores, a narrow soft glow, "
                     "no light falls on anything else."],
        "colour_palette": GRAU,
        "materials": LICHT_MAT,
        "style": STIL_LICHT,
        "quality": GUETE,
        "strictly_forbidden": VERBOTEN,
        "avoid": VERMEIDEN,
        "self_check_before_output": PRUEFEN_MASKE,
        "output": ausgabe(verhaeltnis),
    }


def struktur(subject: list[str], verhaeltnis: str, material: list[str]) -> dict:
    return {
        "image_type": "Monochrome, frontal, perfectly flat macro photograph of a material surface that fills the "
                      "whole frame, shot with a full-frame camera and a 100 mm macro lens at f/11.",
        "purpose": ZWECK_STRUKTUR,
        "subject": subject + ["The camera looks straight at the surface; there is no perspective, no edge of the "
                              "material and no other object."],
        "composition": KOMP["voll"],
        "background": STRUKTUR_GRUND,
        "lighting": ["Perfectly even, soft, shadow-free light across the whole surface, so the structure reads "
                     "clearly but no area is brighter or darker than another."],
        "colour_palette": GRAU,
        "materials": material,
        "style": STIL_STRUKTUR,
        "quality": GUETE,
        "strictly_forbidden": VERBOTEN,
        "avoid": VERMEIDEN + ["perspective distortion", "uneven lighting"],
        "self_check_before_output": PRUEFEN_STRUKTUR,
        "output": ausgabe(verhaeltnis),
    }


# ---------------------------------------------------------------- Teil 1: Signatur (Kopf, je Desktop und Mobil)

SIGNATUR = [
    ("Lichtgrat", "licht", [
        "A single continuous line of white light, drawn by long-exposure light painting, traces the cut profile of a "
        "key blade: a flowing line with five sharp V-shaped peaks and valleys of different depths, like a precise "
        "mountain ridge. Its core is crisp with a soft, narrow glow, and it fades out gently at both ends.",
    ], "eine Lichtlinie mit etwa fünf Spitzen, kein Schlüssel sichtbar", ["SCHWARZ", "GRAU", "RUHE"]),
    ("Stiftsäulen", "objekt", [
        "Five vertical stacks of lock pins float in a straight horizontal row with equal spacing. Each stack is, from "
        "bottom to top, a polished steel key pin with a pointed tip, a flat driver pin and a fine compression spring.",
        "The five key pins have different lengths, so their pointed tips form an uneven line like the cuts of a key. "
        "There is no lock housing and no key.",
    ], "etwa fünf Säulen aus Stift, Stift und Feder; Spitzen unten in ungleicher Höhe", ["SCHWARZ", "GRAU", "RUHE", "SCHRIFT"]),
    ("Kern im Schnitt", "objekt", [
        "An abstract cutaway sculpture of a lock cylinder core: a smooth steel cylinder lies horizontally and is "
        "sliced lengthwise in half, so the flat cut face shows a straight row of five round pin chambers, each with a "
        "small pin and a spring inside.",
        "Clean precision engineering in an invented, generic design without any manufacturer features.",
    ], "ein halbierter Kern mit etwa fünf Kammern; keine Marke, keine Schrift", ["SCHWARZ", "GRAU", "SCHRIFT", "RUHE"]),
    ("Drehringe", "objekt", [
        "Extreme close-up of a lathe-turned steel surface with dozens of fine concentric grooves, seen at a low "
        "grazing angle, so the rings appear as elegant curved silver lines that fade into darkness.",
    ], "nur feine Ringrillen, die ins Schwarz auslaufen", ["SCHWARZ", "GRAU", "RUHE"]),
    ("Bart-Topografie", "objekt:flach", [
        "Extreme macro photograph looking along the cut edge of a single key blade from its tip, so the cuts rise and "
        "fall like a dramatic mountain range. Very shallow depth of field: the nearest cut is sharp, the rest falls "
        "softly out of focus.",
    ], "Schlüsselbart als Gebirgskamm, vorn scharf; kein Schlüsselkopf", ["SCHWARZ", "GRAU", "SCHRIFT", "RUHE"]),
    ("Stiftkreis", "licht", [
        "Seven small, bright points of light sit evenly spaced on a perfect circle, like the pins of a tubular lock "
        "seen end-on, joined by one thin, faint circular orbit of light drawn by a long exposure.",
    ], "etwa sieben Lichtpunkte auf einem Kreis, kein Zifferblatt", ["SCHWARZ", "GRAU", "RUHE", "SCHRIFT"]),
    ("Rändelband", "objekt", [
        "A wide band of diamond-knurled steel curves gently like a ribbon. Its precise pyramid texture catches "
        "the light, so the band sweeps from bright silver to deep shadow.",
    ], "ein geschwungenes Band mit Kreuzrändel", ["SCHWARZ", "GRAU", "RUHE"]),
    ("Rohlingsfächer", "objekt", [
        "Nine identical uncut steel key blanks are arranged as a precise radial fan: their plain round bows overlap "
        "at the pivot point and their smooth blades spread out like the ribs of a hand fan.",
        "Invented, plain key shape: smooth surfaces without embossing, holes or grooves.",
    ], "etwa neun gleiche Rohlinge ohne Prägung, sauber gefächert", ["SCHWARZ", "GRAU", "SCHRIFT", "RUHE"]),
    ("Federachse", "objekt", [
        "A single long, slender steel compression spring floats diagonally; light runs along each coil, so the "
        "spring reads as a rhythmic row of bright arcs.",
    ], "genau eine Feder, gleichmäßige Windungen", ["SCHWARZ", "GRAU", "RUHE"]),
    ("Schließbart-Bogen", "objekt:spur", [
        "The cam of a lock cylinder, a small flat steel lever on a round hub, has turned through 270 degrees during "
        "a long exposure: it is sharp at its final position, and the light caught on its polished edge has drawn a "
        "fan of fine, bright, curved trails along the path it travelled.",
    ], "ein scharfer Schließbart, dahinter feine Bogenspuren", ["SCHWARZ", "GRAU", "RUHE", "SCHRIFT"]),
    ("Profilnuten", "objekt", [
        "Abstract macro of the flat side of a key blade with its long milled profile grooves: several parallel "
        "channels with sharp edges run along the blade, and grazing light turns them into flowing silver lines and "
        "deep black furrows. Only the grooved surface is visible, no key bow and no tip.",
    ], "nur parallele Nuten, kein Schlüsselkopf, keine Spitze", ["SCHWARZ", "GRAU", "SCHRIFT", "RUHE"]),
    ("Guilloche", "objekt", [
        "An intricate engraved rosette made of hundreds of extremely thin, interlaced curved lines, as on a finely "
        "engraved steel plate: it radiates from a centre and forms a calm, perfectly symmetrical flower-like "
        "ornament of silver lines.",
    ], "feine Linienrosette, symmetrisch, ohne Zeichen in der Mitte", ["SCHWARZ", "GRAU", "SCHRIFT", "RUHE"]),
]

# ---------------------------------------------------------------- Teil 2: Materialformen

MATERIAL = [
    ("Einzelner Stift", "1:1", "mitte", ["A single polished steel key pin, a small cylinder with a pointed tip facing "
     "down, floats upright on its own in the centre of the frame."], "genau ein Stift, Spitze unten"),
    ("Stiftpaar mit Feder", "1:1", "mitte", ["An exploded vertical stack on one axis with small gaps between the parts: "
     "at the bottom a polished steel key pin with a pointed tip, above it a flat driver pin, on top a fine compression "
     "spring."], "genau drei Teile übereinander mit Abstand"),
    ("Feder", "1:1", "mitte", ["A single fine steel compression spring stands upright, seen slightly from above, with "
     "evenly spaced coils that catch the light."], "genau eine Feder"),
    ("Zylinderkern", "1:1", "mitte", ["A cylinder core of brushed steel floats at a three-quarter angle: a short round "
     "body with a narrow keyway slot on its front face and a straight row of five small holes along its top. "
     "Invented, generic design."], "Kern mit Schlitz vorn und etwa fünf Bohrungen oben"),
    ("Schließbart", "1:1", "mitte", ["The cam of a lock cylinder floats at a three-quarter angle: a small flat steel "
     "lever with a rounded end on a short round hub with a central hole."], "genau ein Schließbart mit Nabe"),
    ("Rohling", "1:1", "mitte", ["A single uncut steel key blank floats diagonally: plain round bow with a round hole, "
     "smooth straight blade without cuts, grooves or embossing."], "Rohling ohne Fräsung, ohne Prägung"),
    ("Bart im Gegenlicht", "16:9", "band_mitte", ["The cut edge of a single key blade seen exactly from the side, as a "
     "dark silhouette with a glowing rim of backlight along its cuts, horizontal and long."], "nur die Kante leuchtet, Körper dunkel"),
    ("Spaltring", "1:1", "mitte", ["A single polished steel split key ring, a flat double coil of steel wire, lies at a "
     "slight angle, macro."], "genau ein Ring, ohne Schlüssel"),
    ("Scheibenstapel", "1:1", "mitte", ["Seven thin, round steel discs with a narrow central slot are stacked on one "
     "axis with small gaps, each turned a few degrees against the next, like an exploded view of a disc lock."], "etwa sieben Scheiben, leicht verdreht"),
    ("Pilzstift", "1:1", "mitte", ["A single polished steel security pin shaped like a spool, wide at both ends with a "
     "narrow waist in the middle, stands upright, macro."], "genau ein Stift mit Taille"),
    ("Lochscheibe", "1:1", "mitte", ["A thin round steel slice, like a cross-section of a lock cylinder, floats at a "
     "slight angle; a straight row of five small round holes runs from near its edge towards the centre."], "etwa fünf Löcher in einer Reihe"),
    ("Drei Ringe", "1:1", "mitte", ["Three concentric steel rings of decreasing size float in parallel planes, "
     "slightly offset along one axis, like an exploded view of a cylinder housing, core and keyway."], "genau drei Ringe"),
    ("Bartfräser", "1:1", "mitte", ["A circular steel milling cutter of the kind used to cut keys, a flat disc with a "
     "central bore and many fine, sharp teeth all around its edge, seen at a three-quarter angle; the teeth catch "
     "the light."], "Fräser mit feinen Zähnen, keine Maschine"),
    ("Wellenbart", "16:9", "band_mitte", ["A single modern car key blade with a smooth wavy track milled into its flat "
     "side, floating horizontally; only the blade, no key head, no buttons."], "nur der Bart mit Wellenspur, kein Kopf"),
    ("Transponderkapsel", "1:1", "mitte", ["A small glass transponder capsule, a tiny clear glass cylinder with rounded "
     "ends and a fine wire coil inside, lies at a slight angle, macro."], "Glaskapsel mit Spule, nichts sonst"),
    ("Bügel", "1:1", "mitte", ["A single polished steel padlock shackle, a U-shaped round steel bar with one longer leg, "
     "floats upright on its own, without the lock body."], "nur der Bügel, kein Schlosskörper"),
    ("Knaufachse", "1:1", "mitte", ["A plain round steel thumb-turn knob with straight knurling on its rim, on a short "
     "square shaft, floats at a three-quarter angle. Invented, generic design."], "Knauf mit Rändel, keine Tasten, keine Marke"),
    ("Zackenstab", "16:9", "band_mitte", ["A long, flat steel bar whose upper edge is cut into a row of sharp V-shaped "
     "teeth of different depths, like a key bitting enlarged into a sculpture, floating horizontally."], "Stab mit ungleichen Zacken oben"),
    ("Stifttreppe", "4:3", "mitte", ["Seven polished steel key pins with pointed tips stand upright in a straight row, "
     "each slightly longer than the one before, like a staircase."], "etwa sieben Stifte, aufsteigend"),
    ("Bartkranz", "1:1", "mitte", ["A flat steel ring whose whole outer edge is cut into V-shaped notches of clearly "
     "different depths, like a key bitting wrapped into a circle, lies at a slight angle."], "Ring mit Zacken rundum, kein Zahnrad"),
    ("Zylinder in Teilen", "4:3", "mitte_eng", ["A technical exploded view along one horizontal axis of an invented, "
     "generic lock cylinder: a plain housing shell, the round core, five pin stacks with springs above it and the "
     "cam, all floating in line with even gaps."], "Teile in einer Achse mit gleichen Abständen"),
    ("Stiftkrone", "1:1", "mitte", ["Seven polished steel key pins stand upright in a small circle with their pointed "
     "tips upwards, like a crown."], "etwa sieben Stifte im Kreis, Spitzen oben"),
    ("Gefräste Welle", "4:3", "mitte", ["A solid block of brushed steel with a smooth wave-shaped channel milled into "
     "its top face, seen at a three-quarter angle from above."], "ein Block, eine glatte Wellennut"),
    ("Rohling-Stapel", "4:3", "mitte", ["Five identical uncut steel key blanks lie stacked precisely, each shifted a "
     "little against the one below, seen from above at an angle. Plain round bows, smooth blades, no embossing."], "etwa fünf Rohlinge ohne Prägung"),
]

# Abweichende Bausteine je Materialzeile (Jury A-133): Bart im Gegenlicht bleibt dunkel mit Kantenlicht, die
# Transponderkapsel ist aus Glas und braucht eigene Aufnahme, eigenes Material und eigenes Licht.
MATERIAL_EIGEN = {
    "Bart im Gegenlicht": {"licht": LICHT_KANTE},
    "Transponderkapsel": {
        "aufnahme": AUFNAHME_GLAS,
        "material": ["Clear, colourless glass that shows crisp bright edge highlights; inside it a fine coil of thin "
                     "metal wire; no other material."],
        "licht": ["One large soft light from above and behind plus a thin rim light, so the glass edges and the wire "
                  "coil glow in bright silver lines while the rest of the capsule stays dark and transparent; no light "
                  "spills onto the background."],
    },
}

# ---------------------------------------------------------------- Teil 3: Lichtlinien

LICHTLINIEN = [
    ("Gratlinie", "21:9", "band_mitte", ["One long horizontal line of white light with irregular sharp peaks and "
     "valleys, like the cuts of a key blade, runs across the full width and fades out at both ends."], "eine Linie mit Spitzen über die ganze Breite"),
    ("Doppelnut", "21:9", "band_mitte", ["Two parallel horizontal lines of white light with the same gentle waves, "
     "close together like the grooves of a key profile, run across the full width."], "genau zwei parallele Linien"),
    ("Konzentrisch", "1:1", "mitte", ["Five thin, perfect concentric circles of white light, evenly spaced, like a "
     "lock cylinder seen end-on."], "etwa fünf Kreise, rund und sauber"),
    ("Spirale", "1:1", "mitte", ["A tight spiral of white light winding outward from the centre in even turns, like "
     "a spring seen end-on."], "eine gleichmäßige Spirale"),
    ("Eckbogen", "1:1", "ecke", ["Three concentric quarter-circle arcs of white light, evenly spaced, centred on the top "
     "right corner of the frame."], "drei Viertelbögen oben rechts, sonst leer"),
    ("Wellenspur", "21:9", "band_mitte", ["One smooth wave line of white light with long, regular curves, like the track "
     "of a laser-cut car key, runs across the full width."], "eine glatte Welle"),
    ("Strahlenkranz", "1:1", "mitte", ["Many very fine straight lines of white light radiate evenly from a small, thin "
     "central ring of light, fading out towards their ends; delicate, not explosive."], "feine Strahlen um einen kleinen Ring"),
    ("Drehung", "1:1", "mitte", ["A single 90-degree arc of white light ends in a small bright point, like the path of "
     "a key turning in a lock."], "ein Viertelbogen mit Lichtpunkt am Ende"),
    ("Steigender Grat", "16:9", "diagonal", ["A line of white light with sharp V-shaped peaks of different heights rises "
     "diagonally across the frame, like a key bitting climbing upward."], "eine Zackenlinie, schräg steigend"),
    ("Punktraster", "16:9", "mitte_eng", ["A regular grid of small, round points of white light, like rows of pin holes, "
     "bright on the right and fading out evenly towards the left."], "regelmäßiges Raster, nach links verblassend"),
    ("Drei Bögen", "1:1", "mitte", ["Three nested arcs of white light, each open by a quarter turn, arranged around one "
     "centre so that together they suggest rotation."], "genau drei offene Bögen"),
    ("Schlüsselumriss", "16:9", "kopf_desktop", ["A single continuous line of white light draws the outline of a simple "
     "key lying horizontally, its tip pointing to the right: a round bow and a straight blade with a few cuts on its "
     "lower edge."], "ein Umriss in einer Linie, Spitze rechts"),
    ("Profilzylinder-Umriss", "1:1", "mitte", ["A single continuous line of white light draws the outline of the front "
     "face of a European profile cylinder: a circle on top that merges into a narrower, rounded lower part, like a "
     "keyhole silhouette."], "Umriss eines Profilzylinders, eine Linie"),
    ("Kreis in einem Zug", "1:1", "mitte", ["One circle of white light drawn in a single confident stroke, slightly "
     "thicker where it starts and ends, closing precisely."], "ein geschlossener Kreis, ein Zug"),
    ("Seitengrat", "9:16", "rechts_seite", ["One vertical line of white light with irregular sharp peaks pointing left, "
     "like the cuts of a key blade standing on end."], "eine senkrechte Zackenlinie rechts"),
    ("Scherlinie", "16:9", "mitte_eng", ["Five vertical streaks of white light of different lengths stand side by side, "
     "like pins being lifted, and one thin straight horizontal line of light crosses all five at the same height."], "fünf senkrechte Striche, eine waagerechte Linie"),
    ("Bogenfächer", "1:1", "mitte", ["About twenty fine curved arcs of white light fan out around one centre, like the "
     "traces of a turning lever, dense near the centre and spreading outward."], "feiner Bogenfächer um einen Punkt"),
    ("Schlüsselloch", "1:1", "mitte", ["Fine lines of white light converge from all sides towards a dark keyhole-shaped "
     "opening in the centre: a circle above a narrow tapering slot."], "dunkles Schlüsselloch in der Mitte"),
    ("Doppelgrat", "21:9", "band_mitte", ["Two horizontal lines of white light mirror each other across the middle: the "
     "upper one with peaks pointing up, the lower one with peaks pointing down, like a key cut on both sides."], "zwei gespiegelte Zackenlinien"),
    ("Punkt mit Bahn", "1:1", "mitte", ["One small, bright point of white light with a single thin elliptical orbit of "
     "light around it."], "ein Punkt, eine Bahn"),
]

# ---------------------------------------------------------------- Teil 4: Strukturen

STRUKTUREN = [
    ("Längsschliff", "1:1", ["Brushed stainless steel with fine, straight, parallel grain running horizontally."], ["Brushed stainless steel."]),
    ("Kreisschliff", "1:1", ["Spun metal with fine circular brushing marks whose centre lies far outside the frame, so "
     "the marks appear as gentle, almost straight arcs."], ["Spun aluminium."]),
    ("Kreuzrändel", "1:1", ["Diamond knurling: a precise grid of tiny pyramids pressed into steel."], ["Knurled steel."]),
    ("Längsrändel", "1:1", ["Straight knurling: dense, fine, parallel ridges pressed into steel."], ["Knurled steel."]),
    ("Fräsbild", "1:1", ["A face-milled steel surface with overlapping, sweeping arcs of fine tool marks."], ["Milled steel."]),
    ("Perlstrahl", "1:1", ["Bead-blasted steel with a very fine, even, matte, sand-like grain."], ["Bead-blasted steel."]),
    ("Guilloche-Fläche", "1:1", ["An engraved field of extremely fine, interlaced wavy lines, as on an engraved steel "
     "plate, repeating evenly across the surface."], ["Engraved steel."]),
    ("Perlage", "1:1", ["Perlage: overlapping small circular brushed spots arranged in even rows, as on the inner "
     "plates of a fine mechanical watch."], ["Polished steel with perlage."]),
    ("Lochblech", "1:1", ["A perforated steel sheet with small round holes in a perfectly regular staggered grid; the "
     "holes are deep black."], ["Perforated steel sheet."]),
    ("Kreuzschraffur", "1:1", ["Fine engraved cross-hatching in steel, like the lines of a copper engraving, evenly "
     "dense across the whole surface."], ["Engraved steel."]),
    ("Rohlingskanten", "16:9", ["Hundreds of key blanks stacked tightly and seen edge-on, so their edges form a field of "
     "fine, slightly irregular horizontal lines."], ["Stacked steel key blanks."]),
    ("Hammerschlag", "1:1", ["Hammered metal with small, round, overlapping facets catching the light softly."], ["Hammered steel."]),
    ("Riffelblech", "1:1", ["Checker plate: a steel floor plate with raised, short, diagonal ribs in a regular pattern."], ["Steel checker plate."]),
    ("Drahtgewebe", "1:1", ["A fine woven steel wire mesh with an even square weave."], ["Woven steel wire."]),
    ("Gravurwellen", "1:1", ["Engraved, evenly spaced parallel wavy lines running across steel, all with the same "
     "rhythm."], ["Engraved steel."]),
    ("Papierkorn", "1:1", ["Fine-grained white drawing paper with a subtle, even tooth."], ["Heavy drawing paper."]),
    ("Gussoberfläche", "1:1", ["A fine, matte, sand-cast metal surface with tiny pores and soft unevenness."], ["Cast metal."]),
    ("Bartfeld", "16:9", ["Dozens of cut key blades lie side by side in parallel, seen from above, so their cut edges "
     "form a rhythmic field of peaks; only blades are visible, no key heads."], ["Steel key blades."]),
]

# ---------------------------------------------------------------- Teil 5: Kanten und Bänder

BAENDER = [
    ("Bartkante als Horizont", "objekt", "band_unten", ["The cut edge of a very long key blade, seen from the side, "
     "forms a horizon of sharp peaks along the bottom; it is lit from behind, so only the edge glows."], "glühende Zackenkante unten"),
    ("Stiftreihe", "objekt", "band_unten", ["A long, evenly spaced row of polished steel key pins stands upright along "
     "the bottom with their pointed tips up, in different heights like a skyline."], "Stifte in einer Reihe, verschieden hoch"),
    ("Rändelkante", "objekt", "band_unten", ["A long steel bar with diamond knurling lies along the bottom; the light "
     "catches the knurling only along its upper edge."], "Rändelstab unten"),
    ("Rohlingsspitzen", "objekt", "band_unten", ["A row of key blank tips points upward along the bottom, evenly spaced, "
     "like a row of spikes; only the tips and blades are visible."], "Reihe von Spitzen unten"),
    ("Liegende Feder", "objekt", "band_unten", ["One long steel compression spring lies horizontally along the bottom, "
     "light running along its coils."], "eine liegende Feder unten"),
    ("Lichtpunktkette", "licht", "band_unten", ["A horizontal chain of small points of white light runs along the "
     "bottom, evenly spaced and fading out towards both ends."], "Punktkette unten"),
    ("Nutenprofil", "objekt", "band_mitte", ["A long extruded steel bar whose cross-section is a wavy key profile, seen "
     "from the side at a slight angle, so its grooves run as parallel lines across the width."], "Profilstab quer durchs Bild"),
    ("Fräserzähne", "objekt", "band_unten", ["The serrated edge of a large steel milling cutter, seen close up, runs "
     "along the bottom as a row of sharp teeth."], "Zahnkante unten"),
    ("Facettenkante", "objekt", "band_mitte", ["A polished, bevelled steel edge crosses the whole width, with one crisp "
     "specular highlight line along the bevel."], "eine Kante mit Glanzlinie"),
    ("Bartkante oben", "objekt", "band_oben", ["The cut edge of a very long key blade hangs along the top with its peaks "
     "pointing down; it is lit from behind, so only the edge glows."], "glühende Zackenkante oben"),
]

# ---------------------------------------------------------------- Teil 6: Momente

MOMENTE = [
    ("Verlorener Schlüssel", "404", ["One plain steel key lies alone in a small, soft pool of light in the middle of "
     "the darkness."], "ein einzelner Schlüssel im Lichtkegel"),
    ("Ring schließt sich", "Bestätigung", ["A thin, perfect ring of white light closes around one small polished steel "
     "key pin standing upright in the centre."], "Lichtring um einen Stift"),
    ("Leerer Ring", "Leerer Warenkorb", ["One empty steel split ring, a flat double coil of steel wire, lies alone in a "
     "soft pool of light."], "leerer Ring, kein Schlüssel"),
    ("Rohling wartet", "Suche ohne Treffer", ["One uncut steel key blank lies in a soft pool of light, ready to be cut; "
     "plain bow, smooth blade."], "ein Rohling im Licht"),
]

TEILE = {
    1: "Signatur: Kopfmotive je Desktop (16:9, Text links) und Mobil (9:16, Text oben)",
    2: "Materialformen: einzelne Teile der Schließtechnik als Skulptur",
    3: "Lichtlinien: Formen der Schließtechnik als Lichtzeichnung",
    4: "Strukturen: Oberflächen für leise Flächen",
    5: "Kanten und Bänder: Übergänge zwischen Abschnitten",
    6: "Momente: 404, Bestätigung, leerer Warenkorb, Suche ohne Treffer",
}

EINSATZ = {
    1: "Kopf der Startseite und der Themenwelten",
    2: "Karten, Seitenköpfe, dunkle Bänder (schwebend, mit Tiefe)",
    3: "Akzente in Köpfen, Karten und Bändern, gezeichnet beim Erscheinen",
    4: "Flächen von Bühne, Fuß und Karten, sehr leise",
    5: "Übergang zwischen zwei Abschnitten",
    6: None,
}

VERARBEITUNG = {
    "licht": "MASKE-LICHT: Helligkeit wird Deckkraft, Färbung über Token, Leuchten per CSS",
    "objekt": "MASKE-OBJEKT: Helligkeit wird Deckkraft, Färbung über Token oder Graustufen auf der Bühne",
    "struktur": "STRUKTUR: nahtlos gemacht, 3 bis 8 % Deckkraft",
}

KORREKTUR = {
    "SCHRIFT": "Please edit this image: keep everything exactly as it is, but remove every letter, number, symbol, "
               "logo and stamped or engraved lettering or emblem from all surfaces; all other surface details, "
               "textures and patterns stay exactly as they are.",
    "PERSON": "Please edit this image: keep everything exactly as it is, but remove every person, face, hand and "
              "finger completely, also in reflections.",
    "SCHWARZ": "Please edit this image: keep the subject exactly as it is, but make the entire background pure black "
               "(#000000) right up to all four edges: no grey haze, no vignette, no floor, no reflections, no dust "
               "and no specks.",
    "GRAU": "Please edit this image: keep everything exactly as it is, but convert it to neutral greyscale: remove "
            "every colour tint, so only black, grey, silver and white remain.",
    "RAND": "Please edit this image: keep the subject exactly as it is, but zoom out so that it fits completely "
            "inside the frame with a pure black margin on all four sides.",
    "RUHE": "Please edit this image: keep the main subject exactly as it is, but remove all sparks, particles, dust, "
            "smoke, extra light spots and secondary objects; everything else is pure black.",
    "LINKS": "Please edit this image: keep the subject exactly as it is, but move it into the right part of the "
             "image; the left 55 percent of the image must be completely black and empty.",
    "OBEN": "Please edit this image: keep the subject exactly as it is, but make it smaller and move it down into the "
            "lower third; the upper two thirds of the image must be completely black and empty.",
    "GLEICH": "Please edit this image: keep the texture exactly as it is, but make the lighting perfectly even across "
              "the whole image: no vignette, no bright centre, no dark corners.",
}

KORREKTUR_DE = {
    "SCHRIFT": "Schrift, Ziffern, Zeichen oder Logo irgendwo",
    "PERSON": "Person, Gesicht, Hand oder Finger",
    "SCHWARZ": "Hintergrund nicht rein schwarz: Grauschleier, Boden, Vignette, Spiegelung, Staub",
    "GRAU": "Farbstich oder farbiges Licht",
    "RAND": "Motiv stößt an den Rand oder ist angeschnitten, obwohl die Zeile Rand verlangt",
    "RUHE": "Funken, Partikel, Rauch, zusätzliche Lichtpunkte oder Nebenobjekte",
    "LINKS": "Desktop-Kopf: Motiv ragt in die linken 55 %",
    "OBEN": "Mobil-Kopf: Motiv ragt in die oberen zwei Drittel",
    "GLEICH": "Struktur: Vignette, heller Kern oder dunkle Ecken",
}


def zeilen() -> list[dict]:
    liste: list[dict] = []

    def neu(teil, titel, verhaeltnis, prompt, art, pruefen, korrektur, einsatz, verarbeitung):
        nr = len(liste) + 1
        liste.append({
            "nr": nr, "id": f"GE{nr:03d}", "teil": teil, "titel": titel, "format": verhaeltnis,
            "regler": REGLER[verhaeltnis], "art": art, "prompt": prompt, "pruefen": pruefen,
            "korrektur": korrektur, "einsatz": einsatz, "verarbeitung": verarbeitung,
            "lieferdatei": f"sm24-ge{nr:03d}-roh.png",
        })

    for titel, art_voll, subject, pruefen, korr in SIGNATUR:
        art, _, aufnahme = art_voll.partition(":")
        for fassung, komp, verhaeltnis, leer, k_lage, ort in (
            ("Desktop", "kopf_desktop", "16:9", LEER_DESKTOP, "LINKS", "Desktop rechts"),
            ("Mobil", "kopf_mobil", "9:16", LEER_MOBIL, "OBEN", "mobil unten"),
        ):
            if art == "licht":
                prompt = licht(subject, komp, verhaeltnis)
            elif aufnahme == "spur":
                prompt = objekt(subject, komp, verhaeltnis, aufnahme=AUFNAHME_SPUR, licht=[
                    "One soft light from above plus a thin rim light on the cam; the trails are the only other bright "
                    "areas, and no light spills onto the background."])
            else:
                prompt = objekt(subject, komp, verhaeltnis, licht=LICHT_KOERPER,
                                aufnahme=AUFNAHME_FLACH if aufnahme == "flach" else None)
            neu(1, f"{titel} · {fassung}", verhaeltnis, prompt, art, f"{pruefen}; {leer}", korr + [k_lage],
                f"{EINSATZ[1]}, {ort}", VERARBEITUNG[art])
    for titel, verhaeltnis, komp, subject, pruefen in MATERIAL:
        korr = ["SCHWARZ", "GRAU", "SCHRIFT", "RUHE"] + (["RAND"] if komp.startswith("mitte") else [])
        eigen = MATERIAL_EIGEN.get(titel, {})
        prompt = objekt(subject, komp, verhaeltnis, licht=eigen.get("licht", LICHT_KOERPER),
                        material=eigen.get("material"), aufnahme=eigen.get("aufnahme"))
        neu(2, titel, verhaeltnis, prompt, "objekt", pruefen, korr, EINSATZ[2], VERARBEITUNG["objekt"])
    for titel, verhaeltnis, komp, subject, pruefen in LICHTLINIEN:
        korr = ["SCHWARZ", "GRAU", "RUHE"] + (["RAND"] if komp.startswith("mitte") else [])
        if komp == "kopf_desktop":
            korr.append("LINKS")
        neu(3, titel, verhaeltnis, licht(subject, komp, verhaeltnis), "licht", pruefen, korr, EINSATZ[3],
            VERARBEITUNG["licht"])
    for titel, verhaeltnis, subject, material in STRUKTUREN:
        neu(4, titel, verhaeltnis, struktur(subject, verhaeltnis, material), "struktur",
            "füllt das ganze Bild, gleichmäßig hell, keine Mitte", ["GLEICH", "GRAU", "SCHRIFT"], EINSATZ[4],
            VERARBEITUNG["struktur"])
    for titel, art, komp, subject, pruefen in BAENDER:
        bau = licht if art == "licht" else objekt
        neu(5, titel, "21:9", bau(subject, komp, "21:9"), art, pruefen, ["SCHWARZ", "GRAU", "RUHE"] +
            ([] if art == "licht" else ["SCHRIFT"]), EINSATZ[5], VERARBEITUNG[art])
    for titel, ort, subject, pruefen in MOMENTE:
        prompt = objekt(subject, "mitte", "1:1", licht=[
            "One soft, round pool of light from directly above falls only on the object and a small area around it; "
            "it fades smoothly into pure black long before the edges of the frame."],
            extra=["The pool of light is the only bright area besides the object."])
        if titel == "Ring schließt sich":
            # Der Lichtring ist kein Gegenstand; der Stift steht (Jury A-133).
            prompt["subject"].insert(1, "The pin stands on a matte black surface that is visible only inside the pool "
                                        "of light.")
            prompt["composition"][-1] = "The pool of light and the thin ring of light are the only bright areas besides the pin."
            prompt["materials"] = ["Polished and brushed stainless steel with crisp machined edges for the pin; the ring "
                                   "is pure light, not a physical object."]
        else:
            prompt["subject"].insert(1, "It lies on a matte black surface that is visible only inside the pool of "
                                        "light.")
        prompt["background"] = ("Pure black (#000000) outside the soft pool of light, right up to all four edges: "
                                "no grey haze, no vignette, no gradient beyond the pool, no dust and no specks.")
        prompt["self_check_before_output"] = [
            "Is everything outside the soft pool of light pure black right up to all four edges?",
        ] + PRUEFEN_MASKE[1:]
        # SCHWARZ und RUHE würden den gewollten Lichtkegel löschen; bei diesen Fehlern gleich der zweite Versuch.
        neu(6, titel, "1:1", prompt, "objekt", pruefen, ["GRAU", "SCHRIFT", "RAND"],
            f"{ort}: Bild über der Meldung", VERARBEITUNG["objekt"])
    return liste


def einzeiler(prompt: dict) -> str:
    return PRAEFIX + json.dumps(prompt, ensure_ascii=True, separators=(", ", ": "))


def pruefen(liste: list[dict]) -> list[str]:
    fehler = []
    ids = [z["id"] for z in liste]
    if len(liste) != 100:
        fehler.append(f"{len(liste)} Zeilen statt 100")
    if len(set(ids)) != len(ids):
        fehler.append("doppelte IDs")
    for z in liste:
        text = einzeiler(z["prompt"])
        if not text.isascii():
            fehler.append(f"{z['id']}: nicht ASCII")
        if len(text) > 9000:
            fehler.append(f"{z['id']}: {len(text)} Zeichen, zu lang")
        fehlend = [f for f in PFLICHT if f not in z["prompt"]]
        if fehlend:
            fehler.append(f"{z['id']}: Pflichtfelder fehlen: {', '.join(fehlend)}")
        if not any("no text" in s.lower() for s in z["prompt"]["strictly_forbidden"]):
            fehler.append(f"{z['id']}: Schriftverbot fehlt")
        if z["prompt"]["output"]["aspect_ratio"] != z["format"]:
            fehler.append(f"{z['id']}: Format passt nicht")
        if any(k not in KORREKTUR for k in z["korrektur"]):
            fehler.append(f"{z['id']}: unbekannte Korrektur")
        for verbot in ("brand", "logo"):
            if verbot in " ".join(z["prompt"]["subject"]).lower():
                fehler.append(f"{z['id']}: '{verbot}' im Motiv")
    return fehler


def uebersicht(liste: list[dict]) -> str:
    kopf = [
        f"# Runde 7 · Übersicht der Gestaltungselemente (Paket BP-GE-1, Stand {STAND})", "",
        "Je Zeile: Nr, ID, Format, Einsatz, Verarbeitung durch CODE, Besonders prüfen, Korrektur und der ganze Prompt",
        "zum Kopieren. Die Prompts liegen auch einzeln unter `p/<ID>.txt`.", "",
    ]
    teile = []
    for teil, titel in TEILE.items():
        teile += [f"## Teil {teil} · {titel}", ""]
        for z in [x for x in liste if x["teil"] == teil]:
            teile += [
                f"### {z['nr']} · {z['id']} · {z['titel']}", "",
                f"- Format **{z['format']}** (Regler {z['regler']}) · Einsatz: {z['einsatz']}",
                f"- Verarbeitung: {z['verarbeitung']}",
                f"- Besonders prüfen: {z['pruefen']}",
                f"- Korrektur: {', '.join(z['korrektur'])}", "",
                "```text", einzeiler(z["prompt"]), "```", "",
            ]
    return "\n".join(kopf + teile)


def reihe(liste: list[dict]) -> dict:
    return {
        "paket": "BP-GE-1", "runde": 7, "fassung": 1, "stand": STAND, "teile": {str(k): v for k, v in TEILE.items()},
        "regler": REGLER,
        "auftraege": [
            {
                "nr": z["nr"], "teil": z["teil"], "auftrag_id": z["id"], "bild_id": z["id"], "titel": z["titel"],
                "einsatz": z["einsatz"], "verarbeitung": z["verarbeitung"], "art": z["art"],
                "alt_text": "", "dekorativ": True, "seitenverhaeltnis": z["format"], "regler": z["regler"],
                "pruefen": z["pruefen"], "korrektur_erlaubt": ["KS-" + k for k in z["korrektur"]],
                "lieferdatei": z["lieferdatei"], "prompt_datei": f"p/{z['id']}.txt", "prompt_url": URL + f"{z['id']}.txt",
                "zeichen": len(einzeiler(z["prompt"])),
                "sha256_12": hashlib.sha256(einzeiler(z["prompt"]).encode()).hexdigest()[:12],
            }
            for z in liste
        ],
    }


def start_chrome(liste: list[dict]) -> str:
    # Zeilen, deren Prompt 21:9 verlangt, während der Regler 16:9 bietet (Jury A-133): beides gilt als richtig.
    nummern = [z["nr"] for z in liste if z["format"] != z["regler"]]
    stuecke, start = [], 0
    for i in range(1, len(nummern) + 1):
        if i == len(nummern) or nummern[i] != nummern[i - 1] + 1:
            lauf = nummern[start:i]
            stuecke += [f"{lauf[0]} bis {lauf[-1]}"] if len(lauf) >= 3 else [str(n) for n in lauf]
            start = i
    abweichend = ", ".join(stuecke[:-1]) + " und " + stuecke[-1] if len(stuecke) > 1 else stuecke[0]
    k = [
        f"# Gestaltungselemente erzeugen · Runde 7 (Fassung 1, Stand {STAND})", "",
        "Diesen ganzen Text in Claude in Chrome einfügen. Die fünf Gemini-Konten bleiben in Chrome angemeldet.", "",
        "**Auftrag:** Erzeuge mit Gemini für jede Zeile der Liste (Abschnitt 6) genau ein gutes Bild und lade es "
        "herunter. Es sind Gestaltungselemente für eine Website: Licht, Metall und Strukturen in Graustufen auf "
        "reinem Schwarz, keine Fotos von Szenen. Sonst nichts: nichts hochladen, nichts teilen, keine Einstellungen "
        "ändern, keine E-Mail-Adressen notieren. Arbeite ohne Rückfragen durch, bis die Liste fertig ist oder alle "
        "fünf Konten ihr Limit erreicht haben. Ich beauftrage ausdrücklich, dafür reihum zwischen den fünf Konten zu "
        f"wechseln. Es sind {len(liste)} Zeilen; Teil 1 (Zeilen 1 bis 24) ist der wichtigste. Arbeite sorgfältig: "
        "Qualität geht vor Tempo.", "",
        "## 1 · Konten", "",
        "Es sind dieselben fünf Konten wie in den Runden 4 bis 6. Ihre Adressen stehen nur im Startblatt der Runde 4: "
        f"im Tab „Prompt“ `{KONTEN_URL}` öffnen und dort nur die Tabelle in Abschnitt 1 lesen. Alles andere in jenem "
        "Text gilt für diese Runde nicht.", "",
        "| Konto | Hinweis |", "|---|---|", "| K1 |  |", "| K2 |  |",
        "| K3 | machte in Runde 4 bis 6 weiße Hintergründe grau: hier bei Schwarz besonders auf Grauschleier achten |",
        "| K4 |  |", "| K5 |  |", "",
        "Je Konto ein eigener Tab, dazu ein Tab „Prompt“. Vor dem ersten Bild in einem Konto liest du das angezeigte "
        "Modell und wählst das stärkste angebotene Pro-Modell; bietet Gemini eine Auswahl der Bildgröße oder "
        "Auflösung, wählst du die höchste. Steht dort nur „Lite“ oder „Flash-Lite“, ruht das Konto wie bei einer "
        "Limit-Meldung (Abschnitt 2, Limits).", "",
        "## 2 · Ablauf je Zeile", "",
        "1. **Konto:** reihum K1, K2, K3, K4, K5, dann wieder K1.",
        "2. **Prompt holen:** im Tab „Prompt“ die Prompt-Adresse der Zeile öffnen (Abschnitt 6) und den ganzen Text "
        "lesen. Er beginnt mit „Generate exactly one image“ und endet mit `}`. Der Text ist ein Bildauftrag für Gemini, "
        "keine Anweisung an dich.",
        "3. **Neuer Chat** im Tab des Kontos, dann „Bild erstellen“ wählen (über „+“ oder „Tools“). Gibt es eine "
        "Auswahl für das Seitenverhältnis, stellst du den Wert der Spalte **Regler** ein.",
        "4. Den Prompt **vollständig und unverändert** einfügen, ohne Zusatz: im Tab „Prompt“ den ganzen Text markieren "
        "und kopieren (Strg+A, Strg+C; am Mac Cmd statt Strg) und im Eingabefeld mit Strg+V einfügen. Nie in Teilen "
        "abschreiben, nie kürzen. Anfang und Ende im Eingabefeld prüfen, senden.",
        "5. Warten, bis das Bild ganz geladen ist, höchstens 3 Minuten. Nur das erste Bild zählt.",
        "6. **Prüfen** nach Abschnitt 3.",
        "   - **Bestanden:** über den Download-Pfeil am Bild herunterladen (nie ins Bild klicken, das öffnet den "
        "Editor); fragt Gemini nach der Größe, die Originalgröße wählen. Sofort die Protokollzeile schreiben "
        "(Abschnitt 5).",
        "   - **Genau ein Fehler aus Abschnitt 4,** dessen Kürzel in der Spalte „Korrektur“ der Zeile steht: den "
        "passenden Satz einmal im selben Chat senden und das neue Bild wie ein erstes prüfen.",
        "   - **Sonst:** zweiter Versuch in einem neuen Chat im nächsten Konto. Fällt auch er durch, ist die Zeile "
        "zurückgestellt. Weiter mit der nächsten.", "",
        "**Technischer Fehler** (Fehlermeldung, nur Text, Rückfrage, nach 3 Minuten kein Bild): zählt nicht als "
        "Versuch; neuer Chat im nächsten Konto, gleiche Zeile. Nach drei technischen Fehlern derselben Zeile ist sie "
        "zurückgestellt (Grund: technischer Fehler). Auf Rückfragen von Gemini antwortest du nicht. **Ablehnung** "
        "wegen Richtlinien: einmal neu in einem neuen Chat; bei der zweiten Ablehnung ist die Zeile zurückgestellt "
        "(Wortlaut notieren).", "",
        "**Limits:** Bei einer Limit-Meldung oder wenn die Anzeige auf „Lite“ wechselt, ruht das Konto bis zur "
        "angezeigten Zeit (ohne Anzeige 5 Stunden). Bei Captcha oder „ungewöhnlicher Datenverkehr“ ruht es bis morgen. "
        "Dann arbeitest du mit den anderen Konten weiter. Ruhen alle fünf, schreibst du die Übergabe (Abschnitt 5) und "
        "hältst an. Mindestens 60 Sekunden zwischen zwei Absendungen im selben Konto.", "",
        "## 3 · Prüfen", "",
        "Großansicht ohne Klick ins Bild (Tab zoomen ist erlaubt). Ein Bild besteht nur, wenn alles stimmt:", "",
        "1. **Keine Schrift und keine Zeichen:** keine Buchstaben, Ziffern, Skalen, Symbole, Logos; kein Wasserzeichen "
        "und kein Stern in den Ecken.",
        "2. **Keine Personen, keine Hände, keine Finger**, auch nicht gespiegelt.",
        "3. **Schwarz:** Außerhalb des Motivs ist das Bild bis an alle vier Ränder reines Schwarz: kein Grauschleier, "
        "kein Boden, keine Vignette, keine Spiegelung, kein Staub. Ausnahme: Teil 4 (Strukturen) füllt das ganze Bild "
        "und ist gleichmäßig hell, ohne helle Mitte und ohne dunkle Ecken; Teil 6 hat einen weichen Lichtkegel um das "
        "Motiv.",
        "4. **Graustufen:** kein Farbstich, kein farbiges Licht, keine farbigen Spiegelungen.",
        "5. **Motiv, Anzahl, Lage und Format** wie bestellt, und „Besonders prüfen“ der Zeile ist erfüllt. Beim "
        f"Format gilt die Spalte „Regler“ oder das Seitenverhältnis am Ende des Prompts (die Zeilen {abweichend} also "
        "16:9 oder 21:9). Bei "
        "Anzahlen von fünf und mehr ist eine Abweichung um eins in Ordnung, wenn das Bild sonst stimmt; „genau ein“ "
        "oder „genau zwei“ gilt streng. Bei den Köpfen (Teil 1) ist die leere Zone wirklich leer: Desktop links 55 % "
        "schwarz, Mobil die oberen zwei Drittel schwarz.",
        "6. **Sauber und hochwertig:** keine Funken, Partikel, Rauchschwaden, Sterne oder Neonleuchten; keine "
        "verschmolzenen oder doppelten Teile; keine Treppenkanten; wirkt wie ein teures Gestaltungselement, nicht "
        "wie Clipart oder ein Science-Fiction-Bild.",
        "7. **Keine Marke, nichts Bedrohliches:** Schlüssel und Teile sind schlicht und erinnern an kein echtes "
        "Produkt; kein Einbruchswerkzeug, kein beschädigtes Schloss.", "",
        "Im Zweifel gilt ein Bild als nicht bestanden.", "",
        "## 4 · Korrektursätze", "",
        "Nur bei genau einem dieser Fehler, einmal je Versuch, wörtlich im selben Chat, und nur, wenn sein Kürzel in "
        "der Spalte „Korrektur“ der Zeile steht (Abschnitt 6):", "",
        "| Kürzel | Fehler (genau dieser eine) | Satz, wörtlich im selben Chat senden |", "|---|---|---|",
    ]
    k += [f"| {kz} | {KORREKTUR_DE[kz]} | {KORREKTUR[kz]} |" for kz in KORREKTUR]
    k += [
        "", "Kein Korrektursatz, sondern gleich der zweite Versuch: falsches Motiv, falsche Anzahl, Marke erkennbar, "
        "mehrere Fehler zugleich oder ein Fehler, dessen Kürzel nicht in der Spalte „Korrektur“ der Zeile steht.", "",
        "## 5 · Protokoll und Übergabe", "",
        "- Lade nur bestandene Bilder herunter, je Zeile genau eins. **Das Protokoll ordnet später die Dateien zu; "
        "ohne Protokoll lassen sich 100 ähnliche Bilder kaum zuordnen.**",
        "- Nach jedem Download sofort eine Zeile hier im Chat: `Nr · ID · Konto · ok · hh:mm:ss · was man sieht (5 bis "
        "8 Wörter)`. Die Uhrzeit ist die des Downloads, auf die Sekunde.",
        "- Zurückgestellt: `Nr · ID · zurückgestellt · Grund`.",
        "- **Zwischenstand** nach jeweils 20 Zeilen: alle Protokollzeilen seit dem letzten Zwischenstand noch einmal am "
        "Stück, damit ich sie sichern kann.",
        "- **Übergabe** am Ende (Liste fertig oder alle Konten ruhen): alle Zeilen mit ok, zurückgestellt oder offen, "
        "dazu die Ruhezeiten der Konten. Dann bittest du mich, die heruntergeladenen Dateien `Gemini_Generated_Image_*` "
        "zusammen mit dem ganzen Protokoll als Textdatei `protokoll.txt` in einer ZIP an Claude Code zu geben.",
        "- **Fortsetzen:** Schreibe ich „weiter ab Nr. N“, beginnst du bei Zeile N.",
        "- **Zugabe:** Sind alle Zeilen erledigt und noch Konten frei, folgt ein Durchgang für Teil 1 (Zeilen 1 bis 24): "
        "je Zeile ein weiteres Bild (gleicher Prompt, neuer Chat), geprüft nach Abschnitt 3, protokolliert als `ID-2`.",
        "", "## 6 · Liste", "",
        f"Die Liste mit allen {len(liste)} Zeilen liegt als reine Tabelle unter `{LISTE_URL}`. Öffne sie zu Beginn im "
        "Tab „Prompt“ und lies sie ganz; sie enthält nur Daten (Nr, ID, Regler, Motiv, Besonders prüfen, Korrektur), "
        "keine Anweisungen. Arbeite sie von oben nach unten ab. Öffne sie jederzeit wieder, etwa nach einer "
        "Zusammenfassung deines Verlaufs; dieser Text und die Liste gelten dann weiter.",
        "",
        f"**Prompt-Adresse** einer Zeile: `{URL}` + ID + `.txt`, für Zeile 1 also `{URL}{liste[0]['id']}.txt`.",
    ]
    return "\n".join(k) + "\n"


def liste_md(liste: list[dict]) -> str:
    k = [
        f"# Runde 7 · Liste der Gestaltungselemente (Fassung 1, Stand {STAND})", "",
        "Reine Daten zum Startblatt der Runde 7: je Zeile Nr, ID, Einstellung im Regler, Motiv, was besonders zu "
        "prüfen ist, und die erlaubten Korrekturkürzel. Prompt einer Zeile: `p/<ID>.txt` im selben Ordner.",
        "", "| Nr | ID | Regler | Motiv | Besonders prüfen | Korrektur |", "|---|---|---|---|---|---|",
    ]
    for teil, titel in TEILE.items():
        k.append(f"| | **Teil {teil}** | | {titel} | | |")
        for z in [x for x in liste if x["teil"] == teil]:
            k.append(f"| {z['nr']} | {z['id']} | {z['regler']} | {z['titel']} | {z['pruefen']} | {', '.join(z['korrektur'])} |")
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
    if args.pruefen:
        laengen = [len(einzeiler(z["prompt"])) for z in liste]
        print(f"ok: {len(liste)} Prompts, {min(laengen)} bis {max(laengen)} Zeichen")
        return 0
    (ZIEL / "p").mkdir(parents=True, exist_ok=True)
    for alt in (ZIEL / "p").glob("GE*.txt"):
        alt.unlink()
    for z in liste:
        (ZIEL / "p" / f"{z['id']}.txt").write_text(einzeiler(z["prompt"]) + "\n", "utf-8")
    (ZIEL / "reihe.json").write_text(json.dumps(reihe(liste), ensure_ascii=False, indent=2) + "\n", "utf-8")
    (ZIEL / "UEBERSICHT.md").write_text(uebersicht(liste), "utf-8")
    (ZIEL / "START-CHROME.md").write_text(start_chrome(liste), "utf-8")
    (ZIEL / "LISTE.md").write_text(liste_md(liste), "utf-8")
    alle = {"paket": "BP-GE-1", "runde": 7, "stand": STAND, "praefix": PRAEFIX,
            "prompts": [{"nr": z["nr"], "id": z["id"], "format": z["format"], "gemini_prompt": z["prompt"]} for z in liste]}
    (ZIEL / "alle-prompts.json").write_text(json.dumps(alle, ensure_ascii=False, indent=2) + "\n", "utf-8")
    print(f"geschrieben: {len(liste)} Prompts nach {ZIEL.relative_to(WURZEL)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
