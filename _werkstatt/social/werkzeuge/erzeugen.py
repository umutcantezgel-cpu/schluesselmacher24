"""Erzeugt aus Kalender und geprüften Texten die Gemini-Prompts, die Lose für Chrome und den Veröffentlichungsplan.

  python3 -I werkzeuge/erzeugen.py

Ausgabe: p/<ID>.txt (Präfix + JSON, 300 bis 750 Zeilen), p/<ID>-zeile.txt (dasselbe in einer Zeile),
lose/L01.md … (je 30 Plätze), plan/plan-2027-q1.json und .csv (fertige Bildtexte je Kanal).
Nur Plätze ohne Prüfbefund kommen hinein; fehlende stehen im Los als „noch offen“.
"""
from __future__ import annotations

import csv
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from gemeinsam import LOSE, PLAN, PROMPTS, ROH, marke, schreibe  # noqa: E402
import prompt_json  # noqa: E402
import pruefen  # noqa: E402
import schreibhilfe as H  # noqa: E402

LOS_GROESSE = 30
ONLINE = {"schluessel-nach-code", "schluessel-nach-vorlage", "gleichschliessende-zylinder"}
BASIS_IG = ["SchlüsselSchmiedeWetzlar", "Wetzlar", "Schlüsseldienst", "LahnDill"]
JAHRESZEIT = {"winter": "Winter", "spaetwinter": "Spätwinter", "fruehling": "Frühling"}
ZONE = {"oben": "oben", "unten": "unten", "links": "links", "rechts": "rechts"}


def korrektur(motiv: dict) -> str:
    k = ["SCHRIFT", "PERSON" if not motiv.get("haende") else "HAND", "AUFLAGE", "RUHE", "RAND"]
    if {"autoschluessel", "elektronik"} & set(motiv["objektklassen"]):
        k.insert(1, "TASTEN")
    if "tuer" in motiv["objektklassen"]:
        k.append("DRUECKER")
    return ", ".join(k)


def tag(wort: str) -> str:
    return "#" + "".join(t[:1].upper() + t[1:] for t in wort.replace("-", " ").split())


def abschluss(slot: dict, kanal: str, post: dict | None = None) -> str:
    f = marke()["fakten"]
    zeilen = []
    titel = slot["quelle"]["titel"]
    if slot["quelle"]["bereich"] == "leistung-schmiede" and titel in f["festpreis"]["gilt_fuer"]:
        zeilen.append(f["festpreis"]["wert"])
    if kanal == "google":
        zeilen.append(f"Telefon {f['telefon']['wert']} · {f['laden']['wert']} · {f['oeffnungszeiten_laden']['wert']}")
        return "\n\n".join(zeilen)
    zeilen.append(f"{f['name']['wert']} · {f['laden']['wert']} · {f['oeffnungszeiten_laden']['wert']}\n"
                  f"Telefon {f['telefon']['wert']} · {f['web_anzeige']['wert']}")
    if slot["quelle"]["bereich"] in ONLINE:
        zeilen.append(f"Online bestellen: {f['onlineshop']['web']}")
    elif post and re.search(r"SCHLÜSSELMACHER24|Onlineshop", post.get(f"caption_{kanal}", "")):
        zeilen.append(f"Onlineshop: {f['onlineshop']['web']}")
    zeilen.append(f"Bild: {f['ki_hinweis']['wert']}")
    return "\n\n".join(zeilen)


def hashtags(slot: dict, post: dict, kanal: str) -> list[str]:
    thema = [tag(t) for t in post["hashtags_thema"]]
    ort = [tag(slot["quelle"]["titel"])] if slot["quelle"]["bereich"] == "region" else []
    if kanal == "instagram":
        liste = [tag(t) for t in BASIS_IG] + ort + thema
        return list(dict.fromkeys(liste))[:8]
    if kanal == "facebook":
        return list(dict.fromkeys(["#SchlüsselSchmiedeWetzlar", "#Wetzlar"] + ort[:1] + thema[:1]))
    if kanal == "linkedin":
        return list(dict.fromkeys(thema[:2] + ["#Wetzlar"]))
    return []


