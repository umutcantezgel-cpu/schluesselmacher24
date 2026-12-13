# Runde 8 · Symbolbilder der Artikelarten (M5-T05, Stand 13.12.2026)

> **Abgelöst durch Runde 9 (A-162, 13.12.2026):** Diese 16 Aufträge stehen mit Vorlage aus dem Netz in `gemini-json/runde9/`. Runde 8 nicht mehr ausführen.

16 Bildaufträge für die Artikelarten aus M5, für die das Bildregister noch kein passendes Symbolbild hat
(Liste `BILD_FOLGT_RUNDE_8` in `src/lib/festartikel.test.ts`). Zehn weitere Artikelarten zeigen schon ein
vorhandenes Symbolbild (K09 bis K13). Ablauf wie Runde 6: `START-CHROME.md` ganz in Claude in Chrome einfügen.

| Datei | Zweck |
|---|---|
| `START-CHROME.md` | Startblatt für Claude in Chrome mit Ablauf, Prüfung, Korrektursätzen und Liste |
| `p/K29a.txt` bis `p/K44a.txt` | je Zeile der Prompt als Einzeiler (ASCII-JSON mit Präfix) |
| `UEBERSICHT.md` | je Zeile Ziel, Prüfpunkte, Alt-Text und Prompt |
| `reihe.json` | dieselbe Reihe maschinenlesbar, für das Einlesen |

Erzeugt mit `python3 _werkstatt/redesign-paket-2026-12/werkzeuge/runde8.py` (`--pruefen` prüft nur). Die
Prompt-Adressen zeigen auf `main` und funktionieren nach dem Livegang dieses Stands. Ein geliefertes Bild wird
gebunden (Register, `bildId` am Artikel) und der Artikel aus `BILD_FOLGT_RUNDE_8` genommen.
