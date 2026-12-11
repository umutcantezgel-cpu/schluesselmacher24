#!/usr/bin/env python3
"""Laufwerkzeug für Runde 3 (BP-JSON-3): Warteschlange, Konten K1 bis K5, Protokoll und Ablage.

Liegt im Paket als werkzeug/lauf.py. Betriebsart A der Startanleitung (Claude Code mit Chrome-Werkzeugen).
Alle Angaben stehen in stand.json neben diesem Ordner; das Protokoll in protokoll-runde3.csv; bestandene
Bilder als Kopie unter ihrem Lieferdateinamen in lieferung/. Downloads werden nie verschoben oder gelöscht.

Befehle (immer aus dem Paketordner, z. B. ~/SM24-Bilder/runde3):
  python3 werkzeug/lauf.py start [--downloads ORDNER]
  python3 werkzeug/lauf.py konto K1 aktiv                 (Konto geprüft, darf arbeiten)
  python3 werkzeug/lauf.py naechster K1                   (nächsten Auftrag für K1 reservieren, Karte zeigen)
  python3 werkzeug/lauf.py prompt ID                      (Einzeiler zum Einfügen)
  python3 werkzeug/lauf.py senden ID                      (wartet bis 60 s Abstand, trägt Sendezeit ein: dann sofort senden)
  python3 werkzeug/lauf.py bestanden ID --sicht "..."     (nach dem Download: Datei ablegen, Protokoll)
  python3 werkzeug/lauf.py ausschuss ID --gruende "KL-1: ..." [--korrektur KS-TASTEN] [--sicht "..."]
  python3 werkzeug/lauf.py technisch ID --grund "..."
  python3 werkzeug/lauf.py ablehnung ID --wortlaut "..."
  python3 werkzeug/lauf.py limit K2 --bis 01:19 [--wortlaut "..."]
  python3 werkzeug/lauf.py konto K2 ruht --bis +30m --grund "..."
  python3 werkzeug/lauf.py zurueck ID                     (Reservierung ohne Sendung lösen)
  python3 werkzeug/lauf.py karte ID | status | bericht
"""
from __future__ import annotations

import argparse
import csv
import datetime as dt
import hashlib
import json
import os
import re
import shutil
import struct
import sys
import time
from pathlib import Path

BASIS = Path(__file__).resolve().parent.parent
STAND = BASIS / "stand.json"
SCHLANGE = BASIS / "warteschlange.json"
PROTOKOLL = BASIS / "protokoll-runde3.csv"
LIEFERUNG = BASIS / "lieferung"
BERICHT = BASIS / "bericht-runde3.md"

KONTEN = ["K1", "K2", "K3", "K4", "K5"]
RANG = {"A1": 0, "B": 1, "A2": 2, "C": 3, "Z": 4}
ABSTAND_S = 60
MAX_VERSUCHE = 2
MAX_TECHNISCH = 3
BILD_ENDUNGEN = (".png", ".jpg", ".jpeg", ".webp")
KOPF = [
    "zeile", "datum", "schritt_id", "auftrag_id", "stil", "akzent", "versuch", "konto", "modell_angezeigt", "mit_pro",
    "prompt_ref", "seitenverhaeltnis_soll", "start", "ende", "screenshot_zeit", "download_zeit", "datei_original",
    "pixel_b", "pixel_h", "format", "dateigroesse_kb", "wasserzeichen_sichtbar", "nutzung_vorher", "nutzung_nachher",
    "sichtmerkmale", "qa_ergebnis", "qa_gruende", "sha256", "datei_arbeit", "code_ergebnis", "code_gruende", "q_summe",
    "inhaber_wahl", "bemerkung",
]


# ---------------------------------------------------------------- Hilfen

def jetzt() -> dt.datetime:
    return dt.datetime.now().replace(microsecond=0)


def iso(t: dt.datetime | None) -> str | None:
    return t.isoformat(sep=" ") if t else None


def aus_iso(s: str | None) -> dt.datetime | None:
    return dt.datetime.fromisoformat(s) if s else None


def uhr(s: str | None) -> str:
    t = aus_iso(s)
    return t.strftime("%H:%M:%S") if t else ""


def zeitpunkt(text: str) -> dt.datetime:
    """'01:19' (heute, sonst morgen), '2026-12-08 01:19', '+30m', '+5h'."""
    text = text.strip()
    m = re.fullmatch(r"\+(\d+)\s*([mh])", text)
    if m:
        n = int(m.group(1))
        return jetzt() + (dt.timedelta(minutes=n) if m.group(2) == "m" else dt.timedelta(hours=n))
    m = re.fullmatch(r"(\d{1,2}):(\d{2})", text)
    if m:
        t = jetzt().replace(hour=int(m.group(1)), minute=int(m.group(2)), second=0)
        return t if t > jetzt() else t + dt.timedelta(days=1)
    try:
        return dt.datetime.fromisoformat(text.replace("T", " "))
    except ValueError:
        fehler(f"Zeitangabe nicht lesbar: {text!r} (erlaubt: 01:19, 2026-12-08 01:19, +30m, +5h)")
    raise AssertionError


