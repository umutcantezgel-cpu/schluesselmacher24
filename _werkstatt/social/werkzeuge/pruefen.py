"""Prüfer für Posts und Gemini-Prompts. Jede Regel hat eine Quelle (LEITSTAND, Markenprofil, Bildläufe 4 bis 9).

prüfe_post(post, slot, quelltext) -> Liste von Befunden (leer = bestanden)
prüfe_prompt(text) -> Liste von Befunden
"""
from __future__ import annotations

import json
import re

from pruefen_motiv import MOTIV_TEXT, prüfe_motiv

GRENZEN = {  # Zeichen: (min, max)
    "headline": (8, 42), "unterzeile": (10, 90), "story_text": (5, 70),
    "caption_instagram": (350, 1500), "caption_facebook": (200, 800),
    "caption_linkedin": (500, 1700), "caption_google": (120, 700), "alt_text": (40, 220),
}
SPERR = [  # (Muster, Grund)
    (r"24\s*/\s*7|24\s*h\b|24\s*Stunden|rund um die Uhr|Tag und Nacht|\bnachts\b|Feiertag|Wochenende erreichbar|jederzeit erreichbar", "Erreichbarkeit nur nach Freigabe (A-183 Punkt 7, R9)"),
    (r"\bNotdienst|Notruf|Notfall-?Hotline", "Notdienst-Aussage erst nach Freigabe der Erreichbarkeit"),
    (r"€|\bEuro\b|\bEUR\b|kostenlos|gratis|günstig|billig|Rabatt|Angebot gilt|Preis ab|\bab \d", "keine Preise und Preiswerbung (R9)"),
    (r"[Gg]arantie|garantiert|zerstörungsfrei|beschädigungsfrei|in \d+ Minuten|sofort da|schnellste|Blitz", "keine Versprechen (services.ts:8)"),
    (r"zertifiziert|TÜV|Testsieger|ausgezeichnet|Auszeichnung|Nummer 1|Marktführer|ADAC|VdS-anerkannt", "keine Auszeichnungen ohne Beleg (R4, R5)"),
    (r"Kunden sagen|Kundenstimme|Bewertung|Sterne|Rezension|zufriedene Kunden|\d+ Kunden|Jahre Erfahrung", "keine Bewertungen oder erfundenen Zahlen (R4, R5)"),
    (r"MS Schlüsseldienst|schluesseldienst-wetzlar\.de", "Name oder Adresse nicht verwenden (host.test.ts)"),
    (r"nahtlos|innovativ|revolutionär|einzigartig|unschlagbar|Rundum-sorglos", "Floskel"),
    (r"ärgerlich|Haben Sie Fragen|Fragen zu Ihre[rm]\b|lohnt sich|Vertrauen entsteht|Sie möchten wissen|unserem Lexikon|Lexikon unserer",
     "Floskel oder unbelegte Selbstaussage (Jury A-184)"),
    (r"Hier (?:steht|in einfachen Worten|die Einordnung)|Der Begriff dahinter|was der Begriff im Alltag bedeutet|heißt das:|"
     r"ist [^.\n]{0,30}ein Thema\b|Für [^.\n]{0,40}(?:Hausverwaltungen|Betriebe|Planer)[^.\n]{0,20}(?:heißt|bedeutet) das",
     "Meta-Einstieg oder unbelegte Relevanzaussage; mit dem nützlichsten Quellsatz beginnen (Jury 2 A-184)"),
    (r"\blaut (?:Wikipedia|OpenStreetMap|OSM|Denkmalliste|DenkXweb|Nominatim|Infobox|Quelle|Stadtbroschüre)",
     "Quellenhinweis gehört in belege, nicht in den Post (SCHREIBEN.md)"),
    (r"für Sie da\b|für Sie unterwegs|sind wir (?:für Sie )?unterwegs", "weiche Erreichbarkeitszusage; nur der Wortlaut der FAKTEN (R9, Jury 2 A-184)"),
    (r"!{2,}|\?{2,}", "keine Zeichenketten aus Ausrufe- oder Fragezeichen"),
    (r"https?://|www\.|\.de\b|#\w", "Adressen und Hashtags setzt der Baukasten, nicht der Text"),
    (r"\b0\d{3,4}[ /-]?\d{4,}|\+49", "Telefonnummern setzt der Baukasten"),
    (r"Einbrecher|Diebe|Kriminelle|Angst|gefährlich|Horror|Albtraum", "keine Angstmache"),
    (r"(?:beraten|Beratung|Fragen|beantworten|erklären|für Sie da)[^.!?\n]{0,80}\bLaden\b|\bLaden\b[^.!?\n]{0,80}(?:beraten|Beratung|beantworten|erklären|für Sie da)",
     "Laden und Zeiten stehen schon in der Kontaktzeile des Baukastens; kein Werbesatz zum Laden"),
    (r"(?m)(?:^|(?<=[.!?] ))(?:Nachweis[^:\n]{0,40}|Festpreis[^:\n]{0,80}|Einzugsgebiet|Öffnungszeiten Laden|KI-Hinweis|Onlineshop|"
     r"Mehraufwand|Nummer speichern|Name|Laden|Datum): ", "Etikett aus den FAKTEN nicht in den Text übernehmen"),
    (r"letzte Woche|neulich|\bgestern\b|\bvorgestern\b|ein(e)? Kund(e|in) (kam|rief|stand|hatte)|uns(ere)? Kund(e|in) aus", "keine erfundenen Erlebnisse (R4)"),
]
MARKEN = ["ABUS", "BKS", "BASI", "Burg-Wächter", "DOM", "EVVA", "KABA", "dormakaba", "CES", "Winkhaus", "IKON", "ASSA", "Abloy",
          "Gretsch", "Hörmann", "Pz88", "PZ88", "MAGTEC", "Volkswagen", "VW", "BMW", "Mercedes", "Audi", "Opel", "Ford", "Toyota", "Skoda",
          "Seat", "Renault", "Peugeot", "Hyundai", "Kia", "Tesla", "Fiat", "Citroën", "Nissan", "Mazda", "Honda", "Volvo", "Porsche"]
