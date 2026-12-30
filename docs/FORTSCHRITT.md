# Fortschritt – SCHLÜSSELMACHER24
Stand: Voller Betrieb seit 20.12.2026 (A-192, Schaufenster aus auf Anweisung des Nutzers); Abnahme 8 von 12, der Rest wartet auf MA-34, MA-88 bis MA-91 und die Sitzung „Lokal“. · Branch: `claude/charming-heisenberg-q4ocfc` · Ziele: `docs/ziele.json`

## Auftrag
Kernabsicht: schluesselmacher24.de auf dem Bestand zum klarsten Schlüsseldienst online machen. Jeder Weg endet
in derselben Kasse oder in einer vollständigen Anfrage, jede Aussage ist belegt, und die Gestaltung wirkt wie von
einem erstklassigen Studio für genau diesen Betrieb.
Erfolg: alle Ziele in `docs/ziele.json` erledigt, `verify` grün, Produktion nach jedem Livegang geprüft.
Overkill-Vision: ein Fachbetrieb, dessen Website Präzision zeigt. Sie hat einen Signaturmoment (Schlüsselprofil
als Linie), einen Berater, der jede Frage mit Quelle beantwortet, und ist bei 320 px so stark wie bei 1920 px.
Risiken: Preise, Recht und Erreichbarkeit nur nach Vorgabe des Inhabers, die Gegenmaßnahme ist `MENSCHEN.md`.
Das öffentliche Repo bekommt nichts Internes, Internes liegt in `_werkstatt/ausbau/daten`. Die lokalen Seiten
bearbeitet eine andere Sitzung, darum dort nichts ändern.

## Als Nächstes
1. Nichts ohne den Inhaber: Endstand in `docs/BERICHT.md`, Übergabe in `.mission/UEBERGABE.md`; der Missionsanker
   ist entfernt (A-161). Mit seinen Antworten auf MA-34, MA-88 bis MA-91 geht es hier weiter.
2. Z6 (M2): T02 wartet für ABUS auf Datenblätter (MA-90), T04 auf Praxisangaben (MA-89); T07 schließt danach.

## Für dich
- **Voller Betrieb (A-192):** Auf deine Anweisung („schalte alles live“) ist das Schaufenster aus. Die Seite nimmt
  Bestellungen, Anfragen, Termine, Widerrufe und Uploads an, sendet Mails, startet Zahlungen über Stripe und ist für
  Suchmaschinen offen; Datenschutz, AGB und Widerruf stehen ohne Entwurfs-Hinweis. Offen beim Inhaber und dir:
  Stripe-Pflichtangaben (MA-93, sonst scheitert die Zahlung), Live-Schlüssel statt Test-Schlüssel (`docs/LIVEGANG.md`
  Abschnitt 7), anwaltliche Prüfung der Rechtstexte, Postfach für info@ (MX zeigt auf Resend), Passwort des ersten
  Backend-Zugangs ändern, Search Console und Sitemap. Zurück ins Schaufenster: `scripts/schaufenster.json`
  `"aktiv": true` und neu bauen.
- **Werkstatt-Ansicht (A-191):** Wer alle sechs Rätsel löst, kann über das offene Werkstattschloss im Regal
  „eintauchen“: Schlagzahlen prägen einen Schlüssel, danach liegt eine Werkstattzeichnung über der Seite. Geheimer
  Weg: das Regal im Fuß anklicken und „sm24“ tippen. Frage an den Inhaber: Soll das so bleiben? Standardannahme: ja;
  sonst lässt es sich mit wenigen Zeilen abschalten.
- **Start für Kunden (A-188):** Der Arbeitsplan für Kollegen und Inhaber liegt als Dokument vor (Ziel Di 22.12.
  nachmittags, spätestens Mi 23.12. 11 Uhr, sonst ab 28.12.). Elf Punkte blockieren, fast alle beim Inhaber:
  Rechtsfreigabe, Stripe-Freischaltung, Entscheidungsliste, Verträge und LUCID, Hosting-Tarif. Neu gefunden: Der
  einzige MX-Eintrag der Domain zeigt auf den Empfang von Resend, nicht auf das Postfach; Mails an info@ kommen
  vermutlich nicht im Postfach an. Frage: Wo soll info@ gelesen werden? Standardannahme: kein Start, bevor eine Mail
  von außen an info@ angekommen ist.
- **Lizenz des KI-Modells (A-179):** Der Berater nutzt jetzt LFM2.5 Instruct von Liquid AI. Die Lizenz (LFM Open
  License v1.0) erlaubt gewerbliche Nutzung nur Unternehmen mit weniger als 10 Mio. US-Dollar Jahresumsatz. Frage:
  Liegt SCHLÜSSELMACHER24 darunter? Standardannahme: ja; sonst zurück auf das frühere Modell (Apache-2.0).
  Hinweis: Fachantworten des kleinen Modells bleiben oft allgemein, Preise nennt es selten; die Links „Mehr dazu“
  unter jeder KI-Antwort führen zur Seite mit den genauen Angaben.
- **WhatsApp und Stripe (A-166, MA-92, MA-93):** Der WhatsApp-Knopf nutzt die Nummer der Schlüssel Schmiede
  (+49 176 16310315). Frage: Gilt sie auch hier? Für die Datenschutzerklärung liegt ein Entwurf in MA-92 bereit.
  Stripe nimmt noch keine Zahlungen an, weil Pflichtangaben fehlen (MA-93); die fehlen nur im Dashboard, nicht im Code.
  Standardannahme: Die Nummer bleibt. Die Kasse ist seit A-192 an; ohne die Pflichtangaben scheitert die Zahlung bei Stripe.
- **Lieferzeit im Zylinder-Konfigurator (A-164, AK-04):** Der Konfigurator nennt Preis, aber keine Lieferzeit. Frage:
  Welche Lieferzeit gilt für gleichschließende Zylinder nach Maß? Standardannahme: keine Angabe, bis du sie nennst.
- **Vercel, zwei Projekte (A-164, Livegang 52):** Jeder Push baut in zwei Vercel-Projekten namens
  `schluesselmacher24`. Das Projekt im Team aus `docs/LIVEGANG.md` lehnt seit dem 13.12. mit „Deployment rate
  limited“ ab (Hobby-Tarif), die Domain liefert das Projekt im zweiten Konto aus. Der Vercel-Zugang dieser Sitzung
  reicht für das Team nicht mehr. Frage: Welches Projekt soll führen? Das andere von der Git-Verbindung lösen; die
  Variablen gehören in das führende. Standardannahme: keine Änderung, die Domain bleibt, wie sie ist.
