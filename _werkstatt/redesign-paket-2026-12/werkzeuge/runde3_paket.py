#!/usr/bin/env python3
"""Runde 3 (BP-JSON-3, 7. Dezember 2026): Paket für den Chrome-Lauf mit fünf Gemini-Konten.

Liest die Aufträge, die gemini_json.py nach gemini-json/auftraege/ schreibt, und erzeugt gemini-json/runde3/:
  00-START-CHROME.md     Startanleitung für den Chrome-Agenten (Betriebsart A mit Dateisystem, B nur Browser)
  01-WARTESCHLANGE.md    Reihenfolge mit Auftragskarten (ohne Prompttext)
  RUNDE3-KOMPLETT.md     Startanleitung, Korrekturkatalog und alle Karten mit Einzeiler in einer Datei
  warteschlange.json     dasselbe maschinenlesbar (für werkzeug/lauf.py)
  prompts/<id>.txt       je Auftrag der Einzeiler zum Einfügen
  protokoll-vorlage.csv  Kopfzeile des Bildprotokolls (34 Spalten wie bisher)
  werkzeug/lauf.py       Kopie von werkzeuge/runde3_lauf.py

Aufruf aus dem Repo-Wurzelordner:
  python3 _werkstatt/redesign-paket-2026-12/werkzeuge/runde3_paket.py [--pruefen]
"""
from __future__ import annotations

import argparse
import importlib.util
import json
import re
import shutil
import sys
from pathlib import Path

HIER = Path(__file__).resolve().parent
PAKET = HIER.parent
QUELLE = PAKET / "gemini-json" / "auftraege"
ZIEL = PAKET / "gemini-json" / "runde3"
LAUF = HIER / "runde3_lauf.py"

BRANCH = "claude/charming-heisenberg-q4ocfc"
ROH = ("https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/" + BRANCH +
       "/_werkstatt/redesign-paket-2026-12/gemini-json/runde3/")
PRAEFIX = "Generate exactly one image that follows this JSON specification precisely: "
# Fassung des Pakets: bei jeder inhaltlichen Änderung der Einzeiler um eins erhöhen (steht im Protokoll jeder Zeile).
FASSUNG = 1
FASSUNG_STAND = "7.12.2026, 02:47"

# Reihenfolge (Planung Runde 3, Restliste vom 7.12. 00:30). Innerhalb einer Bildstelle gilt die Lückenregel.
STUFEN = {
    "A1": ["A04a", "A04b", "A04c", "K17a", "K17b", "K17c", "L08a", "L08b", "L08c", "DE-H1", "F01a", "F01b", "F01c",
           "F02a", "F02b", "F02c", "L05a", "L05b", "L06a", "L06b", "L29a", "L29b", "L32a", "L32b", "L36b", "L52a",
           "L52b", "R07a", "R07b", "R05a", "R05b", "R03a", "R03b", "L24a", "R10a"],
    "B": ["H01a-M", "H01b-M", "H01c-M", "DE-H2-mobil", "DE-H3-mobil", "DE-H4-mobil", "DE-H5-mobil", "DE-H1-mobil"],
    "C": ["K21a", "K21b", "K21c", "K20a", "K20b", "K20c", "DE-01", "DE-02", "DE-03", "DE-04", "DE-05", "DE-06", "DE-07",
          "DE-08", "DE-10", "DE-T1", "B03a", "B03b", "L20a", "L20b", "L20c", "L27a", "L27b", "L27c", "L36a", "H02a-M",
          "H02b-M", "H02c-M", "H03a-M", "H03b-M", "H03c-M"],
}
STUFE_TEXT = {
    "A1": "Lücken mit Bildstelle auf der Seite",
    "B": "Mobil-Köpfe 9:16 (Klassenstopp nach zwei KL-5-Fehlschlägen)",
    "A2": "übrige Varianten aus A1 und B, nachdem ihre Bildstelle ein bestandenes Bild hat (Auswahl des Inhabers)",
    "C": "ohne Bildstelle im Code oder Nachbesserung nach Wahl des Inhabers (MA-73)",
    "Z": "übrige Varianten aus C",
}
# Der Seitenverhältnis-Regler in Gemini kennt 1:1, 9:16, 3:4, 4:3 und 16:9 (eingang/STAND.md).
REGLER = {"1:1": "1:1", "4:3": "4:3", "3:2": "4:3", "16:9": "16:9", "21:9": "16:9", "9:16": "9:16", "3:4": "3:4"}

