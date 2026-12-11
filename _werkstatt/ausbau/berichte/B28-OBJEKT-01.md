# Bericht B28-OBJEKT-01 · Projektanfragen vollständig

Stand: 2026-11-28 · Sitzung 5e517e4d · Auftrag: `pakete/B28-OBJEKT-01.md` · Quelle: Briefing der Inhaberin vom 28.11.2026, Abschnitte 6 und 12.

## Ergebnis
- **Mechanische Schließanlage:**
  - Objektart (Pflicht; bei „Anderes Objekt“ mit Beschreibung), Standort, Anzahl Türen, Zylinder und Schließstellen.
  - Schließmatrix Türen × Gruppen: mobil als Liste, ab 768 px als Tabelle.
  - Uploads für Skizzen, Grundrisse und Türlisten (Art `grundriss`) sowie Fotos (`objektfoto`); geplanter Einbautermin.
  - Bestand weitergeführt: bestehende Anlage samt Sicherungskarte, Zylindertyp und Maße je Tür, Schlüssel, Besonderheiten.
  - Auf `/schliessanlagen` drei Beispiele als Schema (Mehrfamilienhaus, Büro oder Betrieb, größere Liegenschaft), dazu der Satz: Einzelzylinder zum Festpreis im Shop (Link `/bks-pz-88`), ganze Anlage über die kostenlose Projektanfrage, kein Pauschalpreis.
- **Elektronische Zutrittslösung:**
  - Objektarten Hotel, Klinik, Behörde, Industrie und Anderes Gebäude (mit Beschreibung), Gebäude, Etagen.
  - Vorhandene Technik mit bekannten Produkten; Nutzung: Mitarbeitende, Gäste, Gruppen, wer wann welche Tür öffnet.
  - Neuer Schritt für besondere Türen mit Fotos.
  - Gewünschte Lösung: Wandleser, Beschlag, Nachrüstung, Software, offene Beratung.
  - Projektablauf: Planungsstand, Wunschzeitraum, fester Termin, Unterlagen, Anschrift des Objekts.
  - Oben die Erklärung „Wer soll welche Tür öffnen können?“ mit dem Garagentor-Vorbehalt; „Kostenlos anfragen“ an mehreren Stellen.
- **Server und Ausgabe:**
  - Der Server prüft beide Formulare selbst: Listenwerte, Zylindertypen aus dem Katalog, Dateiarten, Schrittprüfungen. Die Zusammenfassung aus dem Browser wird verworfen.
  - Kunden- und Betriebsmail nennen alle Auswahlwerte und Zahlen. Freitext steht nur im Vorgang und im PDF (Schutz gegen Missbrauch als Spam-Verteiler, A-015).
- Keine Migration.

## Prüfung
- **Baumeister:** Unit 5320, DB 198, Build. Je Formular ein Test „nichts geht verloren“ von der Eingabe bis zu PDF und Mails; die Gegenprobe (ein Feld entfernt) schlug an.
- **Orchestrator:**
  - Arbeitsbaum 5cfeded: Typprüfung, Lint, Unit 5320, Build 198/198.
  - Zusammengeführter Stand 1502335: siehe PRUEFPUNKT.

## Offen
- Seitentexte „Acht Fragen“ in einer schon befüllten Datenbank bleiben stehen, bis Seed oder Admin sie ändern. Die Produktion startet mit leerer Datenbank.
- Wortwahl: „Klinik“ bleibt wie im Briefing. Der mechanische Absendeknopf heißt weiter „Projekt absenden“; die Inhaberin kann „Kostenlos anfragen“ wünschen.
- Die Formulare sind noch nicht im Browser durchgeklickt; das folgt in B28-DEPLOY.