- **Go-Live (A-164):** Was für den vollen Betrieb fehlt, steht in `docs/abnahme/GO-LIVE-10-10.md`: Echtfotos E01–E08,
  Codelinien oder eBay-Export, Variablen in Vercel, Freigaben, dann `SM24_SCHAUFENSTER=0` und neu deployen.
- **Cookies und Sicherheit (A-168, A-169, MA-94, MA-95):** Die Einwilligung gilt jetzt zwölf Monate, danach fragt der
  Hinweis neu. Für die Cookie-Seite liegen Textentwürfe in MA-94 (Liste der Speicher, Dauer, Schalter). Fragen in MA-95:
  Soll das ganze Team Beträge in Vorgängen sehen, und wie viele Widerrufsbestätigungen je Empfänger und Tag? Hinweis:
  Leerst du die WhatsApp-Nummer in der Verwaltung, bleibt der Knopf aus; der Seed trägt sie nur ein einziges Mal ein.
  Bis zur Freigabe fehlen auf der Cookie-Seite zwei Speicherungen (Bewegungsschalter, Dateien des KI-Modells), und die
  Einwilligung zum Modell nennt beide Anbieter „in den USA“, was für Hugging Face ungenau ist (MA-80).
  Standardannahme: zwölf Monate; Texte unverändert bis zu deiner Freigabe; das Team sieht Beträge in Vorgängen wie
  heute; Widerrufsbestätigungen bleiben je Absender gebremst (5 in 10 Minuten), ohne Grenze je Empfänger.
- **MA-79 bis MA-90** in `_werkstatt/ausbau/MENSCHEN.md`. Es geht um Herstellerartikel, die
  Datenschutzerklärung für Berater und Fristen, die Messregel, die Türöffnung, die PZ88-Zusatzschlüssel,
  den Schlüsseltresor, offene PRs, das Menü „Mehr“, Text für acht dünne Leistungsseiten, Praxisangaben für fünf Anleitungen und Datenblätter für sieben
  ABUS-Artikel. Standardannahme: Der heutige Text bleibt, bis du entscheidest. · blockiert: M2-T02 (ABUS), M2-T04.
- **Ladezeit (MA-91):** Die Startseite braucht mobil 2,96 s in der Lighthouse-Simulation (lokal, HTTP/1.1), mit echter
  Drosselung 1,83 s; über HTTP/2 wie in der Produktion rechnet die Simulation 2,48 s. Das Budget sind 2,5 s. Frage: Zählt die echte Drosselung, oder soll ein Umbau mit weniger Skript im ersten
  Bildschirm folgen? Standardannahme: Die Simulation zählt, Z-09 bleibt offen.
- **PRs (MA-85):** Vorschlag:
  - schließen: #959, #970, #976, #977 (Hauptversionen, G7; #974 ist schon zu);
  - behalten: #975;
  - zusammenführen: #884, #885;
  - liegen lassen: #958.
  Standardannahme: nichts schließen, bis du es sagst.
- **Runde 9 (Bilder, A-163):** 30 von 33 Bildern sind eingelesen und gebunden: Startseite (A04, F02), L32, L36, 14
  Artikelarten, beide Schlüsseltresore, fünf Rubriken und sechs Zeichnungen in den Foto-Anleitungen. Es fehlen F01a
  (Kleinwagen), K31a (Querriegelschloss) und K36a (Feststellanlage); dafür dieselben drei Zeilen aus dem Startblatt
  noch einmal laufen lassen. Bitte das **Chrome-Protokoll** nachreichen (je Bild Adresse, Lizenz und Urheber der
  Vorlage); bis dahin steht in `BILDRECHTE.md` „nicht protokolliert“. F02a (Motorrad) habe ich trotz Einwand des
  Gegenprüfers („wirkt gerendert“) genommen; ein Wort von dir, und es fliegt raus. Die 16 Logo-Entwürfe „Der
  Schlüsselmacher“ aus derselben Lieferung sind nicht eingebaut: ein neues Logo gibt es erst nach deiner Wahl (MA-12),
  und sie liegen wie die übrigen Rohbilder öffentlich im Repo (MA-74). Standardannahme: Die drei Stellen zeigen weiter
  den Platzhalter, das alte Logo bleibt.
- **Runde 7:** 23 Elemente kamen nicht an (GE001, 007–010, 031, 044, 050, 062, 063, 069, 070, 073–077, 080,
  083, 086, 088, 091, 096). Standardannahme: Es geht ohne sie weiter.

## Logbuch
- 2026-12-30 · A-203 Startseite: Aufbau wie vor dem 27.12., ohne 3D-Bühnen; am Telefon ein Drittel, am Rechner fast die Hälfte kürzer. Alle Bühnen
  und der Film des Schlüsselschranks stehen vorübergehend unter `/informationsportal/technik-zum-anfassen` (nicht für Suchmaschinen).
  Auf `main`, wartet auf das Deployment.
- 2026-12-30 · A-202 ABUS und BKS nach dem Nachtrag des Inhabers: Schließanlagen mit sieben ABUS-Modellen (Vergleich, Auswahl, Marke und
  Modell im Schließplan), Sperrschließung mit Magtec 1500 und 2500 nach neuer Preisliste, Maße 30 bis 70 mm plus „Anderes Maß anfragen“ ohne
  Runden, Vorhängeschlösser als eigene Position, BKS PZ 88 als neuer Kaufartikel mit 104 Festpreisen. **Die Magtec-Preise sind bis zur
  Bestätigung des Inhabers nur Vorschau** (Haken „Preise bestätigt“ aus, Bestellung als Anfrage). Offen: Logo, Originalbilder
  (`docs/betrieb/bilderliste-schliesssysteme.md`), Aufpreis Bravus modular, BKS-Modellnamen. Nur Arbeitsbranch, noch nicht live.
- 2026-12-29 · A-201 Startbereich: Der frühere erste Bildschirm (Haustür, Frage, zwei Knöpfe, schwebender Autoschlüssel, sechs Kacheln)
  steht wieder oben, weil das Schlüsselbrett dort dem Inhaber eine zu große Änderung war. Das Brett bleibt als eigener Abschnitt
  „Sechs Haken, sechs Wege.“ nach „Direkt bestellen“. Nur Arbeitsbranch, noch nicht live.
- 2026-12-29 · A-200 Feinere Filme: Alle elf Bühnen-Filme sind neu gerechnet, mit bis zu viermal so vielen Bildern (Schloss am Rechner 189
  statt 48). Abgeschnittener Bart, Aufblitzen des Schlüsselkopfs, Sprünge an Klinke und Fräse und die angeschnittene Gehäusehälfte sind weg.
  Volle Prüfung grün, 59 bis 60 Bilder je Sekunde bei sechsfacher Bremse. Live seit Livegang 97 (29.12.2026, main 7db4199b), Produktion geprüft.
