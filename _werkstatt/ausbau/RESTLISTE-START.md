# Restliste bis zum Start für Kunden (Stand 12.12.2026)

Die Seite ist fertig gebaut und läuft öffentlich als **Schaufenster** (ohne Datenbank, ohne Zahlung, Formulare
nehmen nichts an, nicht in Suchmaschinen). Für den Start fehlen nur Entscheidungen, Zugänge und Unterschriften.
Ablauf im Detail: `docs/LIVEGANG.md`. Wer: **Inhaber**, **Nutzer** (Agentur), **Anwalt**, **CODE** (diese Arbeit).

## Block 1 · Pflicht vor dem Start

Reihenfolge wie in `docs/LIVEGANG.md`.

| Nr | Wer | Was genau fehlt | Bezug |
|---|---|---|---|
| S1 | Inhaber | Postfach `info@schluesselmacher24.de` bei Zoho anlegen; im DNS MX, SPF, DKIM und DMARC eintragen | MA-32, LIVEGANG 1 |
| S2 | Nutzer | Supabase **Pro** in Frankfurt anlegen; Datenbank-Adresse und Speicherschlüssel in Vercel eintragen | LIVEGANG 2 |
| S3 | Nutzer | Resend: Domain bestätigen, Absender und Schlüssel (`MAIL_*`) in Vercel eintragen | LIVEGANG 3 |
| S4 | Inhaber, Nutzer | Stripe-Konto des Betriebs im **Testmodus**; Schlüssel (`PAYMENT_*`) in Vercel; Online-Anzahlung einrichten | MA-21, MA-36, LIVEGANG 4 |
| S5 | Nutzer | Vercel **Pro**; `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SERVER_URL`, `PAYLOAD_SECRET`, `CRON_SECRET`, `SEED_ADMIN_*` setzen; Domain-Richtung (mit oder ohne www) festlegen | MA-23, LIVEGANG 5 |
| S6 | Nutzer | Schaufenster aus (`SM24_SCHAUFENSTER=0` oder `scripts/schaufenster.json` auf `"aktiv": false`), neu bauen; Zugang zur Verwaltung an den Inhaber | A-087, MA-64 |
| S7 | Anwalt | AGB, Widerrufsbelehrung (Anfertigung nach Kundenmaß), Datenschutz (Uploads, KI-Berater, Videos, Aufbewahrung von Sicherungskarte, Vollmacht, Ersatznachweis und Typenschild), Impressum (Kammerangabe), Partnertexte freigeben | MA-09, MA-24, MA-27, MA-29, MA-80, MA-87 |
| S8 | Inhaber | Auftragsverarbeitungsverträge mit Vercel, Supabase, Stripe, Resend und Zoho; vor dem ersten Versand LUCID-Registrierung und Systembeteiligung | LIVEGANG, Was nicht technisch ist |
| S9 | Inhaber | Preise freigeben: Sperrschließung (Grundpreise, Aufpreise), ABUS Magtec.1500, Höchstzahl der Zusatzschlüssel beim PZ88 | MA-49, MA-75, MA-83 |
| S10 | Inhaber | Abnahmelauf mit Testkarte: Bestellung, Anzahlung, Anfrage mit PDF, Mails, Verwaltung; drei Punkte aus der Admin-Anleitung entscheiden | MA-46, LIVEGANG 6 |
| S11 | Inhaber, Nutzer | Stripe live schalten und die erste echte Bestellung begleiten | LIVEGANG 7 |
| S12 | Inhaber | Festhalten, ob die BFSG-Ausnahme für Kleinstunternehmen gilt; Search Console bestätigen und Sitemap einreichen | LIVEGANG |

## Block 2 · Start geht mit Vorgabe, Antwort verbessert die Seite

Ohne Antwort gilt die Vorgabe aus `MENSCHEN.md`; nichts davon hält den Start auf.

| Wer | Was genau fehlt | Bezug |
|---|---|---|
| Inhaber | Anzahlung: Standard ist 49,90 €; sollen die Regeln mit 79 und 80 € angeglichen werden? | MA-03, MA-39 |
| Inhaber | Einsenden: Porto, Rücksendung und Versandarten freigeben | MA-18, MA-26, MA-50 |
| Inhaber | Farbe: Orange oder Dunkelblau als Akzent (die Bilder der Runde 7 passen zu beidem) | MA-61, MA-65 |
| Inhaber | Logo wählen (bisher bleibt) | MA-12 |
| Inhaber | Echte Fotos: Fassade und Anfahrt, Werkstatt, PZ 88 und Sortiment; Beispielfotos für Kunden | MA-05, MA-72 |
| Inhaber | Texte: Schlussredaktion, Titel in Suchergebnissen, Hub-Kacheln, Anfahrt | MA-41, MA-44, MA-45, MA-52 |
| Inhaber | Terminfenster und Werkstattzeiten der Online-Buchung | MA-30, MA-51 |
| Inhaber | Sortiment: Codelinien, Hersteller, Herstellerartikel auf Anfrage, Artikel mit Varianten | MA-06, MA-34, MA-48, MA-67, MA-79 |
| Inhaber | Fahrzeugdaten: Generationen, Ersatznachweise für Kleinstfahrzeuge, KBA-Nutzung | MA-17, MA-37, MA-38, MA-43 |
| Inhaber | Partnernetz: Freischaltung, Zahlweg, Freigabe von Auszahlungen | MA-16, MA-29, MA-36, MA-54, MA-70 |
| Inhaber | Messregel PZ88 und Aussage des KI-Beraters zur Türöffnung | MA-81, MA-82 |
| Inhaber, Anwalt | Videos der Tutorials und deren Freischaltung | MA-60, MA-63 |
| Inhaber | KI-Trainings-Bots, Agenturnennung im Fuß, Mindestbrowser | MA-19, MA-11, MA-59 |
| Inhaber | Menü „Mehr“: „Informationsportal“ statt „Ratgeber und Anleitungen“ (bis zur Antwort steht das Portal im Fuß jeder Seite) | MA-86 |