NACHWEIS = re.compile(r"Nachweis|Berechtigung|berechtigt|Ausweis|Fahrzeugschein|Sicherungskarte|Vollmacht|Eigentümer", re.I)
BRAUCHT_NACHWEIS = re.compile(r"nachmach|anfertig|Kopie|nach Code|nach Vorlage|Türöffnung|Autoöffnung|Fahrzeugöffnung|öffnen wir|"
                              r"Ersatzschlüssel|Zweitschlüssel|nachbestell|Schlüssel verloren|programmier|Autoschlüssel", re.I)

ZAHLWORT = {"zwei": "2", "drei": "3", "vier": "4", "fünf": "5", "sechs": "6", "sieben": "7", "acht": "8", "neun": "9",
            "zehn": "10", "elf": "11", "zwölf": "12"}
NUR_MIT_QUELLE = ["eindeutig"]  # Schlussfolgerungen, die sich aus dem Muster verbreitet haben (Jury A-184)
FESTPREIS_FREMD = re.compile(r"Tresor|Zylinder|Schließanlage|Autoschlüssel|Gehäuse|Schlüssel nach|Kopie|nachmach")
NACHWEIS_FAKTEN = ["Für einen Fahrzeugschlüssel zeigen Sie", "Bei geschützten Profilen fragen wir", "Liegen Ausweis und Papiere in der Wohnung",
                   "Bei der Autoöffnung weisen Sie sich", "Bei einer Öffnung weisen Sie sich", "Sie bestätigen, dass Sie berechtigt sind"]
BELEG_STOPP = {"wetzlar", "schlüssel", "schmiede", "unser", "unsere", "ihren", "ihrer", "einen", "einem", "einer", "werden", "wird",
               "nicht", "durch", "diese", "dieser", "dieses", "sowie", "oder", "und", "mit", "für", "auch", "dann", "wenn"}