- 2026-12-28 · A-200 Bühnen: Schloss, Autoschlüssel, Türen und Werkbank laufen als Filme in einem eigenen Rechenfaden. Auf einem sechsfach
  gebremsten Telefon 56 bis 59 statt 21 bis 26 Bilder je Sekunde.
  Live seit Livegang 96 (28.12.2026, main 8d2ae647), Produktion geprüft.
- 2026-12-28 · A-199 Erster Bildschirm am Telefon: Alle sechs Wege stehen mit Namen über der Aktionsleiste, dazu ein Satz, was zu tun ist.
  Live seit Livegang 96 (28.12.2026, main 8d2ae647), Produktion geprüft.
- 2026-12-28 · A-198 Eingang: Beim Aufruf von außen steht vor der Startseite ein gerechneter Schlüsselschrank. Die Zeichnung wird
  Metall, der Schlüssel dreht, die Türen öffnen auf die fertige Seite. Der erste Bildschirm selbst ist unverändert; er steht vom
  ersten Türspalt an vollständig da, auch auf langsamen Telefonen, und Antippen überspringt nur. Regeln in `DESIGN.md`.
  Live seit Livegang 95 (28.12.2026, main f9340cf8), Produktion geprüft.
- 2026-12-27 · A-197 Schau: Startseite und vier Rubrikseiten mit eigenen, fotorealistischen Studioaufnahmen, die sich beim Blättern,
  Ziehen und Wählen bewegen; Abstände im Goldenen Schnitt. Regeln in `DESIGN.md`, Abschnitt „Schau“.
  Live seit Livegang 94 (28.12.2026, main 1f4497b7), Produktion geprüft.
- 2026-12-27 · A-196: Benachrichtigungen über neue Anfragen gehen zusätzlich an ein zweites Postfach des Betriebs, weil info@ noch
  kein gelesenes Postfach hat. Stand c70268ee neu gebaut, live geprüft. Zurückstellen, sobald info@ eingerichtet ist.
- 2026-12-26 · A-195 Filmpaket: 20 Reels, Launch-Trailer (hochkant und quer), Teaser, Titelbilder und Beitragstexte mit
  Sprecherstimme erstellt und übergeben. Quelltexte und Anleitung: `_werkstatt/film/README.md`. Die Videos selbst liegen nicht im
  Repo. Hochladen und KI-Hinweis auf den Plattformen macht der Inhaber.
- 2026-12-22 · M-2112, Meeting mit Inhaber und Fachberater vom 21.12.: 56 von 65 Anforderungen umgesetzt, unter anderem
  kostenlose Autoschlüssel-Anfrage ohne Preis, drei Schlüsselfotos, Sicherungskarte, BKS PZ 88 mit 7,90 € je Zusatzschlüssel,
  Schließplan als PDF, Panikschloss auf Anfrage, DHL. Einzelheiten: `_werkstatt/meeting-2026-12-21/FORTSCHRITT-MEETING.md`.
  Live seit Livegang 91 (main 7803c0c6). Die offenen Punkte folgen als M-2112b nach `ENTSCHEIDUNGEN-UMSETZUNG.md` dort.
- 2026-12-22 · M-2112b, offene Punkte aus dem Meeting: Kundenkonto per Anmeldelink, Nachweis online nachreichen, Pflichtfrage zur
  Sicherungskarte, drei Schlüssel je Zylinder, höchstens 20 Zylinder, DHL in Texten und Versandarten, eigene 3D-Bilder, keine
  Online-Zahlung mit Testschlüssel. Live seit Livegang 92 (main 7bafb83a). Was nur der Inhaber liefern kann, steht in
  `_werkstatt/meeting-2026-12-21/OFFEN-FUER-INHABER.md`.
- 2026-12-22 · M-2112c: Das Bildverzeichnis bleibt auf dem Server, Shop, Artikel, Schlüssel nach Code und Warenkorb laden 34 bis
  41 KB weniger Skript. Live seit Livegang 93 (main c70268ee). Alle 19 Bestandsfunktionen geprüft, auch nur mit Tastatur.
- 2026-12-21 · A-194 Welle Ü3: Prüftore nach dem Vorbild von ceoswoods und K-Aqua. CI prüft jetzt zusätzlich das
  JavaScript je Seite und doppelt erzeugte Adressen; `_werkstatt/ausbau/werkzeuge/tore.sh a` (vor jedem Commit) und
  `b` (vor jedem Livegang) bündeln alles Übrige. Gefunden und behoben: 404-Seiten verschoben sich beim Laden auf dem
  Handy, trugen den Standardtitel und widersprüchliche Angaben für Suchmaschinen; Abtastlinie, Laserlinie und
  Mengenwalze bewegen sich jetzt ohne Neuberechnung der Seite. Bewegungsregister vollständig (KERN 2.11).
  Live seit Livegang 90 (main d1d3c386).
- 2026-12-21 · A-194 Welle Ü2: Die schmückenden Bühnen (Kopfbild der Startseite, dunkles Band) laden erst im
  Leerlauf und nahe am Bild, bei „Daten sparen“ gar nicht. Jede Dauerschleife hat jetzt einen Pause-Knopf. Die
  Zeiger-Parallaxe im Kopfbild reagiert auch über dem Text. Ein Test hält das Bewegungsregister und den Code gleich
  (KERN 2.10, B-43 bis B-49). content-visibility für lange Listen wurde gemessen und verworfen (Sprungziele im
  Lexikon verschoben, Fokusring bei den Marken abgeschnitten). Live seit Livegang 89 (main 2db8b5a4).
- 2026-12-21 · A-194, Übernahme aus ceoswoods und K-Aqua, Welle Ü1: sechs Signaturen, in die technische Zeichnung
  übersetzt. Neu sind die Fräs-Szene auf /schluessel-nach-code, die Fuß-Wortmarke als Linie und die Maßleiste über
  dem ersten Ratgeber-Abschnitt. Dazu kommen die Kachel-Dämpfung (nur Bilder), die Hinweispunkte an der
  Zylinderfigur und die Detail-Lupe auf echten Produktfotos. Gegenprüfung: 19 Befunde eingearbeitet. Bestand,
  Wellen Ü2 bis Ü5 und was bewusst fehlt: `_werkstatt/ausbau/berichte/A-194-UEBERNAHME.md`.
  Live seit Livegang 88 (main a1d34cb0); die Lupe erscheint erst, wenn ein Artikel ein echtes Produktfoto hat.
