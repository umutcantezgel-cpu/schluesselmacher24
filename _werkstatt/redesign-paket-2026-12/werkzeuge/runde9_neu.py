"""Neue Motive und Suchbegriffe der Runde 9 (A-162). Wird von runde9.py gelesen."""
from __future__ import annotations

import runde6 as r6

STAHL = "Brushed stainless steel and satin nickel-plated steel."
# MA-84 (a): Rändelräder sichtbar, Ziffern nicht lesbar.
RAD_SCHUTZ = ("The number wheels are seen at an angle so that only their knurled ridges show; no digit and no other "
              "character on them is readable.")
# G-45: Bis Fotos des Inhabers da sind, zeigt eine Zeichnung den Aufbau, ohne Fotos vorzutäuschen. Stil wie A04a.
ZEICHNUNG_QUALI = ["Precise, believable proportions and mechanical detail as in a good technical catalogue "
                   "illustration; refined ink linework and a clean grey watercolour wash with a matt paper look."]
_A04 = next(z for z in r6.zeilen() if z["id"] == "A04a")["prompt"]


def zeile(teil, rid, titel, ziel, datei, alt, pruefen, korrektur, prompt, weiss, grundlage="neu (A-162)"):
    alt = alt[:-1] + ", KI-generiert)" if alt.endswith("(Symbolbild)") else f"{alt} (KI-generiert)"
    return {"teil": teil, "id": rid, "bild_id": rid[:-1], "titel": titel, "ziel": ziel, "datei_final": datei,
            "lieferdatei": f"{rid}.png", "alt": alt, "format": prompt["output"]["aspect_ratio"],
            "regler": prompt["output"]["aspect_ratio"], "weiss": weiss, "pruefen": pruefen, "korrektur": korrektur,
            "prompt": prompt, "grundlage": grundlage}


def rubrik(nr, slug, titel, alt, pruefen, *, camera, safeguards=(), **p):
    prompt = r6.packshot(camera=camera + ["The group fills about 80 percent of the square frame."],
                         safeguards=["Objects rest on the white ground with soft contact shadows.", *safeguards],
                         verhaeltnis="1:1", **p)
    return zeile(3, f"K{nr}a", titel, f"Shop: Rubrik-Kachel {slug} (KATEGORIE_BILD in src/lib/shop/kategorie-bild.ts)",
                 f"src/bilder/kategorien/sm24-k{nr}-kategorie-{slug}.webp", alt, pruefen,
                 ["SCHRIFT", "WEISS", "AUFLAGE"], prompt, True)


def zeichnung(nr, slug, schritt, titel, alt, pruefen, korrektur, *, scene, critical, must, checks, camera,
              verhaeltnis, hand=False, ziffern=False):
    prompt = {
        "image_type": _A04["image_type"],
        "scene": scene,
        "critical_details": critical + ["The key is a plain generic key: its bow has no keyhole-shaped cut-out and no "
                                        "shape that resembles a known car or lock brand."],
        "camera": camera,
        "composition": ["The key fills almost the whole frame with a small even margin; nothing important is cut off."],
        "background": "Pure white paper background, soft grey contact shadow directly beneath, no cast shadow, no props.",
        "lighting": ["Shading as if the light came from the upper left, only by pencil hatching and a light grey wash."],
        "colour_palette": "Almost monochrome grey and silver; black plastic as a darker grey wash.",
        "materials": ["Nickel-silver or brass key metal and black plastic, suggested by line and wash only."],
        "people": ("Only one drawn hand holding the key by its bow at the edge of the frame, in the same ink and wash "
                   "style: five fingers, no rings, no watch, no face, no other person.") if hand else r6.KEIN_MENSCH,
        "hardware_rules": r6.HARDWARE,
        "realism_and_quality": ZEICHNUNG_QUALI,
        "drawing_precision": _A04["drawing_precision"],
        "must_show": must,
        "checkpoints": checks + ["hand-drawn ink, pencil and watercolour on white paper, not a photograph"],
        "strictly_forbidden": ([
            "No text, letters, logos, brand names, emblems, badges, trademarks, watermarks or signatures anywhere.",
            "The only characters in the whole drawing are the five small digits described in critical_details.",
            "No recognizable human faces and no persons.",
        ] if ziffern else r6.VERBOTEN),
        "avoid": r6.VERMEIDEN,
        "extra_safeguards": [
            "This must be a hand-drawn ink and watercolour illustration on white paper, not a photograph and not a 3D "
            "render: visible ink contour lines, pencil hatching and a soft grey wash.",
            "Keep the paper pure white right up to all four image edges (no grey paper tone, no vignette, no frame, no border).",
            "If in doubt, draw less: fewer hatching lines and more white paper; at a small size it must still read as an "
            "ink drawing, never as a photo or a render.",
        ],
        "output": r6.ausgabe(verhaeltnis),
    }
    return zeile(4, f"E0{nr}a", f"Zeichnung: {titel}",
                 f"Anleitung {slug}, Schritt {schritt}: content/tutorials.json steps[{schritt - 1}].image (Bindung beim "
                 "Einlesen, Ordner src/bilder/beispiele neu)",
                 f"src/bilder/beispiele/sm24-e0{nr}-{slug.split('-richtig')[0]}-schritt{schritt}.webp", f"Zeichnung: {alt}",
                 f"Zeichnung (Tusche, Bleistift, Aquarell); {pruefen}", korrektur, prompt, True)