WEBFUNKTION = re.compile(r"Konfigurator|Artikelseite|Schaltfläche|auf unserer (?:Web)?[Ss]eite|auf unserer Website|"
                         r"Anfrage (?:starten|stellen|senden)|(?:[Ff]ür die|[Üü]ber die|[Ii]n der|[Mm]it der) Anfrage\b|"
                         r"Projekt erfassen|Sicherheitscheck|Begleitschein|Warenkorb")
ONLINE = {"schluessel-nach-code", "schluessel-nach-vorlage", "gleichschliessende-zylinder"}
SHOPSATZ = "Hinter SCHLÜSSELMACHER24 steht"
SHOPBEZUG = re.compile(r"bestell|Artikel|Warenkorb|Konfigurator|Begleitschein|Versand|im Onlineshop|nach Code|nach Vorlage")
# Ein Angebot im Kanaltext macht den Post zum Schlüsselweg (R13); das Thema allein steht in Titel, Headline, Unterzeile
ANGEBOT = re.compile(r"fertigen wir|wir fertigen|anfertigen lassen|nachmachen lassen|bestellen Sie|öffnen wir|wir öffnen|"
                     r"Schlüssel nach (?:Code|Vorlage)|nachbestell", re.I)
OEFFNUNG_THEMA = re.compile(r"öffn|Tresor|Wertschutz|Safe|zugefallen|ausgesperrt", re.I)
FAHRZEUG_THEMA = re.compile(r"\bauto(?!mat)|fahrzeug|motorrad|roller|moped|mofa|kfz|funkschl|wegfahrsperre|scooter|smart.?key|pkw", re.I)
SEITE_OBJEKT = {"oben": r"(?:lower|bottom) half", "unten": r"(?:upper|top) half", "links": r"right half", "rechts": r"left half"}
RUECKBEZUG = re.compile(r"(?:^|\n\n|: )(Dafür|Dazu|Danach|Dieser|Diese|Dieses|Deshalb|Dort|Damit|Davon)\b")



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
    # Schlüsselweg (R13): Thema des Posts oder ein Angebot im Text, nicht schon ein Wort im Quelltext (Jury 2 A-184)
    thema = " ".join([slot["quelle"]["titel"], slot["quelle"].get("id", ""), texte["headline"], texte["unterzeile"]])
    braucht = post.get("berechtigung_noetig") or BRAUCHT_NACHWEIS.search(thema) or ANGEBOT.search(alles)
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
    b += _nachweis_passend(alles, " ".join([thema, texte["slides"], texte["caption_instagram"][:300]]), slot)
    b += _jury2(post, texte, alles, slot, quelltext, erlaubt)
    zone = slot.get("textzone")
    motiv = post.get("motiv") or {}
    lage = " ".join([motiv.get("camera_angle", ""), motiv.get("subject_main", "")])
    if zone in SEITE_OBJEKT and not re.search(SEITE_OBJEKT[zone], motiv.get("camera_angle", ""), re.I):
        b.append(f"motiv.camera_angle: Objekthälfte nennen („{SEITE_OBJEKT[zone].replace('(?:', '').replace(')', '').replace('|', ' oder ')}“), "
                 f"die {zone} liegende Hälfte bleibt für den Text ruhig")
    if re.search(r"\b(?:upper|lower|left|right|top|bottom)(?: two)? thirds?\b|\btwo thirds\b", motiv.get("camera_angle", ""), re.I):
        b.append("motiv.camera_angle: Bildhälften statt Drittel (der Text nimmt etwa die halbe Fläche ein)")
    if zone in ("links", "rechts") and re.search(r"\b(?:centre|center|middle)\b[^.]{0,30}\bframe\b|fills the (?:centre|center|middle)", lage, re.I):
        b.append(f"motiv.camera_angle: Hauptobjekt in der Bildmitte, die Textzone liegt aber {zone}; Objekt in die Gegenhälfte setzen")
    b += prüfe_motiv(motiv)
    return b


