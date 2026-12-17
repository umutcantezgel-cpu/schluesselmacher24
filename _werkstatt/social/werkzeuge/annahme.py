"""Nimmt ein ZIP aus dem Chrome-Lauf an: entpackt sicher, ordnet die Gemini-Bilder über das Protokoll den IDs zu,
prüft Maße und legt die Master als eingang/<ID>.<ext> ab. Dazu ein Kontaktbogen zum Ansehen.

  python3 -I werkzeuge/annahme.py social-L01.zip [protokoll.txt]

Das Protokoll liegt im ZIP (.txt oder .md) oder wird als zweite Datei übergeben. Zuordnung: Die ok-Zeilen in
Protokollreihenfolge entsprechen den Bildern in Download-Reihenfolge (Zeitstempel im ZIP, dann Name).
"""
from __future__ import annotations

import json
import re
import shutil
import sys
import zipfile
from datetime import datetime
from pathlib import Path

from PIL import Image, ImageDraw

SOCIAL = Path(__file__).resolve().parent.parent
EINGANG = SOCIAL / "eingang"
BILD = {".png", ".jpg", ".jpeg", ".webp"}
ZEILE = re.compile(r"^\s*(?:[AB]\s*·?\s*)?(\d+)\s*·\s*(SW-\d{6}-[123])\s*·\s*(K[1-6])\s*·\s*ok\s*·\s*(\d{1,2}:\d{2}:\d{2})\s*·?\s*(.*)$")
ZURUECK = re.compile(r"^\s*(?:[AB]\s*·?\s*)?(\d+)\s*·\s*(SW-\d{6}-[123])\s*·\s*zurückgestellt\s*·\s*(.*)$")
SEITE = {"3:4": 3 / 4, "9:16": 9 / 16, "1:1": 1.0, "4:5": 4 / 5}


def entpacke(zip_pfad: Path, ziel: Path) -> tuple[list[tuple[datetime, str, Path]], str]:
    """Nur Bild- und Textdateien, nur Dateiname ohne Pfad (kein Ausbruch aus dem Ziel)."""
    ziel.mkdir(parents=True, exist_ok=False)
    bilder, protokoll = [], ""
    with zipfile.ZipFile(zip_pfad) as z:
        for info in z.infolist():
            name = Path(info.filename).name
            endung = Path(name).suffix.lower()
            if info.is_dir() or name.startswith(".") or endung not in BILD | {".txt", ".md"}:
                continue
            daten = z.read(info)
            if endung in BILD:
                (ziel / name).write_bytes(daten)
                bilder.append((datetime(*info.date_time), name, ziel / name))
            else:
                protokoll += daten.decode("utf-8", errors="replace") + "\n"
    bilder.sort(key=lambda b: (b[0], b[1]))
    return bilder, protokoll


def format_von(b: int, h: int) -> str:
    r = b / h
    return min(SEITE, key=lambda k: abs(SEITE[k] - r)) if min(abs(v - r) for v in SEITE.values()) < 0.02 else f"{b}×{h}"


def bogen(eintraege: list[dict], ziel: Path) -> None:
    kacheln = []
    for e in eintraege:
        im = Image.open(EINGANG / e["datei"]).convert("RGB")
        im.thumbnail((360, 480))
        k = Image.new("RGB", (370, 520), "white")
        k.paste(im, ((370 - im.width) // 2, 0))
        ImageDraw.Draw(k).text((6, 490), f"{e['nr']} {e['id']} {e['format']}{' UNSICHER' if e['reihenfolge_unsicher'] else ''}", fill="red" if e["reihenfolge_unsicher"] else "black")
        kacheln.append(k)
    spalten = 6
    zeilen = (len(kacheln) + spalten - 1) // spalten
    blatt = Image.new("RGB", (370 * spalten, 520 * max(zeilen, 1)), "white")
    for i, k in enumerate(kacheln):
        blatt.paste(k, ((i % spalten) * 370, (i // spalten) * 520))
    blatt.save(ziel, quality=85)


def main(argv: list[str]) -> int:
    if not argv:
        print(__doc__)
        return 2
    zip_pfad = Path(argv[0])
    roh = EINGANG / "roh" / f"{zip_pfad.stem}-{datetime.now():%Y%m%d-%H%M%S}"
    bilder, protokoll = entpacke(zip_pfad, roh)
    if len(argv) > 1:
        protokoll += Path(argv[1]).read_text(encoding="utf-8")
    ok = [m.groups() for m in map(ZEILE.match, protokoll.splitlines()) if m]
    zurueck = [m.groups() for m in map(ZURUECK.match, protokoll.splitlines()) if m]
    print(f"{len(bilder)} Bilder, {len(ok)} ok-Zeilen, {len(zurueck)} zurückgestellt")
    if len(bilder) != len(ok):
        print("ABBRUCH: Anzahl Bilder und ok-Zeilen weicht ab. Bitte Protokoll und ZIP abgleichen; nichts übernommen.")
        print("Bilder:", ", ".join(f"{t:%H:%M:%S} {n}" for t, n, _ in bilder))
        return 1
    eintraege, warnungen = [], []
    zeiten = [t for t, _, _ in bilder]
    gleich = {i for i in range(len(zeiten)) for j in range(len(zeiten)) if i != j and abs((zeiten[i] - zeiten[j]).total_seconds()) <= 2}
    for i, ((zeit, name, pfad), (nr, sid, konto, uhr, notiz)) in enumerate(zip(bilder, ok)):
        b, h = Image.open(pfad).size
        fmt = format_von(b, h)
        if fmt not in {"3:4", "9:16"}:
            warnungen.append(f"{sid}: Format {fmt}")
        p_uhr = datetime.strptime(uhr.zfill(8), "%H:%M:%S").time()
        abstand = abs((zeit.hour * 3600 + zeit.minute * 60 + zeit.second) - (p_uhr.hour * 3600 + p_uhr.minute * 60 + p_uhr.second))
        if abstand > 180:
            warnungen.append(f"{sid}: Dateizeit {zeit:%H:%M:%S} weicht {abstand} s von der Protokollzeit {uhr} ab")
        ziel = EINGANG / f"{sid}{pfad.suffix.lower()}"
        if ziel.exists():
            ziel.rename(ziel.with_name(f"{sid}.alt-{datetime.now():%H%M%S}{pfad.suffix.lower()}"))
        shutil.copy2(pfad, ziel)
        eintraege.append({"nr": int(nr), "id": sid, "konto": konto, "zeit": uhr, "notiz": notiz.strip(), "datei": ziel.name,
                          "roh": name, "format": fmt, "masse": [b, h], "geprueft": False, "reihenfolge_unsicher": i in gleich})
        if i in gleich:
            warnungen.append(f"{sid}: Dateizeit gleich mit einem anderen Bild; Zuordnung im Kontaktbogen am Motiv prüfen")
    log = EINGANG / "annahme.json"
    alt = json.loads(log.read_text(encoding="utf-8")) if log.exists() else []
    log.write_text(json.dumps(alt + [{"zip": zip_pfad.name, "bilder": eintraege, "zurueckgestellt": zurueck}], ensure_ascii=False, indent=2), encoding="utf-8")
    bogen(eintraege, EINGANG / f"bogen-{zip_pfad.stem}.jpg")
    for w in warnungen:
        print("WARNUNG", w)
    print(f"{len(eintraege)} Master in eingang/ · Kontaktbogen eingang/bogen-{zip_pfad.stem}.jpg · danach: node werkzeuge/komponieren.mjs")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
