"""Build ready-to-paste Gemini files from auftraege.csv and prompts/.

One file per lot (gemini/lose/<los>.md) in working order, a start file
(gemini/00-START.md) and one combined file (gemini/ALLE-PROMPTS.md).
The prompt texts are copied verbatim from prompts/; nothing is rewritten.

Usage: python3 -I gemini_lose.py <paket_dir>
"""
import csv
import re
import sys
from collections import OrderedDict
from pathlib import Path

paket = Path(sys.argv[1])
out = paket / "gemini"
(out / "lose").mkdir(parents=True, exist_ok=True)

rows = list(csv.DictReader(open(paket / "auftraege.csv", encoding="utf-8")))

# Pruefpunkte je Bild-ID aus 14 und 15 (erste Fundstelle, also nicht der Render-Anhang)
pruef = {}
for doc in ["14-GEMINI-PROMPTS-TEIL-1.md", "15-GEMINI-PROMPTS-TEIL-2.md"]:
    text = (paket / doc).read_text(encoding="utf-8")
    for sec in re.split(r"^### ", text, flags=re.M)[1:]:
        m = re.match(r"([HAFKLCRB]\d\d) · ", sec)
        if not m or m.group(1) in pruef:
            continue
        pm = re.search(r"\*\*Prüfpunkte:\*\* (.+)", sec)
        if pm:
            pruef[m.group(1)] = pm.group(1).strip()


def prompt_text(datei):
    return (paket / datei).read_text(encoding="utf-8").strip()


def eintrag(r, nr_label):
    a = r["auftrag_id"]
    stil = {"Z": "Zeichnung", "R": "Render"}.get(r["stil"], "")
    akz = {"O": "Orange", "B": "Blau"}.get(r["akzent"], "")
    fassung = " · ".join(x for x in [stil, akz] if x)
    kopf = f"### {nr_label} · {a}" + (f" · {fassung}" if fassung else "") + f" · {r['titel']}"
    zeilen = [
        kopf,
        "",
        f"- **Format:** {r['seitenverhaeltnis_soll']} · **prompt_ref:** `{r['prompt_ref']}` · **Datei:** `{r['prompt_datei']}`",
        f"- **Zieldatei (CODE benennt um):** `{r['ordner_final']}{r['datei_final']}`",
        f"- **Alt-Text:** {r['alt_text']}",
    ]
    if r["bild_id"] in pruef:
        zeilen.append(f"- **Prüfpunkte:** {pruef[r['bild_id']]}")
    if r["hinweis"]:
        zeilen.append(f"- **Hinweis:** {r['hinweis']}")
    zeilen += ["", "```text", prompt_text(r["prompt_datei"]), "```", ""]
    return "\n".join(zeilen)


KOPF = (
    "Prompt im Codeblock vollständig und unverändert in einen **neuen** Gemini-Chat einfügen, "
    "ohne Kennung und ohne Zusatz. Je Auftrag ein neuer Chat. Nach dem Bild: Kurzliste KL-1 bis KL-10 "
    "(gemini/00-START.md) und die Prüfpunkte des Eintrags, dann „In Originalgröße herunterladen“ "
    "und Protokollzeile. Ablauf im Einzelnen: Dokument 16, Abschnitt 5.2.\n"
)

WARTEN = {"G-P1-01", "G-P1-05", "G-P1-07", "G-P2-01", "G-P3-01"}
PHASE = {"G-P1": "P3 · Produktion Priorität 1", "G-P2": "P4 · Produktion Priorität 2", "G-P3": "P5 · Produktion Priorität 3"}

dateien = []  # (dateiname, titel, anzahl)
alle = []

# P1 Probelauf (steht nicht in auftraege.csv; Dokument 16, Abschnitt 3)
pl = [r for r in rows if r["prompt_ref"] in ("14:A01:Z:a", "14:A01:Z:b")]
pl.sort(key=lambda r: r["variante"])
teile = [
    "# P1 · Probelauf (PL-01 bis PL-10)",
    "",
    "Drei Generierungen: A01a, A01b und einmal „Mit Pro wiederholen“ an A01b (Klärung K-07). "
    "Schritt-IDs und Einzelheiten: Dokument 16, Abschnitt 3. Danach Haltepunkt H-1 (D-GENWEG): warten.",
    "",
    KOPF,
]
for i, r in enumerate(pl, 1):
    teile.append(eintrag(r, f"PL · {i}"))
txt = "\n".join(teile)
(out / "lose" / "P1-PROBELAUF.md").write_text(txt, encoding="utf-8")
dateien.append(("lose/P1-PROBELAUF.md", "P1 Probelauf (A01a, A01b, Pro-Wiederholung an A01b)", len(pl)))
alle.append(txt)

# P2 Musterrunde
mu = [r for r in rows if r["los"].startswith("M-")]
mu.sort(key=lambda r: r["los"])
teile = [
    "# P2 · Musterrunde (M-01 bis M-12)",
    "",
    "Je Schritt genau ein Bild, nach jeder Meldung auf `[CODE]` warten. M-01 bis M-06: Kachelstil "
    "(Zeichnung oder Render) und Akzent (Orange oder Blau) für die Entscheidung des Inhabers. "
    "M-07 bis M-12: die drei Hero-Motive je Desktop und Mobil. Danach Haltepunkt H-2: warten.",
    "",
    KOPF,
]
for r in mu:
    teile.append(eintrag(r, r["los"]))
txt = "\n".join(teile)
(out / "lose" / "P2-MUSTERRUNDE.md").write_text(txt, encoding="utf-8")
dateien.append(("lose/P2-MUSTERRUNDE.md", "P2 Musterrunde M-01 bis M-12", len(mu)))
alle.append(txt)