def fertig(slot: dict, post: dict, kanal: str) -> str:
    text = post[f"caption_{kanal}"].strip()
    teile = [text, abschluss(slot, kanal, post)]
    tags = hashtags(slot, post, kanal)
    if tags:
        teile.append(" ".join(tags))
    return "\n\n".join(teile)


def bilder(sid: str, slot: dict, post: dict) -> dict:
    b = {"feed": f"bilder/{sid}/feed.jpg", "story": f"bilder/{sid}/story.jpg", "google": f"bilder/{sid}/google.jpg"}
    if slot["format"] == "karussell":
        b["folien"] = [f"bilder/{sid}/folie-{i}.jpg" for i in range(1, len(post["slides"]) + 3)]
        b["karussell_pdf"] = f"bilder/{sid}/karussell.pdf"
    return b


VORAB = [
    (re.compile(r"§|Bauordnung|\bMBO\b|\bASR\b|Arbeitsstätten|\bBGB\b|\bWEG\b|Wohnungseigentum|Mietrecht|Gesetz|Verordnung|"
                r"Richtlinie|Haftung|haftet|verpflichtet|vorgeschrieben"), "Rechtsaussage: vor Veröffentlichung prüfen (R10)"),
    (re.compile(r"Schaltfläche|Konfigurator|auf unserer (?:Web)?[Ss]eite|im Ratgeber|Begleitschein|Projekt erfassen|im Shop"),
     "Verweis auf eine Funktion der Webseite (Konfigurator, Begleitschein, Shop): vor Veröffentlichung prüfen, ob sie live ist und welche Seite gemeint ist"),
]


def vorab_pruefen(post: dict) -> list[str]:
    alles = "\n".join([post.get("headline", ""), post.get("unterzeile", ""), post.get("caption_instagram", ""),
                        post.get("caption_facebook", ""), post.get("caption_linkedin", ""), post.get("caption_google", "")]
                       + [f"{s.get('titel', '')} {s.get('text', '')}" for s in post.get("slides", [])])
    return [grund for muster, grund in VORAB if muster.search(alles)]


def los_kopf(n: int, von: int, bis: int, offen: int) -> list[str]:
    kopf = [f"# Los L{n:02d} · Nr. {von} bis {bis}", "",
            "Gehört zu START-CHROME.md im selben Ordner (Regeln, Prüfen, Korrektursätze, Protokoll).",
            f"Prompt je Zeile: `{ROH}/p/` + ID + `.txt` (scheitert das Einfügen: `-zeile.txt`).", ""]
    if offen:
        kopf += [f"Noch offen (Text in Arbeit, überspringen): {offen} Zeilen sind mit „offen“ markiert.", ""]
    return kopf + ["| Nr | ID | Jahreszeit | Ruhige Seite | Hände | Motiv | Besonders prüfen | Korrektur |",
                   "|---|---|---|---|---|---|---|---|"]


