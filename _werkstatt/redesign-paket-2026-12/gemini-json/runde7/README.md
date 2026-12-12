# Runde 7 · Gestaltungselemente (Paket BP-GE-1, Stand 12.12.2026)

100 Bildaufträge für Gemini: Gestaltungselemente in Graustufen auf reinem Schwarz, abgeleitet aus der Mechanik des
Schlosses. Warum so und wie sie auf die Seite kommen: `KONZEPT.md`.

## Inhalt

| Datei | Zweck |
|---|---|
| `START-CHROME.md` | Startblatt für Claude in Chrome: ganz einfügen, die fünf Gemini-Konten sind angemeldet |
| `LISTE.md` | die 100 Zeilen als reine Datentabelle; Chrome öffnet sie über die Raw-Adresse |
| `UEBERSICHT.md` | alle Zeilen mit Einsatz, Verarbeitung, Prüfpunkten und dem ganzen Prompt zum Kopieren |
| `p/GE001.txt` bis `p/GE100.txt` | je Zeile der Prompt als eine Zeile ASCII-JSON mit Präfix; diese Dateien öffnet Chrome |
| `reihe.json` | Reihe mit Nr, ID, Format, Regler, Prüfpunkten, erlaubten Korrekturen, Prompt-Adresse und Prüfsumme |
| `alle-prompts.json` | alle Prompts als JSON-Objekte |
| `KONZEPT.md` | Formsprache, Verarbeitung durch CODE, Einsatzorte, Regeln |

## Ablauf

1. `START-CHROME.md` ganz in Claude in Chrome einfügen. Erweitertes Denken in der höchsten Stufe einstellen.
2. Chrome öffnet die Liste und holt je Zeile den Prompt über die Raw-Adresse auf dem Arbeitsbranch, erzeugt das Bild, prüft es,
   lädt nur Bestandenes herunter und schreibt je Bild eine Protokollzeile.
3. Zurück an Claude Code: eine ZIP mit allen Dateien `Gemini_Generated_Image_*` und `protokoll.txt`.

## Neu erzeugen

```bash
python3 _werkstatt/redesign-paket-2026-12/werkzeuge/runde7.py --pruefen
```

```bash
python3 _werkstatt/redesign-paket-2026-12/werkzeuge/runde7.py
```

Die Prompt-Adressen zeigen auf den Arbeitsbranch (`BRANCH` im Werkzeug). Liegt das Paket auf `main`, kann dort
`BRANCH` umgestellt und neu erzeugt werden.
