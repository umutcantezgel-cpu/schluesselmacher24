# Bericht FA-QA-03D · Abnahmebogen für die Inhaberin

Stand: 28.11.2026, abends · Prüfer und Dokumentar · Auftrag `pakete/FA-QA-03D.md` mit Nachtrag des Orchestrators (28.11., 23:40 MEZ) · Kein git, kein Server, keine Änderung außerhalb der Schreibrechte.

## GEÄNDERTE DATEIEN

- Neu: `docs/abnahme/ABNAHMEBOGEN.md` (der Bogen für die Inhaberin, etwa 59 kB, mit allen Abschnitten 1 bis 8).
- Neu: `docs/abnahme/belege/P-01.txt` bis `P-18.txt` (je ein Textprotokoll mit allen Schritten, Ergebnissen und Hinweisen; erfundene Testdaten).
- Neu: 53 Bilder in `docs/abnahme/belege/` (JPEG, höchstens 1000 px breit, Qualität 70, zusammen etwa 3 MB). Je Lauf höchstens fünf Bilder, P-13 zusätzlich das Befundbild B2.
- Neu: `_werkstatt/ausbau/berichte/FA-QA-03D.md` (dieser Bericht).
- Automatisch: `_werkstatt/ausbau/protokolle/datenweiche.log` (je Aufruf von `sicher.sh` eine Zeile). Gelöscht: das Protokoll des Prüflaufs `protokolle/reste-2026-11-28T22-37-56-555Z.json`.
- Nicht geändert: Quelltext, Werkzeuge, MENSCHEN.md, FA-PLAN.md, B28-PLAN.md, alle übrigen Berichte.

## WAS UND WARUM

**Aufbau des Bogens.** Der Bogen folgt dem Auftrag. Abschnitt 1 nennt das Wichtigste. Abschnitt 2 erklärt die Begriffe. Abschnitt 3 behandelt die dreizehn Pflichtprozesse aus Abschnitt 27, je mit Vorgabe (wörtlich), Was geprüft wurde, Ergebnis, Schritten, Geräten, Belegen, Testersatz, Was ein Mensch prüfen muss und Offenem mit MA-Nummer. Abschnitt 4 führt P-14 bis P-18 als „Neu seit dem Briefing vom 28.11.2026“. Abschnitt 5 behandelt „Keine Demo-Daten, keine Platzhalter, keine falschen Kontaktdaten“. Abschnitt 6 gibt den Stand aller Anforderungen. Abschnitt 7 listet, was die Inhaberin selbst tun muss, nach Wirkung (A ohne das nichts live geht, B vor dem Livegang zu entscheiden, C später, D nach dem Livegang). Abschnitt 8 ist das Unterschriftsfeld.

**Schritte und Geräte.** Die Schritttabellen und Gerätelisten sind aus den Protokollen `protokolle/pflichttests/P-01.json` bis `P-18.json` erzeugt, nicht abgetippt. Striche und Pfeile im Protokolltext sind für den Bogen in Wörter übersetzt. Ergebnisse stehen unverändert da.

**Belege.** Je Lauf wurden bis zu fünf Bilder aus `bilder/arbeit/FA-QA-01/` klein gerechnet (sharp). Ausgelassen wurden alle Bilder der Partner-Verwaltung (P-11, Admin): Die Seite zeigt dort den Abschnitt „Provision je Auftragsart“ und ein Feld für das Zahlungskonto (G13). Das Befundbild B1 wurde ebenfalls nicht übernommen, aus demselben Grund. Der Befund B1 ist im Text beschrieben.

**Ehrlichkeit über B1 und B2.** Die Läufe P-11 und P-13 stammen vom Prüfstand d665e82. Die Korrekturen d14c301 (B1 und B2) wurden in den Protokollen nicht wiederholt. Der Bogen sagt deshalb: im Code behoben, im Browser noch nicht erneut geprüft. Die Tabelle im Bericht FA-QA-01 zeigt weiter „Befund“. Das ist der Stand der Läufe, nicht der Stand des Codes.

