# Paket B28-MAGTEC-01 · ABUS Magtec.1500: eigener mechanischer Bereich mit Konfigurator

Quelle: Briefing der Inhaberin vom 28.11.2026, Abschnitte 7 bis 9 (Seiten 8 bis 10). Preise sind ihre Werte (G9); sie will sie vor der Veröffentlichung noch einmal abgleichen („Bitte nicht ohne Rückfrage ändern. Bevor wir live schalten, will ich … die tatsächlichen ABUS Varianten, Einkaufskonditionen, technische Machbarkeit und korrekte Schlüsselanzahl prüfen.“). Darum: gebaut und gerechnet, aber bis zur Freigabe NICHT bestellbar, nur als Anfrage (Muster FA-SHOP-04 „Preis nicht bestätigt“).
Klasse L · keine Schemaänderung · Voraussetzung: B28-SHOP-01 abgenommen (gemeinsame Dateien Warenkorb, Kasse).

## Daten (neu: `content/abus-magtec.json`, Werte aus dem Briefing, nichts dazu erfinden)
- System „ABUS Magtec.1500“, mechanisches Profilzylindersystem mit Magnettechnologie im Schlüssel, modular, Länge unter Voraussetzungen anpassbar. Ausdrücklich keine elektronische Anlage; getrennt von ixalo, RFID und BKS-Hotelanwendungen.
- `preiseBestaetigt: false` (Schalter in den Daten; erst die Inhaberin gibt frei).
- Maße: Doppel- und Knaufzylinder je Seite 30 bis 70 mm in 5-mm-Schritten; Halbzylinder 30/10 bis 70/10 (verlängerbar nur die längere Seite). Sondermaße nur als Anfrage.
- Preise brutto inkl. 19 % USt., ohne Versand: Doppelzylinder Standard 30/30 49,90 €; mit Not- und Gefahrenfunktion 54,90 € (Aufpreis 5,00 €); Knaufzylinder 30/30 54,90 € (kein zweiter Gefahrenfunktionszuschlag); Halbzylinder 30/10 39,90 €; je 5 mm Verlängerung 4,00 € je verlängerter Seite. Prüfwerte: die drei 9×9-Tabellen und die Halbzylinder-Zeile des Briefings (Doppel Standard 70/70 113,90 €; mit GF 70/70 118,90 €; Knauf 70/70 118,90 €; Halb 70/10 71,90 €; Beispiel 30/45 Standard 61,90 €) als Fixture in Tests übernehmen, alle Zellen.
- Schlüssel: Einzelschließung 3 je Zylinder; gleichschließende Gruppe ebenfalls 3 je bestelltem Zylinder, alle für die Gruppe passend (Beispiel: zwei Doppelzylinder 30/30 = 99,80 € mit 6 gleichen Schlüsseln); zusätzlicher Schlüssel bei gemeinsamer Bestellung 9,90 €; Einzelschlüssel bei späterer berechtigter Nachbestellung 29,90 € (nur als Anfrage, nicht im Konfigurator bestellbar). Mehrere getrennte Gruppen sauber erfassen.
- Lieferumfang: eine Sicherungskarte je eigenständiger Schließung oder Gruppe; passende Befestigungsschraube je Zylinder. Freilauf, Sonderoberflächen, abweichende Ausführungen: nur Anfrage.

## Umfang
1. Fachkern: den PZ-88-Kern (`src/lib/bks-pz88/`) so verallgemeinern, dass beide Systeme dieselbe Prüfung, Preisaufstellung und Ausgabe nutzen (Unterschiede als Daten: Maßlisten, Grundpreise, Stufe, Schlüsselregel „je Schließung“ gegen „je Zylinder“, Zusatzschlüsselpreis, Sicherungskarte im Lieferumfang). PZ 88 muss danach bytegleich dieselben Preise, Texte und Bestelldetails liefern (bestehende PZ-88-Tests und die 432 Prüfwerte unverändert grün).
2. Seiten: `/abus-magtec` (Übersicht: was Magtec ist, Abgrenzung zu elektronischen BKS-Systemen, Maßhilfe, Preistabellen als lesbare Tabellen, Beispiele), `/abus-magtec/einzelschliessung`, `/abus-magtec/gleichschliessend`. Gleiche Bedienung wie PZ 88. Solange `preiseBestaetigt` false: Preise sichtbar mit dem Hinweis „Preise in Abstimmung, Bestellung bald möglich“, am Ende statt „In den Warenkorb“ eine kostenlose Anfrage mit der vollständigen Zusammenstellung (vorhandenen Anfrageweg des Zylinder-Konfigurators bzw. der Schließanlagen nutzen, Vorgang mit allen Angaben). Mit `preiseBestaetigt: true` derselbe Kassenweg wie PZ 88 (Position mit Serverprüfung), damit die Freigabe nur ein Datenwechsel ist; beide Zustände testen.
3. Verlinkung: `/gleichschliessende-zylinder` (neben PZ 88), Shop-Kategorie „Gleichschließende Zylinder und Sperrschließungen“, Sitemap. Startseiten-Kacheln nicht ändern.
4. Bilder: Bildplätze mit Motivbeschreibung (echte ABUS-Fotos nur mit Rechten, MA-66/68), Maßzeichnung vorhanden wiederverwenden.

## Regeln
Wie B28-PZ88-01 (sicher.sh, keine .env, nie committen, Next-Docs lesen, keine neue Bibliothek, Farben unverändert, nichts erfinden, Prüfungen nie lockern).

## Abnahme (vom Baumeister selbst)
typecheck, lint, test:unit, build (`--json`) grün; test:db nur falls Datenbankcode berührt (`--pg`). Rückmeldung wie üblich.