- 2026-12-21 · Stripe gelesen: Live-Konto noch nicht freigeschaltet (18 Angaben offen), kein Live-Webhook; die
  Schlüssel in Vercel stammen wohl aus dem Testmodus. Auf Entscheidung des Nutzers bleibt der volle Betrieb, der
  Inhaber richtet Stripe ein (`docs/LIVEGANG.md` Abschnitt 7).
- 2026-12-20 · A-193, Updates: pdfkit 0.21 nicht übernommen, weil 19 von 53 Test-PDFs anders umbrechen; die
  automatische Prüfung bei GitHub nutzt jetzt actions/checkout und setup-node v7. Livegang 85: voller Betrieb geprüft.
- 2026-12-20 · A-192, voller Betrieb: Schaufenster aus auf Anweisung des Nutzers („schalte alles live“, Rückfrage mit
  Folgen bestätigt); alle Variablen in Vercel gesetzt; Rechtstexte ohne Entwurfs-Hinweis, Suchmaschinen offen.
- 2026-12-20 · A-191, Werkstatt-Ansicht: Belohnung für 6/6 und kleines Geheimnis („sm24“ im Regal). Beim Eintauchen
  fallen Schlagzahlen auf einen Rohling, prägen Mulden und schreiben den Schließcode; danach zeigt die Seite Raster,
  Maßlinie, Lineal mit Fräsfortschritt, Nieten und Passmarken. Eigenes Motiv aus der Werkstatt, kein Zeichenregen.
- 2026-12-20 · A-190, Werkstatt-Spiel: Die Pixelfiguren schweben nicht mehr, sie sind jetzt ein Spiel. Im Kopf von
  Portal, Ratgeber, Tutorials, Kundenservice, Branchen und KI-Berater steht ein Rätselbrett (Teil auf einem Bord,
  drei Antworten, Tipp und Lösung aus dem Lexikon); jedes gelöste Rätsel legt ein Fundstück ins Werkstattregal im
  Fuß, sechs öffnen das Werkstattschloss. Alle Maße im goldenen Schnitt und spiegelbildlich.
- 2026-12-20 · A-189, Pixel-Hintergrund: Oben im Fuß jeder Seite steht jetzt ein Werkstattregal mit Pixelfiguren
  (Schlüssel, Zylinder, Tresor, Werkzeug …) in den Farben der Seite; auf Portal, Kundenservice, Kontakt und den
  anderen Übersichtsseiten schweben sie am Desktop leise neben dem Kopftext. Mit dem Zeiger regen sie sich, bei
  „ruhig“ stehen sie still. Die Uhr aus dem Paket fehlt bewusst (kein „24/7“).
- 2026-12-19 · A-187, Spiel und Seitenwechsel: Unter „Schlüsselarten erkennen“ im Informationsportal steht ein
  kleines Spiel mit Pixelfiguren (Buntbart, Profil, Wende, Schloss, Leser …). Jeder Seitenwechsel zeigt jetzt eine
  dunkle Blende mit dem Handwerk der Zielrubrik und ihrem Namen; die Eingangsanimation ist überarbeitet.
- 2026-12-19 · A-186, Motivbilder: 102 der Social-Motive stehen jetzt auf ihren Seiten (Ratgeber, Lexikon, Normen,
  Leistungen, Schließanlagen, Zutritt, Branchen, Kundenservice), jedes mit „Symbolbild“, Alt-Text, ImageObject und in
  der Bild-Sitemap; KI-Herkunft auch in den Bilddateien (IPTC). Wirkung auf Google erst nach Freigabe der Indexierung.
- 2026-12-19 · A-185, Social-Bilder F5i: 119 von 253 Posts haben jetzt fertige Bilder (Feed, Story, Google, Karussell);
  9 Bilder abgelehnt, Restlose R01–R05 mit 134 Posts für den nächsten Chrome-Lauf. Veröffentlichen erst nach OK.
- 2026-12-17 · A-184, Social-Media-Paket der Schmiede: 270 Posts für Q1 2027 mit Belegen, Gemini-Prompts und
  Chrome-Startprompt (`_werkstatt/social/`); 253 fertig geprüft, 17 offen. Veröffentlichen erst nach OK des Inhabers.
- 2026-12-16 · A-183, Ranking Herborn und Ehringshausen: Technisch ohne Rückstand; die Lücke zu Limburg und Wetzlar
  entsteht durch Konkurrenz im eigenen Netz (Ortsseiten der Schmiede, alte Wetzlarer Seite), das junge Alter der Domains
  und fehlende Ortssignale. Beide Startseiten verlinken jetzt alle Ortsseiten (live). Weilburg ist deploybar und live
  geprüft. Inhaberpunkte in ENTSCHEIDUNGEN A-183.
- 2026-12-16 · Live-Abnahme aller sechs Seiten: Sitemaps vollständig erreichbar, Weilburg mit Karte erst nach
  Zustimmung live. Alte Reflow-Mängel der Nebenseiten bei 320 und 390 px behoben und live (Ehringshausen, Schmiede,
  Limburg, Herborn); offen sind drei Überschriften der Schmiede, die nur der Inhaber freigeben kann. main ist mit dem
  Arbeitsbranch gleichgezogen (Livegang 78, Text aller Seiten gleich); ältere Branches enthalten nichts, was live fehlt
  (ENTSCHEIDUNGEN A-182).
- 2026-12-16 · A-182, modernster Stack ohne sichtbare Änderung: Tailwind 4.3, TypeScript 7, Vitest 5, ESLint 10,
  framer-motion 15, Node 26. Die Tokens stehen jetzt in `src/app/(site)/tailwind-theme.css` (`@theme`), Kaskade,
  Grundwerte und `space-y`/`divide` wirken wie unter Tailwind 3; der Stilvergleich von 36 Seiten gegen die Produktion
  zeigt nur gleichwertige Schreibweisen und Umgebungsunterschiede. tsc, ESLint, 8584 Tests, 251 Datenbanktests und
  der Bau mit 393 Seiten sind grün; live seit Livegang 77 (Text und Markup aller 244 Seiten gleich, ENTSCHEIDUNGEN
  A-182).
- 2026-12-15 · A-181, Stack aktuell: Next 16.5.2 und Payload 3.96.0 (Patch und Minor), live seit Livegang 76 (244 Seiten 200, Text unverändert). tsc, ESLint, 8564 Tests
  und der Bau mit 393 Seiten sind grün. Auf Wunsch des Inhabers ranken Herborn und Ehringshausen nach dem Muster
  der Limburger Seite (eigene Repos, live). Weilburg wird unter MS Schlüsseldienst veröffentlicht; Ortsseiten gibt
  es nur für Orte, die keine andere Seite des Inhabers abdeckt (ENTSCHEIDUNGEN A-181).