## Block 3 · CODE (ohne Inhaber machbar)

| Was | Stand |
|---|---|
| Längenanzeige an den SEO-Feldern der Modellseiten (FA-25-00) | erledigt (A-134) |
| Bildregister aus dem gemeinsamen Client-Teil lösen: 28,6 KB gzip auf 28 von 30 Seiten (A-095) | gemessen, eigenes Paket |
| axe-Lauf vom 12.12.: Kontrast in ruhiger Fassung nachmessen, Telefonlink in der Werkstattzeile, Zielgröße auf `/kasse` mobil | erledigt (A-135): Telefonlink unterstrichen; Kontrast und Zielgröße waren Messzwischenstände, Nachmessung 0 Befunde |
| Suche: bei „Notdienst 24“ oder „24 Stunden“ steht nur der Code-Vorschlag, der Leerzustand mit Anruf fehlt | erledigt (A-135) |
| Werkzeug `a11y.mjs`: misst gleich nach dem Zurückscrollen (smooth) und zählt so Zwischenstände; Messung nach dem Einschwingen ergänzen | erledigt (A-136) |
| Nachmessungen der Abnahme: Funktionsliste (181 gegen 178 indexierbare Adressen), Erstbild bei 360 und 390 px, Lighthouse, Onpage | erledigt (A-136, A-137): 181 gegen 178 geklärt, Reflow 184 Seiten ohne Mangel, axe 0; offen bleiben die Punkte darunter |
| Erster Bildschirm am Telefon: nach D-HUB erfüllt, aber keine der sechs Kacheln ganz im Bild (Oberkante 555 px bei 390 × 844) | offen, Z-04 |
| Leistung mobil: LCP 2,9 bis 4,3 s und Leistung 75 bis 88 (lokal, Median aus 3); Budget 2,5 s und 90 verfehlt | offen, Z-15 |
| Funktionsliste und Tastaturprobe an die heutige Seite anpassen, ohne Lockerung (Kopie der Jury mit 19 von 19 liegt vor); dabei das Suchfeld mit eigenem Namen (`aria-label`) statt nur Platzhalter | offen (A-138) |
| Datenbankbetrieb: Die Korrektur der Zylinderlänge in `content/guides.json` und `content/tutorials.json` (A-140) erreicht eine schon befüllte Datenbank nicht, weil der Seed je Sammlung nur einmal läuft; nach dem Umschalten auf die Datenbank im Backend nachziehen | offen, beim Umschalten (S6) |
| Informationsportal und Kundenservice (Mission M1) | erledigt (A-139, A-140) |
| KI-Berater vollständig: alle Seiten im Gedächtnis, Zugänge aus Suche, Kundenservice und Portal, Modelldateien geprüft | erledigt (A-141); weitere Themenkarten aus Jury und Fragenbatterie folgen |
| Mission „Portal und Sortiment“ M2 bis M7: dünne Seiten vertiefen (68 unter 300 Wörtern, darunter `/ratgeber` mit 272), Sortiment und Herstellerkacheln, Seiten für Einrichtungen und größere Kunden | offen, `.mission/` |
| Bilder: alle Platzhalter (A04, F01, F02, L32, L36, K29 bis K44, K27 neu mit Rändelrädern, fünf Rubriken, Zeichnungen für die zwei Foto-Anleitungen) in Runde 9; DE-H1 bleibt im Paket der Runde 6 (kein Platzhalter, der Kopf von /autoschluessel zeigt H02); Runde 7 einlesen und einbauen | Runde 9 zu 30 von 33 eingelesen und gebunden (A-163); offen F01a, K31a, K36a und das Chrome-Protokoll (Vorlage, Lizenz, Urheber). Runde 7 (100 Aufträge, A-133) liegt beim Nutzer für den Chrome-Lauf |
| Galerie-Vorschau mit Zeile „Symbolbild“, sobald Festartikel Galeriefotos bekommen | heute nicht erreichbar |
| Node 24 vor April 2027; npm audit (8 Meldungen in Payload-Abhängigkeiten) mit dem nächsten Payload-Minor; CI-Actions v4 laufen auf Node 20 (PR #884, #885); pdfkit 0.21 (PR #975) mit Vergleich der PDF-Ausgaben übernehmen | offen |
