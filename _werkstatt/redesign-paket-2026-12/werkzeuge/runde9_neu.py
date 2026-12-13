"""Neue Motive und Suchbegriffe der Runde 9 (A-162). Wird von runde9.py gelesen."""
from __future__ import annotations

import runde6 as r6

STAHL = "Brushed stainless steel and satin nickel-plated steel."
FASSADE = "A light rendered house wall next to a front door, softly blurred, without house numbers, signs or bells with names."
ZIFFERN_RAD = [
    "No text, letters, logos, brand names, emblems, badges, trademarks, watermarks, labels or stickers anywhere.",
    "The only characters in the whole image are the plain white digits 0 to 9 on the four black number wheels.",
    "No recognizable human faces and no persons.",
]


def zeile(teil, rid, titel, ziel, datei, alt, pruefen, korrektur, prompt, weiss, grundlage="neu (A-162)"):
    return {"teil": teil, "id": rid, "bild_id": rid[:-1], "titel": titel, "ziel": ziel, "datei_final": datei,
            "lieferdatei": f"{rid}.png", "alt": f"{alt} (KI-generiert)", "format": prompt["output"]["aspect_ratio"],
            "regler": prompt["output"]["aspect_ratio"], "weiss": weiss, "pruefen": pruefen, "korrektur": korrektur,
            "prompt": prompt, "grundlage": grundlage}


def rubrik(nr, slug, titel, alt, pruefen, **p):
    prompt = r6.packshot(**p)
    if nr == 49:
        prompt["strictly_forbidden"] = ZIFFERN_RAD
    korrektur = ["WEISS", "AUFLAGE"] if nr == 49 else ["SCHRIFT", "WEISS", "AUFLAGE"]
    return zeile(3, f"K{nr}a", titel, f"Shop: Rubrik {slug} (KATEGORIE_BILD)",
                 f"src/bilder/kategorien/sm24-k{nr}-kategorie-{slug}.webp", alt, pruefen, korrektur, prompt, True)


def beispiel(nr, slug, schritt, titel, alt, pruefen, korrektur, *, scene, critical, must, checks, camera, verhaeltnis,
             hand=False, ziffern=False):
    prompt = {
        "image_type": "Photorealistic example photo, as a careful customer would take it with a good smartphone to order "
                      "a key copy: sharp, evenly lit, nothing cut off.",
        "scene": scene,
        "critical_details": critical + [r6.MARKENFREI],
        "camera": camera,
        "composition": ["The key fills about two thirds of the frame with a calm even margin; nothing important is cut off."],
        "background": "A plain sheet of white paper on a light oak table; the paper fills the frame around the key.",
        "lighting": ["Soft indirect daylight from a window on the left, no flash, no hard shadows, no glare on the metal."],
        "colour_palette": "White paper, light oak and the natural colours of brass, nickel and black plastic.",
        "materials": ["Real worn key metal with fine scratches, slightly matte black plastic where present."],
        "people": ("Only one hand holding the key by its bow at the edge of the frame: five fingers, no rings, no watch, "
                   "no face, no other person.") if hand else r6.KEIN_MENSCH,
        "hardware_rules": r6.HARDWARE,
        "realism_and_quality": r6.ECHT,
        "must_show": must,
        "checkpoints": checks,
        "strictly_forbidden": ([
            "No text, letters, logos, brand names, emblems, badges, trademarks, watermarks or stickers anywhere.",
            "The only characters in the whole image are the five stamped digits described in critical_details.",
            "No recognizable human faces and no persons.",
        ] if ziffern else r6.VERBOTEN),
        "avoid": r6.VERMEIDEN,
        "extra_safeguards": ["Everything that matters is in sharp focus; the photo looks like a real customer photo, not "
                             "like an advertising shot."],
        "output": r6.ausgabe(verhaeltnis),
    }
    return zeile(4, f"E0{nr}a", titel, f"Anleitung {slug}, Schritt {schritt}",
                 f"src/bilder/beispiele/sm24-e0{nr}-{slug.split('-richtig')[0]}-schritt{schritt}.webp", alt, pruefen,
                 korrektur, prompt, False)


K27 = r6.am_ort(
    scene=["A compact wall key safe of dark grey die-cast metal is screwed to a light rendered wall beside a front door at "
           "chest height.", "On its front sits a row of four black number wheels with plain white digits, below them a "
           "small sliding release; the front cover is closed."],
    critical=["It is clearly a key safe: the four number wheels are well visible and nothing else is on the front.",
              "Exactly one key safe, firmly screwed to the wall."],
    must=["a small dark grey key safe on a wall", "four number wheels with digits", "a closed front"],
    checks=["Number wheels visible.", "No brand or label.", "Screwed to the wall."],
    safeguards=["The safe is about 12 cm wide and 9 cm high."], camera=r6.ORT_KAMERA + ["Three-quarter view from the left."],
    colour="Dark grey, black, white and light render.", materials=["Powder-coated die-cast metal, black plastic wheels."],
    background=FASSADE)
K27["strictly_forbidden"] = ZIFFERN_RAD

