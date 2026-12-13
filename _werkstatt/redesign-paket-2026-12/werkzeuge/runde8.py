#!/usr/bin/env python3
"""Runde 8 der Bildprompts (M5-T05, A-155, Stand 13.12.2026).

Symbolbilder der Bauform für die Artikelarten aus M5, für die das Bildregister noch kein passendes Symbolbild hat
(src/lib/festartikel.test.ts, Liste BILD_FOLGT_RUNDE_8). Bausteine, Prüfung und Startblatt kommen unverändert aus
runde6.py; neu sind nur die 16 Motive. Keine Marke, keine Schrift, keine Nachbildung eines Herstellerfotos (R7, R11,
R12); auf der Seite steht „Symbolbild“.

Aufruf (aus der Repository-Wurzel):
  python3 _werkstatt/redesign-paket-2026-12/werkzeuge/runde8.py [--pruefen]
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import runde6 as r6  # noqa: E402

ZIEL = r6.GJ / "runde8"
URL = r6.URL.replace("/runde6/", "/runde8/")
STAND = "13.12.2026"
WOHNEN = f"A bright hallway, {r6.UMGEBUNG}, softly blurred."
GEWERBE = "A bright, tidy corridor of a modern office building in light grey and white, softly blurred, without any signs."
ORT = r6.ORT_KAMERA


def k(nr, slug, titel, datei, alt, pruefen, korrektur, prompt, weiss):
    return {"id": f"K{nr}a", "slug": slug, "titel": titel, "datei": f"sm24-k{nr}-{datei}.webp", "weiss": weiss,
            "alt": f"{alt} (Symbolbild, KI-generiert)", "pruefen": pruefen, "korrektur": korrektur, "prompt": prompt}


def pack(nr, slug, titel, datei, alt, pruefen, **p):
    return k(nr, slug, titel, datei, alt, pruefen, ["SCHRIFT", "WEISS", "AUFLAGE"], r6.packshot(**p), True)


def ort(nr, slug, titel, datei, alt, pruefen, **p):
    return k(nr, slug, titel, datei, alt, pruefen, ["SCHRIFT", "AUFLAGE", "PERSON"], r6.am_ort(**p), False)


STAHL = "Brushed stainless steel and satin nickel-plated steel."
NEU = [
    pack(29, "einsteckschloss-fuer-buntbartschluessel", "Einsteckschloss für Buntbartschlüssel", "einsteckschloss-buntbart",
         "Einsteckschloss mit Schlüsselloch für einen Buntbartschlüssel und ein Buntbartschlüssel davor",
         "klassisches Schlüsselloch (rund oben, schmal unten), kein Zylinderloch; genau ein Schlüssel mit Bart",
         scene=["One flat steel mortise lock case lies on its broad side, its forend standing up along the right edge with a "
                "bevelled latch bolt and a rectangular dead bolt protruding from it.",
                "In front of it lies exactly one old-style bit key with a round bow, a round shank and a small flat bit."],
         critical=["The case has a square follower hole for the handle spindle and, below it, a classic keyhole for a bit key: "
                   "round at the top and a narrow slot below. There is no profile cylinder hole.",
                   "The key is a bit key with a single flat bit at the end of a round shank, not a flat cylinder key."],
         must=["one mortise lock case with forend, latch bolt and dead bolt", "a classic bit-key keyhole", "exactly one bit key"],
         checks=["No profile cylinder hole.", "Exactly one bit key.", "No marks on the case."],
         safeguards=["The lock lies flat with a soft contact shadow."], camera=["View from above at about 35 degrees."],
         colour="Steel grey, satin nickel and white.", materials=[STAHL + " Dark grey zinc-plated case."]),
    ort(30, "mehrfachverriegelung", "Mehrfachverriegelung an der Türkante", "mehrfachverriegelung",
        "Kante einer geöffneten Haustür mit langem Stulp, Hauptschloss und zwei Zusatzriegeln",
        "ein durchgehender Stulp, Schloss in der Mitte, je ein Zusatzriegel oben und unten",
        scene=["The lock edge of an opened white front door, seen at a steep angle along the edge: one long narrow stainless "
               "steel forend runs along the edge.", "In the middle the main lock shows its latch and dead bolt; above and "
               "below it one additional round steel bolt protrudes from the same forend."],
        critical=["All bolts come out of one continuous forend strip; exactly one main lock and two additional bolts.",
                  "The door edge is plain white; the frame is out of focus in the background."],
        must=["a long continuous forend on the door edge", "the main lock in the middle", "one additional bolt above and one below"],
        checks=["Exactly two additional bolts.", "One continuous forend.", "No marks on the forend."],
        safeguards=["The door is open by about 60 degrees; nothing hangs on it."], camera=ORT + ["Low view along the door edge."],
        colour="White, brushed steel and light oak.", materials=[STAHL + " White lacquered door."], background=WOHNEN),
    ort(31, "querriegelschloss", "Querriegelschloss innen an der Haustür", "querriegelschloss",
        "Querriegelschloss mit Stahlriegel quer über die Innenseite einer Haustür",
        "Riegel quer über die ganze Breite, Schlosskasten in der Mitte, Enden in Wandhaltern",
        scene=["The inside of a closed white front door: a flat steel bar runs horizontally across the full width of the door "
               "at chest height.", "In its middle sits a compact lock housing with a round turning knob; both ends of the bar "
               "reach into strong steel brackets screwed to the wall on either side of the door."],
        critical=["One single bar across the whole door, exactly one lock housing in the middle, exactly two wall brackets.",
                  "The door has a normal lever handle at the side, below the bar."],
        must=["one horizontal steel bar across the door", "a lock housing with knob in the middle", "two wall brackets"],
        checks=["Bar runs across the whole width.", "Exactly two brackets.", "No marks."],
        safeguards=["The bar is straight and level."], camera=ORT + ["Straight-on view from the room, slightly from the left."],
        colour="White, dark grey steel and light oak.", materials=["Powder-coated dark grey steel, white lacquered door."],
        background=WOHNEN),
    ort(32, "kastenzusatzschloss", "Kastenzusatzschloss innen an der Tür", "kastenzusatzschloss",
        "Kastenzusatzschloss innen auf einer Wohnungstür mit Schließkasten am Rahmen",
        "Schlosskasten auf dem Türblatt, Schließkasten auf dem Rahmen, Drehknauf innen",
        scene=["The inside of a closed white apartment door: above the lever handle, a rectangular surface-mounted lock box in "
               "white with a round turning knob is screwed onto the door leaf next to the edge.",
               "Directly opposite, a matching receiving box is screwed onto the door frame."],
        critical=["Exactly one lock box on the leaf and exactly one receiving box on the frame, aligned at the same height.",
                  "The lock box is surface-mounted, not set into the door."],
        must=["a surface-mounted lock box with knob on the door leaf", "a receiving box on the frame", "the lever handle below"],
        checks=["Boxes at the same height.", "No marks or labels.", "Knob on the lock box."],
        safeguards=["The lock box sits about 30 cm above the handle."], camera=ORT + ["Three-quarter view from the room."],
        colour="White, satin silver and light oak.", materials=["White powder-coated steel, satin nickel knob, white door."],
        background=WOHNEN),
    ort(33, "bandseitensicherung", "Bandseitensicherung an der Türkante", "bandseitensicherung",
        "Geöffnete Haustür mit zwei Stahlbolzen an der Bandseite und Gegenstücken im Rahmen",
        "Bolzen an der Kante mit den Türbändern, Gegenstücke im Rahmen, Bänder sichtbar",
        scene=["The hinge side of an opened white front door, seen along its edge: between the two door hinges, two short round "
               "steel pins protrude from the door edge.", "On the frame opposite, two small steel plates with matching holes "
               "are set into the rebate."],
        critical=["The pins sit on the same edge as the hinges, not on the lock edge.", "Exactly two pins and two plates."],
        must=["the hinge edge of a door with its hinges", "two steel pins on that edge", "two plates with holes in the frame"],
        checks=["Pins on the hinge side.", "Exactly two pins.", "No marks."],
        safeguards=["Hinges are plain silver barrel hinges."], camera=ORT + ["Close view along the hinge edge."],
        colour="White, steel and light oak.", materials=[STAHL + " White lacquered door and frame."], background=WOHNEN),
    ort(34, "obenliegender-tuerschliesser", "Obenliegender Türschließer mit Gestänge", "tuerschliesser-oben",
        "Türschließer oben auf einer weißen Tür mit Gestänge zum Rahmen",
        "Schließerkörper oben am Türblatt, Gestänge aus zwei Armen zum Rahmen, nichts beschriftet",
        scene=["The upper part of a closed white interior door seen from the room: a slim silver door closer body is mounted "
               "horizontally on the top of the door leaf.", "A two-part scissor arm connects it to a small bracket on the frame."],
        critical=["Exactly one closer body and one scissor arm with two segments.", "Cover is plain, without any marks."],
        must=["a silver closer body on the top of the door", "a scissor arm to the frame"],
        checks=["Arm has two segments.", "No marks on the cover.", "Door closed."],
        safeguards=["The closer is about 25 cm long."], camera=ORT + ["View from below at about 20 degrees."],
        colour="White, silver and light grey.", materials=["Silver anodised aluminium cover, steel arm, white door."],
        background=GEWERBE),
    ort(35, "bodentuerschliesser", "Bodentürschließer unter einer Glastür", "bodentuerschliesser",
        "Glastür mit Bodentürschließer, dessen Deckplatte bündig im Boden liegt",
        "Deckplatte bündig im Boden unter der Drehachse, Glastür ohne Rahmen, keine Spiegelung von Personen",
        scene=["A frameless clear glass door, half open, in a bright entrance area: at its bottom corner on the hinge side "
               "a small stainless steel fitting clamps the glass.", "Directly below it, a rectangular stainless steel cover "
               "plate lies flush in the light stone floor."],
        critical=["The cover plate is flush with the floor and sits exactly below the pivot of the door.",
                  "The glass shows only soft reflections of the room, never a person or a camera."],
        must=["a frameless glass door", "a bottom fitting at the pivot", "a flush stainless cover plate in the floor"],
        checks=["Plate flush in the floor.", "No reflections of people.", "No marks."],
        safeguards=["Camera low, about 40 cm above the floor."], camera=ORT + ["Low three-quarter view."],
        colour="Light stone, clear glass and brushed steel.", materials=[STAHL + " Toughened clear glass, light stone floor."],
        background=GEWERBE),
    ort(36, "feststellanlage", "Feststellanlage mit Haftmagnet", "feststellanlage",
        "Offene graue Stahltür, die ein Haftmagnet an der Wand offen hält, mit Rauchmelder an der Decke",
        "Magnet an der Wand hält die Tür, Rauchmelder an der Decke, keine Schilder, keine Schrift",
        scene=["A grey steel door in a corridor stands fully open against the wall; a round wall-mounted holding magnet holds "
               "it by a small steel plate on the door.", "Near the door on the ceiling sits a plain white round smoke detector."],
        critical=["Exactly one holding magnet and one counter plate touching it.", "No signs, stickers or labels anywhere."],
        must=["an open grey steel door", "a holding magnet on the wall", "a white smoke detector on the ceiling"],
        checks=["Magnet touches the plate.", "No signs or text.", "Exactly one smoke detector."],
        safeguards=["The door also carries an overhead closer."], camera=ORT + ["Wide view along the corridor."],
        colour="Light grey, white and steel.", materials=["Powder-coated grey steel door, white plastic, steel."],
        background=GEWERBE),
    ort(37, "paniktuerverschluss-mit-stange", "Paniktürverschluss mit Stange", "panikstange",
        "Innenseite einer grauen Stahltür mit waagerechter Panikstange",
        "Stange quer über das Türblatt in Hüfthöhe, keine Schilder, keine Piktogramme",
        scene=["The inside of a closed grey steel exit door: a horizontal stainless steel push bar runs across most of the door "
               "width at hip height, held by two brackets."],
        critical=["Exactly one bar and two brackets.", "No signs, pictograms, stickers or text anywhere."],
        must=["a grey steel door from the inside", "a horizontal push bar at hip height"],
        checks=["One bar, two brackets.", "No signs or text.", "Door closed."],
        safeguards=["The bar is straight and level."], camera=ORT + ["Three-quarter view from the room."],
        colour="Light grey and brushed steel.", materials=[STAHL + " Powder-coated grey steel door."], background=GEWERBE),
    ort(38, "notausgangsverschluss", "Notausgangsverschluss mit Stoßplatte", "notausgang-stossplatte",
        "Innenseite einer Tür mit Stoßplatte für den Notausgang",
        "rechteckige Stoßplatte auf dem Türblatt, keine Schilder, keine Schrift",
        scene=["The inside of a closed light grey door in an office: at hip height near the lock edge, a rectangular stainless "
               "steel push pad is mounted on the door leaf."],
        critical=["Exactly one push pad; it is plain, without any marks.", "No signs, pictograms or text anywhere."],
        must=["a door from the inside", "a rectangular push pad at hip height"],
        checks=["One push pad.", "No signs or text."], safeguards=["The pad is about 30 cm wide."],
        camera=ORT + ["Three-quarter view from the room."], colour="Light grey and brushed steel.",
        materials=[STAHL + " Light grey lacquered door."], background=GEWERBE),
    ort(39, "elektrisch-gesteuerte-fluchttueranlage", "Auslöseelement einer Fluchttüranlage", "fluchttueranlage",
        "Fluchttür mit grünem Auslöseelement an der Wand daneben",
        "grünes Gehäuse mit großem Taster unter Klappe, keine Schrift, keine Piktogramme",
        scene=["Next to a closed grey steel exit door, a compact green wall-mounted box with a large round button behind a "
               "clear flip cover is fixed at shoulder height."],
        critical=["The box is plain green: no text, no pictograms, no arrows.", "Exactly one box and one button."],
        must=["a closed grey steel door", "a green box with a covered round button beside it"],
        checks=["No text or pictograms.", "Exactly one box."], safeguards=["The box is about 12 cm wide."],
        camera=ORT + ["Three-quarter view."], colour="Green, light grey and white.",
        materials=["Green plastic housing, clear cover, grey steel door."], background=GEWERBE),
    pack(40, "wechselgarnitur", "Wechselgarnitur mit Knauf und Drücker", "wechselgarnitur",
         "Wechselgarnitur aus Edelstahl mit festem Knauf und Drücker auf Rosetten",
         "genau ein Knauf und genau ein Drücker, je mit Zylinderrosette",
         scene=["A stainless steel door handle set lies side by side: on the left a fixed round knob on a round rose with a "
                "separate round cylinder escutcheon below it; on the right a lever handle on a round rose with a matching "
                "cylinder escutcheon below it."],
         critical=["Exactly one knob and exactly one lever handle.", "Both cylinder escutcheons have a profile cylinder opening."],
         must=["one fixed knob", "one lever handle", "two cylinder escutcheons"],
         checks=["One knob, one lever.", "No marks."], safeguards=["Parts lie flat with soft contact shadows."],
         camera=["View from above at about 30 degrees."], colour="Brushed steel and white.", materials=[STAHL]),
    pack(41, "schutzbeschlag", "Schutzbeschlag mit Knauf", "schutzbeschlag",
         "Schutzbeschlag aus Edelstahl mit Knauf und offener Zylinderöffnung",
         "Langschild mit Knauf oben und Zylinderöffnung unten, ohne Abdeckung",
         scene=["One long stainless steel security plate stands upright, with a fixed round knob in its upper part and an "
                "open profile cylinder opening in its lower part."],
         critical=["The plate is smooth: no visible screws on the front, no cover over the cylinder opening, no marks."],
         must=["one long security plate", "a fixed knob", "an open cylinder opening"],
         checks=["No visible screws.", "No cylinder cover.", "No marks."], safeguards=["The plate is about 25 cm long."],
         camera=["Three-quarter view from the front left."], colour="Brushed steel and white.", materials=[STAHL]),
    pack(42, "elektronischer-tuerbeschlag", "Elektronischer Türbeschlag", "elektronischer-beschlag",
         "Elektronischer Langschildbeschlag mit Drücker und dunklem Lesefeld",
         "Langschild mit Drücker und glattem dunklem Lesefeld, keine Tasten, keine Anzeige",
         scene=["One long stainless steel door plate stands upright with a lever handle in its middle and a smooth dark glass "
                "reading field in its upper part."],
         critical=["The reading field is plain: no buttons, no digits, no display, no symbols, no lights."],
         must=["one long door plate", "a lever handle", "a dark reading field"],
         checks=["No buttons or symbols.", "No marks."], safeguards=["The plate is about 28 cm long."],
         camera=["Three-quarter view from the front left."], colour="Brushed steel, black glass and white.",
         materials=[STAHL + " Black glass."]),
    pack(43, "motorschloss", "Motorschloss", "motorschloss", "Einsteckschloss mit eingebautem Motor und Kabel",
         "Schlosskasten mit Stulp, Falle und Riegel, Kabel mit Stecker aus dem Kasten",
         scene=["One steel mortise lock case lies on its broad side with its forend along the right edge, latch and dead bolt "
                "protruding.", "A short grey cable with a small plug comes out of the back of the case."],
         critical=["Exactly one cable and one plug.", "The case has a profile cylinder opening and no marks."],
         must=["one mortise lock case with forend", "a cable with a plug"],
         checks=["One cable.", "No marks."], safeguards=["The cable lies in a loose curve."],
         camera=["View from above at about 35 degrees."], colour="Steel grey, grey and white.",
         materials=[STAHL + " Grey plastic cable."]),
    pack(44, "elektrischer-tueroeffner", "Elektrischer Türöffner", "tueroeffner",
         "Elektrischer Türöffner mit beweglicher Falle und zwei Anschlussdrähten",
         "kleiner Kasten mit Fallenklappe, Lappenblech, zwei Drähte",
         scene=["One small electric door strike lies on its back: a compact steel body with a movable latch flap on its front, "
                "fixed to a flat strike plate with two screw holes.", "Two thin wires come out of its side."],
         critical=["Exactly two wires; no labels on the body.", "The strike plate is a plain flat plate."],
         must=["one electric strike body with a latch flap", "a flat strike plate", "two wires"],
         checks=["Two wires.", "No marks."], safeguards=["The strike is about 7 cm long."],
         camera=["View from above at about 35 degrees."], colour="Steel grey and white.", materials=[STAHL]),
]


def zeilen() -> list[dict]:
    liste = []
    for nr, e in enumerate(NEU, 1):
        liste.append({
            "teil": 1, "nr": nr, "id": e["id"], "bild_id": e["id"][:-1], "titel": e["titel"], "ziel": f"Shop: Artikelart {e['slug']}",
            "datei_final": f"src/bilder/kategorien/{e['datei']}", "lieferdatei": f"{e['id']}.png", "alt": e["alt"],
            "format": e["prompt"]["output"]["aspect_ratio"], "regler": e["prompt"]["output"]["aspect_ratio"], "weiss": e["weiss"],
            "pruefen": e["pruefen"], "korrektur": e["korrektur"], "prompt": e["prompt"], "grundlage": "neu (A-155)",
        })
    return liste


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--pruefen", action="store_true")
    args = ap.parse_args()
    liste = zeilen()
    fehler = r6.pruefen(liste)
    for f in fehler:
        print("FEHLER", f)
    if fehler:
        return 1
    # Bausteine der Runde 6 mit den Angaben dieser Runde.
    r6.URL, r6.TEILE, r6.ANFAELLIG = URL, {1: "Shop: Symbolbilder der Artikelarten aus M5 (Rubriken der Schließtechnik)"}, []
    start = r6.start_chrome(liste).replace("Runde 6 (Fassung 1, Stand 11.12.2026)", f"Runde 8 (Fassung 1, Stand {STAND})")
    start = start.replace("die ersten 7 (Shop) sind die wichtigsten", "alle sind Shop-Bilder").replace("Zeilen 1 bis 7", "Zeilen 1 bis 4")
    if args.pruefen:
        print(f"ok: {len(liste)} Prompts")
        return 0
    (ZIEL / "p").mkdir(parents=True, exist_ok=True)
    for z in liste:
        (ZIEL / "p" / f"{z['id']}.txt").write_text(r6.einzeiler(z["prompt"]) + "\n", "utf-8")
    reihe = r6.reihe(liste) | {"paket": "M5-T05", "runde": 8, "stand": STAND}
    (ZIEL / "reihe.json").write_text(json.dumps(reihe, ensure_ascii=False, indent=2) + "\n", "utf-8")
    (ZIEL / "UEBERSICHT.md").write_text(r6.uebersicht(liste).replace("# Runde 6 · Übersicht (Paket BP-JSON-5, Stand 11.12.2026)",
                                                                       f"# Runde 8 · Übersicht (M5-T05, Stand {STAND})"), "utf-8")
    (ZIEL / "START-CHROME.md").write_text(start, "utf-8")
    print(f"geschrieben: {len(liste)} Prompts nach {ZIEL.relative_to(r6.WURZEL)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