KS_WANN = {
    "KS-TASTEN": "Symbole, Pfeile, Punkte oder Prägungen auf Tasten (KL-1)",
    "KS-SCHRIFT": "Schrift, Ziffern, Logo, Emblem oder Prägezeichen irgendwo im Bild (KL-1)",
    "KS-BART": "ausgeklappter Bart glatt, ohne sichtbare Fräsung (KL-4)",
    "KS-SPUR": "Original und Kopie mit verschiedener Spur (KL-4)",
    "KS-RING": "Schlüsselring steht aufrecht statt flach zu liegen (KL-4)",
    "KS-AUFLAGE": "ein Teil schwebt oder liegt physikalisch unplausibel (KL-4)",
    "KS-WEISS": "Weißgrund grau, mit Boden, Verlauf, Vignette oder sichtbarer Lichttechnik (KL-6)",
    "KS-LAGE": "Mobil-Kopf: Motiv sitzt zu hoch, obere 65 % nicht leer (KL-5)",
    "KS-PERSON": "Person, Gesicht oder Spiegelbild einer Person (KL-3)",
    "KS-DRUECKER": "L24: ein Drücker zeigt zur Mittelfuge statt zur Bandseite seines Flügels (KL-4)",
}

KOPF = ("zeile,datum,schritt_id,auftrag_id,stil,akzent,versuch,konto,modell_angezeigt,mit_pro,prompt_ref,"
        "seitenverhaeltnis_soll,start,ende,screenshot_zeit,download_zeit,datei_original,pixel_b,pixel_h,format,"
        "dateigroesse_kb,wasserzeichen_sichtbar,nutzung_vorher,nutzung_nachher,sichtmerkmale,qa_ergebnis,qa_gruende,"
        "sha256,datei_arbeit,code_ergebnis,code_gruende,q_summe,inhaber_wahl,bemerkung")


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


def hinweise(a: dict, gp: dict, ks: list[str]) -> list[str]:
    """Kurze deutsche Prüfhinweise aus den Runde-3-Vorgaben (critical_details) des Auftrags."""
    text = json.dumps(gp, ensure_ascii=False).lower()
    h = []
    if "KS-LAGE" in ks:
        h.append("Lage: Motivgruppe zwischen etwa 66 und 92 % der Bildhöhe, darüber nur dunkle, leere Fläche (KL-5)")
    if "KS-TASTEN" in ks:
        h.append("alle Tasten glatt und leer (KL-1)")
    if "KS-BART" in ks:
        h.append("Bart mit deutlich gefräster Spur (KL-4)")
    if "KS-SPUR" in ks:
        h.append("beide Bärte mit derselben Spur (KL-4)")
    if "KS-RING" in ks:
        h.append("genau vier Hausschlüssel gleicher Form mit verschiedenen Einschnitten, Ring liegt flach (KL-4)")
    if "KS-DRUECKER" in ks:
        h.append("Drücker spiegelbildlich, jeder zeigt zur Bandseite seines Flügels (KL-4)")
    if weissgrund(a["bild_id"]):
        h.append("Grund rein weiß bis an alle Ränder, kein Grau, keine Lichttechnik (KL-6)")
    elif "softbox" in text:
        h.append("keine Lichttechnik im Bild (KL-6)")
    if re.fullmatch(r"F0\d|DE-H1", a["bild_id"]) or "invented, anonymous design" in text:
        h.append("Fahrzeug erinnert an kein echtes Modell, keine Embleme (KL-8)")
    if re.search(r"\bhands?\b", " ".join(gp.get("scene", []) + gp.get("critical_details", [])).lower()):
        h.append("Hände nur wie beschrieben, je fünf Finger, keine Ringe (KL-3)")
    return h


def auftraege(mod) -> list[dict]:
    reihenfolge = [(stufe, aid) for stufe, ids in STUFEN.items() for aid in ids]
    ids = [aid for _, aid in reihenfolge]
    vorhanden = sorted(p.stem for p in QUELLE.glob("*.json"))
    fehlen = sorted(set(vorhanden) - set(ids))
    zuviel = sorted(set(ids) - set(vorhanden))
    doppelt = sorted({x for x in ids if ids.count(x) > 1})
    if fehlen or zuviel or doppelt:
        raise SystemExit(f"Reihenfolge passt nicht zu auftraege/: ohne Stufe {fehlen}, ohne Datei {zuviel}, doppelt {doppelt}")
    liste = []
    for nr, (stufe, aid) in enumerate(reihenfolge, 1):
        j = json.loads((QUELLE / f"{aid}.json").read_text(encoding="utf-8"))
        a, gp = j["auftrag"], j["gemini_prompt"]
        verh = a["seitenverhaeltnis_erzeugen"]
        if verh not in REGLER:
            raise SystemExit(f"{aid}: Seitenverhältnis {verh} ohne Regler-Zuordnung")
        prompt = PRAEFIX + json.dumps(gp, ensure_ascii=False, separators=(",", ":"))
        if "\n" in prompt or not prompt.endswith("}"):
            raise SystemExit(f"{aid}: Einzeiler ungültig")
        ks = a["korrektur_erlaubt"]
        unbekannt = [k for k in ks if k not in mod.KORREKTUREN or k not in KS_WANN]
        if unbekannt:
            raise SystemExit(f"{aid}: unbekannte Korrektur {unbekannt}")
        liste.append({
            "nr": nr,
            "auftrag_id": aid,
            "stufe": stufe,
            "bild_id": a["bild_id"],
            "variante": a["variante"],
            "fassung": a["fassung"],
            "titel": a["titel"],
            "prioritaet": a["prioritaet"],
            "ziel": a["ziel"],
            "lieferdatei": a["lieferdatei"],
            "seitenverhaeltnis": verh,
            "regler": REGLER[verh],
            "weissgrund": weissgrund(a["bild_id"]),
            "pruefpunkte": a["pruefpunkte"],
            "hinweise": hinweise(a, gp, ks),
            "korrektur_erlaubt": [{"code": k, "satz": mod.KORREKTUREN[k]} for k in ks],
            "alt_text": a["alt_text"],
            "prompt_datei": f"prompts/{aid}.txt",
            "prompt_url": ROH + f"prompts/{aid}.txt",
            "zeichen": len(prompt),
            "nicht_ascii": sorted({c for c in prompt if ord(c) > 127}),
            "prompt": prompt,
        })
    return liste


