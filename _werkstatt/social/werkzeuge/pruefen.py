"""Prüfer für Posts und Gemini-Prompts. Jede Regel hat eine Quelle (LEITSTAND, Markenprofil, Bildläufe 4 bis 9).

prüfe_post(post, slot, quelltext) -> Liste von Befunden (leer = bestanden)
prüfe_prompt(text) -> Liste von Befunden
"""
from __future__ import annotations

import json
import re

GRENZEN = {  # Zeichen: (min, max)
    "headline": (8, 42), "unterzeile": (10, 90), "story_text": (5, 70),
    "caption_instagram": (350, 1500), "caption_facebook": (200, 800),
    "caption_linkedin": (500, 1700), "caption_google": (120, 700), "alt_text": (40, 220),
}
SPERR = [  # (Muster, Grund)
    (r"24\s*/\s*7|24\s*h\b|24\s*Stunden|rund um die Uhr|Tag und Nacht|nachts|Feiertag|Wochenende erreichbar|jederzeit erreichbar", "Erreichbarkeit nur nach Freigabe (A-183 Punkt 7, R9)"),
    (r"\bNotdienst|Notruf|Notfall-?Hotline", "Notdienst-Aussage erst nach Freigabe der Erreichbarkeit"),
    (r"€|\bEuro\b|\bEUR\b|kostenlos|gratis|günstig|billig|Rabatt|Angebot gilt|Preis ab|\bab \d", "keine Preise und Preiswerbung (R9)"),
    (r"[Gg]arantie|garantiert|zerstörungsfrei|beschädigungsfrei|in \d+ Minuten|sofort da|schnellste|Blitz", "keine Versprechen (services.ts:8)"),
    (r"zertifiziert|TÜV|Testsieger|ausgezeichnet|Auszeichnung|Nummer 1|Marktführer|ADAC|VdS-anerkannt", "keine Auszeichnungen ohne Beleg (R4, R5)"),
    (r"Kunden sagen|Kundenstimme|Bewertung|Sterne|Rezension|zufriedene Kunden|\d+ Kunden|Jahre Erfahrung", "keine Bewertungen oder erfundenen Zahlen (R4, R5)"),
    (r"MS Schlüsseldienst|schluesseldienst-wetzlar\.de", "Name oder Adresse nicht verwenden (host.test.ts)"),
    (r"nahtlos|innovativ|revolutionär|einzigartig|unschlagbar|Rundum-sorglos", "Floskel"),
    (r"ärgerlich|Haben Sie Fragen|Fragen zu Ihre[rm]\b|lohnt sich|Vertrauen entsteht|Sie möchten wissen|unserem Lexikon|Lexikon unserer",
     "Floskel oder unbelegte Selbstaussage (Jury A-184)"),
    (r"!{2,}|\?{2,}", "keine Zeichenketten aus Ausrufe- oder Fragezeichen"),
    (r"https?://|www\.|\.de\b|#\w", "Adressen und Hashtags setzt der Baukasten, nicht der Text"),
    (r"\b0\d{3,4}[ /-]?\d{4,}|\+49", "Telefonnummern setzt der Baukasten"),
    (r"Einbrecher|Diebe|Kriminelle|Angst|gefährlich|Horror|Albtraum", "keine Angstmache"),
    (r"(?:beraten|Beratung|Fragen|beantworten|erklären|für Sie da)[^.!?\n]{0,80}\bLaden\b|\bLaden\b[^.!?\n]{0,80}(?:beraten|Beratung|beantworten|erklären|für Sie da)",
     "Laden und Zeiten stehen schon in der Kontaktzeile des Baukastens; kein Werbesatz zum Laden"),
    (r"(?m)(?:^|(?<=[.!?] ))(?:Nachweis[^:\n]{0,40}|Festpreis[^:\n]{0,80}|Einzugsgebiet|Öffnungszeiten Laden|KI-Hinweis|Onlineshop|"
     r"Mehraufwand|Nummer speichern|Name|Laden|Datum): ", "Etikett aus den FAKTEN nicht in den Text übernehmen"),
    (r"letzte Woche|neulich|gestern|vorgestern|ein(e)? Kund(e|in) (kam|rief|stand|hatte)|uns(ere)? Kund(e|in) aus", "keine erfundenen Erlebnisse (R4)"),
]
MARKEN = ["ABUS", "BKS", "BASI", "Burg-Wächter", "DOM", "EVVA", "KABA", "dormakaba", "CES", "Winkhaus", "IKON", "ASSA", "Abloy",
          "Gretsch", "Hörmann", "Pz88", "PZ88", "MAGTEC", "Volkswagen", "VW", "BMW", "Mercedes", "Audi", "Opel", "Ford", "Toyota", "Skoda",
          "Seat", "Renault", "Peugeot", "Hyundai", "Kia", "Tesla", "Fiat", "Citroën", "Nissan", "Mazda", "Honda", "Volvo", "Porsche"]