**Stand aller Anforderungen (Abschnitt 6).** Zahlen aus `berichte/FA-BESTAND.md`, Tabelle „Alle Anforderungen“ (352 Zeilen), ausgezählt je Abschnitt:
- Gesamt 352: erfüllt 224, teilweise 112, fehlt 16 (Summe 352, gleich dem Kopf des Bestands).
- Dazu die Spalte „davon bei abgenommenen Paketen“: 81 nicht erfüllte Zeilen, deren Paket seit dem 16.11. einen Abnahmeabschnitt hat (Liste der Berichte mit „Abnahme durch den Orchestrator“, zum Beispiel FA-PLATTFORM-01, FA-QA-01, FA-INHALT-01, FA-SEO-03D).
- Die 81 Zeilen sind nicht einzeln gegengeprüft. Nach der Vorgabe bleiben sie „teilweise“ oder „fehlt“. Die erfüllten Zahlen bleiben die vom 16.11.
- Die Kurznamen der Abschnitte (Autoschlüssel, Fahrzeugdaten, Partnernetz usw.) sind aus den Paketnamen abgeleitet, nicht aus dem Wortlaut der Arbeitsanweisung. Die Abschnitte 23 und 24 haben im Bestand keine eigenen Zeilen. Sie sind im Bogen nicht gezählt.

**B28-Pakete (Abschnitt 6 des Bogens).** Aus `B28-PLAN.md` übernommen: B28-PZ88-01, B28-SHOP-01, B28-PZ88-02, B28-MAGTEC, B28-AUTO, B28-OBJEKT (Teil 1 abgenommen, Teil 2 zusammengeführt), B28-DEPLOY (erledigt), B28-CHROME (Entwurf, wartet). Dazu FA-SEO-01D (läuft), FA-INHALT-06 (abgenommen laut Plan) und FA-INHALT-04 (offen).

**Was die Inhaberin tun muss (Abschnitt 7).** Aus `MENSCHEN.md` (MA-01 bis MA-69) nach Wirkung geordnet. Jeder Punkt hat die MA-Nummer. Preise, Verträge und Zahlen aus dem Betrieb stehen nicht im Bogen (G13, G9). Nur Verweise.

**Sprache.** Kurze Sätze, keine Gedankenstriche (geprüft: keine Zeile mit en- oder em-Strich in Bogen und Protokollen), keine Entwicklerbegriffe. Klar getrennt sind „Was die Maschine im Browser geprüft hat“ und „Was ein Mensch einmal echt prüfen muss“ (Zahlung, Mails, Versandlabel, Safari, echte Geräte, echte Testbestellung und Testanfrage je Hauptprozess).

**Datenschutz und Grenzen.** Der Bogen nennt die Inhaberin nicht namentlich, weil das Repository öffentlich ist (G13). Testkundin und Testdaten sind erfunden (G4). Keine Zugangsdaten, keine Schlüssel, keine `.env`-Werte.

## PRÜFUNG UND ERGEBNIS

- **Prüfwerkzeug über den Bogen und die Belege:** `sicher.sh --json --als-root -- node _werkstatt/ausbau/werkzeuge/reste.mjs` (Lauf 28.11., 22:37 MEZ). Exit 1, wie bei FA-QA-01: **10 Funde, alle im Partnervertrag-Entwurf** (`src/lib/pdf/partnervertrag.ts`, Zeilen 54 bis 249, R10/MA-29). Die Zahl ist gegenüber FA-QA-01 unverändert. Im Bogen, in `docs/abnahme/belege` und in den Protokolltexten gibt es **keinen Fund** (geprüft: keine Trefferzeile mit `docs/` oder `abnahme`).
- Die übrigen Zeilen im Bericht des Laufs stehen unter „Ausgenommen“ (Musterzeilen „[Hersteller eintragen]“, 53 Stellen, Ausnahmen mit Grund in `reste-ausnahmen.json`) und unter den Warnungen zu Ausnahmen. Dort steht auch ein Zitat der Anschrift der Datenschutzaufsicht in einer `.next`-Datei. Es ist als Ausnahme mit Grund angelegt.
- Zählprüfung der Tabelle: Zeilen je Abschnitt addieren sich zu 352. erfüllt 224, teilweise 112, fehlt 16. Die Spalte „bei abgenommenen Paketen“ addiert sich zu 81.
- Zählprüfung der Läufe: 13 bestanden, 3 teilweise (P-04, P-05, P-06), 2 Befund (P-11, P-13), insgesamt 18.
- Keine Befehle gegen den Server oder den Browser. Keine Datenbank angefasst.

