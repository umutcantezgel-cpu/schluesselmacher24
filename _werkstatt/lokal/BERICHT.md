# Bericht · Auftrag „Lokal“ (Großstadt-Hubs)

Branch `claude/adoring-feynman-aht8da`. Kein Deploy, kein Livegang; live geht nur der Orchestrator.

## Welle 0 · Pilot Köln (Stand 12.12.2026)

### Was gebaut ist

- `/standorte/koeln` als Hub: Wege mit Abschluss und Nachweis (R13), belegte Gebäudebestände, Kölner
  Anschlussbedingungen der Feuerwehr mit Folge für den Schließplan, Türregeln NRW je Gebäudeart, Denkmalrecht,
  Versandablauf und Werkstatt mit Luftlinie, Umland nach Kreis mit Zuständigkeiten, nummerierte Quellenliste.
- Kopfzeichnung: Umland schematisch mit Radius und Pfeil zur Werkstatt (aus dem Ortsstamm).
- Prüfung `src/lib/lokal/pruefung.ts`: Belege vollständig und verwendet, Abrufdatum, Sperrwörter (Notdienst,
  Anfahrt, Reaktionszeit, Vorwahl, Floskeln, Gedankenstrich, Ausrufezeichen, Kundenbeziehung), Textgleichheit zwischen
  Hubs, Informationsgewinn-Probe mit mindestens drei Punkten.
- Indexierung: unverändert über `stadtIndexierbar`. Köln bleibt noindex und außerhalb von Sitemap und Übersicht, bis
  ML-001 beantwortet ist.

### Indexierbar

Hubs fertig 1, indexierbar 0 (ML-001 offen).

### Gemeinsam genutzte Dateien (additiv oder minimal)

| Datei | Änderung | Grund |
|---|---|---|
| `content/cities.json` | Eintrag `koeln` ergänzt | Ortsseite zum Hub (Adresse, Suchmaschinentexte, Gemeindeschlüssel) |
| `.gitignore` | `/_werkstatt/lokal/daten/` | interne Listen nie ins Repository (G13) |
| `src/lib/orte/abdeckung.test.ts` | Wetzlar über die Adresse statt über die Position | mit Köln sortiert die Liste nach Priorität anders; Prüfung unverändert streng |
| `src/lib/orte/ortsseiten.test.ts` | dasselbe | dasselbe |

Nicht berührt: Sitemap, llms.txt, Navigation, Fußzeile, `src/lib/data/*`, Payload-Sammlungen, Migrationen,
`src/payload-types.ts`, Rechtstexte, Preise, Firmendaten, Design-Tokens, `globals.css`.

### Eigener Bereich

`src/lib/lokal/**`, `src/components/lokal/**`, `src/app/(site)/standorte/[city]/page.tsx` (Hub-Zweig, die bisherige
Ortsseite bleibt für alle anderen Adressen) und `hub.test.tsx`, `_werkstatt/lokal/**`.

### Prüfungen

Zwischenstand: tsc, eslint und vitest grün. Build, Browserprüfung, onpage und Gegenprüfung laufen; Zahlen folgen.

### Offene Fragen

Siehe `FRAGEN.md`: ML-001 (Freigabe R2), ML-002 (Wellenfolge), ML-003 (Bilder), ML-004 (aktuelle TAB), ML-005
(Pflege im Admin).