def fehler(text: str, code: int = 2) -> None:
    print(f"FEHLER: {text}")
    sys.exit(code)


def laden(pfad: Path):
    with open(pfad, encoding="utf-8") as f:
        return json.load(f)


def speichern(st: dict) -> None:
    tmp = STAND.with_suffix(".tmp")
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(st, f, ensure_ascii=False, indent=1)
    os.replace(tmp, STAND)


def schlange() -> dict:
    return laden(SCHLANGE)


def auftraege_nach_id() -> dict:
    return {a["auftrag_id"]: a for a in schlange()["auftraege"]}


def stand() -> dict:
    if not STAND.exists():
        fehler("Noch kein Lauf: zuerst `python3 werkzeug/lauf.py start`.")
    return laden(STAND)


def job(st: dict, aid: str) -> dict:
    if aid not in st["jobs"]:
        fehler(f"Unbekannter Auftrag {aid!r}. Kennungen wie A04a, H01a-M, DE-H1-mobil.")
    return st["jobs"][aid]


def konto(st: dict, k: str) -> dict:
    k = k.upper()
    if k not in st["konten"]:
        fehler(f"Unbekanntes Konto {k!r}; erlaubt sind {', '.join(KONTEN)}.")
    return st["konten"][k]


# ---------------------------------------------------------------- Bilddateien

