# Runde 6 · Platzhalter mit echt wirkenden Bildern füllen (BP-JSON-5, Fassung 1, Stand 11.12.2026)

**Ziel:** Jede Stelle, die auf der Seite heute einen Platzhalter zeigt, bekommt ein echt wirkendes Bild. Claude in Chrome
erzeugt die 16 Bilder über die fünf Gemini-Konten, mit demselben Ablauf wie in den Runden 4 und 5.
**Start:** den ganzen Text aus `START-CHROME.md` in Claude in Chrome einfügen. Die Prompt-Adressen zeigen auf `main` und
funktionieren, sobald dieser Stand live ist (Livegang 33).

| Datei | Zweck |
|---|---|
| `START-CHROME.md` | Text für Claude in Chrome: Ablauf, Prüfung, Korrektursätze, anfällige Motive und die Liste |
| `p/<ID>.txt` | je Zeile der Gemini-Prompt als Einzeiler (reines ASCII-JSON, Präfix wie Runde 4 und 5) |
| `UEBERSICHT.md` | je Zeile Format, Ziel, Prüfpunkte, Alt-Text und der ganze Prompt zum Kopieren |
| `reihe.json` | dieselbe Reihe maschinenlesbar, für das Einlesen |
| `alle-prompts.json` | alle 16 Prompts als gegliedertes JSON (dieselben Inhalte wie `p/`, lesbar eingerückt) |

Erzeugt mit `python3 _werkstatt/redesign-paket-2026-12/werkzeuge/runde6.py` (`--pruefen` prüft nur). Die Prompts nicht
von Hand ändern, sondern im Werkzeug.

## Reihenfolge

| Teil | Zeilen | Inhalt |
|---|---|---|
| 1 | K22a bis K28a | **Neu:** Symbolbilder der Bauform für die Shop-Artikel ohne Foto: BKS PZ88 mit dem Lieferumfang der Preisliste vom 11.12.2026 (drei Schlüssel, eine Befestigungsschraube) und die Herstellerartikel auf Anfrage (Wendeschlüssel-Zylinder, elektronischer Zylinder, Fenster-Zusatzschloss, Vorhangschloss, Schlüsseltresor, Türschlossantrieb) |
| 2 | A04a, L32a, L36b, R03a, R05a, R10a | Live-Platzhalter mit Bild-ID, Prompt der Runde 5 mit neuen Schutzsätzen aus den Ausschüssen; R03a mit neuem, einfacherem Motiv |
| 3 | F01a, F02a, DE-H1 | Fahrzeugklassen jetzt in reiner Seitenansicht (ohne Front, also ohne Grill und Emblemfläche) und der Kopf der Themenwelt Autoschlüssel |

## Regeln, die jeder Prompt trägt

- Fotorealistisch wie mit einer Vollformatkamera, ohne 3D-Render- oder Plastiklook (A04a bleibt bewusst eine Zeichnung
  wie die übrigen Aufgaben-Kacheln).
- Keine Schrift, keine Ziffern, keine Marke, keine Prägung, keine Personen. Die Symbolbilder zeigen eine erfundene,
  schlichte Ausführung der Bauform und bilden kein echtes Herstellerprodukt nach (R7, R11, R12). Auf der Seite stehen sie
  mit der Zeile „Symbolbild“; ein echtes Foto des Betriebs hat immer Vorrang.
- Alt-Texte stehen in `reihe.json` und im Katalog `../../auftraege.csv` (K22 bis K28 neu, R03 mit neuem Motiv).

## Danach

Die heruntergeladenen Dateien und das Protokoll als ZIP an Claude Code geben. CODE liest sie mit
`_werkstatt/ausbau/werkzeuge/bilder-einlesen.mjs` ein, prüft jedes Bild und setzt die Symbolbilder K22 bis K28 als
Codepunkt an die Shop-Artikel (Karte und Artikelseite).

## Bewusst nicht in dieser Runde

- Mobil-Köpfe (H01a-M, DE-H1-mobil bis DE-H5-mobil): Das Register hat noch keine Mobil-Fassung; erst verdrahten, dann erzeugen.
- B03a, L20, L27a, DE-T1: kein Platz im Code, also kein sichtbarer Platzhalter.
- Erklärbilder Gleichschließend und Gefahrenfunktion: Die Produktseite zeigt dafür eigene Grafiken.
- Herstellerfotos: nur mit schriftlicher Nutzungsfreigabe des Herstellers, nie generiert nachgebildet.