- 2026-12-15 · A-180, Firmendaten nach Vorgabe des Inhabers: USt-IdNr. jetzt ohne Leerzeichen (DE282140471),
  die Steuernummer 039/863/00160 steht auf Wunsch des Inhabers im Impressum (Block „Steuerliche Angaben“). Die
  Produktion liest die Firmendaten aus der Datenbank; dort gleicht der Seed beim Deploy die alten Startwerte an,
  im Backend gepflegte Werte bleiben. Dieselben Firmendaten auf der Schlüssel Schmiede, in Limburg, Ehringshausen
  und Herborn (eigene Repos). Livegang 75: Alle fünf Seiten sind live; die Impressen zeigen die neuen Werte, in der
  Produktion steht kein alter Wert mehr (Seed-Abgleich in der Datenbank belegt).
- 2026-12-15 · A-177, dreizehnte Welle: Eingang und Seitenwechsel auf einem gedrosselten Telefon gemessen und
  geglättet. Der Kopf steht nach einem Wechsel sofort voll da, statt nachzugleiten; nach Zurück steht er kompakt.
  Zurück und Vor springen sofort an die alte Stelle, statt über die ganze Seite zu gleiten. Der Eingangsvorhang hebt
  sich ohne Stocken und deckt ab dem ersten Bild, ohne weißen Aufblitzer. WhatsApp- und Berater-Knopf blinken beim
  Laden und Wechsel nicht mehr auf.
- 2026-12-15 · A-177, zwölfte Welle: Telefon quer und Tablet. Berater- und WhatsApp-Knopf verhalten sich bis 1024 px
  wie am Telefon und liegen nicht mehr auf Text. Abläufe stehen auf jeder Breite als nummerierte Liste ohne doppelte
  Pillen darüber. Im Querformat steht das Kopfbild neben dem Titel statt den ersten Bildschirm zu füllen. Dazu ein
  ruhigerer Fuß auf dem Tablet, keine doppelte Linie auf „Türen und Schließtechnik“ und keine einzelne Zeichnung mehr
  auf „Schlüssel nach Vorlage“.
- 2026-12-15 · A-177, elfte Welle: Bei 360 px (häufigste Android-Breite) brechen die Kacheltitel der Startseite an
  der Wortfuge („Auto-schlüssel“, „Schließ-anlage“) statt mitten im Wort. Der Platzhalter der Suchzeile passt am
  Telefon ganz ins Feld („Produkt, Code oder Leistung“). Berater- und WhatsApp-Knopf treten zurück, solange man ein
  Feld ausfüllt. Die Zusatzschlüssel-Auswahl beim BKS PZ 88 wird nicht mehr abgeschnitten. Warenkorb und Kasse
  mit Inhalt sind am Telefon gesichtet und ohne Befund.
- 2026-12-15 · A-177, zehnte Welle: Bei Textlinks mit Pfeil („Weiter im Shop“, „Alle …“) steht der Pfeil am Telefon
  direkt hinter dem letzten Wort, auch wenn der Link zweizeilig wird, statt abgesetzt am rechten Rand; Normen in den
  Eigenschaften der Artikel („DIN EN 1125“) brechen nicht mehr mitten im Namen; „Mercedes-Benz A-Klasse“ bricht in
  Überschriften nicht mehr am Bindestrich; die Suche hat oben wieder Luft; „Vertrag widerrufen“ steht bündig wie die
  übrigen Rechtsseiten. Livegang 70 (neunte Welle) geprüft.
- 2026-12-15 · A-177, neunte Welle: Auf den Markenseiten ist der Kasten „Fahrzeug nicht gefunden?“ auf grauer Fläche
  wieder sichtbar und das Info-Zeichen steht neben den Schlüsselarten; die Eigenschaften-Tabelle der Artikel lässt den
  Werten mehr Platz; Typnummern wie „WS 22“ brechen im Produkttitel nicht mehr ab. Livegang 69 (achte Welle) geprüft.
- 2026-12-15 · A-177, achte Welle: Produktbilder, die als Szenenfoto geliefert wurden, füllen ihre Karte ohne
  weiße Bänder; „DIN EN 13637“ und andere Normen brechen nicht mehr mitten in der Bezeichnung um; die feste Leiste
  der Roller- und Motorradanfrage ist eine Zeile niedriger. Livegang 68 (siebte Welle) geprüft.
- 2026-12-15 · A-177, siebte Welle: Produktkarten ohne Bild zeigen am Telefon kein leeres Bildfeld mehr,
  „Mercedes-Benz“ bricht in Überschriften nicht mehr am Strich um, die Unterlagenliste im Kundenservice liest
  sich ruhiger. Livegang 67 (sechste Welle) geprüft.
- 2026-12-15 · A-177, sechste Welle: Lange Wörter in Seitentiteln trennen am Telefon an der Wortfuge
  („Mehrfach-verriegelungen“), die Einleitung lässt keine halbe Zeile mehr leer, Verweise im Text bleiben ganze
  Wörter. Bei langen Köpfen steht das Kopfbild am Telefon flacher; der Hauptknopf steht bei 390 × 844 px auf allen
  123 Seiten frei über der Aktionsleiste.
- 2026-12-15 · A-177, fünfte Welle: Am Telefon keine doppelten Abstände mehr unter Abschnittsüberschriften (192
  Stellen), Wörter werden nur noch an sinnvollen Stellen getrennt („Mehrfach-verriegelungen“), Kennzahlen stehen
  auf einer Linie, nach Listen wieder Abstand.
- 2026-12-15 · A-177, vierte Welle: Brotkrumen am Telefon nur noch „Startseite › Ebene darüber“, nie ein Wort am
  Rand angeschnitten; „BKS | hotel“ bricht nicht mehr um; Sperrhinweise der Fahrzeuganfragen als richtiger Satz.
- 2026-12-15 · A-177, dritte Welle: Auf dem Telefon steht der Hauptknopf jetzt auf fast allen Seiten im ersten
  Bildschirm (Kopfbild flacher), Brotkrumen beginnen an der Seitenkante, Anfragen ohne Lücke unter dem Formular.
- 2026-12-15 · A-177, zweite Welle: Brotkrumen am Telefon als eine Zeile zum Wischen, auf /suche nur ein Suchfeld,
  Kontakt ohne leere Bildrahmen, Trefferzahl und Sortierung in einer Zeile, kein Einzelwort allein in der letzten Zeile.
- 2026-12-15 · A-177: Telefon aufgeräumt: WhatsApp- und Berater-Knopf treten beim Lesen mit dem Kopf zurück, Abläufe
  stehen als nummerierte Liste statt als umbrechende Pillen, Kacheltitel trennen an der Wortfuge („Zutritts-lösungen“).