def bildmasse(pfad: Path) -> tuple[int | None, int | None]:
    """Breite und Höhe aus PNG-, JPEG- oder WebP-Kopf, ohne Zusatzbibliothek."""
    with open(pfad, "rb") as f:
        kopf = f.read(64)
        if kopf[:8] == b"\x89PNG\r\n\x1a\n":
            return struct.unpack(">II", kopf[16:24])
        if kopf[:4] == b"RIFF" and kopf[8:12] == b"WEBP":
            art = kopf[12:16]
            if art == b"VP8X":
                b = int.from_bytes(kopf[24:27], "little") + 1
                h = int.from_bytes(kopf[27:30], "little") + 1
                return b, h
            if art == b"VP8L":
                bits = int.from_bytes(kopf[21:25], "little")
                return (bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1
            if art == b"VP8 ":
                b, h = struct.unpack("<HH", kopf[26:30])
                return b & 0x3FFF, h & 0x3FFF
            return None, None
        if kopf[:2] == b"\xff\xd8":
            f.seek(2)
            while True:
                marke = f.read(2)
                if len(marke) < 2 or marke[0] != 0xFF:
                    return None, None
                while marke[1] == 0xFF:
                    marke = marke[:1] + f.read(1)
                laenge = struct.unpack(">H", f.read(2))[0]
                if marke[1] in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                    f.read(1)
                    h, b = struct.unpack(">HH", f.read(4))
                    return b, h
                f.seek(laenge - 2, 1)
    return None, None


def sha256(pfad: Path) -> str:
    h = hashlib.sha256()
    with open(pfad, "rb") as f:
        for block in iter(lambda: f.read(1 << 20), b""):
            h.update(block)
    return h.hexdigest()


def neuester_download(st: dict, seit: dt.datetime | None) -> Path | None:
    ordner = Path(st["downloads"]).expanduser()
    if not ordner.is_dir():
        fehler(f"Download-Ordner {ordner} fehlt. `start --downloads ORDNER` erneut ausführen.")
    benutzt = set(st.get("benutzte_downloads", []))
    grenze = (seit - dt.timedelta(seconds=5)).timestamp() if seit else 0
    kandidaten = []
    for p in ordner.iterdir():
        if not p.is_file() or p.suffix.lower() not in BILD_ENDUNGEN or not p.name.startswith("Gemini_Generated_Image"):
            continue
        if str(p) in benutzt or p.stat().st_mtime < grenze:
            continue
        kandidaten.append(p)
    kandidaten.sort(key=lambda p: p.stat().st_mtime)
    if len(kandidaten) > 1:
        print(f"Hinweis: {len(kandidaten)} neue Gemini-Downloads seit der Sendung; ich nehme den neuesten ({kandidaten[-1].name}).")
    return kandidaten[-1] if kandidaten else None


def verhaeltnis(text: str) -> float | None:
    m = re.fullmatch(r"(\d+):(\d+)", text or "")
    return int(m.group(1)) / int(m.group(2)) if m else None


# ---------------------------------------------------------------- Protokoll

def protokoll(st: dict, a: dict, j: dict, k: str | None, **felder) -> None:
    neu = not PROTOKOLL.exists()
    with open(PROTOKOLL, "a", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=KOPF)
        if neu:
            w.writeheader()
        st["protokoll_zeilen"] = st.get("protokoll_zeilen", 0) + 1
        versuch = str(j["versuch"] + 1) + ("K" if felder.pop("korrekturbild", False) else "")
        zeile = {
            "zeile": st["protokoll_zeilen"],
            "datum": jetzt().date().isoformat(),
            "schritt_id": f"R3-{j['stufe']}",
            "auftrag_id": a["auftrag_id"],
            "stil": "-",
            "akzent": "-",
            "versuch": versuch,
            "konto": k or "",
            "mit_pro": "nein",
            "prompt_ref": a["prompt_datei"],
            "seitenverhaeltnis_soll": f"{a['seitenverhaeltnis']} (Regler {a['regler']})",
            "start": uhr(j.get("gesendet")),
            "ende": jetzt().strftime("%H:%M:%S"),
            "wasserzeichen_sichtbar": "nein",
            "bemerkung": f"runde3 F{schlange().get('fassung', 1)}",
        }
        for schluessel, wert in felder.items():
            if wert is not None:
                zeile[schluessel] = wert
        if str(zeile["bemerkung"]).startswith("runde3") and not str(zeile["bemerkung"]).startswith("runde3 F"):
            zeile["bemerkung"] = f"runde3 F{schlange().get('fassung', 1)}" + str(zeile["bemerkung"])[len("runde3"):]
        w.writerow(zeile)


# ---------------------------------------------------------------- Ablauf

def stelle(a: dict) -> str:
    return f"{a['bild_id']}|{a['fassung']}"


def frei_machen(st: dict, j: dict) -> None:
    k = j.get("konto")
    if k and st["konten"][k].get("auftrag") == j["id"]:
        st["konten"][k]["auftrag"] = None
    j["konto"] = None


def lueckenregel(st: dict, a_bestanden: dict, alle: dict) -> list[str]:
    nachgerueckt = []
    for aid, j in st["jobs"].items():
        if aid == a_bestanden["auftrag_id"] or j["status"] != "offen":
            continue
        if stelle(alle[aid]) == stelle(a_bestanden) and j["stufe"] in ("A1", "B", "C"):
            j["stufe"] = "Z" if j["stufe"] == "C" else "A2"
            nachgerueckt.append(aid)
    return nachgerueckt


def b_ergebnis(st: dict, a: dict, ergebnis: str) -> None:
    """Klassenstopp der Stufe B: scheitern die ersten zwei Versuche an KL-5, ruht die Stufe."""
    if a["stufe"] != "B" or st.get("b_stopp"):
        return
    st.setdefault("b_ergebnisse", []).append(ergebnis)
    erste = st["b_ergebnisse"][:2]
    if len(erste) == 2 and all(e == "kl5" for e in erste):
        st["b_stopp"] = True
        for aid, j in st["jobs"].items():
            if j["stufe"] in ("B", "A2") and j["basis"] == "B" and j["status"] in ("offen",):
                j["status"] = "zurueckgestellt"
                j["gruende"].append("Klassenstopp Stufe B: die ersten zwei Versuche scheiterten an KL-5")
        print("KLASSENSTOPP Stufe B: Die ersten zwei Mobil-Köpfe scheiterten an KL-5. Übrige Aufträge der Stufe B ruhen.")


def versuch_beenden(st: dict, a: dict, j: dict, grund: str) -> None:
    j["versuch"] += 1
    j["gruende"].append(f"V{j['versuch']}: {grund}")
    j["korrigiert"] = False
    if j["versuch"] >= MAX_VERSUCHE:
        j["status"] = "zurueckgestellt"
        print(f"{a['auftrag_id']} ist zurückgestellt ({MAX_VERSUCHE} Versuche ohne bestandenes Bild).")
    else:
        j["status"] = "offen"
        print(f"{a['auftrag_id']}: Versuch {j['versuch'] + 1} folgt später in einem neuen Chat, möglichst in einem anderen Konto.")
    b_ergebnis(st, a, "kl5" if "KL-5" in grund.upper() else "anders")


def konto_status(st: dict, k: str) -> str:
    kd = st["konten"][k]
    if kd["status"] == "ruht":
        bis = aus_iso(kd.get("ruht_bis"))
        if bis and bis <= jetzt():
            return "erneuert"
        return "ruht"
    return kd["status"]


def karte(a: dict, j: dict | None = None, kurz: bool = False) -> str:
    z = [f"── {a['auftrag_id']} · Stufe {j['stufe'] if j else a['stufe']} · {a['titel']}"]
    if j:
        z[0] += f" · Versuch {j['versuch'] + 1}" + (" (Korrektur läuft)" if j["status"] == "korrektur" else "")
    z.append(f"   Lieferdatei: {a['lieferdatei']} · Regler: {a['regler']} (Prompt {a['seitenverhaeltnis']}) · "
             f"{'Weißgrund, K3 nur zuletzt' if a['weissgrund'] else 'Szene'}")
    if not kurz:
        z.append(f"   Prüfpunkte: {a['pruefpunkte']}")
        if a["hinweise"]:
            z.append("   Runde-3-Hinweise: " + " · ".join(a["hinweise"]))
        z.append("   Korrektur erlaubt: " + ", ".join(k["code"] for k in a["korrektur_erlaubt"]))
        z.append(f"   Prompt: {a['prompt_datei']} ({a['zeichen']} Zeichen) · `python3 werkzeug/lauf.py prompt {a['auftrag_id']}`")
    return "\n".join(z)


# ---------------------------------------------------------------- Befehle

def b_start(args) -> None:
    q = schlange()
    if STAND.exists():
        st = laden(STAND)
        if args.downloads:
            st["downloads"] = str(Path(args.downloads).expanduser())
            speichern(st)
        print(f"Lauf besteht schon (seit {st['begonnen']}); Stand bleibt. Download-Ordner: {st['downloads']}")
        b_status(args)
        return
    if args.downloads:
        dl = Path(args.downloads).expanduser()
    else:
        dl = next((p for p in (Path("~/SM24-Bilder/eingang").expanduser(), Path("~/Downloads").expanduser()) if p.is_dir()), None)
        if dl is None:
            fehler("Kein Download-Ordner gefunden. `start --downloads ORDNER` angeben.")
    LIEFERUNG.mkdir(exist_ok=True)
    st = {
        "paket": q["paket"],
        "begonnen": iso(jetzt()),
        "downloads": str(dl),
        "protokoll_zeilen": 0,
        "benutzte_downloads": [],
        "b_ergebnisse": [],
        "b_stopp": False,
        "konten": {k: {"status": "ungeprueft", "ruht_bis": None, "grund": "", "letzte_sendung": None, "tech_folge": 0,
                       "auftrag": None} for k in KONTEN},
        "jobs": {a["auftrag_id"]: {"id": a["auftrag_id"], "stufe": a["stufe"], "basis": a["stufe"], "status": "offen",
                                   "versuch": 0, "korrigiert": False, "tech": 0, "ablehnungen": 0, "konto": None,
                                   "konten_bisher": [], "gesendet": None, "gruende": [], "datei": None}
                 for a in q["auftraege"]},
    }
    speichern(st)
    print(f"Lauf angelegt: {len(st['jobs'])} Aufträge. Download-Ordner: {dl}")
    print("Nächster Schritt: jedes Konto prüfen (Abschnitt 2), dann `python3 werkzeug/lauf.py konto K1 aktiv` usw.")


def b_konto(args) -> None:
    st = stand()
    k = args.konto.upper()
    kd = konto(st, k)
    if args.zustand == "aktiv":
        kd.update(status="aktiv", ruht_bis=None, grund="", tech_folge=0)
        print(f"{k} ist aktiv.")
    else:
        bis = zeitpunkt(args.bis) if args.bis else None
        kd.update(status="ruht", ruht_bis=iso(bis), grund=args.grund or "")
        if kd.get("auftrag"):
            j = st["jobs"][kd["auftrag"]]
            if j["status"] in ("laeuft", "korrektur"):
                j["status"] = "offen"
                j["korrigiert"] = False
                frei_machen(st, j)
                print(f"{j['id']} geht ohne Zählung zurück in die Warteschlange.")
        print(f"{k} ruht{' bis ' + bis.strftime('%d.%m. %H:%M') if bis else ''}.")
    speichern(st)


def kandidaten(st: dict, alle: dict, k: str) -> list[str]:
    offen = sorted((aid for aid, j in st["jobs"].items() if j["status"] == "offen"),
                   key=lambda aid: (RANG[st["jobs"][aid]["stufe"]], alle[aid]["nr"]))
    if st.get("b_stopp"):
        offen = [aid for aid in offen if st["jobs"][aid]["basis"] != "B"]
    andere_aktiv = any(konto_status(st, x) == "aktiv" and x != k for x in KONTEN)
    belegt = {stelle(alle[aid]) for aid, j in st["jobs"].items() if j["status"] in ("laeuft", "korrektur")}

    def passt(aid: str, gleiches_ok: bool, belegt_ok: bool, weiss_ok: bool) -> bool:
        a, j = alle[aid], st["jobs"][aid]
        if k == "K3" and a["weissgrund"] and not weiss_ok:
            return False
        if j["versuch"] >= 1 and k in j["konten_bisher"] and andere_aktiv and not gleiches_ok:
            return False
        if stelle(a) in belegt and j["stufe"] in ("A1", "B", "C") and not belegt_ok:
            return False
        return True

    # Lockerungen in dieser Reihenfolge: gleiches Konto für Versuch 2, zweite Variante einer Bildstelle, die gerade
    # in einem anderen Konto läuft, zuletzt Weißgrund in K3.
    for stufe_locker in ((False, False, False), (True, False, False), (True, True, False), (True, True, True)):
        treffer = [aid for aid in offen if passt(aid, *stufe_locker)]
        if treffer:
            return treffer
    return []


def b_naechster(args) -> None:
    st, alle = stand(), auftraege_nach_id()
    k = args.konto.upper()
    kd = konto(st, k)
    zust = konto_status(st, k)
    if zust == "ungeprueft":
        fehler(f"{k} ist noch nicht geprüft: Avatar und /u/N, Modellanzeige, kein „Lite“. Dann `konto {k} aktiv`.", 3)
    if zust == "ruht":
        fehler(f"{k} ruht bis {aus_iso(kd['ruht_bis']).strftime('%d.%m. %H:%M') if kd['ruht_bis'] else 'auf Weiteres'} ({kd['grund']}).", 3)
    if zust == "erneuert":
        fehler(f"{k}: Erneuerung erreicht. Modell und Limit-Hinweis prüfen, dann `konto {k} aktiv`.", 3)
    if kd.get("auftrag"):
        a, j = alle[kd["auftrag"]], st["jobs"][kd["auftrag"]]
        print(f"{k} arbeitet noch an {a['auftrag_id']} – erst Ergebnis eintragen.")
        print(karte(a, j))
        return
    liste = kandidaten(st, alle, k)
    if not liste:
        laufend = [aid for aid, j in st["jobs"].items() if j["status"] in ("laeuft", "korrektur")]
        print(f"Für {k} ist nichts Passendes offen." + (f" Noch in Arbeit: {', '.join(laufend)}." if laufend else
                                                       " Alles erledigt oder zurückgestellt: `bericht`."))
        sys.exit(4)
    aid = liste[0]
    a, j = alle[aid], st["jobs"][aid]
    j.update(status="laeuft", konto=k, gesendet=None)
    if k not in j["konten_bisher"]:
        j["konten_bisher"].append(k)
    kd["auftrag"] = aid
    speichern(st)
    frueh = aus_iso(kd.get("letzte_sendung"))
    print(karte(a, j))
    if frueh and (jetzt() - frueh).total_seconds() < ABSTAND_S:
        print(f"   Frühestens senden um {(frueh + dt.timedelta(seconds=ABSTAND_S)).strftime('%H:%M:%S')} (60 s je Konto).")
    print(f"   Ablauf: Neuer Chat in {k} → „+“ → Bild erstellen → Einzeiler einfügen → Regler {a['regler']} → "
          f"`lauf.py senden {aid}` → senden → nur das erste Bild prüfen.")


def b_prompt(args) -> None:
    a = auftraege_nach_id().get(args.id)
    if not a:
        fehler(f"Unbekannter Auftrag {args.id!r}.")
    print(a["prompt"])


def b_karte(args) -> None:
    alle = auftraege_nach_id()
    if args.id not in alle:
        fehler(f"Unbekannter Auftrag {args.id!r}.")
    st = laden(STAND) if STAND.exists() else None
    print(karte(alle[args.id], st["jobs"][args.id] if st else None))
    if st and st["jobs"][args.id]["gruende"]:
        print("   Bisher: " + " | ".join(st["jobs"][args.id]["gruende"]))


def laufender(st: dict, aid: str) -> dict:
    j = job(st, aid)
    if j["status"] not in ("laeuft", "korrektur"):
        fehler(f"{aid} läuft gerade nicht (Status {j['status']}). Erst `naechster KONTO`.")
    return j


def b_senden(args) -> None:
    st = stand()
    j = laufender(st, args.id)
    kd = st["konten"][j["konto"]]
    letzte = aus_iso(kd.get("letzte_sendung"))
    if letzte:
        rest = ABSTAND_S - (jetzt() - letzte).total_seconds()
        if rest > 0:
            print(f"Warte {int(rest) + 1} s (60 s Abstand in {j['konto']}) …", flush=True)
            time.sleep(rest + 1)
    t = iso(jetzt())
    j["gesendet"] = t
    kd["letzte_sendung"] = t
    speichern(st)
    print(f"JETZT SENDEN · {args.id} in {j['konto']} · Sendezeit {uhr(t)}")


def b_bestanden(args) -> None:
    st, alle = stand(), auftraege_nach_id()
    j = laufender(st, args.id)
    a, k = alle[args.id], j["konto"]
    if not j.get("gesendet"):
        fehler("Keine Sendezeit: vor dem Senden `lauf.py senden ID` ausführen. Notfalls `--datei` angeben.")
    if args.datei:
        quelle = Path(args.datei).expanduser()
        if not quelle.is_file():
            fehler(f"Datei {quelle} fehlt.")
    else:
        quelle = neuester_download(st, aus_iso(j["gesendet"]))
        if quelle is None:
            fehler("Kein neuer Gemini-Download seit der Sendung. Download-Pfeil am Bild (nicht das Bild anklicken), "
                   "kurz warten, dann den Befehl wiederholen.")
    endung = quelle.suffix.lower()
    ziel = LIEFERUNG / (Path(a["lieferdatei"]).stem + endung)
    LIEFERUNG.mkdir(exist_ok=True)
    if ziel.exists():
        fehler(f"{ziel.name} liegt schon in lieferung/. Nichts überschrieben.")
    shutil.copy2(quelle, ziel)
    b, h = bildmasse(ziel)
    soll = verhaeltnis(a["regler"])
    if b and h and soll and abs(b / h - soll) / soll > 0.04:
        print(f"WARNUNG: Bild {b}×{h} passt nicht zum Regler {a['regler']}. Prüfe KL-5 (Format).")
    korrekturbild = j["status"] == "korrektur"
    protokoll(st, a, j, k, korrekturbild=korrekturbild, modell_angezeigt=args.modell, screenshot_zeit=args.screenshot,
              download_zeit=dt.datetime.fromtimestamp(quelle.stat().st_mtime).strftime("%H:%M:%S"),
              datei_original=quelle.name, pixel_b=b, pixel_h=h, format=endung.lstrip("."),
              dateigroesse_kb=round(ziel.stat().st_size / 1024), sichtmerkmale=args.sicht, qa_ergebnis="KL-bestanden",
              sha256=sha256(ziel), datei_arbeit=f"lieferung/{ziel.name}",
              bemerkung="runde3" + (f"; nach {j.get('korrektur_code')}" if korrekturbild else ""))
    st.setdefault("benutzte_downloads", []).append(str(quelle))
    j["versuch"] += 1
    j.update(status="bestanden", datei=ziel.name, korrigiert=False)
    st["konten"][k]["tech_folge"] = 0
    frei_machen(st, j)
    b_ergebnis(st, a, "bestanden")
    nach = lueckenregel(st, a, alle)
    speichern(st)
    print(f"BESTANDEN · {args.id} → lieferung/{ziel.name} ({b}×{h})")
    if nach:
        print(f"Lückenregel: {', '.join(nach)} rücken nach hinten (Stufe A2 bzw. Z).")


def b_ausschuss(args) -> None:
    st, alle = stand(), auftraege_nach_id()
    j = laufender(st, args.id)
    a, k = alle[args.id], j["konto"]
    korrekturbild = j["status"] == "korrektur"
    if args.korrektur:
        code = args.korrektur.upper()
        erlaubt = {x["code"]: x["satz"] for x in a["korrektur_erlaubt"]}
        if korrekturbild or j.get("korrigiert"):
            fehler("In diesem Versuch gab es schon eine Korrektur. Ohne --korrektur eintragen (dann Versuch 2).")
        if code not in erlaubt:
            fehler(f"{code} ist für {args.id} nicht erlaubt (erlaubt: {', '.join(erlaubt)}). Ohne --korrektur eintragen.")
        protokoll(st, a, j, k, modell_angezeigt=args.modell, screenshot_zeit=args.screenshot, sichtmerkmale=args.sicht,
                  qa_ergebnis="KL-ausschuss", qa_gruende=args.gruende,
                  bemerkung=f"runde3; nicht heruntergeladen; Korrektur {code} folgt im selben Chat")
        j.update(status="korrektur", korrigiert=True, korrektur_code=code)
        speichern(st)
        print(f"KORREKTUR {code} · im selben Chat in {k} wörtlich senden (vorher `lauf.py senden {args.id}`):")
        print(erlaubt[code])
        return
    protokoll(st, a, j, k, korrekturbild=korrekturbild, modell_angezeigt=args.modell, screenshot_zeit=args.screenshot,
              sichtmerkmale=args.sicht, qa_ergebnis="KL-ausschuss", qa_gruende=args.gruende,
              bemerkung="runde3; nicht heruntergeladen" + (f"; nach {j.get('korrektur_code')}" if korrekturbild else ""))
    st["konten"][k]["tech_folge"] = 0
    frei_machen(st, j)
    versuch_beenden(st, a, j, args.gruende)
    speichern(st)


def b_technisch(args) -> None:
    st, alle = stand(), auftraege_nach_id()
    j = laufender(st, args.id)
    a, k = alle[args.id], j["konto"]
    kd = st["konten"][k]
    protokoll(st, a, j, k, korrekturbild=j["status"] == "korrektur", qa_ergebnis="fehlschlag-technisch",
              qa_gruende=args.grund, bemerkung="runde3; zählt nicht als Versuch")
    kd["tech_folge"] = kd.get("tech_folge", 0) + 1
    frei_machen(st, j)
    if j["status"] == "korrektur":
        versuch_beenden(st, a, j, "Korrektur technisch gescheitert; erstes Bild war Ausschuss")
    else:
        j["tech"] += 1
        j["status"] = "zurueckgestellt" if j["tech"] >= MAX_TECHNISCH else "offen"
        if j["status"] == "zurueckgestellt":
            j["gruende"].append(f"{MAX_TECHNISCH} technische Fehlschläge")
            print(f"{args.id} ist zurückgestellt ({MAX_TECHNISCH} technische Fehlschläge).")
    if kd["tech_folge"] >= 2:
        bis = zeitpunkt(args.bis) if args.bis else jetzt() + dt.timedelta(minutes=30)
        kd.update(status="ruht", ruht_bis=iso(bis), grund="zwei technische Fehlschläge in Folge")
        print(f"{k} ruht bis {bis.strftime('%H:%M')} (zwei technische Fehlschläge in Folge).")
    speichern(st)
    print(f"Technischer Fehlschlag eingetragen. {args.id} kommt erneut dran (neuer Chat), wenn nicht zurückgestellt.")


def b_ablehnung(args) -> None:
    st, alle = stand(), auftraege_nach_id()
    j = laufender(st, args.id)
    a, k = alle[args.id], j["konto"]
    protokoll(st, a, j, k, qa_ergebnis="ablehnung", qa_gruende=args.wortlaut, bemerkung="runde3; inhaltliche Ablehnung")
    j["ablehnungen"] += 1
    frei_machen(st, j)
    if j["ablehnungen"] >= 2:
        j["status"] = "zurueckgestellt"
        j["gruende"].append(f"zweite inhaltliche Ablehnung: {args.wortlaut}")
        bis = jetzt() + dt.timedelta(minutes=15)
        st["konten"][k].update(status="ruht", ruht_bis=iso(bis), grund="zweite Ablehnung desselben Motivs")
        print(f"{args.id} zurückgestellt; {k} ruht bis {bis.strftime('%H:%M')}. Wortlaut in die Übergabe.")
    else:
        j["status"] = "offen"
        print(f"{args.id}: genau ein Neuversuch in neuem Chat mit demselben Einzeiler, ohne Umformulierung.")
    speichern(st)


def b_limit(args) -> None:
    st, alle = stand(), auftraege_nach_id()
    k = args.konto.upper()
    kd = konto(st, k)
    bis = zeitpunkt(args.bis) if args.bis else jetzt() + dt.timedelta(hours=5)
    if kd.get("auftrag"):
        j = st["jobs"][kd["auftrag"]]
        protokoll(st, alle[j["id"]], j, k, qa_ergebnis="limit", qa_gruende=args.wortlaut or "Limit",
                  bemerkung=f"runde3; Konto ruht bis {bis.strftime('%d.%m. %H:%M')}; Auftrag ohne Zählung zurück")
        if j["status"] in ("laeuft", "korrektur"):
            j.update(status="offen", korrigiert=False)
        frei_machen(st, j)
    kd.update(status="ruht", ruht_bis=iso(bis), grund=f"Limit: {args.wortlaut or ''}".strip())
    speichern(st)
    aktiv = [x for x in KONTEN if konto_status(st, x) in ("aktiv", "erneuert", "ungeprueft")]
    print(f"{k} ruht bis {bis.strftime('%d.%m. %H:%M')}.")
    if not aktiv:
        print("ALLE FÜNF KONTEN RUHEN: `lauf.py bericht`, Übergabe nach Abschnitt 9, dann anhalten.")


def b_zurueck(args) -> None:
    st = stand()
    j = laufender(st, args.id)
    if j["status"] == "korrektur":
        fehler("Korrektur läuft schon: Ergebnis mit `ausschuss` oder `bestanden` eintragen.")
    j.update(status="offen", gesendet=None)
    frei_machen(st, j)
    speichern(st)
    print(f"{args.id} ist wieder offen (ohne Zählung).")


def zaehlung(st: dict) -> dict:
    z = {}
    for j in st["jobs"].values():
        z.setdefault(j["status"], 0)
        z[j["status"]] += 1
    return z


def b_status(args) -> None:
    st, alle = stand(), auftraege_nach_id()
    z = zaehlung(st)
    print(f"Paket {st['paket']} Fassung {schlange().get('fassung', 1)} · begonnen {st['begonnen']} · Downloads {st['downloads']}")
    print("Aufträge: " + ", ".join(f"{v} {k}" for k, v in sorted(z.items())))
    for stufe in RANG:
        offen = [aid for aid, j in st["jobs"].items() if j["stufe"] == stufe and j["status"] == "offen"]
        if offen:
            offen.sort(key=lambda x: alle[x]["nr"])
            print(f"  offen {stufe}: {len(offen)} ({', '.join(offen[:12])}{' …' if len(offen) > 12 else ''})")
    if st.get("b_stopp"):
        print("  Stufe B: Klassenstopp (KL-5)")
    for k in KONTEN:
        kd = st["konten"][k]
        zusatz = ""
        if kd["status"] == "ruht":
            zusatz = f" bis {aus_iso(kd['ruht_bis']).strftime('%d.%m. %H:%M') if kd['ruht_bis'] else '?'} ({kd['grund']})"
        print(f"  {k}: {konto_status(st, k)}{zusatz}" + (f" · arbeitet an {kd['auftrag']}" if kd.get("auftrag") else ""))
    best = [f"{aid}→{j['datei']}" for aid, j in st["jobs"].items() if j["status"] == "bestanden"]
    if best:
        print("Bestanden: " + ", ".join(best))


def b_bericht(args) -> None:
    st, alle = stand(), auftraege_nach_id()
    z = zaehlung(st)
    t = jetzt()
    zeilen = [f"# Übergabe Runde 3 ({st['paket']}) · {t.strftime('%d.%m.%Y %H:%M')}", "",
              f"Begonnen {st['begonnen']}. Aufträge: " + ", ".join(f"{v} {k}" for k, v in sorted(z.items())) + ".", ""]
    zeilen += ["## Bestanden (Dateien in `lieferung/`)", "", "| Auftrag | Stufe | Datei | Versuch |", "|---|---|---|---|"]
    for aid, j in sorted(st["jobs"].items(), key=lambda x: alle[x[0]]["nr"]):
        if j["status"] == "bestanden":
            zeilen.append(f"| {aid} | {j['basis']} | {j['datei']} | {j['versuch']} |")
    zeilen += ["", "## Zurückgestellt", "", "| Auftrag | Stufe | Gründe |", "|---|---|---|"]
    for aid, j in sorted(st["jobs"].items(), key=lambda x: alle[x[0]]["nr"]):
        if j["status"] == "zurueckgestellt":
            zeilen.append(f"| {aid} | {j['basis']} | {' · '.join(j['gruende']).replace('|', '/')} |")
    offen = [aid for aid, j in sorted(st["jobs"].items(), key=lambda x: (RANG[x[1]["stufe"]], alle[x[0]]["nr"]))
             if j["status"] in ("offen", "laeuft", "korrektur")]
    zeilen += ["", f"## Offen ({len(offen)})", "", ", ".join(offen) or "keine", "", "## Konten", ""]
    for k in KONTEN:
        kd = st["konten"][k]
        bis = aus_iso(kd.get("ruht_bis"))
        zeilen.append(f"- {k}: {konto_status(st, k)}" + (f" bis {bis.strftime('%d.%m. %H:%M')}" if bis else "") +
                      (f" ({kd['grund']})" if kd.get("grund") else ""))
    if st.get("b_stopp"):
        zeilen += ["", "Stufe B: Klassenstopp nach zwei KL-5-Fehlschlägen."]
    zeilen += ["", "## Für CODE", "",
               "ZIP aus `lieferung/`, `protokoll-runde3.csv`, `bericht-runde3.md` und `stand.json` an CODE geben "
               "(Ordner-Verbindung oder Upload im Chat). Weiter geht es später mit `naechster KONTO`; der Stand bleibt."]
    BERICHT.write_text("\n".join(zeilen) + "\n", encoding="utf-8")
    print("\n".join(zeilen))
    print(f"\n→ geschrieben: {BERICHT}")


def main() -> None:
    p = argparse.ArgumentParser(description="Laufwerkzeug Runde 3 (BP-JSON-3)")
    sub = p.add_subparsers(dest="befehl", required=True)
    s = sub.add_parser("start"); s.add_argument("--downloads"); s.set_defaults(f=b_start)
    s = sub.add_parser("konto"); s.add_argument("konto"); s.add_argument("zustand", choices=["aktiv", "ruht"])
    s.add_argument("--bis"); s.add_argument("--grund"); s.set_defaults(f=b_konto)
    s = sub.add_parser("naechster"); s.add_argument("konto"); s.set_defaults(f=b_naechster)
    s = sub.add_parser("prompt"); s.add_argument("id"); s.set_defaults(f=b_prompt)
    s = sub.add_parser("karte"); s.add_argument("id"); s.set_defaults(f=b_karte)
    s = sub.add_parser("senden"); s.add_argument("id"); s.set_defaults(f=b_senden)
    for name, fn in (("bestanden", b_bestanden), ("ausschuss", b_ausschuss)):
        s = sub.add_parser(name); s.add_argument("id"); s.add_argument("--sicht"); s.add_argument("--modell")
        s.add_argument("--screenshot")
        if name == "bestanden":
            s.add_argument("--datei")
        else:
            s.add_argument("--gruende", required=True); s.add_argument("--korrektur")
        s.set_defaults(f=fn)
    s = sub.add_parser("technisch"); s.add_argument("id"); s.add_argument("--grund", required=True); s.add_argument("--bis")
    s.set_defaults(f=b_technisch)
    s = sub.add_parser("ablehnung"); s.add_argument("id"); s.add_argument("--wortlaut", required=True)
    s.set_defaults(f=b_ablehnung)
    s = sub.add_parser("limit"); s.add_argument("konto"); s.add_argument("--bis"); s.add_argument("--wortlaut")
    s.set_defaults(f=b_limit)
    s = sub.add_parser("zurueck"); s.add_argument("id"); s.set_defaults(f=b_zurueck)
    s = sub.add_parser("status"); s.set_defaults(f=b_status)
    s = sub.add_parser("bericht"); s.set_defaults(f=b_bericht)
    args = p.parse_args()
    args.f(args)


if __name__ == "__main__":
    main()