## BELEGE

- Textprotokolle: `docs/abnahme/belege/P-01.txt` bis `P-18.txt`. Quelle je Zeile: `_werkstatt/ausbau/protokolle/pflichttests/P-xx.json`.
- Bilder: `docs/abnahme/belege/*.jpg` (53 Dateien). Quelle: `_werkstatt/ausbau/bilder/arbeit/FA-QA-01/P-xx/` und `befunde/B2-iphone-ueberbreite.jpg`. Die Kontaktbögen unter `bilder/abschluss/FA-QA-01/` wurden nicht übernommen, sie liegen bereits im Repository.
- Zählquellen: `berichte/FA-BESTAND.md` (Tabelle „Alle Anforderungen“), `FA-PLAN.md`, `B28-PLAN.md`, `berichte/FA-QA-01.md` und `FA-QA-01-abnahme.md`, `berichte/FA-QA-03C.md` (Abnahme: 24.119 Texte geprüft, kein Fund), `MENSCHEN.md`, `protokolle/pflichttests/reste.md` (10 Funde).
- Dieser Bericht listet nur Zählquellen. Eine Zahl ohne Quelle steht nicht im Bogen.

## OFFENE FRAGEN

1. **Nachlauf P-11 und P-13.** Die Korrekturen B1 (d14c301) und B2 sind im Code, aber nicht im Browser geprüft. Soll vor dem Livegang ein Nachlauf der beiden Läufe erfolgen? Der Bogen sagt das ausdrücklich. Die Tabelle im Bericht FA-QA-01 zeigt weiter „Befund“. Soll dort ein Nachtrag stehen?
2. **Steckplatz der Unterlagen im Admin.** In P-08, P-09 und P-10 zeigt der Admin Unterlagen nur mit Art, ohne Steckplatz (Eintrag leer). Die Prüfung zählte nur die Dateien. Ist der Steckplatz gewollt? Im Bogen steht die Frage als OFFENE FRAGE an die Inhaberin. Abweichung zum Auftrag FA-22, falls der Steckplatz dort verlangt ist.
3. **Testpreise im Bogen.** Die Schritttabellen enthalten die Preise aus den Testläufen (Bestand, teils noch nicht bestätigt, G9). Bitte entscheiden: so lassen, oder die Preisangaben in den Schritten streichen.
4. **Tests ohne Versandverträge und Zahlungsdienst.** Die Bogen-Angaben zu Zahlung, Mail und Versandlabel sind Testersatz. Das ist so gewollt. Eine Entscheidung ist nicht nötig, nur Bestätigung.
5. **Gehäuse-Freigabe.** Im Gehäuse-Vorgang fehlt der Reiter „Freigabe“ (P-06). Das ist offen (MA-69 Punkt 2). Der Bogen nennt es als OFFENE FRAGE.
6. **Nicht geprüft bei der Inhaberin.** „Einstellungen ändern“, „Benutzer anlegen“ und „Auszahlung freigeben“ wurden für die Inhaberrolle nicht geprüft (P-12). Soll ein Lauf dafür folgen?
7. **Abschnitte 23 und 24.** Im Bestand stehen keine eigenen Zeilen dafür. Die Zählung im Bogen lässt sie aus. Bitte bestätigen oder die Zeilen im Bestand nachziehen.
8. **Abweichung im Plan.** `FA-PLAN.md` führt FA-QA-01 als „offen“ und FA-QA-03 als „offen“ (Abnahmebogen), obwohl FA-QA-01 abgenommen ist und dieser Bogen jetzt vorliegt. FA-INHALT-06 steht dort ebenfalls als „offen“, laut `B28-PLAN.md` ist es abgenommen. Ich habe `FA-PLAN.md` nicht geändert (nur lesen). Bitte aktualisieren.
9. **Zählung der 81 Zeilen.** Gegenprüfung der 81 Zeilen bei abgenommenen Paketen: Soll sie als eigenes Paket laufen? Bis dahin bleiben sie teilweise oder fehlt, auch wenn das Paket abgenommen ist.
10. **Kurznamen der Abschnitte.** Die Kurznamen in Abschnitt 6 sind aus den Paketnamen abgeleitet. Bitte gegen den Wortlaut der Arbeitsanweisung prüfen.
11. **Nachweis der Stände in Abschnitt 6.** Aus dem Bestand vom 16.11. und den Abnahmen. Eine Einzelprüfung der erfüllten Zeilen (224) gegen die Berichte steht noch aus. Die Vorgabe verlangt sie für jede Zeile, die auf „erfüllt“ gesetzt wird. Deshalb wurde keine Zeile hochgestuft.

