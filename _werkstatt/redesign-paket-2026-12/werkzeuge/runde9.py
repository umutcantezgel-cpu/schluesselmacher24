#!/usr/bin/env python3
"""Runde 9 der Bildprompts (A-162, Stand 13.12.2026): jeder Platzhalter der Produktion bekommt ein Bild.

Neu gegenüber Runde 6 und 8 ist der Weg: Claude in Chrome sucht je Zeile ein Vorlagenfoto im Netz, nur aus Quellen
ohne jede Nutzungsbeschränkung (CC0 oder gemeinfrei, über Wikimedia Commons und Openverse), und lässt Gemini daraus
ein eigenes, neues Bild erzeugen. Pexels, Unsplash und Pixabay fallen weg: ihre Bedingungen beschränken die Nutzung
mit KI (Pixabay untersagt das Einspeisen in KI-Bildwerkzeuge, Unsplash die Nutzung für maschinelles Lernen). Die Vorlage zeigt nur Bauform und Proportionen; Blickwinkel, Licht, Grund
und Oberflächen sind neu, Marken und Schrift fallen weg (R7, R11, R12). Motive und Prüfregeln kommen aus Runde 6 und
8; neu sind K27b, die Rubrikenbilder K45 bis K49 und die Beispielfotos E01 bis E06 der Foto-Anleitungen.

Aufruf (aus der Repository-Wurzel):
  python3 _werkstatt/redesign-paket-2026-12/werkzeuge/runde9.py [--pruefen]
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import runde6 as r6  # noqa: E402
import runde8 as r8  # noqa: E402
from runde9_neu import NEU, SUCHE, ZEICHNUNG_QUALI  # noqa: E402

ZIEL = r6.GJ / "runde9"
URL = r6.URL.replace("/runde6/", "/runde9/")
STAND = "13.12.2026"
PRAEFIX = (
    "Attached is a reference photo. Use it only to understand the type of object, its construction, its proportions "
    "and how it is mounted. Do not copy the photo: create a completely new, original image with your own viewpoint, "
    "light, background and surfaces, and leave out every brand, logo, label and text that the reference shows. If the "
    "specification asks for a drawing, draw it. Generate exactly one image that follows this JSON specification "
    "precisely: "
)
TEILE = {
    1: "Startseite und Leistungsseiten: Platzhalter mit Bild-ID (A04, F01, F02, L32, L36)",
    2: "Shop: Symbolbilder der Artikelarten und der beiden Schlüsseltresore",
    3: "Shop: Bilder der fünf Rubriken ohne Kategoriebild",
    4: "Anleitungen: Zeichnungen zu den Foto-Schritten (G-45: gezeichnet, bis Fotos des Inhabers da sind)",
}
ALT_FIX = {"F01a": "Generischer silbergrauer Kompaktwagen ohne Markenzeichen in reiner Seitenansicht (KI-generiert)"}
# Ziele nach dem Code (Gegenprüfung A-162): wo die Bild-ID heute gebunden ist.
ZIEL_FIX = {
    "A04a": "Startseite: Hub-Kachel Schließanlage (src/lib/start/aufgaben.ts, bildId A04)",
    "F01a": "Startseite: Kachel Autoschlüssel (src/app/(site)/page.tsx)",
    "F02a": "Startseite und /autoschluessel: Kachel Motorradschlüssel (der Kopf von /motorradschluessel trägt L47)",
    "L32a": "/tuer-und-schliesstechnik/mehrfachverriegelungen: Kopfbild (KOPFBILD) und Kachel auf "
            "/tuer-und-schliesstechnik (KACHELBILD)",
    "L36b": "/tuer-und-schliesstechnik/panik-und-fluchttuertechnik: Kopfbild (KOPFBILD) und Kachel auf "
            "/tuer-und-schliesstechnik (KACHELBILD)",
}
KORREKTUR_FIX = {"A04a": ["RING", "SCHRIFT", "WEISS", "AUFLAGE"]}
KUERZEL = {"TASTEN", "SCHRIFT", "WEISS", "PERSON", "BART", "RING", "AUFLAGE"}
MIT_ZIFFERN = {"E02a", "E05a"}


def mit_vorlage(prompt: dict) -> str:
    return PRAEFIX + json.dumps(prompt, ensure_ascii=True, separators=(",", ":"))


def zeilen() -> list[dict]:
    r6z = {z["id"]: z for z in r6.zeilen()}
    liste = [dict(r6z[i], teil=1) for i in ("A04a", "F01a", "F02a", "L32a", "L36b")]
    liste += [dict(z, teil=2, grundlage=f"{z['grundlage']}; ersetzt Runde 8",
                   ziel=f"{z['ziel']}; beim Einlesen den Slug aus BILD_FOLGT_RUNDE_8 in src/lib/festartikel.test.ts nehmen")
              for z in r8.zeilen()]
    liste += [dict(z) for z in NEU]
    for nr, z in enumerate(liste, 1):
        z["nr"] = nr
        z["alt"] = ALT_FIX.get(z["id"], z["alt"])
        z["ziel"] = ZIEL_FIX.get(z["id"], z["ziel"])
        z["korrektur"] = KORREKTUR_FIX.get(z["id"], z["korrektur"])
        if z["id"] == "A04a":
            z["prompt"] = dict(z["prompt"], realism_and_quality=ZEICHNUNG_QUALI)
        z["suche"], z["vorlage"] = SUCHE[z["id"]]
        if "A-162" not in z["grundlage"]:
            z["grundlage"] = f"{z['grundlage']}; Runde 9 mit Vorlage (A-162)"
    return liste


def pruefen(liste: list[dict]) -> list[str]:
    # Volle Pflichtfelder nur für die neuen Motive; die übernommenen tragen das Schema ihrer Runde (r6.pruefen prüft Teil 1).
    neu = {n["id"] for n in NEU}
    fehler = r6.pruefen([dict(z, teil=1 if z["id"] in neu else 2) for z in liste])
    for z in liste:
        text = mit_vorlage(z["prompt"])
        if not text.isascii() or len(text) > 9000:
            fehler.append(f"{z['id']}: Prompt mit Vorlage nicht ASCII oder zu lang ({len(text)})")
        if not z["suche"] or not z["vorlage"]:
            fehler.append(f"{z['id']}: Suchbegriffe oder Vorlage fehlen")
        if "KI-generiert" not in z["alt"]:
            fehler.append(f"{z['id']}: Alt-Text ohne Kennzeichnung")
        if z["weiss"] != ("WEISS" in z["korrektur"]) or not set(z["korrektur"]) <= KUERZEL:
            fehler.append(f"{z['id']}: Korrektur passt nicht zu W oder unbekanntes Kürzel")
        roh = json.dumps(z["prompt"]).lower()
        if (z["id"] in MIT_ZIFFERN) != ("five-digit" in roh) or "digits 0 to 9" in roh:
            fehler.append(f"{z['id']}: Ziffern nur bei {', '.join(sorted(MIT_ZIFFERN))}")
        if z["teil"] == 4 and "drawing_precision" not in z["prompt"]:
            fehler.append(f"{z['id']}: Anleitungsbild muss eine Zeichnung sein (G-45)")
    if len(liste) != len({z["id"] for z in liste}) or set(SUCHE) != {z["id"] for z in liste}:
        fehler.append("IDs der Liste und der Suchbegriffe passen nicht")
    return fehler


def reihe(liste: list[dict]) -> dict:
    r6.URL, r6.TEILE = URL, TEILE
    basis = r6.reihe(liste)
    for a, z in zip(basis["auftraege"], liste):
        a |= {"suche": z["suche"], "vorlage_zeigt": z["vorlage"], "prompt_datei_ohne": f"p/{z['id']}-ohne.txt",
              "prompt_url_ohne": URL + f"{z['id']}-ohne.txt", "zeichen_mit_vorlage": len(mit_vorlage(z["prompt"]))}
    return basis | {"paket": "A-162", "runde": 9, "fassung": 1, "stand": STAND}


def start_chrome(liste: list[dict]) -> str:
    alt = (r6.GJ / "runde8" / "START-CHROME.md").read_text("utf-8")
    pruefung = alt[alt.index("## 3 · Prüfen"):alt.index("## 4 · Korrektursätze")].rstrip()
    korrektur = alt[alt.index("## 4 · Korrektursätze"):alt.index("**Besonders anfällig.**")].rstrip()
    konten = alt[alt.index("## 1 · Konten"):alt.index("## 2 · Ablauf je Zeile")].rstrip()
    pruefung = pruefung.replace("7. **Teil 1 (Symbolbilder):**", "7. **Teil 2 und 3 (Shop):**")
    pruefung = pruefung.replace(
        "Im Zweifel gilt ein Bild als nicht bestanden.",
        "8. **Eigenes Bild, keine Kopie:** kein Ausschnitt der Vorlage, Blickwinkel, Hintergrund oder Licht sichtbar anders, "
        "nichts von Marke, Schrift, Aufkleber oder Wasserzeichen der Vorlage übrig.\n"
        "9. **Ziffern nur, wo die Zeile sie verlangt:** E02a und E05a zeigen eine kurze eingeprägte Ziffernfolge. Dort "
        "sind diese Ziffern richtig, alles andere aus Punkt 1 gilt weiter; der Satz SCHRIFT ist dort nicht erlaubt. Die "
        "Zahlenräder von K27b und K49a zeigen nur gerändelte Kanten: Eine lesbare Ziffer dort ist ein Fehler (Satz SCHRIFT).\n"
        "10. **Teil 4 ist gezeichnet:** E01a bis E06a sind Zeichnungen mit Tusche, Bleistift und Aquarell auf weißem "
        "Papier wie die Aufgaben-Kachel A04a, nie ein Foto.\n\nIm Zweifel gilt ein Bild als nicht bestanden.")
    pruefung = pruefung.replace(" (DE-H1 also 16:9 oder 21:9)", "")
    korrektur = korrektur.replace(
        "Bei R10a gehört die Hand zum Motiv.",
        "Bei allen anderen Zeilen mit W gehört ein weicher Kontaktschatten direkt unter dem Motiv zum Bild. Dort hängst du "
        "an den WEISS-Satz, ebenfalls wörtlich, diesen Satz an:\n`Keep the soft contact shadow directly beneath the "
        "objects; everything else around them is pure white.`\n\nBei E06a gehört die gezeichnete Hand zum Motiv.")
    korrektur = "\n".join(z for z in korrektur.split("\n") if not z.startswith("| LAGE |"))
    k = [
        f"# Bilder erzeugen · Runde 9 mit Vorlage aus dem Netz (Fassung 1, Stand {STAND})", "",
        "Diesen ganzen Text in Claude in Chrome einfügen. Die fünf Gemini-Konten bleiben in Chrome angemeldet.", "",
        "**Auftrag:** Suche für jede Zeile der Liste (Abschnitt 6) ein Vorlagenfoto ohne Nutzungsbeschränkung (CC0 oder gemeinfrei), lass Gemini daraus "
        "ein eigenes, neues Bild erzeugen und lade das Gemini-Bild herunter. Sonst nichts: nichts anderes hochladen als das "
        "Bildschirmfoto der Vorlage in Gemini, nichts teilen, keine Einstellungen ändern, keine Konten anlegen, keine "
        "E-Mail-Adressen notieren, nichts kaufen, nichts herunterladen außer den Gemini-Bildern. Arbeite ohne Rückfragen "
        f"durch, bis die Liste fertig ist oder alle fünf Konten ruhen. Es sind {len(liste)} Zeilen; die Zeilen 1 bis 5 "
        "stehen sichtbar auf der Startseite und den Leistungsseiten und sind die wichtigsten.", "",
        konten, "", "Dazu kommt ein Tab „Vorlage“ für die Suche.", "",
        "## 2 · Ablauf je Zeile", "",
        "1. **Konto:** reihum K1, K2, K3, K4, K5, dann wieder K1. Zeilen mit **W** (weißer Hintergrund) nie in K3: dann das "
        "nächste Konto.",
        "2. **Vorlage suchen** im Tab „Vorlage“, höchstens 5 Minuten je Zeile und höchstens ein Seitenaufruf je Sekunde. "
        "Nur diese Quellen, in dieser Reihenfolge, mit den Suchbegriffen der Zeile:",
        "   - Wikimedia Commons: `https://commons.wikimedia.org/w/index.php?title=Special:MediaSearch&type=image"
        "&haslicense=unrestricted&search=` + Suchbegriff (Filter „Keine Einschränkungen“)",
        "   - Openverse: `https://openverse.org/de/search/image?license=cc0,pdm&q=` + Suchbegriff (Filter „CC0“ und "
        "„Public Domain Mark“ angehakt)",
        "   Eine Vorlage zählt nur, wenn ihre Bildseite bei der Quelle (Commons-Dateiseite oder die Seite, auf die "
        "Openverse verweist) „CC0“ oder „Public Domain“ nennt; jede andere Lizenz (CC BY, CC BY-SA, „alle Rechte "
        "vorbehalten“, Pexels-, Unsplash- oder Pixabay-Lizenz) heißt: verwerfen. Nie als Vorlage: Pexels, Unsplash, "
        "Pixabay (ihre Bedingungen beschränken die Nutzung mit KI), Seiten von Herstellern, Shops, eBay, Amazon, "
        "Google-Bildersuche, Pinterest, Bildagenturen (Shutterstock, Adobe Stock, iStock, Getty, Alamy, Dreamstime, "
        "123RF) und Bilder mit Wasserzeichen oder mit Personen im Vordergrund. Eine Vorlage passt, wenn sie zeigt, was "
        "die Spalte „Vorlage zeigt“ verlangt.",
        "3. **Vorlage festhalten:** Bildseite öffnen und Adresse, Lizenz („CC0“ oder „Public Domain“) und Urheber notieren. Das "
        "Bild groß und allein im Tab öffnen und ein Bildschirmfoto machen. Die Vorlage nicht herunterladen.",
        f"4. **Prompt holen:** im Tab „Prompt“ die Adresse `{URL}` + ID + `.txt` öffnen und den ganzen Text lesen. Er "
        "beginnt mit „Attached is a reference photo“ und endet mit `}`.",
        "5. **Neuer Chat** im Tab des Kontos, „Bild erstellen“ wählen, das **Format** der Zeile einstellen. Das Bildschirmfoto "
        "der Vorlage ins Eingabefeld hochladen. Dann den Prompt vollständig und unverändert einfügen (Strg+A, Strg+C im "
        "Tab „Prompt“, Strg+V im Eingabefeld; am Mac Cmd), Anfang und Ende prüfen, senden.",
        "6. **Ohne Vorlage:** Findest du in 5 Minuten keine passende Vorlage oder lässt sich das Bildschirmfoto nicht "
        "hochladen, nimmst du den Prompt `" + URL + "` + ID + `-ohne.txt` und sendest ihn ohne Anhang. Im Protokoll steht "
        "dann „ohne Vorlage“.",
        "7. Warten, bis das Bild ganz geladen ist, höchstens 3 Minuten. Nur das erste Bild zählt. **Prüfen** nach Abschnitt 3.",
        "   - **Bestanden:** über den Download-Pfeil am Bild herunterladen (nie ins Bild klicken); Originalgröße wählen. Sofort "
        "die Protokollzeile schreiben (Abschnitt 5).",
        "   - **Genau ein Fehler aus Abschnitt 4,** dessen Kürzel in der Spalte „Korrektur“ steht: den Satz einmal im selben "
        "Chat senden und das neue Bild wie ein erstes prüfen.",
        "   - **Sonst:** zweiter Versuch in einem neuen Chat im nächsten Konto, mit derselben oder einer anderen Vorlage. Fällt "
        "auch er durch, ist die Zeile zurückgestellt.", "",
        "**Technischer Fehler** (Fehlermeldung, nur Text, Rückfrage, nach 3 Minuten kein Bild): zählt nicht als Versuch; neuer "
        "Chat im nächsten Konto. Nach drei technischen Fehlern derselben Zeile ist sie zurückgestellt. Auf Rückfragen von "
        "Gemini antwortest du nicht. **Ablehnung** wegen Richtlinien: einmal neu mit einer anderen Vorlage; bei der zweiten "
        "Ablehnung ist die Zeile zurückgestellt (Wortlaut notieren).", "",
        "**Limits:** Bei einer Limit-Meldung oder wenn die Anzeige auf „Lite“ wechselt, ruht das Konto bis zur angezeigten "
        "Zeit (ohne Anzeige 5 Stunden), bei Captcha bis morgen. Ruhen alle fünf, schreibst du die Übergabe und hältst an.", "",
        pruefung, "", korrektur, "",
        "## 5 · Protokoll und Übergabe", "",
        "- Lade nur bestandene Gemini-Bilder herunter, je Zeile genau eins. Die Reihenfolge der Downloads ordnet später die "
        "Dateien zu.",
        "- Nach jedem Download sofort eine Zeile hier im Chat: `Nr · ID · Konto · ok · hh:mm:ss · Vorlage: Adresse der "
        "Bildseite · Lizenz · Urheber · was man sieht (5 bis 8 Wörter)`; ohne Vorlage steht dort „ohne Vorlage“.",
        "- Zurückgestellt: `Nr · ID · zurückgestellt · Grund`.",
        "- **Übergabe** am Ende: alle Zeilen mit ok, zurückgestellt oder offen, dazu die Ruhezeiten der Konten. Dann bittest "
        "du mich, die Dateien `Gemini_Generated_Image_*` zusammen mit diesem Protokoll als ZIP an Claude Code zu geben.",
        "- **Fortsetzen:** Schreibe ich „weiter ab Nr. N“, beginnst du bei Zeile N.", "",
        "## 6 · Liste", "",
        "Von oben nach unten abarbeiten. Suchbegriffe nacheinander versuchen, bis eine Vorlage passt.", "",
        "| Nr | ID | Format | W | Motiv | Suchbegriffe | Vorlage zeigt | Besonders prüfen | Korrektur |",
        "|---|---|---|---|---|---|---|---|---|",
    ]
    for teil, titel in TEILE.items():
        k.append(f"| | **Teil {teil}** | | | {titel} | | | | |")
        for z in [x for x in liste if x["teil"] == teil]:
            k.append(f"| {z['nr']} | {z['id']} | {z['regler']} | {'W' if z['weiss'] else ''} | {z['titel']} | "
                     f"{' · '.join(z['suche'])} | {z['vorlage']} | {z['pruefen']} | {', '.join(z['korrektur'])} |")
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
    start = start_chrome(liste)
    if args.pruefen:
        print(f"ok: {len(liste)} Zeilen, {min(len(mit_vorlage(z['prompt'])) for z in liste)} bis "
              f"{max(len(mit_vorlage(z['prompt'])) for z in liste)} Zeichen mit Vorlage")
        return 0
    (ZIEL / "p").mkdir(parents=True, exist_ok=True)
    for z in liste:
        (ZIEL / "p" / f"{z['id']}.txt").write_text(mit_vorlage(z["prompt"]) + "\n", "utf-8")
        (ZIEL / "p" / f"{z['id']}-ohne.txt").write_text(r6.einzeiler(z["prompt"]) + "\n", "utf-8")
    (ZIEL / "reihe.json").write_text(json.dumps(reihe(liste), ensure_ascii=False, indent=2) + "\n", "utf-8")
    (ZIEL / "START-CHROME.md").write_text(start, "utf-8")
    print(f"geschrieben: {len(liste)} Zeilen nach {ZIEL.relative_to(r6.WURZEL)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