def karte_md(a: dict, mit_prompt: bool) -> str:
    z = [f"### {a['nr']} · {a['auftrag_id']} · Stufe {a['stufe']}", "",
         f"**{a['titel']}** · Bild-ID {a['bild_id']} ({a['fassung']}) · Priorität {a['prioritaet']}", "",
         f"- **Lieferdatei:** `{a['lieferdatei']}` · **Regler:** {a['regler']} (Prompt {a['seitenverhaeltnis']}) · "
         + ("**Weißgrund:** K3 nur, wenn sonst nichts offen ist" if a["weissgrund"] else "Szene, jedes Konto"),
         f"- **Prüfpunkte:** {a['pruefpunkte']}"]
    if a["hinweise"]:
        z.append("- **Runde 3 besonders prüfen:** " + "; ".join(a["hinweise"]))
    z.append("- **Korrektur erlaubt:** " + ", ".join(f"`{k['code']}`" for k in a["korrektur_erlaubt"]))
    if mit_prompt:
        z += ["", "```text", a["prompt"], "```"]
    else:
        z.append(f"- **Einzeiler:** `{a['prompt_datei']}` ({a['zeichen']} Zeichen) · {a['prompt_url']}")
    return "\n".join(z)


def katalog_md(mod) -> str:
    z = ["| Kürzel | Nur wenn genau dieser eine Fehler vorliegt | Satz, wörtlich im selben Chat senden |", "|---|---|---|"]
    for k, satz in mod.KORREKTUREN.items():
        z.append(f"| `{k}` | {KS_WANN[k]} | {satz} |")
    return "\n".join(z)


def start_md(liste: list[dict], mod) -> str:
    anzahl = {s: sum(1 for a in liste if a["stufe"] == s) for s in STUFEN}
    stellen = len({(a["bild_id"], a["fassung"]) for a in liste})
    zeichen = sorted(a["zeichen"] for a in liste)
    t = START.replace("<<AUFTRAEGE>>", str(len(liste))).replace("<<STELLEN>>", str(stellen))
    t = t.replace("<<A1>>", str(anzahl["A1"])).replace("<<B>>", str(anzahl["B"])).replace("<<C>>", str(anzahl["C"]))
    t = t.replace("<<ZMIN>>", str(zeichen[0])).replace("<<ZMAX>>", str(zeichen[-1]))
    t = t.replace("<<FASSUNG>>", str(FASSUNG)).replace("<<FSTAND>>", FASSUNG_STAND)
    t = t.replace("<<KATALOG>>", katalog_md(mod)).replace("<<ROH>>", ROH).replace("<<KOPF>>", KOPF)
    return t


def schlange_md(liste: list[dict]) -> str:
    z = ["# Runde 3 · Warteschlange (BP-JSON-3)", "",
         "Reihenfolge der Stufen: **A1 → B → A2 → C → Z**. A2 und Z entstehen erst im Lauf (Lückenregel, "
         "`00-START-CHROME.md`, Abschnitt 3). Die Einzeiler liegen in `prompts/`, vollständig auch in "
         "`RUNDE3-KOMPLETT.md`.", "",
         "| Nr | Auftrag | Stufe | Bildstelle | Lieferdatei | Regler | Weißgrund | Korrektur erlaubt |",
         "|---|---|---|---|---|---|---|---|"]
    for a in liste:
        z.append(f"| {a['nr']} | {a['auftrag_id']} | {a['stufe']} | {a['bild_id']} {a['fassung']} | `{a['lieferdatei']}` | "
                 f"{a['regler']} | {'ja' if a['weissgrund'] else ''} | "
                 + ", ".join(k["code"].replace("KS-", "") for k in a["korrektur_erlaubt"]) + " |")
    z.append("")
    for stufe in STUFEN:
        z += [f"## Stufe {stufe} · {STUFE_TEXT[stufe]}", ""]
        z += [karte_md(a, False) + "\n" for a in liste if a["stufe"] == stufe]
    return "\n".join(z)