NACHWEIS = re.compile(r"Nachweis|Berechtigung|berechtigt|Ausweis|Fahrzeugschein|Sicherungskarte|Vollmacht|Eigentümer", re.I)
BRAUCHT_NACHWEIS = re.compile(r"nachmach|anfertig|Kopie|nach Code|nach Vorlage|Türöffnung|Autoöffnung|Fahrzeugöffnung|öffnen wir|"
                              r"Ersatzschlüssel|Zweitschlüssel|nachbestell|Schlüssel verloren|Transponder|programmier|Autoschlüssel", re.I)

ZAHLWORT = {"zwei": "2", "drei": "3", "vier": "4", "fünf": "5", "sechs": "6", "sieben": "7", "acht": "8", "neun": "9",
            "zehn": "10", "elf": "11", "zwölf": "12"}
NUR_MIT_QUELLE = ["eindeutig"]  # Schlussfolgerungen, die sich aus dem Muster verbreitet haben (Jury A-184)
FESTPREIS_FREMD = re.compile(r"Tresor|Zylinder|Schließanlage|Autoschlüssel|Gehäuse|Schlüssel nach|Kopie|nachmach")
NACHWEIS_FAKTEN = ["Für einen Fahrzeugschlüssel zeigen Sie", "Bei geschützten Profilen fragen wir", "Liegen Ausweis und Papiere in der Wohnung",
                   "Bei der Autoöffnung weisen Sie sich", "Bei einer Öffnung weisen Sie sich", "Sie bestätigen, dass Sie berechtigt sind"]
BELEG_STOPP = {"wetzlar", "schlüssel", "schmiede", "unser", "unsere", "ihren", "ihrer", "einen", "einem", "einer", "werden", "wird",
               "nicht", "durch", "diese", "dieser", "dieses", "sowie", "oder", "und", "mit", "für", "auch", "dann", "wenn"}
WEBFUNKTION = re.compile(r"Konfigurator|Artikelseite|Schaltfläche|auf unserer (?:Web)?[Ss]eite|auf unserer Website|"
                         r"Anfrage (?:starten|stellen|senden)|Projekt erfassen|Sicherheitscheck|Begleitschein|Warenkorb")


KLASSEN = {"schluessel", "autoschluessel", "zylinder", "tuer", "schloss", "werkzeug", "elektronik", "fahrzeug", "gebaeude", "haende", "zweirad", "moebel"}
KAMERAS = {"makro", "nah", "halbnah", "weit", "draufsicht", "haende"}
MOTIV_TEXT = ["subject_main", "subject_details", "counts", "scene_location", "scene_details", "props_allowed", "props_forbidden",
              "camera_angle", "intent_en", "story_en", "focus_point_en"]
MOTIV_SPERR = re.compile(r"\b(sign|signs|signage|label|labels|logo|logos|poster|lettering|letters|text|word|words|number|numbers|digit|brand|branded|"
                         r"person|people|man|woman|men|women|child|children|technician|locksmith|customer|worker|face|faces|"
                         r"burglar|thief|crowbar|police|softbox|studio light|reflector|lamp stand|neon|hyperrealistic|8k|masterpiece|"
                         r"BMW|Mercedes|Audi|Volkswagen|Tesla|ABUS)\b", re.I)


