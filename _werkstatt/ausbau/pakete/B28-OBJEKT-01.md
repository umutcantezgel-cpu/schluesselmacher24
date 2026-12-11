# Paket B28-OBJEKT-01 · Projektanfragen: mechanische Schließanlagen und elektronische Zutrittslösungen vollständig

Quelle: Briefing der Inhaberin vom 28.11.2026, Abschnitt 6 (Seite 7, mechanische Schließanlagen: „immer erst anfragen“, keine Pauschalpreise) und Abschnitt 12 (Seite 13, Anfrageformular für elektronische Projekte). Ziel: „keine leere Kontaktbox, sondern eine Anfrage, mit der ich später tatsächlich ein Angebot kalkulieren kann“; „Die gesamte Anfrage muss mit allen Auswahlwerten und Anhängen bei uns ankommen. Kein verlorenes Formularfeld.“
Klasse L · Schemaänderung nur, falls ein neuer Select-Wert im Vorgang nötig ist (sonst keine).

## Befund (Orchestrator, 28.11.)
- Mechanisch: `src/app/(site)/schliessanlagen/konfigurator/projekt-konfigurator.tsx` (rund 2.200 Zeilen) mit Gruppen, Berechtigungen, Schließplan und Fotos. Nicht gefunden: Objektart, geplanter Einbautermin, Angabe „vorhandene Schließanlage“, Skizze als eigene Upload-Art.
- Elektronisch: `src/app/(site)/elektronische-zutrittsloesungen/konfigurator/zutritt-konfigurator.tsx`. Nicht gefunden: Objektarten (Hotel, Klinik, Behörde, Büro, Industrie, anderes), Zahl der Gebäude, besondere Türen (Haupteingang, Nebeneingang, Garagentor, Fluchtweg, Brandschutztür, Technikraum), Wandleser, Nachrüstung, Softwareverwaltung, offene Beratung, Planungsstand, Gäste und Mitarbeitende getrennt.
- Erst Bestand genau lesen; was vorhanden ist, nicht doppeln.

## Soll · mechanische Schließanlage (Briefing S. 7)
1. Objektart, Standort, Anzahl der Türen und Zylinder, vorhandene Schließanlage (ja/nein, Hersteller/System falls bekannt), geplanter Einbautermin.
2. Schlüsselgruppen und Berechtigungen (Beispiel: Geschäftsführung überall, Team A nur eigene Räume, Reinigung nur bestimmte Bereiche): als verständliche Tabelle Türen × Personen/Gruppen (Bestand prüfen, ggf. nur verbessern).
3. Zylindermaße und Bauarten, benötigte Schlüssel, Besonderheiten, Upload für Skizzen, Fotos oder vorhandenen Schließplan.
4. Drei anschauliche Beispiele auf `/schliessanlagen` (Mehrfamilienhaus: Haustür, Keller, Wohnungstüren mit einfachem Gruppenschema; Büro/Betrieb: Abteilungen, zentrale Führungsschlüssel, Raumzugänge; größere Liegenschaft: mehrere Gebäude, getrennte Zutrittsrechte, persönlicher Projektkontakt) als Schema-Grafiken aus vorhandenen Bausteinen, nicht als Foto.
5. Deutlicher Satz: einzelner konfigurierter Zylinder = Festpreis im Shop (Verweis BKS PZ 88), vollständige Anlage = kostenlose Projektanfrage, kein Pauschalpreis.

## Soll · elektronische Projekte (Briefing S. 13)
| Feld | Auswahl/Angabe |
|---|---|
| Objekt und Umfang | Hotel, Klinik, Behörde, Büro, Industrie oder anderes Gebäude; Anzahl Gebäude, Etagen, Türen |
| Vorhandene Technik | mechanische oder elektronische Anlage, bekannte BKS-Produkte, Türbeschläge, Leser oder Zutrittsmedien |
| Nutzung | Anzahl Personen, Mitarbeitende, Gäste und Gruppen; unterschiedliche Berechtigungen und Zeiten |
| Besondere Türen | Haupteingang, Nebeneingang, Garagentor, Fluchtweg, Brandschutztür, Technikraum; Foto-Upload |
| Gewünschte Lösung | Transponder, Karte, Wandleser, elektronischer Beschlag, Nachrüstung, Softwareverwaltung, noch offene Beratung |
| Projektablauf | Planungsstand, gewünschter Termin, Montagebedarf, vorhandene Unterlagen (Upload), vollständige Kontaktdaten |
- Kurze Kundenerklärung oben: „Wer soll welche Tür öffnen können?“ (Gast nur sein Zimmer und freigegebene Gemeinschaftsbereiche; Personal andere Berechtigungen; Verwaltung organisiert die Zugänge). Ohne technische Versprechen; keine Behauptung, dass jeder Leser ohne Anbindung jedes Tor öffnet (Garagentore: Anbindung an den Antrieb wird im Einzelfall geprüft).
- Sichtbarer Knopf „Kostenlos anfragen“ auf allen elektronischen Projektseiten. Keine Shop-Festpreise für Gesamtanlagen.

## Für beide
- Alles landet vollständig im Vorgang (Daten, Anhänge), im PDF zur Anfrage, in der Bestätigungsmail an den Kunden (alle technischen Wünsche und Anhänge aufgelistet) und in der Betriebsmail. Ein Test je Formular prüft Feld für Feld, dass nichts verloren geht (Eingabe → Vorgangsdaten → PDF-Text → Mailtext).
- Zwischenstand speichern und Fokusführung wie im Bestand; mobil gut bedienbar.

## Regeln
Wie üblich (sicher.sh, keine .env, nie committen, Next-Docs, keine neue Bibliothek, Farben unverändert, nichts erfinden, R12 Herstellermarken nur sachlich, Prüfungen nie lockern, Bestandstests grün).

## Abnahme (vom Baumeister selbst)
typecheck, lint, test:unit, build (`--json`), test:db (`--pg`, falls Schema oder Vorgangsdaten berührt) grün; Rückmeldung wie üblich.