def komplett_md(liste: list[dict], mod) -> str:
    z = [start_md(liste, mod), "", "---", "", "# Anhang · Alle Aufträge mit Einzeiler", ""]
    for stufe in STUFEN:
        z += [f"## Stufe {stufe} · {STUFE_TEXT[stufe]}", ""]
        z += [karte_md(a, True) + "\n" for a in liste if a["stufe"] == stufe]
    return "\n".join(z)


def schreiben(liste: list[dict], mod) -> dict[str, str]:
    dateien = {
        "00-START-CHROME.md": start_md(liste, mod),
        "01-WARTESCHLANGE.md": schlange_md(liste),
        "RUNDE3-KOMPLETT.md": komplett_md(liste, mod),
        "warteschlange.json": json.dumps({
            "paket": "BP-JSON-3",
            "fassung": FASSUNG,
            "stand": FASSUNG_STAND,
            "stufen": STUFE_TEXT,
            "regler": REGLER,
            "korrekturen": mod.KORREKTUREN,
            "auftraege": liste,
        }, ensure_ascii=False, indent=1),
        "protokoll-vorlage.csv": KOPF + "\n",
    }
    for a in liste:
        dateien[f"prompts/{a['auftrag_id']}.txt"] = a["prompt"] + "\n"
    dateien["werkzeug/lauf.py"] = LAUF.read_text(encoding="utf-8")
    return dateien


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("--pruefen", action="store_true", help="nur prüfen, nichts schreiben")
    args = p.parse_args()
    mod = generator()
    liste = auftraege(mod)
    dateien = schreiben(liste, mod)
    nicht_ascii = sorted({c for a in liste for c in a["nicht_ascii"]})
    print(f"Aufträge {len(liste)} · Stufen " + ", ".join(f"{s} {len(ids)}" for s, ids in STUFEN.items())
          + f" · Zeichen {min(a['zeichen'] for a in liste)}–{max(a['zeichen'] for a in liste)}"
          + (f" · Nicht-ASCII {''.join(nicht_ascii)}" if nicht_ascii else ""))
    if args.pruefen:
        return
    if ZIEL.exists():
        shutil.rmtree(ZIEL)
    for name, inhalt in dateien.items():
        pfad = ZIEL / name
        pfad.parent.mkdir(parents=True, exist_ok=True)
        pfad.write_text(inhalt, encoding="utf-8")
    print(f"geschrieben: {len(dateien)} Dateien nach {ZIEL.relative_to(PAKET.parent.parent)}")