def main() -> int:
    alle = H.slots()
    PROMPTS.mkdir(parents=True, exist_ok=True)
    plan, offen, zeilen_info = [], [], []
    lose: dict[int, list[str]] = {}
    for nr, (sid, slot) in enumerate(alle.items(), 1):
        los = (nr - 1) // LOS_GROESSE + 1
        befunde = H.pruefe(sid, still=True)
        if befunde:
            offen.append((sid, befunde))
            lose.setdefault(los, []).append(f"| {nr} | {sid} | – | – | – | offen | – | – |")
            continue
        post = json.loads((H.TEXTE / f"{sid}.json").read_text(encoding="utf-8"))
        m = post["motiv"]
        text = prompt_json.text(prompt_json.baue(slot, m, marke()))
        assert not pruefen.prüfe_prompt(text), sid
        (PROMPTS / f"{sid}.txt").write_text(text, encoding="utf-8")
        kopf, _, rumpf = text.partition("\n")
        (PROMPTS / f"{sid}-zeile.txt").write_text(kopf + " " + json.dumps(json.loads(rumpf), ensure_ascii=True, separators=(",", ":")) + "\n", encoding="utf-8")
        zeilen_info.append(prompt_json.zeilen(text))
        motiv_kurz = m["subject_main"] if len(m["subject_main"]) <= 110 else m["subject_main"][:107].rsplit(" ", 1)[0] + " …"
        lose.setdefault(los, []).append(
            f"| {nr} | {sid} | {JAHRESZEIT[slot['saison']]} | {ZONE[slot['textzone']]} | {'ja' if m.get('haende') else 'nein'} | {motiv_kurz} | {m['pruefen_de']} | {korrektur(m)} |")
        plan.append({
            "nr": nr, "id": sid, "datum": slot["datum"], "wochentag": slot["wochentag"], "uhrzeit": slot["uhrzeit"],
            "saeule": slot["saeule"], "serie": slot["serie_genutzt"], "anlass": slot["anlass"], "format": slot["format"],
            "headline": post["headline"], "unterzeile": post["unterzeile"], "slides": post["slides"],
            "story_text": post["story_text"], "alt_text": post["alt_text"],
            "text": {k: fertig(slot, post, k) for k in ("instagram", "facebook", "linkedin", "google")},
            "bilder": bilder(sid, slot, post), "textzone": slot["textzone"],
            "quelle": slot["quelle"], "belege": post["belege"], "prompt": f"p/{sid}.txt",
            "vorab_pruefen": vorab_pruefen(post),
        })
    for n, reihen in sorted(lose.items()):
        von, bis = (n - 1) * LOS_GROESSE + 1, min(n * LOS_GROESSE, len(alle))
        inhalt = los_kopf(n, von, bis, sum(1 for r in reihen if "| offen |" in r)) + reihen
        (LOSE / f"L{n:02d}.md").parent.mkdir(parents=True, exist_ok=True)
        (LOSE / f"L{n:02d}.md").write_text("\n".join(inhalt) + "\n", encoding="utf-8")
    schreibe(PLAN / "plan-2027-q1.json", {"stand": "A-184", "posts": plan, "offen": [s for s, _ in offen]})
    with (PLAN / "plan-2027-q1.csv").open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, delimiter=";")
        w.writerow(["nr", "id", "datum", "wochentag", "uhrzeit", "saeule", "serie", "format", "headline", "unterzeile",
                    "instagram", "facebook", "linkedin", "google", "story_text", "alt_text", "bild_feed", "bild_story",
                    "bild_google", "karussell_pdf", "quelle", "vorab_pruefen"])
        for p in plan:
            w.writerow([p["nr"], p["id"], p["datum"], p["wochentag"], p["uhrzeit"], p["saeule"], p["serie"], p["format"],
                        p["headline"], p["unterzeile"], p["text"]["instagram"], p["text"]["facebook"], p["text"]["linkedin"],
                        p["text"]["google"], p["story_text"], p["alt_text"], p["bilder"]["feed"], p["bilder"]["story"],
                        p["bilder"]["google"], p["bilder"].get("karussell_pdf", ""), p["quelle"]["datei"],
                        " | ".join(p["vorab_pruefen"])])
    if zeilen_info:
        print(f"{len(plan)} Prompts (Zeilen {min(zeilen_info)} bis {max(zeilen_info)}), {len(offen)} offen, {len(lose)} Lose, "
              f"{sum(1 for p in plan if p['vorab_pruefen'])} mit Hinweis vor Veröffentlichung")
    for sid, b in offen[:10]:
        print("offen", sid, "·", "; ".join(b[:3]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