- 2026-12-14 · A-179: KI-Berater mit dem kleinsten modernen Modell (LFM2.5, 1,2 Mrd. Parameter, etwa 670 MB statt
  bisher bis zu 1,3 GB) und mehr Persönlichkeit: antwortet immer, siezt, grüßt, bedankt und verabschiedet sich ohne
  Modell, sagt bei fremden Türen fest Nein und erzählt Fachwissen in eigenen Worten ohne Verweise.
- 2026-12-14 · A-176: Startseite am Telefon neu: die blaue Fläche füllt den ersten Bildschirm, Knöpfe unten in
  Daumenhöhe, beim ersten Aufruf hebt sich ein Vorhang mit der Wortmarke, Seitenwechsel blenden weich über.
- 2026-12-14 · A-178: Roadmap mit MCP nur lesend durchgegangen. Livegang-Vorprüfung grün; neu für den Inhaber: Vercel-Tarif
  Pro, zweites Vercel-Projekt von GitHub lösen, bei Stripe Kontoauszugstext und Support-E-Mail.
- 2026-12-14 · A-175: Roadmap zum Livegang zusätzlich als PDF im Design der Seite für den Inhaber (liegt nicht im
  Repo, sondern intern unter `_werkstatt/ausbau/daten/roadmap/`).
- 2026-12-14 · Livegang 58 geprüft (Freiraum und Cookie-Hinweis in der Produktion). A-174 Feinschliff: Links im Fuß
  behalten beim Umbruch ihre Luft, Karten in Wischleisten stehen am Telefon 18 px auseinander.
- 2026-12-14 · A-171 bis A-173: Mobil mehr Freiraum (Seitenrand 28 px als Token, Abschnitte 72/48 px, Kacheln
  18 px, Randläufer bis an den Bildschirmrand), Cookie-Hinweis als Karte mit Rand und Schatten (46 von 46 Punkten mit
  Test-ID), Roadmap für den Livegang am 19.12. als Dokument für den Inhaber; kritischer Pfad ist die Stripe-Aktivierung.
- 2026-12-13 · A-170 Deploy-Bereitschaft: Livegang 56 und 57 geprüft (Seiten, Messwerte, Kopfzeilen, Vercel ohne
  Fehler). Cookie-Hinweis mit erfundener Mess-ID lokal belegt (46 von 46 Punkten); Prüfskript für die echte Mess-ID
  unter `_werkstatt/ausbau/werkzeuge/livegang/einwilligung.cjs`. Go-Live-Liste mit allen optionalen Variablen.
- 2026-12-13 · A-167 KI-Berater antwortet frei im Gespräch: Qwen 3.5 (2B, Rückfall 0,8B), Verlauf, bessere Suche,
  Humanizer (Fließtext ohne Listen und Gedankenstriche) und Prüfung je Satz; drei Läufe des Prüfstands, Regeln nur
  verschärft. A-168 Einwilligung mit Fassung und zwölf Monaten, Löschen ohne Reste. A-169 Passwortregel (12 Zeichen),
  Statusabruf je Adresse begrenzt, kein Referer von Schlüsselseiten. Gegenprüfung: 11 Befunde bestätigt und behoben.
- 2026-12-13 · A-166 KI-Berater auf jeder Seite rechts (Schublade mit `/berater-fenster` im iframe; ab 1024 px angedockt,
  Gespräch und Modell überstehen Seitenwechsel) und WhatsApp-Knopf der Schlüssel Schmiede (Wurf, Einrasten, Begrüßung je
  Thema). Neues Feld `firma.whatsapp` mit additiver Migration. Nummer und Datenschutz: MA-92; Stripe-Konto: MA-93.
- 2026-12-13 · A-165 Wunsch „lokales Modell per WebGPU nach Einwilligung, Chat mit KI rechts daneben“: Eine Bibliothek
  „Stapi“ gibt es nicht; der Bestand `/ki-berater` (WebLLM, Qwen 2.5) erfüllt den Wunsch. In Produktion belegt: kein
  fremder Abruf vor der Einwilligung, danach Modell geladen und geprüft in 17 s. Eine fertige Antwort braucht echte Grafik.
  Behoben: Scrollen im Berater folgt dem Bewegungsschalter (Wächtertest). Datenschutz-Nachträge in MA-80.
- 2026-12-13 · Livegang 54: main auf 27c600df (A-165 und „Lokal“ L-063). lauf.sh: Markup und sichtbarer Text auf
  245 Seiten gleich, anders nur das Berater-Bündel; Scrollen und Einwilligung in Produktion nachgeprüft.
- 2026-12-13 · A-164 Auftrag „10/10“: Bewegungsbühnen laden erst ab 1024 px und bei „Bewegung an“ (LCP simuliert
  2,96 s, echt 1,83 s, CLS 0; Z-09 bleibt bei MA-91). Kaufweg: Sperrgrund und Vertrauensanker im Warenkorb,
  Schließplan-Bedingung auf `/` und `/shop`, „Auf Anfrage“ an Startkacheln, Messanleitung direkt aus dem Konfigurator.
  Thin Content: Normen und Fachbegriffe auf dünnen Seiten, indexierbar unter 300 Wörtern 36 → 27, zweite Runde → 25.
  Prüfkette grün, DB-Tests 248/248, Go-Live-Liste (gegengeprüft) und Vorher/Nachher in
  `docs/abnahme/GO-LIVE-10-10.md`.
- 2026-12-13 · Livegang 52: main nach Zusammenführen der Sitzung „Lokal“ auf 06af5ec3 (18:07). lauf.sh: 244 Seiten
  200, Beispiele 404, Nebendomains 308; sichtbarer Text nur auf den 14 Seiten aus H4 und der Startseite (H3) anders.
- 2026-12-13 · Livegang 53: main auf 6cc413c6 (Thin Content zweite Runde). lauf.sh: 227 von 245 Seiten bytegleich,
  sichtbarer Text nur auf den drei Seiten aus H4b anders.
- 2026-12-13 · Livegang 51: main auf 30e43452 (A-163), lauf.sh gegen Livegang 50 ohne Abweichung außer den neuen
  Bildern mit „Symbolbild“ auf 15 Seiten, nur F01 bleibt Platzhalter, Anleitungen aus Payload zeigen die Zeichnungen.
- 2026-12-13 · A-163: Runde 9 eingelesen, 30 Bilder gebunden (Register 135 → 165, `bildId` an 16 Festartikeln,
  K45 bis K49 als Rubrikbilder, Zeichnungen E01 bis E06 über den Motivtext der Anleitungsschritte); vier strittige
  Bilder nach Zoomprüfung bestanden; F01a, K31a, K36a fehlen; 16 Logo-Entwürfe nicht übernommen (MA-12).
