"""Baut aus Plan-Eintrag und Motiv die Gemini-Spezifikation SOC-1 (Präfixsatz + JSON, 300 bis 750 Zeilen).

Im Prompt steht keine Kennung, kein deutscher Text und kein Wort in Anführungszeichen, das Gemini als Schrift ins
Bild setzen könnte. Die Kennung steckt nur im Dateinamen p/<ID>.txt.
"""
from __future__ import annotations

import json

import bloecke as B

KLASSEN = set(B.HARDWARE)
KAMERAS = set(B.KAMERA)


def farbe(marke: dict) -> dict:
    d = marke["design"]["bildfarben"]
    return {
        "dominant": d["dominant"],
        "palette": [{"hex": f["hex"], "role": f["rolle_en"]} for f in d["palette"]],
        "accent_rule": d["akzentregel_en"],
        "white_balance": "neutral, true whites stay white, steel stays grey",
        "grading": d["grading_en"],
        "series_consistency": [
            "Every image of this series shares the same restrained palette, the same neutral grade and the same calm editorial style.",
            "Colour comes from real objects and materials, never from coloured light or filters.",
        ],
        "forbidden": d["verboten_en"],
    }


def baue(slot: dict, motiv: dict, marke: dict) -> dict:
    klassen = [k for k in motiv["objektklassen"] if k in KLASSEN]
    if motiv.get("haende") and "haende" not in klassen:
        klassen.append("haende")
    kamera_art = motiv["kamera"] if motiv["kamera"] in KAMERAS else "nah"
    if motiv.get("haende"):
        kamera_art = "haende" if kamera_art in {"halbnah", "weit"} else kamera_art
    zone = slot["textzone"]
    zone_en = {"oben": "top", "unten": "bottom", "links": "left", "rechts": "right"}[zone]
    kamera = dict(B.KAMERA[kamera_art])
    kamera["angle"] = motiv["camera_angle"]
    kamera["focus_point"] = motiv.get("focus_point_en") or "the most important detail of the subject"
    kamera["rules"] = B.KAMERA_GEMEINSAM
    licht = dict(B.LICHT[slot["platz"]])
    licht["rules"] = B.LICHT_GEMEINSAM

    szene = {
        "location": motiv["scene_location"],
        "details": motiv["scene_details"],
        "season": B.SAISON[slot["saison"]],
        "props_allowed": motiv.get("props_allowed") or ["only what the subject needs"],
        "props_forbidden": (motiv.get("props_forbidden") or []) + ["anything with text, numbers or logos", "decorative clutter"],
    }
    if motiv.get("aussen") or "gebaeude" in klassen or "fahrzeug" in klassen:
        szene["regional_character"] = B.REGION

    spez = {
        "spec": "SOC-1 social media brand photograph",
        "purpose": B.ZWECK,
        "output": B.AUSGABE,
        "subject": {
            "main": motiv["subject_main"],
            "details": motiv["subject_details"],
            "exact_counts": motiv["counts"],
            "emotional_intent": motiv.get("intent_en") or "calm competence and trust; the viewer feels the problem is in good hands",
            "what_the_image_says": motiv.get("story_en") or motiv["subject_main"],
        },
        "scene": szene,
        "composition": {
            "principles": B.KOMPOSITION,
            "calm_zone": {"position": zone_en, "rules": B.TEXTZONE[zone] + B.TEXTZONE_GEMEINSAM},
            "safe_area": B.SICHERE_ZONE,
        },
        "camera": kamera,
        "light": licht,
        "colour": farbe(marke),
        "series_consistency": B.REIHE,
        "brand_world": marke["design"]["bildwelt_en"],
        "materials_and_surfaces": [r for k in klassen for r in B.MATERIAL.get(k, [])],
        "hardware_rules": [r for k in klassen for r in B.HARDWARE[k]] + B.MECHANIK_ALLGEMEIN,
        "true_scale": [B.MASSSTAB[k] for k in klassen if k in B.MASSSTAB] or ["All objects keep their real-world size relations."],
        "realism": B.ECHTHEIT,
        "style": B.STIL,
        "no_text_no_marks": B.SCHRIFT,
        "people": B.PERSONEN if not motiv.get("haende") else B.HARDWARE["haende"] + ["No face, no full person, no reflection of a person."],
        "legal_and_brand_safety": B.RECHT,
        "negative": [n for n in B.NEGATIV if not (motiv.get("haende") and n in {"body"})],
        "post_processing": B.NACHBEARBEITUNG,
        "quality_bar": B.QUALITAET,
        "regeneration": B.NEUVERSUCH,
        "self_check_before_answering": B.selbstpruefung(zone_en),
    }
    return spez


def text(spez: dict) -> str:
    return B.PRAEFIX + "\n" + json.dumps(spez, ensure_ascii=False, indent=2) + "\n"


def zeilen(t: str) -> int:
    return t.count("\n")