K27 = r6.packshot(
    scene=["One compact wall key safe of dark grey die-cast metal stands upright on its back plate; its front is closed.",
           "On the front sits a row of four black number wheels with fine knurled ridges, below them a small sliding "
           "release; one flat cylinder key lies on the ground in front of the safe."],
    critical=["It is clearly a key safe: the four ridged number wheels are well visible.",
              "Exactly one key safe and exactly one key."],
    must=["one small dark grey key safe", "four knurled number wheels in a row", "a closed front", "one key in front of it"],
    checks=["Number wheels visible, no readable digits.", "No brand or label.", "One key."],
    safeguards=["The safe is about 12 cm wide and 9 cm high and stands with a soft contact shadow.", RAD_SCHUTZ],
    camera=["Three-quarter view from the front left at about 20 degrees above."],
    colour="Dark grey, black, steel and white.", materials=["Powder-coated die-cast metal, black plastic wheels, steel key."])

NEU = [
    zeile(2, "K27b", "Schlüsseltresor mit Zahlenrädern",
          "Shop: Festartikel abus-keygarage-787 und burg-waechter-key-safe-30-sb (Symbolbild); beim Einlesen bildId K27 "
          "in content/festartikel.json setzen und beide aus OHNE_SYMBOLBILD in src/lib/festartikel.test.ts nehmen",
          "src/bilder/kategorien/sm24-k27-schluesseltresor.webp",
          "Schlüsseltresor mit vier gerändelten Zahlenrädern und geschlossener Front, davor ein Schlüssel (Symbolbild)",
          "Zahlenräder gerändelt und klar zu sehen, keine lesbare Ziffer, darunter nur ein kleiner Schieber; genau ein Schlüssel",
          ["SCHRIFT", "WEISS", "AUFLAGE"], K27, True,
          "Nachbestellung nach A-132 und MA-84 (a): Rändelräder sichtbar, Ziffern nicht lesbar"),
    rubrik(45, "einsteckschloesser", "Einsteckschlösser und Mehrfachverriegelungen",
           "Einsteckschloss und Stulp einer Mehrfachverriegelung nebeneinander",
           "ein Einsteckschloss mit Zylinderloch und ein langer Stulp mit Zusatzriegeln",
           scene=["On the left one steel mortise lock case lies on its broad side with its forend, latch and dead bolt; on the "
                  "right, parallel to it, one long narrow multipoint forend strip with two extra round bolts."],
           critical=["The mortise lock has a profile cylinder opening and a square follower hole.", "Exactly two objects."],
           must=["one mortise lock", "one long multipoint forend"], checks=["Two objects.", "No marks."],
           camera=["View from above at about 35 degrees."],
           colour="Steel grey, satin nickel and white.", materials=[STAHL]),
    rubrik(46, "zusatzschloesser", "Zusatzschlösser und Fenstersicherungen",
           "Aufgesetzter Schlosskasten mit Drehknauf und kleines Fensterschloss mit Schlüssel",
           "ein weißer Schlosskasten mit Knauf und ein kleines Fensterschloss, genau ein Schlüssel",
           scene=["On the left one white surface-mounted door lock box with a round turning knob and its receiving box; on the "
                  "right one small white window lock with a short key in front of it."],
           critical=["Exactly one door lock box with receiving box, one window lock and one key."],
           must=["a door lock box with knob", "a receiving box", "a small window lock", "one key"],
           checks=["One key only.", "No marks."],
           camera=["View from above at about 35 degrees."], colour="White, satin silver and steel.",
           materials=["White powder-coated steel, satin nickel."]),
    rubrik(47, "tuerschliesser", "Türschließer und Feststellanlagen",
           "Obenliegender Türschließer mit Gestänge und Haftmagnet mit Gegenplatte",
           "ein silberner Türschließer mit zweiteiligem Gestänge und ein runder Haftmagnet",
           scene=["On the left one slim silver overhead door closer body with its two-part scissor arm folded beside it; on the "
                  "right one round wall holding magnet with its round counter plate."],
           critical=["Exactly one closer, one arm, one magnet and one counter plate; covers plain."],
           must=["one door closer with arm", "one holding magnet with counter plate"], checks=["No marks.", "Arm has two parts."],
           camera=["View from above at about 35 degrees."],
           colour="Silver, steel grey and white.", materials=["Anodised aluminium, steel, grey plastic."]),
    rubrik(48, "vorhangschloesser", "Vorhangschlösser",
           "Zwei Vorhangschlösser aus Messing in zwei Breiten mit einem Schlüssel",
           "genau zwei Vorhangschlösser verschiedener Breite, Bügel geschlossen, genau ein Schlüssel",
           scene=["Two brass padlocks of different widths stand side by side with closed hardened steel shackles; one flat "
                  "cylinder key lies in front of them."],
           critical=["Exactly two padlocks and one key; the bodies are plain brass without any marks."],
           must=["two brass padlocks", "closed steel shackles", "one key"], checks=["Two padlocks.", "One key.", "No marks."],
           camera=["Three-quarter view from the front left."],
           colour="Brass, steel and white.", materials=["Solid brass, hardened steel."]),
    rubrik(49, "schluesseltresore", "Schlüsseltresore",
           "Geöffneter Schlüsseltresor mit gerändelten Zahlenrädern und einem Schlüssel am Haken",
           "Tresor offen, Haken mit genau einem Schlüssel, Zahlenräder gerändelt, keine lesbare Ziffer",
           scene=["One small dark grey key safe stands upright with its front door swung open: inside, one key hangs on a "
                  "small hook; on the open door a row of four black number wheels with fine knurled ridges is visible."],
           critical=["Exactly one key safe and exactly one key.", "The safe has no brand, label or sticker."],
           must=["an opened key safe", "one key on a hook", "four knurled number wheels"], checks=["One key.", "No labels."],
           safeguards=[RAD_SCHUTZ], camera=["Three-quarter view from the front left."],
           colour="Dark grey, black, white and steel.", materials=["Powder-coated die-cast metal, black plastic, steel key."]),
    zeichnung(1, "schluessel-richtig-fotografieren", 2, "Schlüssel flach von oben",
              "Zylinderschlüssel flach von oben, Reide und Bart vollständig",
              "ganzer Schlüssel von oben, Reide und Bart vollständig und deutlich", ["SCHRIFT", "WEISS", "AUFLAGE", "PERSON"],
              scene=["One single cylinder key lies flat, drawn straight from above; bow and the whole blade with its cuts "
                     "are fully in the frame."],
              critical=["Exactly one key, cuts along the blade clearly drawn.", "No other objects."],
              must=["one key lying flat", "bow and full blade visible"], checks=["Whole key in frame.", "Cuts clearly drawn."],
              camera=["Viewpoint straight from above, the key parallel to the lower edge."], verhaeltnis="4:3"),
    zeichnung(2, "schluessel-richtig-fotografieren", 3, "Schlüssel gewendet mit Prägung",
              "gewendeter Zylinderschlüssel mit eingeprägter Nummer auf der Reide",
              "Rückseite, eingeprägte fünfstellige Nummer gut zu sehen, keine Buchstaben, kein Logo",
              ["WEISS", "AUFLAGE", "PERSON"],
              scene=["The same kind of cylinder key, turned over, lies flat, drawn straight from above; on its bow a short "
                     "five-digit number is stamped into the metal and clearly drawn."],
              critical=["The stamped mark consists of exactly five digits, no letters, no logo.", "Exactly one key."],
              must=["one key lying flat", "a stamped five-digit number on the bow"], checks=["Digits drawn clearly.", "No logo."],
              camera=["Viewpoint straight from above, slightly closer than for a full view."], verhaeltnis="4:3",
              ziffern=True),
    zeichnung(3, "schluessel-richtig-fotografieren", 4, "Schlüsselspitze von vorn",
              "Blick von vorn auf die Spitze eines angelehnten Zylinderschlüssels mit erkennbarem Profil",
              "Schlüssel angelehnt, Spitze zeigt zum Betrachter, Profilquerschnitt deutlich; keine Hand",
              ["SCHRIFT", "WEISS", "AUFLAGE", "PERSON"],
              scene=["One cylinder key leans upright against a small plain white block so that the tip of the blade points "
                     "straight at the viewer; the wavy cross-section of the key profile is the clear centre of the drawing."],
              critical=["The profile cross-section of the blade is the clear centre of the drawing.", "Exactly one key."],
              must=["the key tip seen end-on", "the profile cross-section"], checks=["Profile clear.", "Key leans, no hand."],
              camera=["Close viewpoint straight along the blade."], verhaeltnis="1:1"),
    zeichnung(4, "autoschluessel-richtig-fotografieren", 2, "Autoschlüssel, Tastenseite von oben",
              "Klappschlüssel eines Autos mit Tastenseite von oben und ausgeklapptem Bart",
              "Tastenseite ganz und deutlich, Tasten glatt ohne Symbole, Bart ausgeklappt",
              ["TASTEN", "SCHRIFT", "WEISS", "BART", "AUFLAGE", "PERSON"],
              scene=["One black flip car key with its metal blade folded out lies flat, button side up, drawn straight from "
                     "above."],
              critical=["Three plain smooth buttons without symbols; the blade shows a milled track.", "Exactly one key."],
              must=["one car key, button side up", "folded-out blade"], checks=["Whole key in frame.", "Buttons blank."],
              camera=["Viewpoint straight from above."], verhaeltnis="16:9"),
    zeichnung(5, "autoschluessel-richtig-fotografieren", 3, "Autoschlüssel, Rückseite von oben",
              "Rückseite eines Autoschlüssels mit eingeprägter Nummer auf dem Gehäuse",
              "Rückseite, eingeprägte fünfstellige Nummer gut zu sehen, kein Logo, keine Buchstaben",
              ["WEISS", "AUFLAGE", "PERSON"],
              scene=["The same kind of black flip car key, turned over, lies flat, drawn straight from above; on the back of "
                     "the housing a short five-digit number is pressed into the plastic as a debossed mark and clearly drawn."],
              critical=["The debossed mark consists of exactly five digits, no letters, no logo.", "Exactly one key."],
              must=["the back of one car key", "a debossed five-digit number on the housing"],
              checks=["Digits drawn clearly.", "No logo."], camera=["Viewpoint straight from above."], verhaeltnis="16:9",
              ziffern=True),
    zeichnung(6, "autoschluessel-richtig-fotografieren", 4, "Autoschlüssel-Spitze von vorn",
              "Blick von vorn auf die Spitze eines ausgeklappten Autoschlüsselbarts mit erkennbarem Profil, gehalten von "
              "einer Hand",
              "Spitze zeigt zum Betrachter, Profil der Fräsung deutlich; eine Hand mit fünf Fingern",
              ["SCHRIFT", "WEISS", "BART", "AUFLAGE", "PERSON"],
              scene=["One drawn hand holds a black flip car key so that the tip of the folded-out blade points straight at the "
                     "viewer; the milled track and the cross-section of the blade are the clear centre of the drawing."],
              critical=["The blade cross-section is the clear centre of the drawing.", "Exactly one key."],
              must=["the blade tip seen end-on", "the milled profile"], checks=["Profile clear.", "Five fingers."],
              camera=["Close viewpoint straight along the blade."], verhaeltnis="4:3", hand=True),
]