def _thema_fahrzeug(thema: str, slot: dict) -> bool:
    q = slot["quelle"]
    return q.get("bereich", "") in ("autoschluessel", "fahrzeug") or bool(FAHRZEUG_THEMA.search(" ".join([thema, q.get("datei", "")])))


def _nachweis_passend(alles: str, thema: str, slot: dict) -> list[str]:
    """Der Nachweis-Satz passt zum Thema (Regel 4 in SCHREIBEN.md, Jury 1 und 2 A-184)."""
    b = []
    fahrzeug = _thema_fahrzeug(thema, slot)
    if "Bei einer Öffnung weisen Sie sich" in alles and not OEFFNUNG_THEMA.search(thema):
        b.append("Öffnungs-Nachweis nur in Posts über eine Öffnung (Tresor und andere); hier streichen oder passenden Nachweis wählen (R13)")
    if "Für einen Fahrzeugschlüssel zeigen Sie" in alles and (not fahrzeug or slot["quelle"]["titel"] == "Autoöffnung"):
        b.append("Fahrzeugschlüssel-Satz passt nicht zum Thema; bei Autoöffnung „Nachweis Autoöffnung“, sonst den Nachweis des Themas (R13)")
    if "Bei geschützten Profilen fragen wir" in alles and fahrzeug and not re.search(r"Haus|Wohnung|Zylinder|Schließanlage", thema):
        b.append("Profil-Satz (Sicherungskarte) gehört zu Haus- und Zylinderschlüsseln; im Fahrzeug-Post nur der Fahrzeugschlüssel-Satz (R13)")
    return b


def _saetze(text: str) -> list[str]:
    return [_norm(x) for x in re.split(r"(?<=[.!?])\s+|\n+", text) if len(x.strip()) >= 30]


def _jury2(post: dict, texte: dict, alles: str, slot: dict, quelltext: str, erlaubt: str) -> list[str]:
    """Harte Regeln aus den Mustern der Jury 2 (A-184)."""
    b = []
    bereich = slot["quelle"].get("bereich", "")
    if SHOPSATZ in alles and bereich not in ONLINE and not SHOPBEZUG.search(re.sub(SHOPSATZ + r"[^.\n]*\.?", "", alles)):
        b.append("Shop-Satz „Hinter SCHLÜSSELMACHER24 steht …“ nur bei Artikeln oder Funktionen des Onlineshops; sonst streichen und aus der QUELLE füllen")
    if "mit demselben Schlüssel" in alles and "zusammen gefertigt" in quelltext and "zusammen gefertigt" not in alles:
        b.append("Vorbehalt der Quelle fehlt: „Wichtig ist, dass alle zusammen gefertigt werden.“ direkt anschließen")
    for feld, text in texte.items():
        if "drei Fotos" in text and "Anfertigung möglich" in quelltext and "Anfertigung möglich" not in text:
            b.append(f"{feld}: „drei Fotos“ nur mit dem Vorbehalt der Quelle („… prüfen, ob eine Anfertigung möglich ist“)")
        saetze = _saetze(text)
        doppelt = {x for x in saetze if saetze.count(x) > 1}
        for x in doppelt:
            b.append(f"{feld}: Satz doppelt: „{x[:60]}“")
    for m in re.finditer(r"\b(zweit|dritt|viert|fünft|sechst)e[nrs]?\b", alles, re.I):
        stamm = m.group(1).lower()
        if not re.search(rf"\b{stamm}e", erlaubt, re.I):
            b.append(f"Ordnungszahl „{m.group(0)}“ steht nicht in der Quelle (R4)")
    for m in re.finditer(r"\b((?i:zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|elf|zwölf))\s+([A-ZÄÖÜ][a-zäöüß]{2,})", alles):
        w, wort = m.group(1).lower(), m.group(2)[:5]
        if not re.search(rf"\b(?:{w}|{ZAHLWORT[w]})\s+(?:[a-zäöüß-]+\s+)?{wort}", erlaubt, re.I):
            b.append(f"„{m.group(0)}“ ist selbst gezählt, die Quelle nennt diese Menge so nicht (R4)")
    return b

