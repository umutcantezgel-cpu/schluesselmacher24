"""Motivprüfung der Social-Posts (A-184): Pflichtfelder, Reizwörter, Motivphysik aus den Jury-Mustern."""
from __future__ import annotations

import re


KLASSEN = {"schluessel", "autoschluessel", "zylinder", "tuer", "schloss", "werkzeug", "elektronik", "fahrzeug", "gebaeude", "haende", "zweirad", "moebel"}
KAMERAS = {"makro", "nah", "halbnah", "weit", "draufsicht", "haende"}
MOTIV_TEXT = ["subject_main", "subject_details", "counts", "scene_location", "scene_details", "props_allowed", "props_forbidden",
              "camera_angle", "intent_en", "story_en", "focus_point_en"]
MOTIV_SPERR = re.compile(r"\b(sign|signs|signage|label|labels|logo|logos|poster|lettering|letters|text|word|words|number|numbers|digit|brand|branded|"
                         r"person|people|man|woman|men|women|child|children|technician|locksmith|customer|worker|face|faces|"
                         r"burglar|thief|crowbar|police|softbox|studio light|reflector|lamp stand|neon|hyperrealistic|8k|masterpiece|"
                         r"BMW|Mercedes|Audi|Volkswagen|Tesla|ABUS)\b", re.I)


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
    b += _motiv_jury2(m)
    return b


def _motiv_jury2(m: dict) -> list[str]:
    """Motivphysik aus den Mustern der Jury 2 (A-184)."""
    b = []
    kl = set(m.get("objektklassen", []))
    subj = " ".join([m.get("subject_main", "")] + list(m.get("subject_details", [])) + list(m.get("counts", [])))
    alles = " ".join(" ".join(v) if isinstance(v, list) else str(v) for k, v in m.items() if k in MOTIV_TEXT)
    szene = " ".join([m.get("scene_location", "")] + list(m.get("scene_details", [])))
    if (kl & {"zylinder", "schloss", "tuer"} or "cylinder" in alles) and re.search(r"round (?:keyway|key ?hole|key opening|opening|cutout|hole)", alles, re.I):
        b.append("motiv: Profilzylinder brauchen einen profilförmigen Ausschnitt („profile shaped opening“) und einen schmalen profilierten Kanal "
                 "(„narrow profiled keyway“), keine runde Öffnung")
    if "werkzeug" in kl and not re.search(r"machine|cutter|cutting|tool|pliers|screwdriver|vice|file\b|pick|wrench|drill|gauge|caliper", subj, re.I):
        b.append("motiv.objektklassen: „werkzeug“ nur, wenn Werkzeug oder Schlüsselfräse das Motiv ist (sonst zieht der Baustein eine Fräse ins Bild)")
    if "autoschluessel" in kl and not re.search(r"remote|smart key|folding|flip", subj, re.I):
        b.append("motiv.objektklassen: „autoschluessel“ verlangt einen Funk-Klapp- oder Smart-Key; für rein mechanische Schlüssel Klasse „schluessel“")
    if kl & {"schluessel", "autoschluessel"} and re.search(r"\b(?:key blanks?|blank keys?|uncut|blanks)\b", subj, re.I):
        b.append("motiv: Rohlinge widersprechen der Klasse „schluessel“ (Blatt mit klaren Einschnitten) und der Bildprüfung; gefräste Schlüssel zeigen")
    if m.get("kamera") == "draufsicht" and re.search(r"far out of focus|in the background|background wall|\bhorizon|wall behind", szene, re.I):
        b.append("motiv: Draufsicht hat keinen Hintergrund; nur die Auflagefläche bis zum Bildrand beschreiben")
    if m.get("aussen") and re.search(r"screw heads?|visible screws?|(?:escutcheon|rose|rosette|plate)[^.]{0,60}screw",
                                     re.sub(r"(?:no|without) (?:visible )?screws?[^.,]*", "", alles), re.I):
        b.append("motiv: Außenbeschläge ohne sichtbare Schrauben („no visible screws from outside“)")
    return b