- 2026-12-13 · Livegang 50: main auf bf68559b (nur Werkstatt und Doku, Runde 9), lauf.sh gegen Livegang 49 ohne
  Abweichung, 244 Seiten 200 mit noindex, Produktion bei 390 und 1440 px ohne Mangel; Startblatt Runde 9 an den Nutzer.
- 2026-12-13 · A-162: Runde 9 für alle Platzhalter (33 Zeilen). Entscheidung: Vorlagen nur mit CC0 oder gemeinfrei
  (Commons, Openverse), weil Pexels, Unsplash und Pixabay die Nutzung mit KI beschränken; Kontakt-Fassade und
  Anfahrtskarte bleiben beim Inhaber, Markenartikel bekommen das Symbolbild K27b (Rändelräder ohne Ziffern, MA-84 a),
  die Foto-Anleitungen Zeichnungen (G-45); Runde 8 ist abgelöst.
- 2026-12-13 · Livegang 49: main auf 8a262bc1 (nur Akten), lauf.sh gegen Livegang 48 ohne Abweichung, 244 Seiten 200
  mit noindex, Produktion bei 390 und 1440 px ohne Mangel; Platzhalter A04 und F02 auf der Startseite unter „Für dich“.
- 2026-12-13 · A-161: Abschluss auf Auftrag „Alles finalisieren und live schalten“. Entscheidung: Zustand „wartet“
  statt „abgeschlossen“, weil Z-04, Z-05, Z-09 und Z-12 den Inhaber brauchen; Anker `.claude/rules/mission.md` entfernt;
  Livegang 49 mit Schaufenster, den vollen Betrieb schaltet der Inhaber (MA-23).
- 2026-12-13 · Livegang 48: main auf 76d05142, lauf.sh gegen Livegang 47 ohne Abweichung außer den 14 gewollten
  Textstellen; 244 Seiten 200, Nebendomains 308; Produktion bei 390 und 1440 px geprüft.
- 2026-12-13 · A-160: Z-03 belegt: 227 Kundenservice-Aussagen mit Quelle (`.mission/RECHERCHE-Z03.md`), drei Stellen
  berichtigt, „Wir antworten persönlich“ ohne Quelle gestrichen. Entscheidung: Das Bildregister bleibt auf dem Server;
  Leerzustand und Alert bekommen ihr Bild vom Aufrufer, die Artikelkachel steht ohne `'use client'`. Startseite 18
  statt 21 Skripte, LCP simuliert 2,90 s statt 3,27 s (Budget 2,5 s, Z-09 bleibt offen).
- 2026-12-13 · A-159: Abnahme der Mission mit frischen Belegen: Z-01, Z-02, Z-06, Z-07, Z-08, Z-10 und Z-11 erfüllt;
  offen sind Z-03 (Quellentabelle läuft), Z-04 (M2, MA-89/MA-90), Z-05 (Codelinien, MA-34), Z-09 (LCP 3,27 s) und Z-12 (Lokal).
  Entscheidung: Bestellschritte der Konfiguratoren zählen bei Z-08 nicht als Inhaltsseiten (Arbeitskopf ohne Bild).
- 2026-12-13 · Livegang 47: main auf de6ad8db, lauf.sh gegen Livegang 46 ohne Abweichung; 17 PDFs getaggt mit de-DE,
  56 Lexikonziele 200; Momente GE097, GE099 und GE100 in Produktion bei 390 und 1440 px.
- 2026-12-13 · A-158 (Z5): Momente der Runde 7 eingebunden: 404 GE097, Bestätigung GE098, leerer Warenkorb GE099,
  Suche ohne Treffer GE100. Entscheidung: Graustufen auf schwarzer Bühne wie die Signaturmotive statt Helligkeit als
  Deckkraft (ergab ein Negativ). Damit ist Z5 erledigt.
- 2026-12-13 · Livegang 46: main auf ad733560, lauf.sh gegen Livegang 45 ohne Abweichung, Sitemap 237 Adressen;
  Ladebewegung in Produktion bei 390 und 1440 px bewegt und ruhig geprüft, Kacheln wie lokal.
- 2026-12-13 · A-157 (Z5): Im ersten Bildschirm zeichnet sich das Schlüsselprofil unter der Frage, danach folgen die
  Kacheln (Takt 0,1 s / 0,55 s, nur CSS, CLS 0, bei „ruhig“ sofort da). Entscheidung: oberer Hero-Abstand ab lg 96 → 60 px,
  damit die sechs Kacheln bei 1440 × 900 ganz im Bild bleiben. Haarlinie von `Profillinie voll` zerfiel breit, behoben.
- 2026-12-13 · A-138 (Z7): Funktionsliste besteht 19 von 19 gegen den Build, Tastatur 4 von 4. Entscheidung: Festartikel
  BKS PZ88 statt Beispiel-Codelinie, Leerzustand der Codelinien geprüft, F-07 nur mit schreibender Anfrage (strenger).
- 2026-12-13 · Livegang 45: main auf 65821eee, lauf.sh gegen Livegang 44 ohne Abweichung, Sitemap 237 Adressen, Stichprobe 8 von 8. Tor M6 bestanden.
- 2026-12-13 · A-156 (M6): Lexikon 126 Begriffe, Anleitungen als getaggte PDFs mit Seite „Dokumente“, 32 neue
  Ratgeber (zusammen 40, eigener Anteil 52 bis 81 %), Beitragsfotos aus dem Bildregister, Fachbegriffe je Ratgeber
  nur ohne Wiederholung des Beitrags (29 Ratgeber). Onpage-Median 822 Wörter, 125 von 237 Seiten ab 800.
  Entscheidung: Ein Begriff kommt nur unter einen Ratgeber, wenn der Text ihn nennt, aber nicht selbst erklärt
  (zwei Haiku-Prüfrunden, Test gegen wörtliche Wiederholung); die Übersicht /ratgeber bleibt ein Raster.
- 2026-12-13 · Livegang 44: main auf 40397105, lauf.sh gegen Livegang 43 ohne Abweichung, Stichprobe Rubriken, Artikelarten ohne Offer, Sitemap 204 Adressen. Tor M5 bestanden.
- 2026-12-13 · A-155 (M5): Rubrikenbaum der Schließtechnik (19 Kategorien), 26 Artikelarten auf Anfrage (vier
  BKS-Panikschlossserien indexierbar, 22 allgemeine noindex), eBay-Importbeweis mit Testdatei, Bildaufträge Runde 8
  (16 Motive; zehn Artikelarten mit vorhandenem Symbolbild). Entscheidung: „mit Preisen“ nur bei Preisen (R9).
