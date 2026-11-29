# FA-QA-01 · Abnahmebogen der Pflichttests

Stand: 28.11.2026, Lauf 22:33 bis 22:52 MEZ · Prüfstand d665e82 (Prüfkopie `/home/user/sm24-pflicht`, git archive) · Produktions-Build mit frischer lokaler Datenbank `sm24_pflicht` (Port 5433, `sicher.sh --pg`): Migrationen, Seed, erster Zugang, Livegang-Prüfung ohne Befund, `next build` 206/206 · Server `next start` auf localhost:3000.

Werkzeug: `werkzeuge/pflichttests.mjs` (Läufe in `pflichttests-laeufe.mjs`, Bausteine in `pflichttests-lib.mjs`). Kundendaten erfunden (Erika Mustermann, erika.mustermann@example.org, 35578 Wetzlar), Dateien aus `testdaten/`, Testzugänge erfunden (Inhaber und Mitarbeiter unter example.test, Passwörter nur in Umgebungsvariablen). Zahlung, Mail, Versand und Analyse haben keine Zugangsdaten (Datenweiche); fremde Ursprünge bricht der Browser ab. Schreibende Anfragen an die eigene Seite erreichen den lokalen Server: Jeder Vorgang entsteht wirklich in der Datenbank und wird im Admin (Browser, angemeldet) geprüft.

Geräte: Chromium Desktop 1.440 × 900 für jeden Lauf; Kundenstrecken zusätzlich mit den Playwright-Profilen iPhone 13, iPad (gen 7) und Pixel 7, jeweils mit Chromium. **WebKit ist in dieser Umgebung nicht installiert** (`/opt/pw-browsers/webkit-2359` fehlt); nach Auftrag nichts nachinstalliert. Safari und echte Geräte prüft ein Mensch.

## Tabelle der Pflichttests

„Bestanden“ heißt: jeder Schritt der Zeile des Inhabers lief im Browser mit Erwartung durch; wo die Testumgebung eine Attrappe braucht, steht sie in der Spalte „Attrappe oder Grenze“. „Teilweise“ heißt: alle geprüften Schritte bestanden (so steht es im Protokoll), aber ein Teil der Zeile ist in der Testumgebung nicht prüfbar.

