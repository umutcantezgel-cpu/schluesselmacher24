"""Gemeinsame Pfade, Lader und Konstanten des Social-Media-Pakets (A-184)."""
from __future__ import annotations

import json
from pathlib import Path

SOCIAL = Path(__file__).resolve().parent.parent
REPO = SOCIAL.parent.parent
CONTENT = REPO / "content"
DATEN = SOCIAL / "daten"
PLAN = SOCIAL / "plan"
PROMPTS = SOCIAL / "p"
LOSE = SOCIAL / "lose"

BRANCH = "claude/charming-heisenberg-q4ocfc"
ROH = f"https://raw.githubusercontent.com/umutcantezgel-cpu/schluesselmacher24/refs/heads/{BRANCH}/_werkstatt/social"

ZEILEN_MIN, ZEILEN_MAX = 300, 750


def lade(pfad: Path):
    return json.loads(pfad.read_text(encoding="utf-8"))


def schreibe(pfad: Path, daten) -> None:
    pfad.parent.mkdir(parents=True, exist_ok=True)
    pfad.write_text(json.dumps(daten, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def marke() -> dict:
    """Markenprofil des Kontensatzes (Fakten mit Quelle, Design, Kanäle)."""
    return lade(DATEN / "marke.json")