# Produktion: ein File je Los
lose = OrderedDict()
for r in rows:
    if r["los"].startswith("G-"):
        lose.setdefault(r["los"], []).append(r)
for los in sorted(lose, key=lambda x: (x[:4], x)):
    rs = sorted(lose[los], key=lambda r: (int(r["nr_im_los"]), r["stil"], r["akzent"]))
    hat_a = any(r["bild_id"].startswith("A") for r in rs)
    auftraege = len({r["auftrag_id"] for r in rs})
    teile = [f"# {los} · {PHASE[los[:4]]}", ""]
    teile.append(f"{auftraege} Aufträge in der Reihenfolge `nr_im_los`.")
    if hat_a:
        teile.append(
            "**Familie A:** Je Auftrag stehen mehrere Fassungen da (Zeichnung, Render, bei A02 Orange und Blau). "
            "Du erzeugst **nur die Fassung, die der Inhaber bei H-2 gewählt hat**; die anderen überspringst du."
        )
    if los in WARTEN:
        teile.append(f"**Nach diesem Los wartest du auf die vollständige Prüfung durch CODE** (Dokument 16, Abschnitt 5.1).")
    teile += ["", KOPF]
    for r in rs:
        teile.append(eintrag(r, f"{los} · {r['nr_im_los']}"))
    txt = "\n".join(teile)
    (out / "lose" / f"{los}.md").write_text(txt, encoding="utf-8")
    dateien.append((f"lose/{los}.md", PHASE[los[:4]], auftraege))
    alle.append(txt)

(out / "ALLE-PROMPTS.md").write_text(
    "# Alle Gemini-Prompts in Arbeitsreihenfolge\n\nZum Nachschlagen für Menschen. CHROME arbeitet mit den Dateien je Los in `gemini/lose/`.\n\n"
    + "\n\n---\n\n".join(alle),
    encoding="utf-8",
)

# Kurzliste aus Dokument 17
d17 = (paket / "17-BILD-PRUEFUNG-UND-AUSLIEFERUNG.md").read_text(encoding="utf-8")
kl = [l for l in d17.splitlines() if l.startswith("| KL-")]
kl_tab = "| Kürzel | Prüfe | Woran du es siehst | K.-o. in Dokument 13 |\n|---|---|---|---|\n" + "\n".join(kl)

zeilen = "\n".join(f"| `gemini/{d}` | {t} | {n} |" for d, t, n in dateien)
start = f"""# Gemini · alles für die Bilderzeugung

Diese Dateien enthalten jeden Prompt des Pakets **wortgleich** aus `prompts/`, geordnet nach Phase und Los, mit Format, Zieldatei, Alt-Text und Prüfpunkten. Quelle bleiben Dokument 14 und 15; erzeugt mit `werkzeuge/gemini_lose.py`.

## So arbeitest du (Kurzfassung von Dokument 16, Abschnitt 5)

1. Los-Datei öffnen (Rohadresse wie in PROMPT.md, Abschnitt 2, mit `gemini/lose/<Datei>`), Aufträge von oben nach unten.
2. Richtiges Konto prüfen (Avatar und `/u/N`), **Neuer Chat**, Modell prüfen: bei „Lite“ oder „Flash-Lite“ nichts senden, Konto ruht.
3. Prompt aus dem Codeblock **vollständig und unverändert** einfügen; erstes und letztes Wort prüfen, der letzte Satz ist der Formatsatz. Absenden.
4. Höchstens alle 20 Sekunden nachsehen; nach 3 Minuten ohne Bild abbrechen und neu versuchen.
5. Nur das erste Bild zählt. Prüfen mit der Kurzliste unten und den Prüfpunkten des Eintrags.
6. Bestanden: „In Originalgröße herunterladen“ (nie Rechtsklick, nie Screenshot als Datei), Download bestätigen lassen, Protokollzeile.
7. Ausschuss: nicht herunterladen, Grund ins Protokoll, neuer Versuch in neuem Chat (Dokument 16, Abschnitt 6.2). Nie im Chat nachbessern lassen.
8. Mindestens 60 Sekunden zwischen zwei Absendungen. Ein Auftrag, ein Konto, ein Tab zur Zeit. Kontowechsel nur nach „Ja“ des Nutzers (Dokument 16, Abschnitt 7.3).

**Reihenfolge und Haltepunkte:** H-0 (Einrichtung) → P1 Probelauf → **H-1** → P2 Musterrunde → **H-2** (Inhaber wählt Kachelstil, Akzent, Hero) → P3 Lose G-P1-01 bis G-P1-13 → **H-3** → P4 Lose G-P2-01 bis G-P2-12 → **H-4** → P5 Lose G-P3-01 und G-P3-02 → **H-5**. An jedem Haltepunkt wartest du auf CODE und den Nutzer.

## Dateien

| Datei | Inhalt | Aufträge |
|---|---|---|
{zeilen}
| `gemini/ALLE-PROMPTS.md` | alles in einer Datei, zum Nachschlagen | {sum(n for _, _, n in dateien)} |

## Kurzliste KL-1 bis KL-10 (Dokument 17, Abschnitt 1.1)

{kl_tab}

Ein Bild mit sichtbarem Gemini-Zeichen, Schrift, Logo, Person oder falschem Format wird nie heruntergeladen. Du beschneidest und bearbeitest nichts; das macht CODE.
"""
(out / "00-START.md").write_text(start, encoding="utf-8")
print({"dateien": len(dateien), "auftraege": sum(n for _, _, n in dateien), "pruefpunkte": len(pruef)})
