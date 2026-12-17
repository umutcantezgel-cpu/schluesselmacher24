"""Werkzeug für die Texter: zeigt je Platz Auftrag, Quelle und Fakten und prüft den fertigen Post.

  python3 -I werkzeuge/schreibhilfe.py zeige SW-270101-2
  python3 -I werkzeuge/schreibhilfe.py pruefe SW-270101-2      # liest texte/SW-270101-2.json
  python3 -I werkzeuge/schreibhilfe.py liste SW-270101-1 SW-270106-2   # offene Plätze eines Loses
  python3 -I werkzeuge/schreibhilfe.py alle                     # prüft alle vorhandenen Texte
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gemeinsam import PLAN, SOCIAL, lade, marke  # noqa: E402
import prompt_json  # noqa: E402
import pruefen  # noqa: E402
import quelltext  # noqa: E402

TEXTE = SOCIAL / "texte"
SERIEN = {
    "ratgeber": "Ratgeber: ein praktisches Problem und die Lösung aus der Quelle, in klaren Schritten.",
    "lexikon": "Lexikon: ein Fachbegriff in einfachen Worten; was er im Alltag bedeutet, nur aus der Quelle.",
    "so-gehts": "So geht's: Schritt für Schritt aus der Quelle; jede Folie ein Schritt.",
    "auto-wissen": "Auto-Wissen: Wissen rund um Autoschlüssel aus der Quelle; Ausweis und Fahrzeugschein nennen.",
    "sicher-wochenende": "Sicher ins Wochenende: ein konkreter Sicherheitstipp für Haus oder Wohnung aus der Quelle.",
    "mythos-fakt": "Mythos oder Fakt: eine Annahme, die die Quelle richtigstellt; gibt die Quelle keinen Irrtum her, als „Gut zu wissen“.",
    "leistung": "Leistung: was wir tun, wie der Ablauf ist, was Sie mitbringen; ohne Preise, Zeiten oder Versprechen.",
    "auto-leistung": "Auto-Leistung: eine Leistung rund um Autoschlüssel; Ablauf und Nachweis aus der Quelle.",
    "branche": "Branche: wofür diese Branche Schließtechnik braucht und worauf es ankommt, laut Quelle.",
    "norm-erklaert": "Norm erklärt: was die Norm regelt und was das für Käufer bedeutet, nur aus der Quelle.",
    "system-erklaert": "System erklärt: wie ein Schließ- oder Zutrittssystem funktioniert und für wen es passt, laut Quelle.",
    "vertrauen": "Vertrauen: wie wir arbeiten (Festpreis vorab am Telefon, Mehraufwand nur mit Einverständnis, Nachweis) am Thema der Quelle.",
    "region": "Region: ein Ort aus unserem Einzugsgebiet mit belegter Ortskunde (Stadtteile, Lage, Besonderheiten); keine Anfahrtszeiten.",
    "quiz": "Quiz: eine Frage zum Thema der Quelle; die Auflösung steht als letzter Absatz im Bildtext und beginnt mit „Auflösung:“.",
    "saison": "Saison: Thema der Quelle mit Bezug zur Jahreszeit des Datums.",
    "werkstatt": "Werkstatt: Blick auf die Arbeit am Thema der Quelle (Fertigung, Werkzeug, Sorgfalt); keine erfundenen Erlebnisse.",
    "gute-frage": "Gute Frage: eine typische Frage zum Thema und die Antwort aus der Quelle.",
}
ANLASS = "Anlass {a}: ein kurzer Bezug zum Anlass am Anfang, danach der Inhalt aus der Quelle. Keine Feiertags- oder Öffnungsversprechen."


def slots() -> dict[str, dict]:
    daten = lade(PLAN / "slots.json")
    return {s["id"]: s for s in (daten["slots"] if isinstance(daten, dict) else daten)}


FAKTEN = [("Name", "name"), ("Laden", "laden"), ("Öffnungszeiten Laden", "oeffnungszeiten_laden"), ("Einzugsgebiet", "einzugsgebiet"),
          ("Festpreis (nur Türöffnung, Autoöffnung, Sicherheitstechnik, Einbruchschutz)", "festpreis"),
          ("Mehraufwand", "mehraufwand"), ("Nummer speichern", "nummer_speichern"), ("Nachweis Fahrzeugschlüssel (Auto, Motorrad)", "berechtigung_fahrzeug"),
          ("Nachweis geschützte Profile (Haus- und Zylinderschlüssel)", "berechtigung_profil"),
          ("Nachweis Türöffnung", "berechtigung_tuer"), ("Nachweis Autoöffnung", "berechtigung_auto"),
          ("Nachweis Öffnung allgemein (Tresor und andere Öffnungen)", "berechtigung_oeffnung"),
          ("Nachweis Schlüssel anfertigen", "berechtigung_schluessel"), ("KI-Hinweis", "ki_hinweis")]


def fakten_text(slot: dict) -> str:
    f = marke()["fakten"]
    teile = [f"{label}: {f[k]['wert']}" for label, k in FAKTEN]
    teile.append(f"Onlineshop: {f['onlineshop']['satz']}")
    teile.append(f"Datum: {slot['datum'].replace('-', ' ')}")
    return "\n".join(teile)


KAMERA_FOLGE = ["nah", "draufsicht", "makro", "halbnah", "haende", "nah", "weit"]
REGION_SZENEN = [
    "a narrow cobbled lane with closely built half timbered houses seen from street level, no doorway close up",
    "the bank of the river Lahn with a footpath, bare willows and a small stone bridge far away",
    "a quiet residential street of post war family houses with front gardens and garden gates",
    "a modern apartment building entrance with a glass door and a blank intercom panel",
    "a wooden farmhouse courtyard gate in a village with a cobbled yard behind it",
    "a view over the rooftops of a small hillside town on a misty morning",
    "a family house with a garage door and a side door beside it",
    "an old stone wall with a narrow wooden door at the edge of a village",
    "a row of new terraced houses with identical front doors and small porches",
    "a village street with a stone fountain trough and bare lime trees",
]
AEHNLICH_NAH, AEHNLICH_WEIT, FENSTER = 0.45, 0.6, 15
STOPP = {"with", "that", "this", "from", "into", "their", "there", "which", "only", "each", "sits", "lies", "stands", "visible",
         "slightly", "small", "above", "below", "left", "right", "side", "front", "back", "winter", "spring", "frame", "image"}


def bildvorschlag(sid: str) -> str:
    ids = list(slots())
    i, s = ids.index(sid), slots()[sid]
    if s["serie_genutzt"] == "region":
        n = sum(1 for x in ids[:i] if slots()[x]["serie_genutzt"] == "region")
        return f"Szene (Vorschlag, Region): {REGION_SZENEN[n % len(REGION_SZENEN)]}"
    return f"Kamera (Vorschlag): {KAMERA_FOLGE[i % len(KAMERA_FOLGE)]}; Motiv und Umgebung anders als in den Mustern und den Nachbarplätzen"


def _woerter(post: dict) -> set[str]:
    m = post.get("motiv") or {}
    teile = [m.get("subject_main", ""), m.get("scene_location", "")] + list(m.get("subject_details", [])) + list(m.get("scene_details", []))
    return {w for w in re.findall(r"[a-z]+", " ".join(teile).lower()) if len(w) > 3 and w not in STOPP}


MUSTER = {"SW-270101-2", "SW-270101-3"}


def aehnlichkeit(sid: str, post: dict) -> list[str]:
    if sid in MUSTER:
        return []
    ids = list(slots())
    i, eigen, b = ids.index(sid), _woerter(post), []
    for j, anderer in enumerate(ids):
        datei = TEXTE / f"{anderer}.json"
        if anderer == sid or not datei.exists():
            continue
        try:
            w = _woerter(json.loads(datei.read_text(encoding="utf-8")))
        except json.JSONDecodeError:
            continue
        wert = len(eigen & w) / max(1, len(eigen | w))
        grenze = AEHNLICH_NAH if abs(i - j) <= FENSTER else AEHNLICH_WEIT
        if wert > grenze:
            b.append(f"Motiv zu ähnlich wie {anderer} ({wert:.2f}): anderes Objekt, andere Umgebung oder andere Kamera wählen")
    return b


def auftrag(slot: dict) -> str:
    if slot["quelle"]["id"] == "gruss":
        return f"Gruß zu {slot['anlass']}: nur ein kurzer, warmer Gruß des Betriebs, keine Sachaussage, keine Belege nötig."
    serie = slot["serie_genutzt"]
    if serie == "anlass":
        return ANLASS.format(a=slot["anlass"])
    basis = serie.split("-")[0] if serie.startswith("lexikon") else serie
    return SERIEN.get(serie) or SERIEN.get(basis) or SERIEN["lexikon"]


def zeige(sid: str) -> None:
    s = slots()[sid]
    print(f"PLATZ {sid} · {s['wochentag']} {s['datum']} {s['uhrzeit']} · Säule: {s['saeule']} · Format: {s['format']} · Saison: {s['saison']} · Textzone im Bild: {s['textzone']}")
    print(f"AUFTRAG: {auftrag(s)}")
    print(f"BILD: {bildvorschlag(sid)}")
    print(f"THEMA: {s['quelle']['titel']} ({s['quelle']['datei']})")
    print("\n--- QUELLE (nur hieraus Sachaussagen; Zitate in belege wörtlich von hier) ---")
    print(quelltext.hole(s["quelle"]) if s["quelle"]["id"] != "gruss" else "(keine Quelle, nur Gruß)")
    print("\n--- FAKTEN DES BETRIEBS (dürfen immer genutzt werden) ---")
    print(fakten_text(s))


def pruefe(sid: str, still: bool = False) -> list[str]:
    s = slots()[sid]
    datei = TEXTE / f"{sid}.json"
    if not datei.exists():
        return [f"{datei} fehlt"]
    try:
        post = json.loads(datei.read_text(encoding="utf-8"))
    except json.JSONDecodeError as e:
        return [f"JSON ungültig: {e}"]
    q = quelltext.hole(s["quelle"]) if s["quelle"]["id"] != "gruss" else ""
    b = pruefen.prüfe_post(post, s, q, fakten_text(s))
    if s["quelle"]["id"] == "gruss":
        b = [x for x in b if x != "belege fehlen"]
    b += aehnlichkeit(sid, post)
    if post.get("id") != sid:
        b.append(f"id muss {sid} sein")
    if not any(x.startswith("motiv.") for x in b):
        try:
            b += pruefen.prüfe_prompt(prompt_json.text(prompt_json.baue(s, post["motiv"], marke())))
        except (KeyError, TypeError) as e:
            b.append(f"Motiv unvollständig für den Prompt: {e}")
    if not still:
        print("OK" if not b else "\n".join(f"- {x}" for x in b))
        for x in hinweise_zu(sid):
            print(f"Hinweis: {x}")
    return b


def hinweise_zu(sid: str) -> list[str]:
    datei = TEXTE / f"{sid}.json"
    try:
        return pruefen.hinweise(json.loads(datei.read_text(encoding="utf-8")), slots()[sid])
    except (OSError, json.JSONDecodeError, KeyError):
        return []


def main(argv: list[str]) -> int:
    if len(argv) >= 2 and argv[0] == "zeige":
        for sid in argv[1:]:
            zeige(sid)
        return 0
    if len(argv) >= 2 and argv[0] == "pruefe":
        ergebnisse = []
        for sid in argv[1:]:
            if len(argv) > 2:
                print(f"== {sid}")
            ergebnisse.append(pruefe(sid))
        return 1 if any(ergebnisse) else 0
    if len(argv) == 3 and argv[0] == "liste":
        ids = list(slots())
        von, bis = ids.index(argv[1]), ids.index(argv[2])
        offen = [sid for sid in ids[von:bis + 1] if pruefe(sid, still=True)]
        print("Noch zu schreiben oder zu bessern:", " ".join(offen) if offen else "keine")
        return 0
    if argv[:1] == ["alle"]:
        fehler = {sid: b for sid in slots() if (TEXTE / f"{sid}.json").exists() and (b := pruefe(sid, still=True))}
        vorhanden = sum(1 for sid in slots() if (TEXTE / f"{sid}.json").exists())
        for sid, b in fehler.items():
            print(sid, "·", "; ".join(b[:4]))
        print(f"{vorhanden} Texte, {vorhanden - len(fehler)} ohne Befund, {len(fehler)} mit Befund, {len(slots()) - vorhanden} fehlen")
        mit_hinweis = {sid: h for sid in slots() if (h := hinweise_zu(sid))}
        print(f"{len(mit_hinweis)} Texte mit weichem Hinweis (`hinweise` listet sie)")
        return 1 if fehler else 0
    if argv[:1] == ["hinweise"]:
        for sid in slots():
            for x in hinweise_zu(sid):
                print(sid, "·", x)
        return 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