- 2026-12-13 · Livegang 43 (959b5472: A-154 M4) live und geprüft; lauf.sh 0, Stichprobe 7 von 7.
- 2026-12-13 · A-154 (M4): /branchen und neun Branchenseiten mit Pflichten (Art, Fundstelle, Herausgeber),
  Prüfliste als PDF, vorbelegte Anfrage, Wissen im KI-Berater. Entscheidung: keine Sammlung, feste Daten mit
  zod-Schema; Faktenprüfung 12 von 13 Befunden bestätigt und nachgebessert.
- 2026-12-13 · A-150 (M2-T07, Teil 1): Faktenprüfung per Workflow, 165 Aussagen, 6 Korrekturen in den Ratgebern.
  Slop-Scan vor und nach M2 gleich. Rechtstexte unverändert.
- 2026-12-13 · A-149 (M2-T02, Teil 2): acht Festartikel von BKS und BURG-WÄCHTER mit technischen Angaben von der
  Herstellerseite (BKS 359 bis 448 Wörter). abus.com lehnt den Abruf ab: MA-90. Entscheidung: Ultracode ist an;
  Fakten, die nicht am Rohtext prüfbar waren, gelten nur bei zwei gleichen, unabhängigen Auslesen (Workflow, Haiku).
- 2026-12-13 · Livegang 40 (0d6be9c9: A-146 bis A-148) live und geprüft.
- 2026-12-13 · Livegang 41 (594adf82: A-149, A-150) live und geprüft; lauf.sh 0, Stichprobe 5 von 5.
- 2026-12-13 · Livegang 42 (1804384f: A-152 M3) live und geprüft; lauf.sh 0, Stichprobe wie erwartet (ohne Linien
  Leerzustand „Code anfragen“, keine Herstellerseiten).
- 2026-12-13 · A-152 M3: Herstellerkacheln, Galerie neben der Liste, Sortieren, Herstellerseite mit Fundstelle, Nachweis und Bestellweg. Entscheidung: sichtbar erst mit echten Linien (A-046, MA-34); „Neueste zuerst“ nur mit Anlagedatum aus dem Backend.
- 2026-12-13 · A-148 (M2-T02, Teil 1): Festartikel zeigen die Fachbegriffe, die ihr Text selbst nennt. Normen
  bewusst nicht (R4). Herstellerangaben folgen.
- 2026-12-13 · A-147 (M2-T03): alle acht Ratgeber mit belegter Vertiefung (41 Abschnitte, jede Zahl mit Quelle
  im Repo, 454 bis 714 Wörter). Entscheidung: kein Auffüllen bis 800 Wörter (R3).
- 2026-12-13 · Livegang 39 (b446afa8: A-144, A-145) live und geprüft. A-146 (M2-T04): Anleitungen zeigen
  Fachbegriffe aus ihrem Text. Drei liegen über 300 Wörtern. Für die übrigen fünf fehlen Praxisangaben des
  Inhabers (MA-89). Die Einleitung des Abschnitts folgt jetzt dem Inhalt.
- 2026-12-13 · A-145 (M2-T05): Leistungsseiten zeigen „Normen und Fachbegriffe“ aus dem Informationsportal, nur
  bei eindeutigem Bezug. Neun Seiten liegen jetzt über 300 Wörtern. Acht bleiben darunter, weil der Text des Inhabers fehlt (MA-88).
- 2026-12-13 · Livegang 38 (d6fcaf09: A-142, A-143) live und geprüft. A-144 (M2-T06): Anfrageseiten erklären
  Ablauf, Unterlagen, Nachweis und Antwortweg aus den Rubrikdaten (`AnfrageKontext`).
- 2026-12-13 · A-143 Meide-Liste: Überschriften-Maske nur im ersten Abschnittskopf, Knopfradius statt Pillen,
  toter Glas-Chip entfernt. Entscheidung: kein Entwurfs-PR nach MC §4. `main` zieht nach jeder grünen Prüfung per
  Fast-Forward nach (Freigabe des Nutzers), ein PR wäre beim nächsten Livegang sofort zusammengeführt. Den Stand
  zeigen dieses Logbuch und `_werkstatt/ausbau/ENTSCHEIDUNGEN.md`.
- 2026-12-13 · A-142: 94 Gestaltungselemente der Runde 7 zugeordnet (77 Kennungen, 23 fehlen); neun
  Signaturmotive im dunklen Abschlussband je Bereich (`src/lib/visual/band-signatur.ts`).
- 2026-12-13 · Livegang 37 (25055082) live und geprüft: http, Vergleich, robots, Domains, Berater-Probe der
  Produktion ohne Mangel. Meilenstein M1 bestanden.
- 2026-12-12 · Entscheidung: Der Mission-Branch bleibt `claude/charming-heisenberg-q4ocfc` und wird nicht
  `claude/mission-…`. Grund: Die Sitzung schreibt ihn vor, der ganze Ausbaulauf läuft darauf, und Livegänge sind
  Fast-Forwards von ihm.
- 2026-12-12 · Entscheidung: `.claude/settings.json` (Opus führt, Haiku zuarbeitend) ist nach MISSION CONTROL
  angelegt, obwohl LEITSTAND G10 sonst unveränderte Claude-Code-Einstellungen verlangt. Grund: Der Nutzer stellt
  MISSION CONTROL über die Repo-Regeln.
- 2026-12-12 · Entscheidung: Es gibt keine Jury und keine Prüfer-Agenten mehr. Die Pflichtprüfung ist der Skill
  `verify` (`.claude/skills/verify/`). Grund: MISSION CONTROL X/XY.
- 2026-12-12 · A-141 KI-Berater:
  - Wissen aller Seiten: Einleitungen, häufige Fragen, ABUS Magtec;
  - 31 Themen mit Quellenzeile;
  - Füllwörter „dauert/funktioniert/läuft“;
  - höchstens zwei Abschnitte je Quelle;
  - Fokus bleibt im Eingabefeld;
  - Fragenbatterie 98 von 150 unter den ersten drei.
  Pfade: `src/lib/berater`, `content/berater/themen`.
- 2026-12-12 · Auf `main` liegen 94 neue Bilder im Eingang (806dd5d8, F5g), vom Nutzer hochgeladen.
- 2026-12-12 · Livegang 36 (0a064aeb): axe-Befunde und Leerzustand der Suche (A-135). Ältere Einträge stehen in
  `_werkstatt/ausbau/ENTSCHEIDUNGEN.md` (A-001 bis A-141).