NEU = [
    zeile(2, "K27b", "Schlüsseltresor mit Zahlenrädern",
          "Shop: abus-keygarage-787 und burg-waechter-key-safe-30-sb (Symbolbild)",
          "src/bilder/kategorien/sm24-k27-schluesseltresor.webp",
          "Schlüsseltresor mit vier Zahlenrädern an einer Hauswand (Symbolbild)",
          "Zahlenräder klar zu sehen, sonst nichts auf der Front; fest an der Wand", ["AUFLAGE", "PERSON"], K27, False,
          "Nachbestellung nach A-132 (K27 zurückgezogen, weil nicht als Tresor erkennbar)"),
    rubrik(45, "einsteckschloesser", "Einsteckschlösser und Mehrfachverriegelungen",
           "Einsteckschloss und Stulp einer Mehrfachverriegelung nebeneinander",
           "ein Einsteckschloss mit Zylinderloch und ein langer Stulp mit Zusatzriegeln",
           scene=["On the left one steel mortise lock case lies on its broad side with its forend, latch and dead bolt; on the "
                  "right, parallel to it, one long narrow multipoint forend strip with two extra round bolts."],
           critical=["The mortise lock has a profile cylinder opening and a square follower hole.", "Exactly two objects."],
           must=["one mortise lock", "one long multipoint forend"], checks=["Two objects.", "No marks."],
           safeguards=["Objects lie flat with soft contact shadows."], camera=["View from above at about 35 degrees."],
           colour="Steel grey, satin nickel and white.", materials=[STAHL]),
    rubrik(46, "zusatzschloesser", "Zusatzschlösser und Fenstersicherungen",
           "Aufgesetzter Schlosskasten mit Drehknauf und kleines Fensterschloss mit Schlüssel",
           "ein weißer Schlosskasten mit Knauf und ein kleines Fensterschloss, genau ein Schlüssel",
           scene=["On the left one white surface-mounted door lock box with a round turning knob and its receiving box; on the "
                  "right one small white window lock with a short key in front of it."],
           critical=["Exactly one door lock box with receiving box, one window lock and one key."],
           must=["a door lock box with knob", "a receiving box", "a small window lock", "one key"],
           checks=["One key only.", "No marks."], safeguards=["Objects lie flat with soft contact shadows."],
           camera=["View from above at about 35 degrees."], colour="White, satin silver and steel.",
           materials=["White powder-coated steel, satin nickel."]),
    rubrik(47, "tuerschliesser", "Türschließer und Feststellanlagen",
           "Obenliegender Türschließer mit Gestänge und Haftmagnet mit Gegenplatte",
           "ein silberner Türschließer mit zweiteiligem Gestänge und ein runder Haftmagnet",
           scene=["On the left one slim silver overhead door closer body with its two-part scissor arm folded beside it; on the "
                  "right one round wall holding magnet with its round counter plate."],
           critical=["Exactly one closer, one arm, one magnet and one counter plate; covers plain."],
           must=["one door closer with arm", "one holding magnet with counter plate"], checks=["No marks.", "Arm has two parts."],
           safeguards=["Objects lie flat with soft contact shadows."], camera=["View from above at about 35 degrees."],
           colour="Silver, steel grey and white.", materials=["Anodised aluminium, steel, grey plastic."]),
    rubrik(48, "vorhangschloesser", "Vorhangschlösser",
           "Zwei Vorhangschlösser aus Messing in zwei Breiten mit einem Schlüssel",
           "genau zwei Vorhangschlösser verschiedener Breite, Bügel geschlossen, genau ein Schlüssel",
           scene=["Two brass padlocks of different widths stand side by side with closed hardened steel shackles; one flat "
                  "cylinder key lies in front of them."],
           critical=["Exactly two padlocks and one key; the bodies are plain brass without any marks."],
           must=["two brass padlocks", "closed steel shackles", "one key"], checks=["Two padlocks.", "One key.", "No marks."],
           safeguards=["Padlocks stand upright with soft contact shadows."], camera=["Three-quarter view from the front left."],
           colour="Brass, steel and white.", materials=["Solid brass, hardened steel."]),
    rubrik(49, "schluesseltresore", "Schlüsseltresore",
           "Geöffneter Schlüsseltresor mit Zahlenrädern und einem Schlüssel am Haken",
           "Tresor offen, Haken mit genau einem Schlüssel, Zahlenräder mit Ziffern",
           scene=["One small dark grey key safe stands upright with its front door swung open: inside, one key hangs on a "
                  "small hook; on the inside of the open door a row of four black number wheels with white digits is visible."],
           critical=["Exactly one key safe and exactly one key.", "The safe has no brand, label or sticker."],
           must=["an opened key safe", "one key on a hook", "four number wheels"], checks=["One key.", "No labels."],
           safeguards=["The safe stands with a soft contact shadow."], camera=["Three-quarter view from the front left."],
           colour="Dark grey, black, white and steel.", materials=["Powder-coated die-cast metal, black plastic, steel key."]),
    beispiel(1, "schluessel-richtig-fotografieren", 2, "Schlüssel flach von oben",
             "Beispielfoto: Zylinderschlüssel flach auf weißem Papier, von oben, Kopf und Bart vollständig",
             "ganzer Schlüssel von oben, Reide und Bart vollständig und scharf", ["SCHRIFT", "AUFLAGE", "PERSON"],
             scene=["One single nickel-silver cylinder key lies flat on a white sheet of paper, photographed straight from "
                    "above; bow and blade are fully in the frame."],
             critical=["Exactly one key, cuts along the blade clearly visible.", "No other objects."],
             must=["one key flat on white paper", "bow and full blade visible"], checks=["Whole key in frame.", "Sharp."],
             camera=["Straight from above, phone held parallel to the table."], verhaeltnis="4:3"),
    beispiel(2, "schluessel-richtig-fotografieren", 3, "Schlüssel gewendet mit Prägung",
             "Beispielfoto: gewendeter Zylinderschlüssel mit eingeprägter Nummer auf der Reide",
             "Rückseite, eingeprägte fünfstellige Nummer lesbar, keine Buchstaben, kein Logo", ["AUFLAGE", "PERSON"],
             scene=["The same kind of nickel-silver cylinder key, turned over, lies flat on white paper; on its bow a short "
                    "five-digit number is stamped into the metal and clearly readable."],
             critical=["The stamped mark consists of exactly five digits, no letters, no logo.", "Exactly one key."],
             must=["one key on white paper", "a stamped five-digit number on the bow"], checks=["Digits readable.", "No logo."],
             camera=["Straight from above, slightly closer than for a full view."], verhaeltnis="4:3", ziffern=True),
    beispiel(3, "schluessel-richtig-fotografieren", 4, "Schlüsselspitze von vorn",
             "Beispielfoto: Blick von vorn auf die Spitze eines Zylinderschlüssels mit erkennbarem Profil",
             "Spitze zeigt zur Kamera, Profilquerschnitt deutlich; eine Hand mit fünf Fingern", ["SCHRIFT", "AUFLAGE", "PERSON"],
             scene=["One hand holds a nickel-silver cylinder key by its bow so that the tip of the blade points straight at the "
                    "camera; the wavy cross-section of the key profile is sharp in the centre."],
             critical=["The profile cross-section of the blade is the sharp centre of the image.", "Exactly one key."],
             must=["the key tip seen end-on", "the profile cross-section"], checks=["Profile sharp.", "Five fingers."],
             camera=["Macro distance, straight along the blade."], verhaeltnis="1:1", hand=True),
    beispiel(4, "autoschluessel-richtig-fotografieren", 2, "Autoschlüssel von vorn",
             "Beispielfoto: Klappschlüssel eines Autos von vorn mit Tastenseite, flach auf weißem Papier",
             "Tastenseite ganz und scharf, Tasten glatt ohne Symbole, Bart ausgeklappt",
             ["TASTEN", "SCHRIFT", "BART", "AUFLAGE", "PERSON"],
             scene=["One black flip car key with its metal blade folded out lies flat on white paper, button side up, "
                    "photographed straight from above."],
             critical=["Three plain smooth buttons without symbols; the blade shows a milled track.", "Exactly one key."],
             must=["one car key, button side up", "folded-out blade"], checks=["Whole key in frame.", "Buttons blank."],
             camera=["Straight from above."], verhaeltnis="16:9"),
    beispiel(5, "autoschluessel-richtig-fotografieren", 3, "Autoschlüssel von hinten",
             "Beispielfoto: Rückseite eines Autoschlüssels mit eingeprägter Nummer auf dem Gehäuse",
             "Rückseite, eingeprägte fünfstellige Nummer lesbar, kein Logo, keine Buchstaben", ["BART", "AUFLAGE", "PERSON"],
             scene=["The same kind of black flip car key, turned over, lies flat on white paper; on the back of the housing a "
                    "short five-digit number is moulded into the plastic and clearly readable."],
             critical=["The mark consists of exactly five digits, no letters, no logo.", "Exactly one key."],
             must=["the back of one car key", "a five-digit number on the housing"], checks=["Digits readable.", "No logo."],
             camera=["Straight from above."], verhaeltnis="16:9", ziffern=True),
    beispiel(6, "autoschluessel-richtig-fotografieren", 4, "Autoschlüssel-Spitze von vorn",
             "Beispielfoto: Blick von vorn auf die Spitze eines ausgeklappten Autoschlüsselbarts mit erkennbarem Profil",
             "Spitze zeigt zur Kamera, Profil der Fräsung deutlich; eine Hand mit fünf Fingern",
             ["SCHRIFT", "BART", "AUFLAGE", "PERSON"],
             scene=["One hand holds a black flip car key so that the tip of the folded-out blade points straight at the camera; "
                    "the milled track and cross-section of the blade are sharp in the centre."],
             critical=["The blade cross-section is the sharp centre of the image.", "Exactly one key."],
             must=["the blade tip seen end-on", "the milled profile"], checks=["Profile sharp.", "Five fingers."],
             camera=["Macro distance, straight along the blade."], verhaeltnis="4:3", hand=True),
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