def _texte(post: dict) -> dict[str, str]:
    t = {k: post.get(k, "") or "" for k in GRENZEN}
    t["slides"] = "\n".join(f"{s.get('titel', '')}\n{s.get('text', '')}" for s in post.get("slides", []))
    return t


def prüfe_post(post: dict, slot: dict, quelltext: str, fakten_text: str) -> list[str]:
    b: list[str] = []
    texte = _texte(post)
    for feld, (mn, mx) in GRENZEN.items():
        n = len(texte[feld].strip())
        if not mn <= n <= mx:
            b.append(f"{feld}: {n} Zeichen, erlaubt {mn} bis {mx}")
    alles = "\n".join(texte.values())
    for muster, grund in SPERR:
        for m in re.finditer(muster, alles):
            b.append(f"Sperre „{m.group(0)}“: {grund}")
    erlaubt = quelltext + "\n" + fakten_text
    for m in re.finditer(r"\d+(?:[.,]\d+)?", alles):
        if m.group(0) not in erlaubt:
            b.append(f"Zahl „{m.group(0)}“ steht nicht in der Quelle (R4)")
    for marke in MARKEN:
        if re.search(rf"\b{re.escape(marke)}\b", alles) and not re.search(rf"\b{re.escape(marke)}\b", quelltext):
            b.append(f"Marke „{marke}“ nicht in der Quelle (R12)")
    braucht = post.get("berechtigung_noetig") or BRAUCHT_NACHWEIS.search(
        " ".join([slot["quelle"]["titel"], slot["quelle"].get("bereich", ""), quelltext[:800], texte["headline"], texte["unterzeile"]]))
    if braucht:
        for feld in ("caption_instagram", "caption_facebook"):
            if not NACHWEIS.search(texte[feld]):
                b.append(f"{feld}: Berechtigungsnachweis fehlt (R13)")
    if slot["format"] == "karussell" and not 3 <= len(post.get("slides", [])) <= 5:
        b.append("Karussell braucht 3 bis 5 Folien")
    for i, s in enumerate(post.get("slides", []), 1):
        if len(s.get("titel", "")) > 40 or len(s.get("text", "")) > 200:
            b.append(f"Folie {i}: Titel höchstens 40, Text höchstens 200 Zeichen")
    tags = post.get("hashtags_thema", [])
    if not 2 <= len(tags) <= 4 or not all(re.fullmatch(r"[A-Za-zÄÖÜäöüß0-9]{3,30}", t) for t in tags):
        b.append("hashtags_thema: 2 bis 4 Wörter ohne #, nur Buchstaben und Ziffern")
    for t in tags:
        if any(re.search(rf"{re.escape(m)}", t, re.I) for m in MARKEN if len(m) > 3) or re.search(r"24|Notdienst|MS", t):
            b.append(f"hashtags_thema: „{t}“ nicht erlaubt")
    if not post.get("belege"):
        b.append("belege fehlen")
    for bel in post.get("belege", []):
        zitat = (bel.get("zitat") or "").strip()
        if zitat and _norm(zitat) not in _norm(erlaubt):
            b.append(f"Beleg nicht wörtlich in der Quelle: „{zitat[:60]}“")
    for satz in re.findall(r"[^.!?\n]*Festpreis[^.!?\n]*", alles):
        if FESTPREIS_FREMD.search(satz):
            b.append(f"Festpreis nur bei Türöffnung, Autoöffnung, Sicherheitstechnik, Einbruchschutz: „{satz.strip()[:70]}“ (R9)")
    for m in re.finditer(r"\b(zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf)\b", alles, re.I):
        w = m.group(1).lower()
        if not re.search(rf"\b{w}\b", erlaubt, re.I) and not re.search(rf"\b{ZAHLWORT[w]}\b", erlaubt):
            b.append(f"Zahlwort „{m.group(1)}“ steht nicht in der Quelle (R4)")
    for w in NUR_MIT_QUELLE:
        if re.search(w, alles, re.I) and not re.search(w, quelltext, re.I):
            b.append(f"„{w}“ ist eine Schlussfolgerung ohne Quelle (R4)")
    for i, s in enumerate(post.get("slides", []), 1):
        if len((s.get("titel") or "").strip()) < 3 or len((s.get("text") or "").strip()) < 20:
            b.append(f"Folie {i}: Titel und Text dürfen nicht leer sein (Text mindestens 20 Zeichen)")
    if any(n in alles for n in NACHWEIS_FAKTEN) and not post.get("berechtigung_noetig"):
        b.append("berechtigung_noetig auf true setzen: der Text nennt einen Nachweis (R13)")
    norm_alles = _norm(alles)
    for bel in post.get("belege", []):
        worte = {w for w in re.findall(r"[a-zäöüß-]{5,}", _norm(bel.get("zitat") or "")) if w not in BELEG_STOPP}
        if worte and not any(w in norm_alles for w in worte):
            b.append(f"Beleg ohne passende Aussage im Text: „{(bel.get('zitat') or '')[:50]}“")
    zone = slot.get("textzone")
    motiv = post.get("motiv") or {}
    lage = " ".join([motiv.get("camera_angle", ""), motiv.get("subject_main", "")])
    if zone in ("links", "rechts") and re.search(r"\b(?:centre|center|middle)\b[^.]{0,30}\bframe\b|fills the (?:centre|center|middle)", lage, re.I):
        b.append(f"motiv.camera_angle: Hauptobjekt in der Bildmitte, die Textzone liegt aber {zone}; Objekt in die Gegenhälfte setzen")
    b += prüfe_motiv(motiv)
    return b


