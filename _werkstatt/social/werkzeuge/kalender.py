"""Legt den Redaktionsplan an: je Tag drei Plätze, Serie nach Wochentag, Quelle aus dem geprüften Wissen.

Aufruf (aus dem Repo-Wurzelordner):  python3 -I _werkstatt/social/werkzeuge/kalender.py 2027-01-01 2027-03-31
Ausgabe: _werkstatt/social/plan/slots.json. Deterministisch: gleiche Eingaben ergeben denselben Plan.
Jede Quelle wird im Zeitraum höchstens einmal benutzt; erschöpfte Serien greifen auf ihre Ersatzserie zurück.
"""
from __future__ import annotations

import datetime as dt
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from dateutil.easter import easter

from gemeinsam import CONTENT, PLAN, lade, marke, schreibe

UHRZEIT = {1: "07:30", 2: "12:30", 3: "18:30"}
SAEULE = {1: "Wissen", 2: "Leistung und Lösung", 3: "Nähe und Vertrauen"}
# Serie je Platz und Wochentag (0 = Montag)
SERIEN = {
    1: ["ratgeber", "lexikon", "so-gehts", "auto-wissen", "sicher-wochenende", "lexikon", "mythos-fakt"],
    2: ["leistung", "branche", "leistung", "auto-leistung", "norm-erklaert", "leistung", "system-erklaert"],
    3: ["vertrauen", "region", "quiz", "saison", "region", "werkstatt", "gute-frage"],
}
ERSATZ = {
    "so-gehts": "ratgeber", "auto-wissen": "lexikon-fahrzeug", "sicher-wochenende": "lexikon-tuer",
    "mythos-fakt": "ratgeber", "branche": "ratgeber", "auto-leistung": "lexikon-fahrzeug",
    "norm-erklaert": "lexikon-brandschutz", "system-erklaert": "lexikon", "vertrauen": "lexikon-auftrag",
    "quiz": "lexikon", "saison": "ratgeber", "werkstatt": "lexikon", "gute-frage": "lexikon",
    "leistung": "ratgeber", "ratgeber": "lexikon", "region": "lexikon", "lexikon-fahrzeug": "lexikon",
    "lexikon-tuer": "lexikon", "lexikon-brandschutz": "lexikon", "lexikon-auftrag": "lexikon", "lexikon": "lexikon-alle",
}
KARUSSELL = {"ratgeber", "so-gehts", "mythos-fakt", "norm-erklaert", "system-erklaert", "auto-wissen", "branche"}
TEXTZONEN = ["oben", "unten", "oben", "links", "unten", "rechts", "oben"]


def q(datei: str, eid: str, titel: str, bereich: str) -> dict:
    return {"datei": f"content/{datei}", "id": eid, "titel": titel, "bereich": bereich}