| Lauf | Zeile des Inhabers | Stand | Datum | Geräte | Attrappe oder Grenze | Protokoll | Bild |
|---|---|---|---|---|---|---|---|
| P-01 | Fahrzeuganfrage (seit 28.11.: kostenlose Anfrage, Freigabe im Admin, Buchung mit Anzahlung) | bestanden | 28.11.26 22:33 | Desktop, iPhone, iPad, Android (Anfrage bis Admin); Freigabe und Buchung auf Desktop | Link aus der Freigabe-Mail über Mail-Attrappe `pflicht-link.ts`; Anzahlung bleibt ohne Zahlungsdienst „offen“ | [P-01.json](../protokolle/pflichttests/P-01.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-01-kontaktbogen.jpg) |
| P-02 | Motorrad und Kleinstfahrzeuge | bestanden | 28.11.26 22:34 | alle vier | – | [P-02.json](../protokolle/pflichttests/P-02.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-02-kontaktbogen.jpg) |
| P-03 | Schlüssel nach Code | bestanden | 28.11.26 22:35 | alle vier | Frische Datenbank ohne Codeartikel: Prüfartikel im Admin angelegt. Zahlung über Testweg des Bestands (Bestellung „offen“, im Admin „Bezahlt“ vermerkt) | [P-03.json](../protokolle/pflichttests/P-03.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-03-kontaktbogen.jpg) |
| P-04 | Schlüssel nach Vorlage | teilweise | 28.11.26 22:36 | alle vier | E-Mail nicht prüfbar (kein Mailversand); geprüft: Mailprotokoll im Vorgang und Statusabruf des Kunden | [P-04.json](../protokolle/pflichttests/P-04.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-04-kontaktbogen.jpg) |
| P-05 | Einsendeservice | teilweise | 28.11.26 22:37 | alle vier | „Label“ = Begleitschein-PDF der Seite (14,7 kB, `%PDF-`); Label des Versanddienstleisters zurückgestellt (FA-SHOP-07) | [P-05.json](../protokolle/pflichttests/P-05.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-05-kontaktbogen.jpg) |
| P-06 | Gehäuse und Customizing | teilweise | 28.11.26 22:38 | alle vier | Keine Gehäuseartikel in der frischen Datenbank (MA-67): Produkt und Kompatibilität nur als Anfrage. Kein Reiter „Freigabe“ am Gehäuse-Vorgang, Zahlung nicht prüfbar (OFFENE FRAGE) | [P-06.json](../protokolle/pflichttests/P-06.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-06-kontaktbogen.jpg) |
| P-07 | Sperrschließungen (Zylinder-Konfigurator) | bestanden | 28.11.26 22:39 | alle vier | Bestellung „offen“ (kein Zahlungsdienst) | [P-07.json](../protokolle/pflichttests/P-07.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-07-kontaktbogen.jpg) |
| P-08 | Schließanlagen | bestanden | 28.11.26 22:39 | alle vier | – | [P-08.json](../protokolle/pflichttests/P-08.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-08-kontaktbogen.jpg) |
| P-09 | Elektronischer Zutritt | bestanden | 28.11.26 22:40 | alle vier | – | [P-09.json](../protokolle/pflichttests/P-09.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-09-kontaktbogen.jpg) |
| P-10 | Sicherheitstechnik | bestanden | 28.11.26 22:41 | alle vier | – | [P-10.json](../protokolle/pflichttests/P-10.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-10-kontaktbogen.jpg) |
| P-11 | Partner | Befund | 28.11.26 22:49 | alle vier (Bewerbung); Prüfung bis Leadzuordnung auf Desktop | Ablauf vollständig durchlaufen; Befund B1 (Fehlermeldung im Admin) | [P-11.json](../protokolle/pflichttests/P-11.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-11-kontaktbogen.jpg) |
| P-12 | Admin (zwei Rollen, FA-22-00) | bestanden; eine Rechtefrage offen (B3, MA-70) | 29.11.26 01:40 | Desktop | Kundennachricht: Knopf vorhanden, Versand braucht Mailanbieter | [P-12.json](../protokolle/pflichttests/P-12.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-12-kontaktbogen.jpg) |
| P-13 | Geräte | Befund | 28.11.26 22:43 | Desktop, iPhone, iPad, Android; WebKit nicht möglich | Befund B2 (Überbreite `/schluessel-nach-code` auf Telefonen); Safari und echte Geräte: Mensch | [P-13.json](../protokolle/pflichttests/P-13.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-13-kontaktbogen.jpg) |
| P-14 | Shop-Artikel mit Varianten | bestanden | 28.11.26 22:44 | alle vier (Anlage im Admin auf Desktop) | Bestellung „offen“ | [P-14.json](../protokolle/pflichttests/P-14.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-14-kontaktbogen.jpg) |
| P-15 | BKS PZ 88 Einzel- und Sperrschließung bis zur Kasse | bestanden | 28.11.26 22:45 | alle vier | Bestellung „offen“ | [P-15.json](../protokolle/pflichttests/P-15.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-15-kontaktbogen.jpg) |
| P-16 | ABUS Magtec endet als Anfrage | bestanden | 28.11.26 22:46 | alle vier | – | [P-16.json](../protokolle/pflichttests/P-16.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-16-kontaktbogen.jpg) |
| P-17 | Projektanfragen: alle Angaben im Vorgang | bestanden | 28.11.26 22:46 | Desktop | 15 von 15 (Schließanlage) und 14 von 14 (Zutritt) Angaben im Vorgang | [P-17.json](../protokolle/pflichttests/P-17.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-17-kontaktbogen.jpg) |
| P-18 | Zylindersysteme im Admin ändern und zurücksetzen | bestanden | 28.11.26 22:47 | Desktop | – | [P-18.json](../protokolle/pflichttests/P-18.json) | [Bogen](../bilder/abschluss/FA-QA-01/P-18-kontaktbogen.jpg) |