def hinweise(post: dict, slot: dict) -> list[str]:
    """Weiche Hinweise aus der Jury A-184: kein Befund, aber jeder Treffer wird am Thema geprüft."""
    h: list[str] = []
    texte = _texte(post)
    alles = "\n".join(texte.values())
    bereich, titel = slot["quelle"].get("bereich", ""), slot["quelle"].get("titel", "")
    vor_ort = bereich in ("leistung-schmiede", "region")
    fahrzeug = bereich in ("autoschluessel", "fahrzeug") or re.search(r"Auto|Fahrzeug|Motorrad|Roller|Moped", titel + texte["headline"])
    if "Mehraufwand wird vor Ort abgesprochen" in alles and bereich != "leistung-schmiede":
        h.append("Mehraufwand-Satz nur bei Leistungen beim Kunden (Öffnung, Zylindertausch, Montage); bei Versand, Shop, Artikeln, Wissen streichen")
    if re.search(r"von Wetzlar aus|Einzugsgebiet|in den Nachbarkreisen", alles) and not vor_ort:
        h.append("Einzugsgebiet-Satz nur in der Serie region oder bei Leistungen beim Kunden; sonst streichen")
    if WEBFUNKTION.search(alles) and not re.search(r"SCHLÜSSELMACHER24|schluesselmacher24|Onlineshop", alles):
        h.append("Website-Funktion genannt: sie gehört zu schluesselmacher24.de; „im Onlineshop SCHLÜSSELMACHER24“ nennen oder den Aufruf streichen")
    if "Bei geschützten Profilen fragen wir" in alles and fahrzeug:
        h.append("Profil-Satz (Sicherungskarte) gehört zu Hausschlüsseln; im Fahrzeug-Post nur der Fahrzeugschlüssel-Satz")
    if "Für einen Fahrzeugschlüssel zeigen Sie" in alles and (titel == "Autoöffnung" or not fahrzeug):
        h.append("Fahrzeugschlüssel-Satz passt nicht zum Thema; bei Autoöffnung „Nachweis Autoöffnung“, bei Haus- und Zylinderschlüsseln „Schlüssel anfertigen“")
    motiv = post.get("motiv") or {}
    mtext = " ".join(" ".join(v) if isinstance(v, list) else str(v) for k, v in motiv.items() if k in MOTIV_TEXT)
    if re.search(r"\bbit\b", mtext) and re.search(r"cylinder|profile", mtext, re.I):
        h.append("Motiv: bei Zylinder- und Profilschlüsseln „blade“ statt „bit“ (bit nur für Bartschlüssel)")
    if re.search(r"chip (?:is )?visible|visible inside|inside (?:its|the) head|two hinges|underneath the cover|door[^.]{0,40}lying flat|lying flat[^.]{0,40}door|folded on", mtext, re.I):
        h.append("Motiv: verdeckte oder unmögliche Teile prüfen (eingebaute Teile sind nicht sichtbar, Makro zeigt ein Objekt)")
    return h