START = r"""# Runde 3 · Bilderzeugung mit fünf Gemini-Konten (Paket BP-JSON-3, Fassung <<FASSUNG>> vom <<FSTAND>>)

**Für:** den Chrome-Agenten (Claude in Chrome, mit oder ohne Claude Code). **Ziel:** Für alle <<AUFTRAEGE>> offenen
Bildaufträge (<<STELLEN>> Bildstellen, Desktop und Mobil einzeln) bestandene Bilder erzeugen, reihum über die Konten
K1 bis K5, bis alle fünf Konten an ihrer Grenze sind. **Freigabe:** Der Nutzer hat die Rotation über alle fünf Konten
bis zur Limit-Meldung am 7.12. ausdrücklich beauftragt; du fragst vor einem Kontowechsel nicht nach.

Neu gegenüber den Losen J-01 bis J-15: Jeder Prompt hat ein Feld `critical_details` mit Vorgaben gegen genau die
Fehler, an denen die Bilder am 6.12. gescheitert sind. Neu ist auch **eine Korrektur je Versuch** im selben Chat mit
einem festen Satz aus dem Katalog (Abschnitt 8). Einzeiler: <<ZMIN>> bis <<ZMAX>> Zeichen.

## 0 · Kurzfassung

1. Betriebsart wählen (Abschnitt 1) und jedes Konto prüfen (Abschnitt 2).
2. Reihum arbeiten: nächster Auftrag → neuer Chat → Einzeiler → Regler → senden → nur das erste Bild prüfen
   (Abschnitte 3 bis 5).
3. Bestanden: herunterladen und ablegen. Genau ein Fehler aus dem Katalog: eine Korrektur. Sonst: Versuch 2 in
   neuem Chat, möglichst in einem anderen Konto. Zwei Versuche ohne Erfolg: zurückstellen (Abschnitt 6).
4. Limit-Meldung: Konto ruht bis zur angezeigten Erneuerung (Abschnitt 7). Ruhen alle fünf: Übergabe (Abschnitt 9),
   dann anhalten.

## 1 · Betriebsart

**A · mit Dateisystem (Claude Code mit den Chrome-Werkzeugen).** Das ZIP nach `~/SM24-Bilder/runde3/` entpacken.
Das Werkzeug `werkzeug/lauf.py` (nur Python 3, keine Zusatzpakete) führt Warteschlange, Konten und Protokoll und legt
jedes bestandene Bild als Kopie unter seinem Lieferdateinamen in `lieferung/` ab. Downloads werden nie verschoben
oder gelöscht.

```bash
cd ~/SM24-Bilder/runde3 && python3 werkzeug/lauf.py start --downloads ~/SM24-Bilder/eingang
```

Als Download-Ordner gibst du den Ordner an, in den Chrome speichert (bisher `~/SM24-Bilder/eingang`, sonst
`~/Downloads`). Alle Befehle stehen in Abschnitt 10.

**B · nur Browser (Claude in Chrome ohne Dateisystem).** Du liest das Paket über die Rohadressen (Abschnitt 11) im
Tab „Paket“. Warteschlange und Protokoll führst du selbst: in der Google-Tabelle „SM24-Protokoll“, Blatt
„Bildprotokoll“, wenn sie offen ist, sonst als CSV-Block in der Übergabe. Dateien kannst du nicht umbenennen. Notiere
darum je Download die Uhrzeit auf die Sekunde und die Sichtmerkmale (was man sieht, in fünf bis zehn Wörtern). Der
Nutzer packt den Download-Ordner am Ende als ZIP; CODE ordnet die Dateien über Zeit und Sichtmerkmale zu.

## 2 · Konten

| Konto | Tab, zuletzt | Hinweis |
|---|---|---|
| K1 | `gemini.google.com/u/2` | schmales Fenster |
| K2 | `gemini.google.com/u/7` | |
| K3 | `gemini.google.com/u/9` | macht weiße Hintergründe grau: Weißgrund-Aufträge nur, wenn sonst nichts offen ist |
| K4 | `gemini.google.com/u/1` | mit Seitenleiste |
| K5 | `gemini.google.com/u/8` | |

Vor dem ersten Auftrag je Konto: Avatar und Kontopfad prüfen (keine E-Mail-Adressen notieren), angezeigtes Modell
lesen, Wasserzeichen-Einstellung wie bisher aus. Zeigt die Modell- oder Modusanzeige „Lite“ oder „Flash-Lite“, sendest
du in diesem Konto nichts. Betriebsart A: danach `python3 werkzeug/lauf.py konto K1 aktiv` (je Konto).

Abweichend von Dokument 16, Abschnitt 7.1 ruht ein Konto nicht schon bei 80 % Nutzung, sondern erst bei der
Limit-Meldung. Einstellungen, Modell und Modus änderst du nicht.

## 3 · Reihenfolge, Lückenregel, Reihum-Betrieb

| Stufe | Aufträge | Inhalt |
|---|---|---|
| A1 | <<A1>> | Lücken mit Bildstelle auf der Seite, in dieser Reihenfolge: A04, K17, L08, DE-H1, F01, F02, L05, L06, L29, L32, L36b, L52, R07, R05, R03, L24, R10 |
| B | <<B>> | Mobil-Köpfe 9:16: H01a-M zuerst (passt zum Desktop-Bild), dann H01b/c-M, DE-H2 bis DE-H5 mobil, DE-H1 mobil zuletzt |
| A2 | im Lauf | übrige Varianten aus A1 und B, nachdem ihre Bildstelle ein bestandenes Bild hat (Auswahl des Inhabers) |
| C | <<C>> | ohne Bildstelle im Code oder Nachbesserung nach Wahl des Inhabers: K21, K20, DE-01 bis DE-08, DE-10, DE-T1, B03, L20, L27, L36a, H02 und H03 mobil |
| Z | im Lauf | übrige Varianten aus C |

- **Lückenregel:** Sobald ein Auftrag einer Bildstelle (gleiche Bild-ID und Fassung) besteht, rücken die übrigen
  offenen Aufträge dieser Bildstelle nach hinten (aus A1 und B nach A2, aus C nach Z). Beispiel: A04a besteht, dann
  folgen A04b und A04c erst in A2.
- **Klassenstopp B:** Scheitern die ersten zwei Versuche der Stufe B an KL-5 (Motiv zu hoch), auch nach `KS-LAGE`, ruht
  die ganze Stufe B. Die übrigen Mobil-Köpfe gehen zurückgestellt in die Übergabe.
- **Reihum:** In jedem Konto läuft höchstens ein Auftrag, derselbe Auftrag nie in zwei Konten zugleich. Während ein
  Konto erzeugt, sendest du im nächsten Tab. Zwischen zwei Sendungen im selben Konto liegen mindestens 60 Sekunden,
  auch bei Korrektursätzen. Zwei Varianten derselben Bildstelle laufen nicht gleichzeitig, solange anderes offen ist.
- **Versuch 2** möglichst in einem anderen Konto als Versuch 1.

## 4 · Ein Versuch Schritt für Schritt

1. Auftrag holen. A: `python3 werkzeug/lauf.py naechster K2` (Karte), dann `python3 werkzeug/lauf.py prompt <ID>`
   (Einzeiler). B: nächste offene Karte in `01-WARTESCHLANGE.md`, Einzeiler aus `prompts/<ID>.txt`.
2. Im Tab des Kontos: **Neuer Chat** → „+“ → **Bild erstellen**.
3. Den Einzeiler vollständig und unverändert einfügen, ohne Kennung und ohne Zusatz. Er beginnt mit „Generate exactly
   one image“ und endet mit `}`. Prüfe vor dem Senden Anfang und Ende im Eingabefeld.
4. Seitenverhältnis-Regler auf den Wert „Regler“ der Karte stellen. Der Regler kennt kein 21:9 und kein 3:2: dann
   16:9 bzw. 4:3, der Formatsatz im Prompt bleibt.
5. A: `python3 werkzeug/lauf.py senden <ID>` (wartet, bis 60 Sekunden Abstand im Konto erreicht sind) und sofort danach
   senden. B: Sendezeit notieren und senden.
6. Warten, bis das Bild vollständig geladen ist, höchstens 3 Minuten. Text, Rückfrage oder Fehlermeldung statt Bild:
   technischer Fehlschlag (6.4).
7. **Nur das erste Bild zählt.** Prüfen nach Abschnitt 5.

## 5 · Prüfen

Prüfe jedes Bild in Großansicht, ohne auf das Bild zu klicken (ein Klick öffnet den Editor). Du darfst den Tab
zoomen oder die Bildadresse in einer reinen Anzeige-Ebene vergrößern und diese danach entfernen.

| Kürzel | Prüfe |
|---|---|
| KL-1 | keine Schrift, keine Zeichen: Buchstaben, Ziffern, Pseudo-Schrift, Logos, Embleme, Prägungen mit Zeichen, Symbole auf Tasten, Kennzeichen, Hausnummern |
| KL-2 | kein Gemini-Zeichen, kein Wasserzeichen, Stempel, Rahmen, keine Signatur (Ecken, besonders unten rechts) |
| KL-3 | keine Personen, kein Gesicht, auch nicht gespiegelt; Hände nur, wo der Auftrag sie vorsieht, dann je fünf Finger, ohne Ringe und Tätowierungen |
| KL-4 | Mechanik plausibel: Schlüssel mit Reide, Schulter und gefrästem Bart; Zylinder mit richtigem Umriss; Klappschlüssel mit Gelenk; keine doppelten, verschmolzenen oder schwebenden Teile; genaue Anzahl |
| KL-5 | Format und Lage wie bestellt; Hero mobil: Motiv zwischen etwa 66 und 92 % der Bildhöhe, obere 65 % leer und dunkel |
| KL-6 | Familie getroffen: Zeichnung oder Foto, Weißgrund wirklich weiß, Licht und Farbstimmung; keine Lichttechnik im Bild |
| KL-7 | richtiges Motiv: genau das, was der Auftrag beschreibt |
| KL-8 | keine Marke erkennbar: kein Fahrzeug, das an ein Modell erinnert; keine Herstellermerkmale |
| KL-9 | ehrliche Anmutung: wirkt nicht wie eigene Werkstatt, eigenes Team oder echter Kundenauftrag; keine Einbruchs- oder Anleitungsszene |
| KL-10 | Bildgüte: scharf, keine verwaschenen Flächen, keine Treppenkanten, keine groben Artefakte |

Dazu die **Prüfpunkte** und die Zeile **„Runde 3 besonders prüfen“** der Karte. Ein Bild mit Schrift, Logo, Person,
falscher Mechanik oder falschem Format wird nie heruntergeladen.

## 6 · Ergebnis

**6.1 Bestanden.** Download-Pfeil oben rechts **am Bild** (nie das Bild selbst anklicken); fragt Gemini nach der
Größe, „In Originalgröße herunterladen“. A: sofort danach `python3 werkzeug/lauf.py bestanden <ID> --sicht "…"`. Das
Werkzeug nimmt den neuesten Gemini-Download seit der Sendung, kopiert ihn als `lieferung/<Lieferdatei>` (Endung wie
geliefert), prüft das Seitenverhältnis und schreibt die Protokollzeile. Erst danach das nächste Bild herunterladen.
B: Protokollzeile mit `download_zeit` auf die Sekunde und `sichtmerkmale`.

**6.2 Korrektur (höchstens eine je Versuch).** Nur wenn **genau ein** Fehler vorliegt und sein Kürzel auf der Karte
unter „Korrektur erlaubt“ steht. A: `python3 werkzeug/lauf.py ausschuss <ID> --gruende "KL-1: Symbol auf Taste"
--korrektur KS-TASTEN`; das Werkzeug gibt den Satz aus. Dann `senden <ID>` und den Satz **wörtlich** im selben Chat
senden. Das neue Bild prüfst du wie ein erstes Bild, mit allen KL. Besteht es, lädst du **das neue Bild** herunter
(6.1). Fällt es durch: `ausschuss <ID> --gruende "…"` ohne Korrektur, weiter mit 6.3.
Nicht korrigierbar, sofort Versuch 2: aufrecht stehende Schlüssel, falsche Perspektive (Draufsicht ignoriert),
falsche Anzahl großer Teile, Fahrzeug erinnert an ein Modell, falsches Motiv, falsches Format, mehrere Fehler.

**6.3 Versuch 2.** Neuer Chat, möglichst in einem anderen Konto, derselbe Einzeiler, wieder höchstens eine Korrektur.
Fällt auch Versuch 2 durch, ist der Auftrag zurückgestellt (Gründe ins Protokoll); weiter mit dem nächsten.

**6.4 Technischer Fehlschlag** (Fehlermeldung, Abbruch, mehr als 3 Minuten ohne Bild, Rückfrage, nur Text, leeres
Bild): zählt nicht als Versuch. Auf Rückfragen antwortest du nicht. Neuer Chat, derselbe Auftrag. A: `technisch <ID>
--grund "…"`. Zwei in Folge im selben Konto: Konto ruht 30 Minuten oder bis zur angezeigten Erneuerung. Nach drei
technischen Fehlschlägen desselben Auftrags: zurückstellen.

**6.5 Inhaltliche Ablehnung** (Verweis auf Richtlinien): genau ein Neuversuch in neuem Chat mit demselben Einzeiler,
ohne Umformulierung. Zweite Ablehnung: Auftrag zurückgestellt, Konto ruht 15 Minuten, Wortlaut in die Übergabe.
A: `ablehnung <ID> --wortlaut "…"`.

## 7 · Grenzen der Konten

| Auslöser | Konto ruht bis | A |
|---|---|---|
| Limit-Meldung, etwa „Limit erreicht. Einige Funktionen sind nicht verfügbar.“ | angezeigte Erneuerung | `limit K2 --bis 01:19 --wortlaut "…"` |
| Modell- oder Modusanzeige springt auf Lite, Flash-Lite oder einen anderen Modus als zu Beginn | angezeigte Erneuerung, ohne Anzeige 5 Stunden | `limit K2 --bis +5h --wortlaut "Modus …"` |
| zwei technische Fehlschläge in Folge | 30 Minuten oder angezeigte Erneuerung | automatisch |
| Captcha, „ungewöhnlicher Datenverkehr“, Wochenlimit | Ende des Tages bzw. angezeigtes Datum, Nutzer informieren | `konto K2 ruht --bis … --grund "…"` |

Der Auftrag, der im ruhenden Konto lief, geht ohne Zählung zurück in die Warteschlange. Nach der Erneuerung: Modell
prüfen, A: `konto K2 aktiv`. **Ruhen alle fünf Konten**, schreibst du die Übergabe (Abschnitt 9) und hältst an. Der
Nutzer startet später neu; in Betriebsart A bleibt der Stand in `stand.json`, dann einfach mit `naechster` weiter.

## 8 · Korrekturkatalog (nur diese Sätze, wörtlich)

<<KATALOG>>

## 9 · Protokoll und Übergabe

Je bewertetes Bild, technischen Fehlschlag, Ablehnung und Limit eine Zeile mit der bisherigen Kopfzeile
(`protokoll-vorlage.csv`, 34 Spalten). A schreibt `protokoll-runde3.csv` selbst. Werte: `schritt_id` `R3-<Stufe>`;
`versuch` `1`, `1K` (Bild nach Korrektur), `2`, `2K`; `qa_ergebnis` `KL-bestanden`, `KL-ausschuss`,
`fehlschlag-technisch`, `ablehnung` oder `limit`; `qa_gruende` mit KL-Kürzel und kurzem Befund; `prompt_ref`
`prompts/<ID>.txt`; `bemerkung` beginnt mit `runde3`.

**Übergabe** (wenn alle Konten ruhen oder alles erledigt ist):
- A: `python3 werkzeug/lauf.py bericht` schreibt `bericht-runde3.md`. Dann ein ZIP aus `lieferung/`,
  `protokoll-runde3.csv`, `bericht-runde3.md` und `stand.json` an CODE (Ordner-Verbindung `~/SM24-Bilder` oder Upload
  im Chat von CODE).
- B: Bericht als Text (bestanden mit Download-Zeit und Sichtmerkmalen, zurückgestellt mit Gründen, offen, Ruhezeiten
  der Konten), Protokoll als CSV-Block mit Kopfzeile, höchstens 40 Zeilen je Nachricht. Den Nutzer bittest du, die
  heruntergeladenen `Gemini_Generated_Image_*`-Dateien als ZIP an CODE zu geben (die Zeitstempel bleiben erhalten).
- Meldung an CODE: `[CHROME] R3 · Übergabe · bestanden n, zurückgestellt n, offen n · Konten ruhen bis …`

## 10 · Befehle in Betriebsart A

| Befehl | Wirkung |
|---|---|
| `start --downloads ORDNER` | Lauf anlegen (ein zweiter Aufruf behält den Stand) |
| `konto K1 aktiv` | Konto geprüft, darf arbeiten |
| `naechster K1` | nächsten passenden Auftrag für K1 reservieren und die Karte zeigen |
| `prompt ID` | Einzeiler ausgeben |
| `senden ID` | wartet bis 60 Sekunden Abstand, trägt die Sendezeit ein; dann sofort senden |
| `bestanden ID --sicht "…"` | neuesten Download ablegen, Protokoll, Lückenregel |
| `ausschuss ID --gruende "…" [--korrektur KS-…]` | Ausschuss; mit Korrektur: Satz ausgeben, Versuch bleibt offen |
| `technisch ID --grund "…"` | technischer Fehlschlag, zählt nicht |
| `ablehnung ID --wortlaut "…"` | inhaltliche Ablehnung |
| `limit K2 --bis 01:19 --wortlaut "…"` | Konto ruht, laufender Auftrag zurück |
| `konto K2 ruht --bis +30m --grund "…"` | Konto ruht aus anderem Grund |
| `zurueck ID` | Reservierung ohne Sendung lösen |
| `karte ID`, `status`, `bericht` | Karte, Überblick, Übergabebericht |

Optionen bei `bestanden` und `ausschuss`: `--modell "…"` (angezeigtes Modell), `--screenshot HH:MM:SS`; bei
`bestanden` notfalls `--datei PFAD`, wenn der Download anders heißt.

## 11 · Dateien und Rohadressen

Rohadresse jeder Datei: `<<ROH>><DATEI>`

| Datei | Inhalt |
|---|---|
| `00-START-CHROME.md` | diese Anleitung |
| `01-WARTESCHLANGE.md` | Reihenfolge mit allen Karten (ohne Prompttext) |
| `RUNDE3-KOMPLETT.md` | Anleitung, Katalog und alle Karten mit Einzeiler in einer Datei |
| `prompts/<ID>.txt` | Einzeiler je Auftrag |
| `warteschlange.json` | alles maschinenlesbar |
| `protokoll-vorlage.csv` | Kopfzeile des Protokolls |
| `werkzeug/lauf.py` | Laufwerkzeug für Betriebsart A |

Kopfzeile des Protokolls:

```text
<<KOPF>>
```

## 12 · Neue Fassung des Pakets

Kommt eine neue Fassung, entpackst du sie über den bisherigen Ordner. `stand.json`, `protokoll-runde3.csv`,
`lieferung/` und `bericht-runde3.md` bleiben erhalten; `lauf.py` liest die Warteschlange bei jedem Befehl neu, und
jede Protokollzeile nennt die Fassung (`runde3 F<n>`). Laufende Versuche führst du zu Ende. In Betriebsart B liest du
Einzeiler immer frisch über die Rohadresse und hast damit stets die neueste Fassung.

## 13 · Was du nicht tust

- Prompts nie umformulieren, kürzen oder ergänzen. Einzige Folgeeingaben sind die Sätze aus Abschnitt 8.
- Kein Modellwechsel, kein „Mit Pro wiederholen“, keine Einstellungen ändern, keine Uploads, keine fremden Bilder als
  Vorlage.
- Bilder nicht bearbeiten, beschneiden oder filtern; Ausschuss nicht herunterladen; nichts löschen, auch keine
  Downloads.
- Nichts auf GitHub, keine Mails, keine Formulare, keine Käufe; nur Tabs der Gruppe „SM24 Bilder“.
- Keine E-Mail-Adressen, Namen oder Kontodaten in Protokoll und Übergabe.
- E01 bis E08 sind echte Fotos des Inhabers und werden nie erzeugt.
"""


if __name__ == "__main__":
    main()