Je Lauf mit Kundenformular mindestens zwei Fehlerfälle (Pflichtangabe fehlt, falsche Datei oder ungültiger Wert) und je mehrstufigem Formular einmal „Zurück“ ohne Datenverlust (Eingaben vor und nach „Weiter“ und „Zurück“ verglichen); P-17 nutzt dieselben Formulare wie P-08 und P-09 und prüft nur die Vollständigkeit. Einzelheiten je Schritt in den Protokollen. Bilder aller Zustände: `bilder/arbeit/FA-QA-01/P-xx/` (nicht committet), die Kontaktbögen unter `bilder/abschluss/FA-QA-01/` (committet, 1.440 px breit) zeigen je Lauf die entscheidenden Zustände.

Im Lauf entstanden in der Testdatenbank 67 Vorgänge (32 Anfragen, 16 Bestellungen, 10 Projekte, 8 Partner-Bewerbungen, 1 Termin) und 138 Kundendateien, alle mit der Adresse erika.mustermann@example.org. Die Datenbank ist nur lokal und nicht die Produktion.

## Befunde am Produkt

- **B1 (P-11, Admin Partnerbetriebe):** Schritt: Stand auf „Freigeschaltet“ setzen, solange die Reihenfolge oder die Prüfliste fehlt. Erwartung: verständliche Meldung, warum es nicht geht. Ergebnis: Der Server lehnt richtig ab (Stand bleibt), der Admin zeigt aber nur „Something went wrong.“; die Auswahl zeigt weiter „Freigeschaltet“. Der deutsche Grund („Von „eingegangen“ nach „freigeschaltet“ geht es nicht direkt.“, „Vor der Freischaltung fehlt: …“) steht nur im Serverlog. Ursache: `src/payload/hooks/partner-pruefung.ts` wirft einfache `Error` (Zeilen 43, 45, 53, 68, 80), die Payload im Produktionsbuild verbirgt. Bild: `bilder/arbeit/FA-QA-01/P-11/P-11-desktop-03-admin-partner-meldung.jpg`.
- **B2 (P-13, Telefon):** Schritt: `/schluessel-nach-code` auf iPhone 13 (390 px) und Pixel 7 (412 px), sobald ein Codeartikel mit Codebereich veröffentlicht ist. Erwartung: keine seitliche Überbreite. Ergebnis: Seite 461 px breit (71 px Überbreite), auf Pixel 7 49 px. Ursache: In `src/app/(site)/schluessel-nach-code/linien-zeile.tsx` Zeile 53 steht „· Codebereich …“ mit `whitespace-nowrap`; im Browser mit `white-space: normal` verschwindet die Überbreite. Ausgelöst mit dem Codebereich „1 bis 999“, dem Beispiel aus der Admin-Beschreibung. Bilder: `bilder/arbeit/FA-QA-01/befunde/B2-iphone-ueberbreite.jpg` und `B2-android-ueberbreite.jpg` (Preis rechts abgeschnitten), zusammen mit B1 im committeten [Befund-Kontaktbogen](../bilder/abschluss/FA-QA-01/befunde-kontaktbogen.jpg).

## Rechte je Rolle (FA-22-00, Browser und Sitzung des Admins)

| Aufgabe | Mitarbeiter | Inhaber |
|---|---|---|
| Produkte, Kategorien, Vorgänge, Partnerbetriebe, Seiten öffnen | erlaubt | erlaubt |
| Artikel als Entwurf anlegen | erlaubt (201) | erlaubt (im Browser angelegt, P-03, P-14) |
| Kategorie ändern | erlaubt (200) | erlaubt (im Browser geändert und zurückgesetzt) |
| Inhaltsseite ändern | erlaubt (200) | erlaubt |
| Ortsseite pflegen (Einsatzgebiet) | erlaubt (200) | erlaubt |
| Partnerbetrieb prüfen und freischalten | Notiz erlaubt (200) | im Browser bis „Freigeschaltet“ (P-11) |
| Artikel in den Papierkorb | erlaubt (200) | erlaubt |
| Artikel endgültig löschen | gesperrt (403) | erlaubt (200) |
| Zylindersysteme speichern | gesperrt (403), Feld schreibgeschützt | erlaubt (P-18) |
| Einstellungen ändern | gesperrt (403); im Browser alle Felder schreibgeschützt, kein „Speichern“ (P-12, 29.11.) | erlaubt: im Browser geändert und zurückgesetzt (P-12, 29.11.) |
| Benutzer anlegen | gesperrt (403); kein „Neu erstellen“, direkte Adresse ohne Eingabefelder (P-12, 29.11.) | erlaubt: Prüfzugang angelegt und gelöscht (P-12, 29.11.) |
| Bestellung stornieren | erlaubt (im Browser, P-12) | erlaubt |
| Nachricht an den Kunden | Knopf vorhanden | Knopf vorhanden |
| Reiter Vermittlung und Auszahlung | sichtbar; Freigabe und „ausgezahlt“ möglich (so gebaut: docs/betrieb/partnerauftrag-abrechnen.md, „Team“); ob nur der Inhaber freigeben soll, entscheidet der Inhaber (MA-70, Befund B3 im Lauf) | erlaubt: Freigabe und „ausgezahlt“ mit Weg und Beleg im Browser (P-12, 29.11.) |