def hinweise(post: dict, slot: dict) -> list[str]:
    """Weiche Hinweise aus der Jury A-184: kein Befund, aber jeder Treffer wird am Thema geprüft."""
    h: list[str] = []
    texte = _texte(post)
    alles = "\n".join(texte.values())
    bereich, titel = slot["quelle"].get("bereich", ""), slot["quelle"].get("titel", "")
    vor_ort = bereich in ("leistung-schmiede", "region")
    if "Mehraufwand wird vor Ort abgesprochen" in alles and bereich != "leistung-schmiede":
        h.append("Mehraufwand-Satz nur bei Leistungen beim Kunden (Öffnung, Zylindertausch, Montage); bei Versand, Shop, Artikeln, Wissen streichen")
    if re.search(r"von Wetzlar aus|Einzugsgebiet|in den Nachbarkreisen", alles) and not vor_ort:
        h.append("Einzugsgebiet-Satz nur in der Serie region oder bei Leistungen beim Kunden; sonst streichen")
    if WEBFUNKTION.search(alles) and not re.search(r"SCHLÜSSELMACHER24|schluesselmacher24|Onlineshop", alles):
        h.append("Website-Funktion genannt: sie gehört zu schluesselmacher24.de; „im Onlineshop SCHLÜSSELMACHER24“ nennen oder den Aufruf streichen")
    if "Bei geschützten Profilen fragen wir" in alles and "Sie bestätigen, dass Sie berechtigt sind" in alles:
        h.append("Zwei Nachweise übereinander: nur einen nach Regel 4 (Profil-Satz bei Anlage oder Sicherungskarte, „Schlüssel anfertigen“ "
                 "nur bei Anfertigung nach Code oder Vorlage für ein bestehendes Schloss)")
    if "für dieses Schloss Schlüssel anfertigen" in alles and re.search(r"Karte|Transponder|Chip|PIN|Code-?Zutritt|App|Zutritt", texte["headline"] + texte["unterzeile"] + titel):
        h.append("Zutrittsmedien haben keinen eigenen FAKTEN-Satz; bei reinen Erklärposts ohne Bestellung den Nachweis streichen (Inhaberfrage)")
    for m in RUECKBEZUG.finditer(alles):
        h.append(f"Rückbezug „{m.group(1)}“ am Absatz- oder Doppelpunktanfang: Bezug wie in der Quelle direkt davor oder ausschreiben")
    if "Gesamtanlage" in alles:
        h.append("Gesamtanlage: Aufzählung gegen den Quellsatz vergleichen (nichts kürzen, Zusätze wie Straßen mitnehmen)")
    motiv = post.get("motiv") or {}
    mtext = " ".join(" ".join(v) if isinstance(v, list) else str(v) for k, v in motiv.items() if k in MOTIV_TEXT)
    if re.search(r"\bbit\b", mtext) and re.search(r"cylinder|profile", mtext, re.I):
        h.append("Motiv: bei Zylinder- und Profilschlüsseln „blade“ statt „bit“ (bit nur für Bartschlüssel)")
    if re.search(r"chip (?:is )?visible|visible inside|inside (?:its|the) head|two hinges|underneath the cover|door[^.]{0,40}lying flat|lying flat[^.]{0,40}door|folded on", mtext, re.I):
        h.append("Motiv: verdeckte oder unmögliche Teile prüfen (eingebaute Teile sind nicht sichtbar, Makro zeigt ein Objekt)")
    if re.search(r"half cylinder", mtext, re.I) and not re.search(r"inner end|cam (?:is )?(?:hidden|not visible)", mtext, re.I):
        h.append("Motiv Halbzylinder: Schließbart sitzt am inneren Ende gegenüber dem Kanal („the cam sits at the inner end, opposite the keyway“) oder unsichtbar")
    return h


def _norm(s: str) -> str:
    return re.sub(r"\s+", " ", s.replace("\u2060", "").replace("\u00ad", "")).strip().lower()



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
