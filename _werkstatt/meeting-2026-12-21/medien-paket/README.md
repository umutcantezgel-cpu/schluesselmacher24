# Medien-Paket (ZIP-Library) · SCHLÜSSELMACHER24 · Meeting 21.12.2026

Strukturierte **ZIP-Library** für alle neuen Produktgrafiken, freigestellten Icons, X-Ray-Schnittansichten, Schließanlagen-Motive, Fahrzeugbilder, Einfahr-Animationen und Video-Konzepte aus dem Meeting vom 21.12.2026.

Die Erstellung läuft parallel über **Claude in Chrome** in der **bestehenden Chrome-Tab-Gruppe mit den 5 bereits geöffneten Gemini-Tabs** — ohne neue Tabs zu öffnen (`START-CHROME.md`).

---

## Ordneraufbau

```text
_werkstatt/meeting-2026-12-21/medien-paket/
├── README.md                                  # Diese Übersicht & Übergabe-Workflow
├── START-CHROME.md                            # Copy-Paste Start-Prompt für Claude in Chrome (5 bestehende Tabs!)
├── katalog.json                               # Maschinenlesbarer Index aller Lose, Formate, Zielpfade & Status
├── lose/
│   ├── L01-code-und-fotos.md                  # Code-Seite, Briefkasten, 3-Foto-Anleitungen, Freisteller
│   ├── L02-zylinder-xray-und-schliessanlagen.md  # Zylinder, X-Ray-Paare, Rohling, GHS/HGS-Schlüssel, Musterplan
│   ├── L03-autos-marken-12.md                 # 12 Kernmarken (vehicles.json) + Erweiterung fahrzeugkatalog.json
│   ├── L04-panik-zubehoer-und-icons.md        # Panik E/B/D/C, Vorhängeschloss 30/0, Stulpschraube, Stahlsteg, Helfer
│   └── L05-animationen-und-videos.md          # Video- & Frame-Animationen (Auto-Einfahrt, Stiftbewegung, X-Ray)
└── p/                                         # Fertige englische Einzel-Prompts (ASCII, direkt einfügbar)
```

---

## Ablauf: Chrome → ZIP → Claude Code

1. **Chrome-Tab-Gruppe vorbereiten:** Die 5 angemeldeten Gemini-Konten (`K1`–`K5`) bleiben **in ihrer bestehenden Tab-Gruppe geöffnet** (`START-CHROME.md` öffnet **keine** neuen Tabs!).
2. **`START-CHROME.md` in Claude in Chrome einfügen.**
3. **Je Los ein ZIP anlegen:**
   - Alle bestandenen Downloads (`Gemini_Generated_Image_*` bzw. Videos `.mp4`) eines Loses zusammen als ZIP speichern:
     - `medien-L01.zip` (+ `protokoll-L01.txt`)
     - `medien-L02.zip` (+ `protokoll-L02.txt`)
     - `medien-L03.zip` (+ `protokoll-L03.txt`)
     - `medien-L04.zip` (+ `protokoll-L04.txt`)
     - `medien-L05.zip` (+ `protokoll-L05.txt`)
   - **Wichtig:** Jedes ZIP enthält **genau die `protokoll-L0X.txt`** mit den Protokollzeilen (`Nr · ID · Konto · ok/zurückgestellt · hh:mm:ss · Format · Notiz`). **Keine E-Mail-Adressen** ins Protokoll schreiben (`G13`)!
4. **Übergabe an Claude Code (nicht ins öffentliche Website-Repo einchecken, solange Rohdaten groß sind!):**
   - Roh-ZIPs lokal entpacken, Qualitäts-Stichprobe prüfen, WebP/AVIF bzw. optimierte WebM/MP4 erzeugen, in `src/bilder/` + `src/bilder/register.ts` eintragen (inkl. Alt-Texten, `width`/`height`, `ImageObject`).
   - Rohdateien/Entwürfe nach `_werkstatt/ausbau/daten/` (gitignored) oder separatem Bilder-Branch ablegen.

---

## Urheberrecht & Markenschutz (`R11` / `R12`)

- **Standard für alle KI-Prompts:** **Ohne** echte Markenlogos, Kennzeichen, Hausnummern, Seriennummern, geschützte Film-/Comicfiguren (kein Matrix-/Warner-Bros.-Look, kein Lucky Luke!) oder fremde Namen.
- **Modelltreue bei BKS / ABUS / Fahrzeugmarken:** Im Meeting wurde gewünscht, dass Kunden exakt erkennen, was sie bekommen (z. B. BKS PZ88, ABUS Magtec/Bravus, 12 Automarken). KI-Prompts erzeugen deshalb **typgetreue, aber logofreie** Darstellungen. Echte Herstellerfotos oder Marken-Embleme dürfen erst **nach schriftlicher Hersteller-/Rechtefreigabe** durch den Inhaber ersetzt werden (`OFFEN-FUER-INHABER.md`).
- **K3 (`/u/9/`) Warnung:** Wie in `runde4/START-CHROME.md` belegt, färbt `K3` weiße Hintergründe oft grau → **Zeilen mit `W` (reinweißer Hintergrund / Freisteller) niemals in `K3` starten!**