## Pflegeprobe ohne Entwickler (FA-22-46)

| Aufgabe | Weg im Admin | Wer | Stand |
|---|---|---|---|
| Produkt anlegen (Code-Schlüssel) | Shop › Artikel › Neu, Reiter „Preis und Versand“ und „Code“, „Änderungen veröffentlichen“ | Team und Inhaber | im Browser durchgeführt (P-03); Pflicht sind auch „System“ und „Codebereich“ |
| Produkt mit Varianten anlegen | Art „Standardartikel“, Reiter „Varianten“: Merkmal, Werte mit Eingabetaste, je Variante eine Zeile | Team und Inhaber | im Browser durchgeführt (P-14) |
| Kategorie ändern | Shop › Kategorien | Team und Inhaber | im Browser durchgeführt (P-12) |
| Ortsseite pflegen | Einsatzgebiete | Team und Inhaber | Recht geprüft, Inhalt nicht geändert |
| Partner prüfen | Partnerbetriebe › Neu, Bewerbung verknüpfen, Stand schrittweise, Prüfliste, Datum der Vertragsunterschrift | Team und Inhaber | im Browser durchgeführt (P-11); Fehlermeldungen siehe B1 |
| Preise PZ 88 und Magtec | Shop › Zylindersysteme | nur Inhaber | im Browser durchgeführt (P-18) |
| Endgültig löschen, Einstellungen, Benutzer | – | nur Inhaber | Sperre für das Team geprüft |

## Prüfung „nichts Falsches bleibt übrig“ (`reste.mjs`)

Lauf gegen den Prüfbuild (Quellen ausgeliefert, inhalt, code, quelltext): Exit 1 mit 10 Funden, alle in `src/lib/pdf/partnervertrag.ts` („[Platzhalter: Text des Anwalts …]“, „[fehlt]“). Das ist der bekannte Entwurf des Partnervertrags (R10), keine Demo-Daten, keine alten Adressen oder Zeiten, keine fremden Mailadressen. Protokoll: [reste.md](../protokolle/pflichttests/reste.md), [reste.json](../protokolle/pflichttests/reste.json).

## Was nur ein Mensch mit echten Konten prüfen kann

- Echte Zahlung: Stripe-Checkout für Bestellung (P-03, P-07, P-14, P-15), Anzahlung der Terminbuchung (P-01), Zahlungslink nach Freigabe (P-04, P-06), Webhook und Rückkehr.
- Echte Mails: Eingangsbestätigung, Betriebsmail, Freigabe-Mail mit persönlichem Link (P-01, P-04), Statusmails, Kundennachricht aus dem Admin.
- Echtes Versandlabel und Sendungsverfolgung beim Dienstleister (P-05).
- Dateiablage im Bucket statt lokaler Festplatte (Uploads aller Läufe).
- Echte Geräte: iPhone mit Safari, iPad mit Safari, Android-Telefon mit Chrome, Desktop mit Safari und Chrome; Kamera-Upload („Foto aufnehmen“).
- Eine echte Testbestellung und eine echte Testanfrage je Hauptprozess vor dem Livegang (Abnahmeprinzip des Inhabers); danach Testvorgänge löschen.
