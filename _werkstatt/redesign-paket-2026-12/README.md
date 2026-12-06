# Redesign-Paket SM24 · Dezember 2026

Arbeitspaket für das Redesign von schluesselmacher24.de: Claude in Chrome (CHROME) erzeugt die Bilder in Gemini, protokolliert und übergibt sie und erhebt die Fahrzeugdaten. Die Claude-Code-Sitzung (CODE) setzt alles im Repository um. Stand 05.12.2026.

**Start:** Den Inhalt von `PROMPT.md` ins Seitenpanel von Claude in Chrome geben. CHROME liest die übrigen Dateien selbst über die Rohadressen aus `PROMPT.md`, Abschnitt 2.

| Datei | Inhalt | vor allem für |
|---|---|---|
| `PROMPT.md` | Start-Prompt für Claude in Chrome | CHROME |
| `01-AUFTRAG-UND-ZIELBILD.md` | Auftrag, Zielbild, Phasen, Mengen, Lesereihenfolge; Anhang F Festlegungen | alle |
| `02-REGELN-UND-HALTEPUNKTE.md` | Regeln, Haltepunkte H-0 bis H-7, Nachrichtenformat, Entscheidungen | CHROME, Nutzer |
| `03-REFERENZ-SICHER24.md` | Bauplan und Messwerte von sicher24.de | CODE |
| `04-REFERENZ-PFEIFFER-MAY.md` | Gestaltungsidentität nach Pfeiffer & May | CODE |
| `05-REFERENZEN-BKS-BURG-GRAEFE.md` | Bildqualität und Kennzeichnung nach BKS, Burg-Wächter, Gräfe | CODE |
| `06-DESIGNSYSTEM-TOKENS.md` | Farben, Schrift, Abstände, Radien, Varianten A und B | CODE |
| `07-KOMPONENTEN.md` | Kopf, Menü, Suche, Kacheln, Karten, KI-Etikett, Fuß | CODE |
| `08-STARTSEITE.md` | Startseite ohne Überblick, Hero und sechs Aufgaben-Kacheln | CODE |
| `09-LEISTUNGSSEITEN.md` | Leistungsseiten, Musterseite `/autoschluessel` | CODE |
| `10-SHOP-KONFIGURATOR-KASSE.md` | Shop, Konfiguratoren und Kasse, nur Aussehen | CODE |
| `11-MOBIL.md` | Mobile Fassung aller Muster | CODE |
| `12-SORTIMENT-UND-BILDMATRIX.md` | echtes Angebot, Bild je Seite; Anhang A Bildliste (119 Motive) | alle |
| `13-BILDSPRACHE-STILBIBEL.md` | Bildsprache und Stilblöcke | CHROME, CODE |
| `14-GEMINI-PROMPTS-TEIL-1.md` | Prompts Hero, Aufgaben, Kategorien, Fahrzeugklassen | CHROME |
| `15-GEMINI-PROMPTS-TEIL-2.md` | Prompts Leistungsseiten, Karten, Ratgeber, Bänder | CHROME |
| `16-GEMINI-ABLAUF-5-KONTEN.md` | Einrichtung, Probelauf, Schleife, Ruheregel, Lose, Protokoll | CHROME |
| `17-BILD-PRUEFUNG-UND-AUSLIEFERUNG.md` | Bildprüfung, Übergabe, Benennung, Kennzeichnung | CHROME, CODE |
| `18-FAHRZEUGDATENBANK-MODELL.md` | Datenmodell für die vollständige Fahrzeugauswahl | CODE |
| `19-FAHRZEUGDATEN-ERHEBUNG.md` | Erhebung der Fahrzeuggenerationen in Losen | CHROME |
| `20-UMSETZUNG-UND-ABNAHME.md` | Arbeitspakete, Prüfschritte, Abnahme, alle Entscheidungen und Fragen | CODE, Inhaber |
| `auftraege.csv` | alle Bildaufträge mit Los, Reihenfolge, Prompt-Datei und Zieldatei | CHROME |
| `prompts/` | ein fertiger Prompt je Auftrag als Textdatei | CHROME |
| `gemini/` | alles für Gemini: `00-START.md`, eine Datei je Los in `lose/`, `ALLE-PROMPTS.md` | CHROME, Nutzer |
| `gemini-json/` | Zwei Bestände im selben Ordner: `README.md`, `auftraege/`, `alle-prompts.json`, `index.json` und `LUECKENANALYSE.md` sind die 129 Aufträge für fehlende Bilder aus BP-JSON (A-098, Vorrang für Lücken). **Gesamtbestand:** alle 313 Aufträge (292 Bilder und 21 Designelemente) als ausführliche JSON-Prompts; `00-START.md`, eine Datei je Los in `lose/` (jeder Prompt eine Zeile), lesbare Fassungen in `prompts/` | CHROME, Nutzer |
| `fusion/` | Fusionslauf: `CODE-FUSIONSLAUF.md` (Prompt für CODE), `GEMINI-DESIGNELEMENTE.md` (21 neue Bildelemente), `CHROME-PROMPTS.md` (C1 bis C5; C5 ist der JSON-Gesamtlauf); **neu:** `CODE-REVERSE-ENGINEERING.md` (RE-Lauf: sicher24 und Gräfe24 strukturell zerlegen, Blaupause, alle Routen angleichen) | CODE, CHROME |
| `re-lauf/` | Übergabe des RE-Prompts: `START-HIER.md` (Stand, nächste Schritte), `BEFUNDE.md` (Befunde der zweiten Prüfung, noch nicht eingearbeitet) | CODE |
| `werkzeuge/gemini_lose.py` | erzeugt `gemini/` neu aus `auftraege.csv` und `prompts/` | CODE |
| `werkzeuge/json_prompts.py` | erzeugt `gemini-json/` neu aus `auftraege.csv`, `prompts/` und `fusion/GEMINI-DESIGNELEMENTE.md` | CODE |
| `werkzeuge/prompts_extract.py` | erzeugt `prompts/` und `auftraege.csv` neu aus 14 und 15 | CODE |

Neu erzeugen nach Änderungen an 14, 15, 16 oder 12 (aus dem Wurzelverzeichnis des Repositorys):

```bash
python3 -I _werkstatt/redesign-paket-2026-12/werkzeuge/prompts_extract.py _werkstatt/redesign-paket-2026-12 _werkstatt/redesign-paket-2026-12
```

```bash
python3 -I _werkstatt/redesign-paket-2026-12/werkzeuge/gemini_lose.py _werkstatt/redesign-paket-2026-12
```

```bash
python3 -I _werkstatt/redesign-paket-2026-12/werkzeuge/json_prompts.py _werkstatt/redesign-paket-2026-12
```

Im Paket liegen keine Bilder, keine Screenshots fremder Seiten und keine internen Daten. Entwürfe und Protokolle gehören nie ins Repository.