def _norm(s: str) -> str:
    return re.sub(r"\s+", " ", s.replace("\u2060", "").replace("\u00ad", "")).strip().lower()


def prüfe_motiv(m: dict) -> list[str]:
    b = []
    for feld in ("subject_main", "subject_details", "counts", "scene_location", "scene_details", "objektklassen", "kamera", "camera_angle", "pruefen_de"):
        if not m.get(feld):
            b.append(f"motiv.{feld} fehlt")
    if not set(m.get("objektklassen", [])) <= KLASSEN:
        b.append(f"motiv.objektklassen unbekannt: {sorted(set(m.get('objektklassen', [])) - KLASSEN)}")
    if m.get("kamera") not in KAMERAS:
        b.append(f"motiv.kamera unbekannt: {m.get('kamera')}")
    if not 4 <= len(m.get("subject_details", [])) <= 8:
        b.append("motiv.subject_details: 4 bis 8 Sätze")
    if not 3 <= len(m.get("scene_details", [])) <= 6:
        b.append("motiv.scene_details: 3 bis 6 Sätze")
    if not 1 <= len(m.get("counts", [])) <= 4 or not all(c.lower().startswith("exactly") for c in m.get("counts", [])):
        b.append("motiv.counts: 1 bis 4 Angaben, jede beginnt mit exactly")
    for feld in MOTIV_TEXT:
        wert = m.get(feld)
        text = " ".join(wert) if isinstance(wert, list) else (wert or "")
        if not text:
            continue
        if not text.isascii():
            b.append(f"motiv.{feld}: nur ASCII")
        if re.search(r"\d", text):
            b.append(f"motiv.{feld}: Zahlen ausschreiben, keine Ziffern")
        if '"' in text or "'" in text and re.search(r"'[A-Za-z ]+'", text):
            b.append(f"motiv.{feld}: keine Anführungszeichen")
        for w in MOTIV_SPERR.finditer(text):
            if feld != "props_forbidden":
                b.append(f"motiv.{feld}: Reizwort „{w.group(0)}“")
    if re.search(r"\bhands?\b", " ".join(m.get("subject_details", []) + [m.get("subject_main", "")]), re.I) and not m.get("haende"):
        b.append("motiv: Hände genannt, aber haende=false")
    return b


def prüfe_prompt(text: str, zmin: int = 300, zmax: int = 750) -> list[str]:
    b = []
    n = text.count("\n")
    if not zmin <= n <= zmax:
        b.append(f"Prompt hat {n} Zeilen, erlaubt {zmin} bis {zmax}")
    if not text.isascii():
        b.append("Prompt nicht ASCII")
    kopf, _, rumpf = text.partition("\n")
    if not kopf.startswith("Generate exactly one photograph"):
        b.append("Präfixsatz fehlt")
    try:
        json.loads(rumpf)
    except json.JSONDecodeError as e:
        b.append(f"JSON ungültig: {e}")
    if re.search(r"\bSW-\d{6}", text):
        b.append("Kennung im Prompt (Gemini könnte sie ins Bild schreiben)")
    return b