def quellen() -> dict[str, list[dict]]:
    """Pools je Serie aus content/ (nur geprüfte, veröffentlichte Inhalte)."""
    rat = lade(CONTENT / "ratgeber-beitraege.json")["beitraege"]
    gui = lade(CONTENT / "guides.json")
    tut = [t for t in lade(CONTENT / "tutorials.json") if t.get("published", True)]
    lex = lade(CONTENT / "lexikon.json")
    srv = [s for s in lade(CONTENT / "service-pages.json") if s.get("active", True)]
    car = [c for c in lade(CONTENT / "car-key-services.json") if c.get("active", True)]
    nor = lade(CONTENT / "normen.json")
    bra = lade(CONTENT / "branchen.json")
    sys_ = lade(CONTENT / "systemerklaerungen.json")
    ver = lade(CONTENT / "ratgeber-vertiefung.json")

    texte = [("ratgeber-beitraege.json", r) for r in rat] + [("guides.json", g) for g in gui]
    auto = [q(d, x["id"], x["title"], x["topic"]) for d, x in texte if x["topic"] == "autoschluessel"]
    sicher = [q(d, x["id"], x["title"], x["topic"]) for d, x in texte if x["topic"] in {"sicherheitstechnik", "tuer-und-schliesstechnik"}]
    sonst = [q(d, x["id"], x["title"], x["topic"]) for d, x in texte if x["topic"] not in {"autoschluessel", "sicherheitstechnik", "tuer-und-schliesstechnik"}]
    lexq = lambda b: [q("lexikon.json", x["id"], x["begriff"], x["bereich"]) for x in lex if b(x["bereich"])]
    berater = lambda namen: [{"datei": f"content/berater/themen/{n}.md", "id": n, "titel": n, "bereich": "berater"} for n in namen]
    pools = {
        "ratgeber": sonst + sicher[len(sicher) // 2:],
        "mythos-fakt": sicher[: len(sicher) // 2] + sonst[::-1],
        "auto-wissen": auto + [q("tutorials.json", t["id"], t["title"], t["topic"]) for t in tut if t["topic"] == "autoschluessel"],
        "sicher-wochenende": sicher,
        "so-gehts": [q("tutorials.json", t["id"], t["title"], t["topic"]) for t in tut if t["topic"] != "autoschluessel"]
        + [q("ratgeber-vertiefung.json", k, k, "vertiefung") for k in ver if not k.startswith("_")],
        "lexikon": lexq(lambda b: b in {"zylinder-und-schluessel", "schliessanlage", "elektronik", "schloss-und-tuer"}),
        "lexikon-fahrzeug": lexq(lambda b: b == "fahrzeug"),
        "lexikon-alle": lexq(lambda b: True),
        "lexikon-tuer": lexq(lambda b: b == "schloss-und-tuer"),
        "lexikon-brandschutz": lexq(lambda b: b == "flucht-und-brandschutz"),
        "lexikon-auftrag": lexq(lambda b: b == "auftrag"),
        "leistung": [{"datei": l["quelle"].split(":")[0], "id": l["slug"], "titel": l["name"], "bereich": "leistung-schmiede", "zeile": l["quelle"]} for l in marke().get("leistungen", [])]
        + [q("service-pages.json", s["id"], s["title"], s.get("area", "")) for s in srv]
        + berater(["schluessel-nach-code", "schluessel-nach-vorlage", "schliessanlagen", "elektronische-zutrittsloesungen", "gleichschliessende-zylinder", "zylinder-messen"]),
        "auto-leistung": [q("car-key-services.json", c["id"], c["label"], "autoschluessel") for c in car]
        + berater(["autoschluessel-leistungen", "autoschluessel", "zweirad-und-kleinfahrzeuge", "e-scooter-und-seniorenmobile", "fahrradschluessel"]),
        "branche": [q("branchen.json", b["slug"], b["name"], "branche") for b in bra]
        + berater(["zutritt-branchen", "zutritt-branchen-gewerbe", "zutritt-branchen-behoerden"]),
        "norm-erklaert": [q("normen.json", n["id"], n["kennung"], n.get("thema", "")) for n in nor],
        "system-erklaert": [q("systemerklaerungen.json", f"{k}/{x['id']}", x.get("label") or x.get("title"), k) for k, v in sys_.items() for x in v],
        "vertrauen": berater(["berechtigungsnachweis", "vor-ort-und-termin", "notoeffnung-und-service", "sicherheitscheck",
                              "standort-und-einsatzgebiet", "bestellen-und-versand", "schluessel-einschicken", "herstellerartikel-auf-anfrage"]),
        "quiz": lexq(lambda b: b in {"zylinder-und-schluessel", "fahrzeug", "schloss-und-tuer"})[::-1],
        "werkstatt": lexq(lambda b: b == "zylinder-und-schluessel")[1::2],
        "gute-frage": berater(["selbst-gemacht", "schliessart-und-gefahrenfunktion", "zylinder-messen", "schluessel-einschicken",
                               "bks-pz88", "abus-magtec", "gleichschliessende-konfigurator", "schliessanlagen-konfigurator", "zutritt-konfigurator"]),
        "saison": [],
        "region": [{"datei": o["quelle"].split(":")[0], "id": o["slug"], "titel": o["name"], "bereich": "region"} for o in marke().get("orte", [])],
    }
    return pools


def anlaesse(jahr: int) -> dict[dt.date, dict]:
    """Feste Anlässe; nur Aufhänger, nie Behauptung über Öffnungszeiten oder Erreichbarkeit."""
    o = easter(jahr)
    return {
        dt.date(jahr, 1, 1): {"platz": 1, "anlass": "Neujahr", "quelle_bevorzugt": "zweitschluessel-auto"},
        o - dt.timedelta(days=48): {"platz": 3, "anlass": "Rosenmontag", "quelle_bevorzugt": "schluessel-verloren-wohnung"},
        dt.date(jahr, 2, 14): {"platz": 3, "anlass": "Valentinstag", "quelle_bevorzugt": "gleichschliessend-haus-und-garage"},
        dt.date(jahr, 3, 20): {"platz": 3, "anlass": "Frühlingsanfang", "quelle_bevorzugt": "wohnungstuer-nachruesten"},
        o - dt.timedelta(days=1): {"platz": 1, "anlass": "Zeitumstellung in der kommenden Nacht", "quelle_bevorzugt": "zeitprofile-und-berechtigungsgruppen"},
        o: {"platz": 3, "anlass": "Ostersonntag", "quelle_bevorzugt": None},
    }


def saison(tag: dt.date) -> str:
    if tag.month in (12, 1, 2):
        return "winter"
    if tag.month == 3 and tag.day < 20:
        return "spaetwinter"
    return "fruehling" if tag.month in (3, 4, 5) else ("sommer" if tag.month in (6, 7, 8) else "herbst")


def main(von: str, bis: str) -> int:
    start, ende = dt.date.fromisoformat(von), dt.date.fromisoformat(bis)
    pools, benutzt, slots = quellen(), set(), []
    alle = {e["id"]: e for v in pools.values() for e in v}
    feste = anlaesse(start.year)
    kuerzel = marke()["kuerzel"]
    vorbehalten = {(alle[a["quelle_bevorzugt"]]["datei"], a["quelle_bevorzugt"]) for a in feste.values() if a["quelle_bevorzugt"] in alle}
    benutzt |= vorbehalten

    def ziehe(serie: str) -> tuple[str, dict]:
        s = serie
        while True:
            for e in pools.get(s, []):
                schluessel = (e["datei"], e["id"])
                if schluessel not in benutzt:
                    benutzt.add(schluessel)
                    return s, e
            s = ERSATZ[s]

    tag, n = start, 0
    while tag <= ende:
        for platz in (1, 2, 3):
            serie = SERIEN[platz][tag.weekday()]
            anlass = feste.get(tag) if feste.get(tag, {}).get("platz") == platz else None
            if anlass and anlass["quelle_bevorzugt"] in alle:
                e = alle[anlass["quelle_bevorzugt"]]
                genutzt = "anlass"
            elif anlass and anlass["quelle_bevorzugt"] is None:
                genutzt, e = serie, {"datei": "", "id": "gruss", "titel": anlass["anlass"], "bereich": "anlass"}
            else:
                genutzt, e = ziehe("ratgeber" if serie == "saison" else serie)
            slots.append({
                "id": f"{kuerzel}-{tag:%y%m%d}-{platz}",
                "datum": tag.isoformat(), "wochentag": ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"][tag.weekday()],
                "platz": platz, "uhrzeit": UHRZEIT[platz], "saeule": SAEULE[platz],
                "serie": serie, "serie_genutzt": genutzt, "anlass": anlass["anlass"] if anlass else None,
                "format": "karussell" if genutzt in KARUSSELL else "einzelbild",
                "quelle": e, "saison": saison(tag), "textzone": TEXTZONEN[(n + platz) % len(TEXTZONEN)],
            })
            n += 1
        tag += dt.timedelta(days=1)
    schreibe(PLAN / "slots.json", {"von": von, "bis": bis, "anzahl": len(slots), "slots": slots})
    ersatz = sum(1 for s in slots if s["serie"] != s["serie_genutzt"] and s["serie"] != "saison")
    print(f"{len(slots)} Plätze, {ersatz} über Ersatzserie, {len(benutzt)} Quellen")
    return 0


if __name__ == "__main__":
    sys.exit(main(*sys.argv[1:3]))