# ID: (Suchbegriffe, was die Vorlage zeigen muss)
SUCHE = {
    "A04a": (["keys on key ring", "architectural model apartment building", "Schlüsselbund"],
             "mehrere gleiche Zylinderschlüssel an einem flach liegenden Ring oder ein weißes Hausmodell"),
    "F01a": (["car side view white background", "hatchback side profile"], "Kleinwagen in reiner Seitenansicht"),
    "F02a": (["motorcycle side view white background", "naked bike side profile"], "Motorrad in reiner Seitenansicht"),
    "L32a": (["multipoint lock door edge", "door lock bolts edge", "Mehrfachverriegelung Tür"],
             "Kante einer Haustür mit langem Stulp und mehreren Riegeln"),
    "L36b": (["panic bar door", "emergency exit door push bar", "Panikstange"], "Stahltür mit waagerechter Panikstange"),
    "K29a": (["skeleton key lock", "old mortise lock keyhole", "Buntbartschloss"],
             "Schloss mit klassischem Schlüsselloch oder ein Buntbartschlüssel"),
    "K30a": (["multipoint lock door edge", "door edge lock bolts"], "Türkante mit langem Stulp und mehreren Riegeln"),
    "K31a": (["door security bar", "door bar lock", "Querriegelschloss"], "Riegel quer über eine Tür"),
    "K32a": (["rim lock door", "surface mounted door lock", "Kastenschloss"], "aufgesetzter Schlosskasten auf einer Tür"),
    "K33a": (["door hinge", "door hinge side", "Türband"], "Bandseite einer Tür mit Türbändern"),
    "K34a": (["door closer", "overhead door closer arm", "Türschließer"], "Türschließer mit Gestänge oben an einer Tür"),
    "K35a": (["frameless glass door", "glass door floor hinge", "Ganzglastür"], "rahmenlose Glastür mit Beschlag unten"),
    "K36a": (["door holder magnet", "fire door hold open", "Türhaftmagnet"], "Haftmagnet an der Wand, der eine Tür hält"),
    "K37a": (["panic bar door", "exit door push bar"], "Tür mit waagerechter Panikstange"),
    "K38a": (["door push plate", "exit door push pad"], "Tür mit Stoßplatte"),
    "K39a": (["emergency door release", "green emergency button wall"], "grüner Notauslöser an der Wand neben einer Tür"),
    "K40a": (["door knob and lever", "front door knob rose", "Wechselgarnitur"], "Türknauf und Drücker mit Rosetten"),
    "K41a": (["front door handle plate", "door knob plate", "Schutzbeschlag"], "Langschild mit Knauf an einer Haustür"),
    "K42a": (["electronic door handle", "smart lock handle"], "elektronischer Türbeschlag mit Lesefeld"),
    "K43a": (["mortise lock", "door lock case", "Einsteckschloss"], "Einsteckschloss mit Stulp, Falle und Riegel"),
    "K44a": (["electric door strike", "door strike plate"], "elektrischer Türöffner oder Schließblech"),
    "K27b": (["key safe wall", "key lock box", "Schlüsseltresor"], "Schlüsseltresor mit Zahlenrädern an einer Wand"),
    "K45a": (["mortise lock", "door lock case"], "Einsteckschloss mit Stulp"),
    "K46a": (["rim lock door", "window lock key"], "aufgesetztes Türschloss oder Fensterschloss"),
    "K47a": (["door closer", "door holder magnet"], "Türschließer mit Gestänge"),
    "K48a": (["brass padlock", "padlocks"], "Vorhangschlösser aus Messing"),
    "K49a": (["key safe", "key lock box open"], "geöffneter Schlüsseltresor mit Schlüssel"),
    "E01a": (["house key on white", "key flat lay", "Schlüssel"], "einzelner Zylinderschlüssel flach von oben"),
    "E02a": (["key close up", "house key macro"], "Zylinderschlüssel in Nahaufnahme"),
    "E03a": (["key tip macro", "key blade close up"], "Schlüsselspitze oder Schlüsselbart in Nahaufnahme"),
    "E04a": (["car key", "flip car key"], "Klappschlüssel eines Autos von der Tastenseite"),
    "E05a": (["car key back", "car remote key"], "Autoschlüssel von hinten"),
    "E06a": (["car key blade", "flip key blade close up"], "ausgeklappter Bart eines Autoschlüssels in Nahaufnahme"),
}
