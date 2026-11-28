# Paket B28-OBJEKT-02 · Elektronische BKS-Zutrittslösungen und Objektseiten (Hotel, Klinik, Behörde, Gewerbe)

Quelle: Briefing der Inhaberin vom 28.11.2026, Abschnitte 10 und 11 (Seiten 11 und 12); Recherche `_werkstatt/ausbau/erhebung/B28-hersteller-elektronik.md` (offizielle Herstellerseiten, Abruf 28.11.2026, mit „belegt“/„unklar“).
Klasse L · keine Schemaänderung · Voraussetzung: B28-OBJEKT-01 (Projektanfrage elektronisch) abgenommen, damit alle Seiten auf dieselbe vollständige Anfrage zeigen.

## Ziel
`/elektronische-zutrittsloesungen` wird eine hochwertige Hauptseite mit Unterabschnitten oder Unterseiten je System, klar getrennt von mechanischen Systemen (ABUS Magtec, PZ 88). Der Kunde versteht, wie eine Zutrittsberechtigung über Transponder, Karte, Beschlag oder Wandleser organisiert wird.

## Inhalte (nur „belegt“ aus der Recherche, in eigenen Worten, R4, R11, R12)
- **ixalo | SE**: elektronische Schließkomponenten, Transponder, programmierbare Berechtigungen; Zylinder, Beschläge, Wandleser.
- **ixalo | RFID**: eigene Erklärung, eigene Komponenten und Anwendungsfälle; nicht derselbe Text wie SE. Was die Recherche als „unklar“ führt (u. a. der fachliche Unterschied SE/RFID, Zykluszahlen, Funkfrequenz), nicht behaupten; neutral formulieren oder weglassen.
- **BKSremote**: kabellose Nachrüstung, Zugangsarten wie Funkhandsender, Codetastatur (nur belegte Angaben; Transponderlösung nur, falls belegt).
- **BKS KeyManager**: Software zur Verwaltung von Schließanlagen, Personen, Transpondern, Berechtigungen; ausdrücklich kein Zylinderartikel mit Stückpreis. Kapazitäts- und Lizenzzahlen nur, wenn eindeutig belegt.
- **GEMOS access**: Zutrittskontrolle für größere Gebäudelösungen; Planungsanfrage statt Kaufpreis.
- **BKS | hotel** (richtiger Produktname): Hotelzutritt mit Beschlägen, Wandlesern, Hotelsoftware; Anwendungsfälle Gastzimmer, Personal, Wellness, Parkplatz, Tagungsraum „je nach Konfiguration“; keine Behauptung automatischer Kompatibilität mit jedem Hotelmanagementsystem.
- **GEMOS hotel**: als weiterführende, umfassendere Hotel- und Gebäudemanagementlösung einordnen, nicht mit BKS | hotel gleichsetzen; nur belegte Aussagen.
- **ixalo pro, BKS | smart**: NICHT veröffentlichen; nur als Vermerk für die Inhaberin (Briefing: „Ob und in welcher Form wir sie ausdrücklich anbieten, stimmen wir vor Veröffentlichung ab.“).
- Beispiel, das der Kunde verstehen soll (Briefing S. 11): Büro mit Haustür, Garage und mehreren Räumen; Mitarbeitende mit unterschiedlichen Berechtigungen; bei Transponderverlust Berechtigung sperren bzw. ändern je nach System. Als kleine Abfolge aus Schema-Grafik, Erklärung und einfachem Berechtigungsschema (vorhandene Bausteine, Schema statt Foto). Praxisfall ixalo SE oder RFID mit getrennten Wandlesern für zwei Garagentore: ausdrücklich „Anbindung an den Torantrieb und die nötigen Komponenten prüfen wir im Einzelfall“.

## Objektseiten (Briefing S. 12)
- Hotels (BKS | hotel, GEMOS hotel als Ausblick), Klinik und Pflege (Stationen, Personalräume, Medikamentenräume, zeitlich oder räumlich getrennte Rechte), Behörden und Verwaltung (Abteilungen, Besucherverkehr, Technikräume, Berechtigungen für Mitarbeitende), Gewerbe und größere Betriebe (Lager, Büros, mehrere Standorte, externe Dienstleister). Erst Bestand prüfen (gibt es schon Seiten oder Abschnitte, z. B. Zielgruppen im Schließanlagen-Konfigurator?) und erweitern statt doppeln; keine Brückenseiten (R2), jede Seite mit eigenem Informationsgewinn (R3).
- Überall sichtbarer Knopf „Kostenlos anfragen“ zur Projektanfrage aus B28-OBJEKT-01, mit vorbelegter Objektart.
- Bilder: Bildplätze mit Motivbeschreibung (Hotelkorridor, ixalo-Hotelbeschlag, Rezeption, Klinikflur, Bürozugang); echte Herstellerbilder nur mit Rechten.
- Strukturdaten nur für Sichtbares (R8); Herstellermarken nur sachlich (R12); Herkunft der Angaben als Kommentar im Quelltext oder in den Daten (Quelle, Abrufdatum).

## Regeln und Abnahme
Wie üblich (sicher.sh, keine .env, nie committen, Next-Docs, keine neue Bibliothek, Farben unverändert, nichts erfinden, Prüfungen nie lockern). typecheck, lint, test:unit, build grün; Rückmeldung mit der Liste der verwendeten Aussagen und ihrer Quelle.
