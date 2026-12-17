"""Holt zu jedem Plan-Eintrag den belegten Quelltext (nur Text, ohne Code), damit die Schreiber nichts erfinden müssen.

Die Prüfung (pruefen.py) vergleicht später jede Zahl und jede Herstellermarke im Post mit diesem Text.
"""
from __future__ import annotations

import json
import re
from pathlib import Path

from gemeinsam import REPO

FREMD = REPO.parent  # /home/user: Schwester-Repos der Marken


def _datei(pfad: str) -> Path:
    if pfad.startswith("content/"):
        return REPO / pfad
    if pfad.startswith("schluesselmacher24/"):
        return REPO / pfad.split("/", 1)[1]
    return FREMD / pfad


def _texte(wert) -> list[str]:
    """Alle Zeichenketten eines JSON-Werts in Lesereihenfolge (ohne Schlüssel, Slugs, Pfade, URLs)."""
    if isinstance(wert, str):
        if wert.startswith(("/", "http", "src/")) or re.fullmatch(r"[a-z0-9-]+", wert):
            return []
        return [wert]
    if isinstance(wert, list):
        return [t for w in wert for t in _texte(w)]
    if isinstance(wert, dict):
        return [t for k, w in wert.items() if k not in {"id", "slug", "image", "seo", "updatedAt", "ctaHref", "href"} for t in _texte(w)]
    return []


def _ts_strings(text: str) -> list[str]:
    """Zeichenkettenliterale in Lesereihenfolge; Preiszeilen (€, ${…}) und Pfade fallen weg."""
    out = []
    for m in re.finditer(r'"(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`', text):
        s = m.group(0)[1:-1].replace('\\"', '"')
        if len(s) < 12 or " " not in s or s.startswith(("http", "/", "@/")) or "€" in s or "${" in s:
            continue
        out.append(s)
    return out


def hole(quelle: dict) -> str:
    pfad, eid = quelle.get("datei", ""), quelle.get("id", "")
    if not pfad:
        return ""
    datei = _datei(pfad)
    if datei.suffix == ".json":
        daten = json.loads(datei.read_text(encoding="utf-8"))
        if pfad.endswith("systemerklaerungen.json"):
            gruppe, x = eid.split("/", 1)
            eintrag = next(e for e in daten[gruppe] if e["id"] == x)
        elif isinstance(daten, dict) and eid in daten:
            eintrag = daten[eid]
        else:
            liste = daten if isinstance(daten, list) else next(v for v in daten.values() if isinstance(v, list))
            eintrag = next(e for e in liste if e.get("id") == eid or e.get("slug") == eid)
        text = "\n".join(_texte(eintrag))
        if pfad.endswith("car-key-services.json"):
            text += "\n" + hole({"datei": "content/berater/themen/autoschluessel-leistungen.md", "id": "autoschluessel-leistungen"})
        return text
    text = datei.read_text(encoding="utf-8")
    if datei.suffix == ".md":
        return re.sub(r"^---.*?---\s*", "", text, flags=re.S)
    if pfad.endswith("services.ts") and quelle.get("zeile"):
        start = int(quelle["zeile"].rsplit(":", 1)[1]) - 2
        zeilen = text.splitlines()
        ende = next((i for i in range(start + 3, len(zeilen)) if "createSlug(" in zeilen[i]), len(zeilen))
        return "\n".join(_ts_strings("\n".join(zeilen[start:ende])))
    return "\n".join(_ts_strings(text))