## FÜR MENSCHEN

- **Inhaberin:** Der Bogen `docs/abnahme/ABNAHMEBOGEN.md` ist fertig zum Lesen und Unterschreiben. Abschnitt 1 nennt die wichtigste Lücke: eine echte Testbestellung und eine echte Testanfrage je Hauptprozess vor dem Livegang. Abschnitt 7 sortiert, was sie entscheiden muss.
- **Orchestrator:** Die Fragen 1 bis 3 vor der Weitergabe entscheiden. Frage 2 könnte einen Befund am Produkt bedeuten. Frage 8 betrifft `FA-PLAN.md` (nur lesen für mich).
- **Team:** Die Belege liegen im öffentlichen Repository. Vor dem Commit prüft der Orchestrator, dass keine Bilder mit echten Daten dabei sind (alle Bilder zeigen erfundene Testdaten; die Partner-Bilder sind ausgelassen).

=== ENDE FA-QA-03D · BEREIT ZUR RÜCKGABE ===

## Abnahme durch den Orchestrator (29.11.2026, gegen 00:00 MEZ)
- Bogen gelesen (Aufbau, Sprache, Belege). Ein Fachwort („Orchestrator“) im Abschnitt 1 ersetzt. Abgenommen.
- Zu den offenen Fragen:
  1. Nachlauf P-11 und P-13 gemacht (Prüfkopie auf Stand 6d705ee): beide bestanden auf allen vier Profilen; Bogen (Abschnitte 1, 3.11, 3.13) und `berichte/FA-QA-01.md` nachgetragen. Damit 15 bestanden, 3 teilweise.
  2. Steckplatz bei P-08, P-09, P-10: gewollt. Steckplätze gibt es nur dort, wo bestimmte Fotos Pflicht sind (Autoschlüssel, Vorlage); die Projektanfragen nehmen freie Fotos und Pläne an. Kein Befund.
  3. Preise in den Schritttabellen: bleiben. Es sind die öffentlich angezeigten Preise des Bestands; Magtec endet ohne Preis als Anfrage.
  4. Testersatz für Zahlung, Mail und Versandlabel: bestätigt; die echte Prüfung steht im Chrome-Prompt (Schritt 6) und im Bogen.
  5. Gehäuse-Freigabe: MA-69 Punkt 2.
  6. Inhaberrolle (Einstellungen ändern, Benutzer anlegen, Auszahlung freigeben): bleibt „nicht geprüft“ im Bogen; prüft ein Mensch beim ersten Anmelden (Chrome-Prompt Schritt 6 und 7).
  7. Abschnitte 23 und 24: bleiben ohne eigene Zeilen, wie in FA-BESTAND.
  8. FA-PLAN.md nachgezogen: FA-INHALT-06, FA-QA-01 und FA-QA-03 abgenommen.
  9. bis 11. Die 81 Zeilen bei abgenommenen Paketen werden nicht hochgestuft, solange keine Einzelprüfung vorliegt (R4); eine Gegenprüfung ist als eigenes Paket vorgemerkt.
