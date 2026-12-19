"""Schreibt die Restlose: alle Zeilen aus lose/L01–L09.md, für die noch kein Bild angenommen ist.

  python3 -I werkzeuge/rest.py

Angenommen ist ein Post, wenn eingang/<ID>.<ext> liegt. Abgelehnte Master liegen in eingang/abgelehnt/; steht ihr
Mangel in eingang/abgelehnt/gruende.json ({"SW-…": "Mangel"}), bekommt die Zeile den Hinweis „Beim letzten Mal: …“.
Ergebnis: lose/R01.md, R02.md … mit je 30 Zeilen in der Form der Lose, Nr. wie im Ursprungslos; dazu
bilder/BEREIT.csv mit den Zeilen der Plan-CSV, deren Bilder fertig gesetzt sind (Vorlage für die Planung der Posts).
"""
from __future__ import annotations

import csv
import json
import re
from datetime import date
from pathlib import Path

SOCIAL = Path(__file__).resolve().parent.parent
LOSE = SOCIAL / "lose"
EINGANG = SOCIAL / "eingang"
BILD = {".png", ".jpg", ".jpeg", ".webp"}
ZEILE = re.compile(r"^\|\s*(\d+)\s*\|\s*(SW-\d{6}-[123])\s*\|")
JE_LOS = 30


def main() -> int:
    angenommen = {p.stem for p in EINGANG.glob("SW-*") if p.suffix.lower() in BILD}
    gruende_pfad = EINGANG / "abgelehnt" / "gruende.json"
    gruende = json.loads(gruende_pfad.read_text(encoding="utf-8")) if gruende_pfad.exists() else {}
    kopf, zeilen, offen = "", [], 0
    for los in sorted(LOSE.glob("L0*.md")):
        text = los.read_text(encoding="utf-8").splitlines()
        kopf = kopf or next(z for z in text if z.startswith("Prompt je Zeile:"))
        tabelle = [z for z in text if z.startswith("| Nr") or z.startswith("|---")]
        for z in text:
            m = ZEILE.match(z)
            if not m:
                continue
            if "| offen |" in z:
                offen += 1
            elif m[2] not in angenommen:
                zeilen.append(hinweis(z, gruende.get(m[2])))
    for alt in LOSE.glob("R[0-9][0-9].md"):
        alt.unlink()
    teile = [zeilen[i:i + JE_LOS] for i in range(0, len(zeilen), JE_LOS)]
    for n, teil in enumerate(teile, 1):
        nummern = [ZEILE.match(z)[1] for z in teil]
        inhalt = [
            f"# Restlos R{n:02d} · Nr. {nummern[0]} bis {nummern[-1]} (nur Zeilen ohne angenommenes Bild)", "",
            "Gehört zu START-CHROME.md im selben Ordner (Regeln, Prüfen, Korrektursätze, Protokoll).",
            kopf, "",
            f"Stand {date.today():%d.%m.%Y}. Zeilen mit „Beim letzten Mal“ wurden abgelehnt: genau darauf achten.", "",
            *tabelle, *teil, "",
        ]
        (LOSE / f"R{n:02d}.md").write_text("\n".join(inhalt), encoding="utf-8")
    bereit = schreibe_bereit()
    print(f"{len(angenommen)} angenommen, {bereit} fertig gesetzt (bilder/BEREIT.csv), {len(zeilen)} ohne Bild in {len(teile)} Restlosen, {offen} offen (Text in Arbeit)")
    return 0


def schreibe_bereit() -> int:
    with open(SOCIAL / "plan" / "plan-2027-q1.csv", encoding="utf-8", newline="") as f:
        zeilen = list(csv.reader(f, delimiter=";"))
    fertig = [z for z in zeilen[1:] if (SOCIAL / "bilder" / z[1] / "feed.jpg").exists()]
    if (SOCIAL / "bilder").is_dir():
        with open(SOCIAL / "bilder" / "BEREIT.csv", "w", encoding="utf-8", newline="") as f:
            csv.writer(f, delimiter=";").writerows([zeilen[0], *fertig])
    return len(fertig)


def hinweis(zeile: str, mangel: str | None) -> str:
    """Hängt den Ablehnungsgrund an „Besonders prüfen“ (vorletzte Spalte) an."""
    if not mangel:
        return zeile
    spalten = zeile.split("|")
    mangel = " ".join(mangel.replace("|", "/").split())
    spalten[-3] = f"{spalten[-3].rstrip()} Beim letzten Mal: {mangel.rstrip('.')}. "
    return "|".join(spalten)


if __name__ == "__main__":
    raise SystemExit(main())
