# ENTSCHEIDUNGEN des Ausbaulaufs

Form folgenreicher Einträge: Ziel → drei Wege → Bewertung (Nordstern, Belege, Risiko für Bestand und Sicherheit, Aufwand, Kontingent) → Umkehrprobe → Folgen zweiter Ordnung.

## A-001 · Datenweiche als Nutzer ubuntu (2026-11-02 22:22, E0)
- Ziel: Jeder Projektbefehl läuft ohne Weg zur Produktion, und Build mit Postgres sowie Datenbanktests laufen in dieser Umgebung (root).
- Wege: (1) Befehle als root mit JSON-Modus, Postgres-Weg als Ausnahme · (2) sicher.sh führt jeden Befehl als ubuntu aus und stellt ein eigenes Postgres auf 127.0.0.1:5433 bereit · (3) Projektskripte (db.mjs) für root umbauen.
- Bewertung: (1) lässt Z-02 (Build mit lokalem Postgres, DB-Tests) unbelegt. (3) ändert Bestand ohne Nutzen für die Seite. (2) ändert keine Projektdatei, deckt beide Modi und hält .next mit einem Besitzer.
- Gewählt: (2). Umkehrprobe: Entfernen von sicher.sh stellt den Ausgangszustand her; chmod a+rwX ändert keine von Git erfassten Rechte.
- Folgen: Agenten dürfen Projektbefehle nie direkt starten (gemischte Besitzer). Prüfwerkzeuge im Browser laufen als root, sprechen nur HTTP auf localhost.

## A-002 · Arbeitsordner aus Lint, Typprüfung und Tests ausschließen (2026-11-02 22:22, E0)
- Ziel: Prüfwerkzeuge in _werkstatt beeinflussen weder Build noch Prüfungen der Seite (Auftrag 8.3).
- Umsetzung: "_werkstatt/**" in eslint.config.mjs, "_werkstatt" in tsconfig.json, '_werkstatt/**' in vitest.config.ts. Kein Produktcode wird ausgenommen (G8 gewahrt). Beim Abschluss wieder entfernt, wie im Gestaltungslauf (Commit 504e905).

## A-003 · Schriften: Inter weicht, IBM Plex Sans trägt Text und Überschrift (2026-11-02 23:56, E0 für E2)
- Ziel: S1 ohne Treffer (Inter steht auf der Liste), Fließtext mobil mindestens 17 px, Schriften selbst gehostet als Dateien mit Teilmengen und angepasster Ersatzschrift, höchstens 250 KB, Handschrift der Werkstattzeichnung erhalten.
- Wege: (1) IBM Plex Sans für Text und Überschrift, Plex Mono für Codes und Maße · (2) Plex Sans für Überschriften, Atkinson Hyperlegible Next für Text (sehr gut lesbar), Plex Mono · (3) eine neue Familie für alles.
- Bewertung: (1) hält die Leitidee „Werkstattzeichnung“ (KERN 1.19, K-001, K-006) und eine Familie mit zwei Schnitten, rund 130 KB (Plex Sans latin 400/500/600/700 je etwa 22,6 KB, Plex Mono 400/500 je etwa 20 KB), liegt schon als @fontsource-Datei im Projekt (OFL). (2) liest sich für Ältere noch klarer, bringt aber eine dritte Familie, mehr Bytes und einen Stilbruch. (3) verwirft den Bestand ohne Not.
- Gewählt: (1), lokal über next/font/local mit Dateien unter src/fonts (Lizenzdatei OFL daneben), Teilmenge latin, latin-ext über unicode-range nur bei Bedarf (Š in Škoda), adjustFontFallback Arial. Fließtext mobil 17 px, Zeilenlänge 60 bis 75 Zeichen, Silbentrennung hyphens auto mit lang de.
- Umkehrprobe: Rückbau auf next/font/google ist eine Zeile je Familie. Folgen: Inter entfällt auch in Mails und Druck (Ersatzname Roboto in Mails bleibt Systemschrift); Tests, die Schriftnamen prüfen, anpassen.

## A-004 · PDF-Bibliothek für Vorgangsblatt, Schließplan, Begleitschein und Partnervertrag (2026-11-02 23:56, E0 für E2)
- Ziel: echte PDF-Dateien serverseitig (Anhang an Benachrichtigungen, Abruf im Admin), mit Fotos als Vorschau, Tabellen, Umlauten, ohne Browser.
- Wege: (1) pdfkit 0.20.2 (MIT, gepflegt, Stand 2026-09-07, reines JavaScript, Bilder und eingebettete Schriften) · (2) @react-pdf/renderer 4.9.0 (MIT, gepflegt, baut auf pdfkit, JSX-Vorlagen, schwerer) · (3) pdf-lib 1.17.1 (MIT, seit 2022 ohne Release) · (4) Chromium-Druck (zu schwer für Serverfunktionen).
- Bewertung: (1) kleinste gepflegte Grundlage ohne Browser, läuft in Vercel-Funktionen, landet nie im Client. (2) bequemer, aber zusätzliche Schicht und bekannte Bündelungsprobleme mit Next. (3) ungepflegt. (4) Kaltstart und Größe.
- Gewählt: (1), nur serverseitig (serverExternalPackages, Schriftdaten über outputFileTracingIncludes), Plex Sans als TTF eingebettet. Neue Laufzeitbibliothek nach G7: Lizenz MIT, Größe ausgepackt 10,5 MB (Server), Pflege aktiv. Das HTML-Druckblatt bleibt als Ansicht bestehen (Bestand).
- Umkehrprobe: Das Vorgangsblatt-System kapselt pdfkit hinter einer Funktion erzeugePdf(blatt); ein Wechsel betrifft eine Datei.

## A-005 · Regeln für Stilprüfer und Slop-Scan (2026-11-02 23:56, E0)
- Halbgeviertstrich in Zeit- und Zahlenbereichen (09:00–13:00, 30–35 mm) gilt nach Duden als Bis-Strich, nicht als Gedankenstrich; G-48 und Abschnitt 14 meinen den Gedankenstrich. Entscheidung: Bereiche schreiben wir mit „bis“ (09:00 bis 13:00 Uhr) wo Text ist, und lassen den Bis-Strich nur in Tabellen und Maßangaben zu; stil.mjs zählt ihn getrennt als „Bis-Strich“.
- Die Firmierung „SCHLÜSSELMACHER24 – Inhaber Mina Saad“ ist eine Firmenangabe (G9, Firmendaten unantastbar). Sie bleibt; stil.mjs führt sie als Ausnahme.
- Fragen in Akkordeon-Titeln (FAQ) sind Überschriften echter Kundenfragen und erlaubt; stil.mjs zählt nur Fragen im Fließtext.
- Lila- und Indigoprüfung umfasst 230 bis 330 Grad. Die Bereichsfarbe Schließanlagen (292 Grad) verstößt gegen S2 und wird in E3 neu gesetzt.
- „folgt“, „analog“ zählen nur in eckigen Klammern oder allein stehend als Platzhalter; Markennamen mit Bindestrich (Mercedes-Benz, Burg-Wächter, Rolls-Royce) stehen auf der Ausnahmeliste.

## A-006 · Rubriken-Modell als eine Datenquelle (2026-11-02 23:56, E0 für E2)
- Ziel (G-11, Auftrag 10): Hub, Navigation, Sitemap und Rubrikseiten lesen Rubriken aus einer Quelle; eine neue Rubrik entsteht ohne Umbau.
- Wege: (1) neue Payload-Sammlung „rubriken“ mit Spiegel content/rubriken.json, gelesen über die vorhandene Datenweiche lib/data · (2) Erweiterung von „leistungsseiten“ · (3) Global „Navigation“.
- Bewertung: (1) passt zum Muster aller Inhaltsdaten (Sammlung plus JSON-Fallback plus Seed mit Startwert-Abgleich), trennt Rubrik (Einstieg, Ablauf, Abschluss) von Leistungsseite (Fachinhalt). (2) vermischt zwei Zwecke und bricht Bestandsseiten. (3) wäre ohne Versionen, Papierkorb und Reihenfolge pro Eintrag schwer pflegbar.
- Gewählt: (1). Felder: kennung, name, laienname, erklaerung (eine Zeile), icon (Schlüssel aus dem eigenen Formsystem), ziel (Pfad), ablaufschritte (Titel, Text, Icon), abschlussart (kasse, anfrage, termin-anzahlung, angebot-zahlungslink, beratung), formular (Kennung der Formulardefinition), pflichtUploads, berechtigungsnachweis, status (live, spaeter, aus), reihenfolge, navigationsgruppe (autoschluessel, code, sperrschliessung, schliessanlagen, mehr), imHub (ja/nein), bereich (Verweis auf den Vorgangsbereich). Bereiche der Vorgänge bleiben ein Enum und wachsen additiv.
- Umkehrprobe: Ohne Datenbank liest die Seite content/rubriken.json; fällt die Sammlung weg, bleibt die Seite mit dem JSON lauffähig. Folgen: navigation.ts wird zur Ableitung aus Rubriken plus festen Einträgen (Ratgeber, Über uns, Kontakt, Partner werden); Header wird asynchron mit Daten versorgt.

## A-007 · Bewegungsmodul mit Schalter (2026-11-02 23:56, E0 für E2)
- Ziel (G-06, Auftrag 12): ein zentrales Modul liest reduzierte Bewegung, Zeigerart und die Wahl „Bewegung an oder ruhig“, startet nach der Systemeinstellung und merkt sich die Wahl im Gerät.
- Gewählt: Attribut data-bewegung="an|ruhig" auf html, gesetzt von einem kleinen Inline-Skript vor dem ersten Rendern (CSP erlaubt script-src 'unsafe-inline' bereits; das Skript bekommt zusätzlich eine feste Prüfsumme im Test), localStorage-Schlüssel sm24-bewegung mit try/catch, Standard aus prefers-reduced-motion. CSS koppelt alle Animationen an [data-bewegung="an"]; die ruhige Fassung ist eigens gestaltet (gleiche Information, keine Lage- oder Größenänderung). Schalter im Fußbereich als Umschaltknopf mit aria-pressed, dazu Pause-Knöpfe an jeder Dauerschleife. Jede Animation trägt data-motion mit Registerkennung (B-xx). Die vorhandene CSS-Mechanik bleibt die einzige Bewegungsbibliothek; framer-motion bleibt ungenutzt (D-004, Entscheidung beim Inhaber).

## A-008 · Hub und Eingangsinszenierung (2026-11-02 23:56, E0 für E2)
- Ziel (G-01 bis G-05, G-07): erster Bildschirm mit Frage, einem Satz, zwölf Kacheln aus den Rubriken und Anrufen; alle Kacheln bei 390 × 844 und 1440 × 900 ohne Scrollen, mindestens neun bei 360 × 780; Inszenierung neben der Auswahl, die nichts zurückhält.
- Wege für die Inszenierung: (1) Pfad-Morphing eines SVG (Schlüssel wird Zylinder) · (2) physische Erzählung aus erlaubten Eigenschaften: ein kurzer Autoschlüssel fährt in einen Profilzylinder (Lage), der Kern dreht (Drehung), der Zylinder rückt in einen Schließplan aus mehreren Türen (Lage, Größe, Deckkraft) · (3) Diashow von Einzelbildern.
- Bewertung: (1) verletzt die Regel „nur Lage, Größe, Drehung und Deckkraft“ und ist teuer. (3) ist Vorlage. (2) erzählt das Angebot als einen Handgriff der Werkstatt, ist günstig zu rendern und hat eine natürliche ruhige Fassung (Endbild des Schließplans).
- Gewählt: (2). Mobil steht die Inszenierung als kleines Band über der Frage (höchstens 96 px hoch), am Desktop rechts neben dem Kachelraster; das größte Element ist die Überschrift mit der Frage, nie die Grafik. Startzustand an einer Klasse, die das Inline-Skript setzt; nach 2 s zeigt ein Zeitlimit alles; ohne JavaScript ist alles sichtbar. Schlüssel mit glaubwürdigen Proportionen (G-07): Länge zu Reidenhöhe etwa 2,6 bis 3 zu 1 statt heute 4,15 zu 1 (Zielmaß nach FACHWISSEN zu bestätigen).

## A-009 · Fahrzeugkatalog aus KBA FZ 12 mit Baujahr als Kundenangabe (2026-11-03 02:20, E2)
- Ziel (G-14, Z-07): Marke, Modell und Baujahr aller in Deutschland gängigen Pkw von 1998 bis 2026 aus einer Datenbank mit belegter Herkunft, mindestens 95 % des Bestands.
- Wege: (1) Marken und Modellreihen aus KBA FZ 12 (Bestand 1.1.2026), Baujahr wählt der Kunde aus 1998 bis 2026, Bauzeiträume je Reihe nur, wo eine Quelle sie nennt · (2) Generationen und Bauzeiträume aus Wikidata als Hauptquelle · (3) Katalog von Hand aus Herstellerseiten.
- Bewertung: (1) ist amtlich, vollständig gewichtet (649 Reihen, 97,33 %), mit Quellenangabe nutzbar und jährlich erneuerbar; die Abdeckung ist direkt messbar. (2) scheitert an der per robots.txt gesperrten Abfrage und an uneinheitlichen Datumsfeldern. (3) ist nicht wiederholbar und fehleranfällig.
- Gewählt: (1). Import `scripts/fahrzeuge-import.mjs` aus der KBA-Datei (die Rohdatei liegt nur unter `_werkstatt/ausbau/daten`; ins Projekt geht der abgeleitete Katalog `content/fahrzeugkatalog.json` mit Marke, Anzeigename der Reihe, KBA-Name, Bestand, Rang und Quellenvermerk). Aliasliste für Markennamen. Ziel: alle benannten Reihen, mindestens die 535 Reihen für 97 %. Transponder, Klonbarkeit, Gehäuse und Leistungen sind Felder je Reihe mit eigener Quelle oder „unbekannt“; Klonbarkeit nur „bestätigt“ nach Bogen KLONBAR.
- Folgen: Der Bestand (12 Marken, 49 Modelle in content/vehicles.json mit Preisgruppen und Schlüsselarten) bleibt; der Katalog ergänzt ihn. Modellseiten mit eigener Substanz bleiben nur für gepflegte Modelle indexierbar (Index-Steuerung). Der Fahrzeugwähler zeigt alle Reihen, die Preisanzeige nur für gepflegte Modelle; sonst Anfrage (G-15).

## A-010 · Versand-Adapter mit Begleitschein als Standard (2026-11-03 02:20, E2)
- Ziel (G-24, G-25, Z-08): Einsenden mit Label oder Versandmarke auf Kosten des Betriebs, versichert oder unversichert, Rückversand mit Status, ohne Zugang lauffähig.
- Befund (E1-RECHERCHEUR-02): Internetmarken aus der eigenen Portokasse dürfen laut AGB nicht für Kundensendungen genutzt werden; für Kundenlabels ist DHL Retoure mit Geschäftskundenvertrag vorgesehen (Retouren-API).
- Gewählt: Schnittstelle `Versand` mit drei Umsetzungen: `attrappe` (Tests), `begleitschein` (PDF mit Vorgangsnummer, Anschrift der Werkstatt, Inhalt, Hinweis zur Frankierung; Standard), `dhl-retoure` (hinter `VERSAND_PROVIDER=dhl-retoure` und den Zugangsdaten des Inhabers; erst mit Vertrag aktiv). Wahl versichert oder unversichert mit Beträgen aus den Einstellungen; ohne Retourenlabel nennt die Seite die Portopreise der Post als Empfehlung und verspricht nichts „kostenlos“ (R9), bis der Schalter „Retourenlabel aktiv“ gesetzt ist.
- Umkehrprobe: Schalter aus führt zurück zum Begleitschein; Vorgänge behalten ihren Status.

## A-011 · Kapazität und Paketraten (E2, L0 Runde 2)
- Ziel: belastbare Tage für den Plan (Auftrag 9: Pakete je Tag je Kostenklasse, 20 % Puffer), nach E4 neu kalibriert.
- Grundlage E0 und E1 (gemessen): Haiku-Pakete brauchten 15 bis 95 Minuten, Recherchen 60 bis 95, Prüf- und Datenpakete 15 bis 40; vier Plätze liefen meist voll. Daraus etwa 24 Haiku-Pakete der Klasse M je Tag bei vier Plätzen, wenn das Kontingent es trägt. Opus-Kernpakete laufen in der Hauptsitzung nacheinander, gemessen E3-OPUS-01 mit etwa 60 Minuten; Jury, Bildsätze und Kernpakete der Klasse L daher etwa 6 je Tag.
- Gewählt: S 36, M 24, L 6 je Tag, Puffer 20 %. Ergebnis im Plan: 14,5 Tage. Nach dem Referenztor (E4) misst plan.mjs die tatsächlichen Dauern; die Raten werden dann ersetzt.
- Folge: Pflichtpakete dürfen nie von Kür abhängen; EA-PRUEFER-01 hängt deshalb nur an E9.

## A-012 · Befunde der Vorab-Prüfung E2-PRUEFER-02 (2026-11-03 03:20, E2, letzte Runde)
- Umgesetzt im Plan (plan-erzeugen.py, PLAN-PRÜFUNG OK, 138 Pakete): Schreibrechte für Registrierung und Migrationen bei E3-OPUS-06, -07, -08 und E7-OPUS-02; E3-Kette gelockert (E3-OPUS-09 nach E3-OPUS-04 in Welle 3, E3-OPUS-10 in Welle 2, E3-OPUS-08 in Welle 5 wegen gemeinsamer Migrationen, E3-UPGRADE-01 nach -08, -09 und -10); Bögen (E3-DATENPFLEGER-03) in Welle 1, damit der Inhaber früh antworten kann; Kür an frühe Vorgänger statt an E9-PRUEFER-01, damit sie im Leerlauf vorgezogen werden kann (Auftrag L2), Pflicht hängt weiter nie an Kür; Bestandsabgleich in neun Pakete zu höchstens 36 Anforderungen; E8-OPUS-04 mit MENSCHEN.md; Etappen-Tage an die Kapazität angeglichen (Summe 14,4); E10-Tor mit LAUFZEIT.
- Umgesetzt im Werkzeug: `plan.mjs naechste --auffuellen` füllt freie Haiku-Plätze mit bereiten Pflichtpaketen späterer Etappen (früheste zuerst), die Kür bleibt im Vorrat, solange ein Pflichtpaket bereit ist; ohne Schalter bleibt das Verhalten gleich. Fehlt die Paketdatei eines Haiku-Pakets, meldet die Ausgabe „PAKETDATEI FEHLT“. Selbsttest N-12 neu, 59 von 59 grün.
- Verworfen mit Grund: (a) E1-OPUS-01 in drei Pakete teilen: Die Verdichtung ist eine zusammenhängende Arbeit des Orchestrators über dieselben Erhebungen; Teile erzeugten nur Übergaben. Sie läuft in Abschnitten zwischen den Wellen. (b) E1-AUTOR-01 nach E3: Das Interview soll den Inhaber früh erreichen; es bleibt in E1 und darf mit --auffuellen parallel zu E3 laufen. (c) E3-OPUS-04 ohne package.json und next.config.ts: Opus-Pakete führt der Orchestrator selbst und nacheinander aus; er bringt pdfkit in diesem Paket ein.
- Antwort auf die offenen Fragen: Die Dateihoheit gilt für alle gleichzeitig laufenden Pakete. Opus-Pakete laufen nacheinander in der Hauptsitzung; ein Haiku-Paket mit derselben Datei startet nie, solange das Opus-Paket läuft (naechste schließt Schreibrechte laufender Pakete aus). Die Woche misst der Tempomat aus rate_limit_event (list_events dieser Sitzung); fehlt ein frischer Wert, gilt der Schätzer kontingent.mjs mit Ziel 95 statt 99 als Sicherheitsabstand (KONTINGENT.md vermerkt die Quelle je Zeile).

## A-013 · Farbsystem OKLCH und Schriften als Dateien (2026-11-03 03:24, E3-OPUS-02)
- Ziel (Auftrag 12, G-05, G-06, S1, S2, Z-11, Z-13): Farben in OKLCH mit Abstufungsregel, kein Lila und kein Indigo, Fließtext für Laien, Schriften selbst gehostet mit Teilmengen und angepasstem Ersatz, Inter entfernt.
- Befund: Exakt umgerechnet lagen Code (284,8°), Schließanlagen (322,1°) und Service (347,3°, HSL 322°, also nach Slop-Scan lila) im Lila-Fenster; Sicherheit und Zylinder lagen in OKLCH nur 23° auseinander. Neun Bereiche mit je 30° Abstand passen nur außerhalb des Lila-Fensters (etwa 266° nutzbar), also mussten alle Töne neu verteilt werden.
- Wege: (1) nur die drei lila Töne verschieben (ergibt Abstände unter 30° in OKLCH) · (2) alle Töne nach Regel neu, Helligkeit je Stufe fest · (3) weniger Bereichsfarben (Bereiche teilen Töne).
- Gewählt: (2) mit Bezug zur Werkstatt (Messing, Kupfer, Stahlblau, Signalrot). Text- und Aktionsstufe L 0,485 ist genau die Helligkeit des Markenblaus, das unverändert bleibt (Wortmarke, G9); Grafikstufe 0,605. Kontraste: Text mindestens 5,45:1 auf `soft`, Grafik mindestens 3,26:1. Messing (97°) ist bei L 0,605 ein gedecktes Ocker; helle Flächen sind Creme, keine Gelb-Schwarz-Wirkung. Sichtprobe als Musterblatt (alt gegen neu) und an vier Seiten mobil.
- Schriften: IBM Plex Sans variabel statt vier Schnitten (45,7 statt 94 KB, eine Datei), Plex Mono 400/500/600; Dateien aus @fontsource 5.3.0 unverändert, OFL ohne reservierten Namen; kein neues Paket im Projekt. Kein automatischer Ersatz von next/font, sondern der bestehende maßgleiche Ersatz (gleiche Maße der variablen Schrift belegt). Nachgemessen: Kopfzeile bei 1024, 1280, 1440 und 1536 px ohne Überlauf, Links einzeilig.
- Umkehrprobe: Farben sind Daten in `area-theme.ts` und `globals.css`; ein Ton ändert sich an einer Stelle, die Tests prüfen Regel, Farbraum, Kontrast, Abstand und Lila-Fenster.

## A-014 · Bewegungsmodul: Attribut statt Medienabfrage (2026-11-03 03:39, E3-OPUS-03)
- Ziel (Auftrag 12, G-06, Z-12): ein zentrales Modul für reduzierte Bewegung, Zeigerart und den Schalter „an oder ruhig“; ohne JavaScript alles sichtbar; Pause an jeder Dauerschleife.
- Befund: Alle Animationen hingen an `@media (prefers-reduced-motion: …)`; ein Schalter auf der Seite kann eine Medienabfrage nicht umstellen. Tailwinds `motion-reduce:` lässt sich in Tailwind 3.4 nicht umlenken (eigene gleichnamige Variante wirkt nicht, gemessen im Build). `data-motion` trug bisher den Zustand `wait/play`, der Auftrag verlangt dort die Registerkennung.
- Gewählt: Attribut `html[data-bewegung]` aus dem Startskript als einzige Quelle; CSS mit `:where()` umgestellt (gleiche Spezifität wie vorher, per PostCSS-Umbau aller vier Blöcke); eigene Varianten `bewegt:` und `ruhig:` (19 Stellen umgestellt, Sperre im Test); ohne JavaScript gilt die ruhige Fassung. Eine ausdrückliche Wahl „an“ gilt auch gegen die Systemeinstellung (die Person hat sie selbst getroffen). `data-motion` trägt die Kennung, der Zustand steht in `data-zustand`; Werkzeug und Tests angepasst.
- Belegt im Browser (Produktions-Build): Standard „an“ mit Startklasse, nach 2 s ohne; Klick auf „ruhig“ stoppt `sm24-draw` und bleibt nach Neuladen; Systemeinstellung „reduzieren“ ergibt „ruhig“; ohne JavaScript kein Attribut, Schalter ausgeblendet, keine Animation.
- Umkehrprobe: Das Attribut ist eine Stelle; wer die Medienabfrage zurück will, ersetzt die Präfixe in globals.css und die zwei Varianten.

## A-015 · Vorgangsblatt als PDF: Inhalt, Schriften, Datenminimierung (2026-11-03 04:03, E3-OPUS-04)
- Ziel (G-37, E-08, E-58, E-110, E-115, E-117, L-093): jede Anfrage erzeugt für den Betrieb ein PDF mit allen Angaben, Fotos als Vorschau, Status und nächstem Schritt, Zahlungsbeleg und Verlauf; angehängt an die Betriebsmail, abrufbar im Admin; das Druckblatt bleibt als HTML-Ansicht.
- Gewählt: Inhalt aus denselben Feldern wie das Druckblatt (Test „enthält jede Angabe des Druckblatts“), dazu „Nächster Schritt“ je Status (Arbeitsablauf fürs Team, keine Zusage), Zahlungsbeleg als Stripe-Kennung, Endbetrag und der vorhandene Verlauf (`timeline`). Admin: Knopf „Vorgangsblatt als PDF“ neben „drucken“, Endpunkt `/api/vorgaenge/:id/vorgangsblatt-pdf` nur fürs Team, `no-store`, `noindex`. Mail: nur die Betriebsmail „eingang-team“ trägt das PDF; sie entsteht nach der Antwort an den Browser, ein Fehler kostet nur den Anhang. Die Kundenmail bleibt unverändert.
- Datenminimierung: Vorschaubilder nur für Schlüsselfoto, Objektfoto und Grundriss, höchstens sechs, auf 900 px verkleinert, als JPEG ohne Metadaten (keine Ortsangaben); Fahrzeugscheine und Dokumente nie als Bild, nur als Eintrag „im Backend“. Fußzeile auf jeder Seite: interne Unterlage mit personenbezogenen Daten.
- Schriften: WOFF statt WOFF2 und Teil-Läufe je Zeichen, weil fontkit leere oder fehlende Glyphen in den Teilschriften nicht lesen kann (gemessen: WOFF2 setzt unsichtbare Glyphen, leere Glyphen in Plex Mono und latin-ext werfen „Offset is outside the bounds“). Plex Sans aus dem vorhandenen Paket @fontsource/ibm-plex-sans, Plex Mono als eine WOFF-Datei in src/fonts/pdf (13 KB). Ergänzt A-004 (dort TTF geplant).
- Offen und bewusst nicht hier: ein eigenes Statusprotokoll mit „von, nach, wer“ (E-58) braucht ein neues Feld mit Migration und gehört zu E6-OPUS-04; bis dahin zeigt das Blatt den vorhandenen Verlauf.

## A-016 · Versand-Adapter umgesetzt (2026-11-03 04:12, E3-OPUS-05, zu A-010)
- Umgesetzt: `src/lib/versand/` mit Anbietern Begleitschein (Standard, PDF über den Blatt-Renderer, Anschrift zum Ausschneiden, Schritte, Porto als Empfehlung), Attrappe (`VERSAND_PROVIDER=attrappe`, für Tests und Probeläufe, als ATTRAPPE erkennbar) und DHL Retoure (`VERSAND_PROVIDER=dhl-retoure` plus `DHL_API_KEY`, `DHL_USER`, `DHL_PASSWORD`, `DHL_RETOURE_EMPFAENGER`, optional `DHL_API_BASIS`, Standard Sandbox; nur mit Schalter „Retourenlabel aktiv“). Scheitert das Label, bekommt der Kunde den Begleitschein. Die Datenweiche leert die neuen Variablen.
- Einstellungen: Gruppe „Schlüssel einschicken“ (Retourenlabel aktiv, Aufpreise versichert und unversichert, Portoempfehlung 4,45 € und 1,80 €, Haftung 25 €, Stand), Migration nur mit neuen Spalten und Standardwerten, JSON-Rückfall in content/settings.json und den Standardwerten, Seed ergänzt leere Felder.
- R9: `einsendeAngebot` sagt nur mit Schalter und eingerichtetem Zugang, dass der Betrieb das Porto zahlt; sonst „das Porto zahlen Sie bei der Post“ mit den Portopreisen als Empfehlung. Test sperrt „kostenlos“, „gratis“, „umsonst“ in allen sichtbaren Texten ohne Label.
- Offen (MENSCHEN.md MA-08, MA-18): Vertrag und Zugang für DHL Retoure, Entscheidung über Aufpreise und Portoerstattung. Die Schnittstellenfelder folgen der öffentlichen Beschreibung der Retouren-API v1; vor dem Livegang einmal in der Sandbox prüfen (gehört in die Livegang-Prüfung, E9-OPUS-03).
- Rückversand und Kundenstatus (G-25) baut E6 auf diesem Adapter (Weg „Einschicken“).

## A-017 · Übernahmen aus fremden Branches (2026-11-03 04:14, E3-OPUS-10)
- Geprüft (LAGEBILD Abschnitt 7, Kundschafter 06): fix/stripe-api-version (09e1d57), seo/json-ld-detailseiten (abc1908), dependabot next-react (fee7aff).
- Übernommen: (1) feste Stripe-API-Version `2026-08-26.dahlia` mit Dependabot-Sperre für Stripe-Hauptversionen und Hinweis in docs/LIVEGANG.md. Das installierte SDK 22.6.2 nutzt genau diese Version, das Zahlungsverhalten bleibt also gleich (G9); ein Test vergleicht die Konstante mit dem SDK. Grund: Ab 2026-09-30.endive lehnt Stripe `payment_method_types` ab, das der Bestand nutzt. (2) WebPage- und BreadcrumbList-JSON-LD auf den Detailseiten von Sicherheitstechnik und Tür- und Schließtechnik, nur die Seitendateien; die Brotkrumen sind sichtbar (R8).
- Nicht hier: React 19.3.1 und eslint-config-next 16.4.2 (fee7aff) sind Minor-Updates und gehören zu E3-UPGRADE-01; die Paketänderungen aus abc1908 entfallen (fremd zum Zweck).
- Umkehrprobe: jede Übernahme ist ein eigener Abschnitt im Commit und einzeln rücknehmbar.

## A-018 · Fahrzeugkatalog-Modell umgesetzt (2026-11-03 04:21, E3-OPUS-06, zu A-009)
- Sammlung `fahrzeugreihen` (Gruppe Autoschlüssel) mit Marke, Reihe, KBA-Name, Segment, Bestand, Rang, Quelle, Verweis auf ein gepflegtes Modell, Bauzeitraum nur mit Quelle, Transponder nur mit Quelle, Klonbarkeit (unbekannt, bestätigt, nein; sichtbar nur „bestätigt“ nach Bogen KLONBAR), Gehäuse, Leistungen, weitere Suchbegriffe, „In der Suche“. Migration nur mit neuen Tabellen.
- JSON-Rückfall `content/fahrzeugkatalog.json` und Standardwerte aus den 49 gepflegten Modellen des Bestands (Quelle „Bestand“); der KBA-Import (E3-DATENPFLEGER-01) ersetzt die Datei durch alle benannten Reihen und behält die Verweise. Der Seed legt Zeilen an und überschreibt keine gepflegten Angaben (kein Abgleich).
- Suche `src/lib/fahrzeuge/suche.ts`: ein Feld für Marke und Reihe, ohne Akzente, Kurzformen (VW, Benz), Tippfehler nach Wortlänge (bis 3 Zeichen keiner, bis 6 einer, sonst zwei, Vertauschung zählt einmal), gewichtet nach KBA-Bestand, Ausgeblendetes nie. Preise und Schlüsselarten zeigt die Seite nur über den Verweis auf ein gepflegtes Modell (G-15).

## A-019 · Konfigurator-Kern (2026-11-03 04:32, E3-OPUS-07)
- `src/lib/konfigurator/`: Schließplan (Türen, Schlüssel, Matrix, Ebenen in Laiensprache, Prüfung auf Lücken und Obergrenzen), Vorlagen (Sperrschließung, Einfamilienhaus, Mehrfamilienhaus, Büro), Maßprüfung nach den Systemdaten des Zylinderkatalogs mit Fehlern und Rückfragen (ab 30 mm Unterschied zwischen A und B) und Pflichtbestätigung „Maße geprüft“, Zwischenstand als Link (Base64url, Schema geprüft, ohne Kontaktdaten, auch im Browser).
- Preis (G9, R9): Eine Gleichschließung kostet genau wie im Bestand (priceCylinderOrder, gleiche Positionen; Test vergleicht die Aufstellung). Für Pläne mit Ebenen führt der Katalog keine Preise: Ergebnis „Angebot“ statt eines erfundenen Preises, bis der Inhaber Preise im Bogen PREISE liefert (MA-04). Planreserve nutzt die vorhandene Option „erweiterbar“.
- Die Oberflächen bleiben bis E5 unverändert; E5 baut beide Konfiguratoren auf diesem Kern.

## A-020 · Partner-Modelle (2026-11-03 04:42, E3-OPUS-08)
- `src/lib/partner/`: Bewerbung als Statusautomat (eingegangen, in Prüfung, Nachweise fehlen, Vertrag versendet und unterschrieben, freigeschaltet, pausiert, abgelehnt, beendet); Freischaltung nur mit geprüftem Gewerbe, Identität, Eignung und unterschriebenem Vertrag (MA-16); Vermittlung nur an freigeschaltete Partner mit passender Auftragsart, Zustände wie im Bestand; Abrechnung A (Provision per Rechnung) und B (Auszahlung abzüglich Provision, nur mit Freigabe); ohne hinterlegte Provision wird nichts berechnet.
- Sammlung `partnerbetriebe` (Aufträge): Prüfung, Vertrag, Einsatzgebiet, Auftragsarten, Abrechnungsmodell; ein Hook erzwingt die Übergänge und sperrt Modell B, solange `PARTNERMODELL_B` nicht „aktiv“ ist (G-40, MA-09). Provisionen sehen und ändern nur Inhaber (Feldrechte, G13). Migration nur mit neuen Tabellen.
- Sichtbarkeit für Partner (für das Partnerportal in E7): nur eigene Vermittlungen ab „Partner angefragt“, Kontaktdaten erst nach Annahme, nie Zahlung, Provision oder Notizen. Eine Rolle „Partner“ im Backend kommt erst mit dem Portal (E7), damit niemand vorher mehr sieht.

## A-021 · Abhängigkeiten nach E3-UPGRADE-01 (2026-11-03 05:26, E3-UPGRADE-01)
- Angehoben nur Patch und Minor: React 19.3.1, Next 16.4.4 (neuester Patch, erschienen 2026-11-02), Payload 3.92.1 samt Adaptern, eslint-config-next 16.4.4 passend zu Next (statt 16.4.2 im Paket), dazu kleine Minors und `npm audit fix` ohne Force. Prüfungen gleich gut wie vorher (Typprüfung, Lint, Unit 1936, DB 97, Build 224 Seiten).
- Restbefunde im Produktionsbaum (17, davon 3 hoch: happy-dom über @lexical/headless, esbuild über drizzle-kit, deepmerge über payload) kommen aus exakt gepinnten Abhängigkeiten von Payload. Kein Override und kein Major: Ein Override bricht die Pins des Herstellers ungeprüft, und kein Kriterium verlangt den Major. Folge: Wiedervorlage bei jedem Payload-Patch und als Punkt der Livegang-Prüfung (E9-OPUS-03); bis dahin verarbeitet die Seite kein fremdes HTML mit Lexical (Eingaben kommen nur von angemeldeten Inhabern).
- Entwicklungsbaum: Befunde über Vitest 2.1.9 betreffen nur die Testumgebung, nie die Auslieferung; Vitest 3 wäre ein Major ohne Kriterium und bleibt aus (G7).
- Umkehrprobe: Rückfall auf 16.4.3 und 3.90.2 ist ein Ein-Commit-Rückbau von package.json und Lockfile.

## A-022 · Labor-Hebel KL2 bis KL4 in diesem Lauf nicht gebaut (2026-11-03 05:47, E1-OPUS-01)
- Ziel: Jeder Hebel aus Auftrag 13 hat einen Status (Z-16); Labor-Hebel nur als Kür.
- Wege: (1) alle vier Labor-Hebel als Kür bauen · (2) KL1 als Kür, KL2 bis KL4 mit Grund zurückstellen · (3) alle zurückstellen.
- Bewertung: KL1 (llms.txt) steht schon im Bestand und bleibt mit E10-KUER-06 aktuell. KL2 (WebMCP) braucht das Token eines Ursprungstests, also ein Konto des Inhabers; ohne Token gäbe es nur toten Code. KL3 (Protokolle für KI-Einkauf) berührt Zahl- und Kontoverhalten (G9) und wurde in E1 nicht gegen eine aktuelle Spezifikation geprüft. KL4 (Titeltests in Kohorten) setzt den Livegang voraus (G3). Gewählt: Weg 2.
- Umkehrprobe: Ein späterer Lauf nimmt KL2 bis KL4 aus KANTEN.md wieder auf, sobald Token, Spezifikationsprüfung mit Inhaberfreigabe oder Livegang vorliegen; nichts im Bestand hängt davon ab.
- Folge: Status „entfällt“ in ANFORDERUNGEN.json mit Verweis auf diesen Eintrag; KANTEN.md führt sie als zurückgestellt.

## A-023 · Prüfstufe B nach E3: Tor bestanden, Messfehler der Werkzeuge behoben (2026-11-03 06:03, E3-PRUEFER-01)
- Tor E3 (Auftrag 18: Prüfstufe B, Bestand mindestens wie in E0, Datenweiche belegt): bestanden. Gesamturteil gelb ohne Rot; Build JSON und pg, Typprüfung, Lint, Unit 1936, DB 97, Admin 200 ohne Konsolenfehler, F-01 bis F-19, axe 0 (E0: 28 ernste), Lighthouse ohne Verschlechterung über die Streuung (Start 83 auf 95), Strukturdaten 17 von 17.
- Gelb 1 (S2 von 16 auf 41) war ein Messfehler: slopscan las OKLCH-Farben mit Deckkraft über die Leinwand, die die Grundfarbe bei Alpha unter 1 verrundet; Alphavarianten der Bereichstöne erschienen als Fremdfarben. Korrektur: Grundfarbe deckend lesen, Deckkraft getrennt (wie schon für rgb()). Nachmessung Start, Autoschlüssel, Sperrschließung mobil: S2 0 (vorher 7, 1, 0); Lila wird weiter erkannt.
- Gelb 2 (werte-suche netto +13): keine Gestaltungswerte, sondern Druckfarben für PDFKit (ohne CSS-Variablen, aus den Tokens abgeleitet), Erwartungswerte und reguläre Ausdrücke in Tests sowie die Themefarbe, die seit A-013 `#fafbfd` heißt. Einzelausnahmen mit Grund, keine Ausnahme für ganze Ordner oder Dateitypen.
- Gelb 3 (Reiterleiste „Auf der Sicherungskarte“ bei 360 px scrollbar, Seite ohne Überlauf): Aufgabe für E6 (Sicherungskarte mit Upload, Rubrik Schlüssel nach Code), Probenutzer prüfen die Erkennbarkeit.
- Werkzeug: server.sh schließt die Sperre für den Serverprozess (`9>&-`), sonst blieb ein weiteres `start` hängen.

## A-024 · Kontingent neu kalibriert, die Woche begrenzt das Tempo (2026-11-03 06:03, Tempomat)
- Messwert: Das Limit-Ereignis des Wachhund-Laufs um 05:22 meldet Fenster 29 % (Zurücksetzen 08:10) und Woche 14 % (Zurücksetzen Sa 07.11. 02:00). Der Schätzer stand zur selben Zeit bei 46,9 %: Der alte Faktor 0,355 % je 1 Mio. gewichtete Token stammte aus einem Punkt mit nur 2 % Anzeige (Rundung bis 25 %). Neuer Punkt: 0,216. kontingent.mjs bildet den Faktor jetzt als Verhältnis der Summen der letzten drei Punkte (0,222), damit genaue Punkte mehr zählen.
- Woche: Der ganze Lauf seit Wochenbeginn ergibt 322 Mio. gewichtete Token für 14 %, also 0,0435 % je 1 Mio.; das Verhältnis Woche zu Fenster ist 0,201. Wochenspielraum = (95 − 15) ÷ 18,4 Fenster = 4,35 % je Fenster, umgerechnet 21,6 % Fensterziel. Das laufende Fenster liegt mit 34,7 % darüber: Grenze nach Auftrag 17, Warten bis 08:10.
- Folgen: Ab 08:10 rund 22 % je Fenster, neu berechnet bei jedem Messwert. Der größte Kostenblock ist das Lesen meines langen Kontexts (Opus-Cache-Lesen etwa 70 % der gewichteten Token): wenige, große Schritte; Rohdaten in Dateien; Lesen und Fleißarbeit an Haiku; Opus für Kernlogik, Urteil und Abnahme. Die bisherige Bremse beruhte auf dem überhöhten Faktor, die Wochengrenze macht das Tempo trotzdem strenger.
- Umkehrprobe: Meldet ein späteres Limit-Ereignis ein anderes Verhältnis, gilt sofort der neue Wert; liegt die Woche vor dem Reset unter dem Ziel, steigt das Fensterziel automatisch.

## A-025 · Tor E4, zweiter Anlauf: Jury-Vorschläge gegen die Anforderungen abgewogen (2026-11-03 13:24, E4-JURY-01)
- Befund: Jury Startseite 7,8 (Ziel 8,5), Autoschlüssel-Weg 7,3 (Ziel 8,0); Blind- und Dominanzprobe bestanden (Platz 1); Probelauf mit Abbruch an den Pflichtfotos (Rentnerin Schritt 8, Eilige Schritt 9, ohne Testbilder).
- Übernommen: Hub-Kacheln in der Zeichensprache, Autoschlüssel als Leitkachel, Bühne füllt die rechte Spalte, Aufbauzeichnung auf /autoschluessel, Ablauf unter dem Kopf, Etappen statt Schrittzählung, Treffer vorauswählen, Zurück beschriftet, Kopf mobil verdichtet, KBA-Zeile ans Ende; dazu aus der Blindprobe der Berechtigungsnachweis (R13) und die Trennung Gleichschließung und Schließanlage.
- Verworfen: „mobil zwei Spalten“, weil G-02 mobil drei Kacheln je Reihe verlangt. Ersatz: ab Tablet Autoschlüssel als Leitkachel über zwei Spalten und zwei Reihen und acht Kacheln, also vier je Reihe in drei Reihen (G-02 „ab Tablet vier oder mehr“); mobil bleibt das 3×3-Raster mit hervorgehobener Autoschlüssel-Kachel, damit alle neun über der Aktionsleiste bleiben.
- Grenzen: Pflichtfotos, Anzahlung und Zahlverhalten bleiben (G9). Ohne eigene Fotos führt der Weg zum Anruf oder über die vorhandene Anfrage zu einem Termin zur Sichtprüfung (erweitern, nicht verändern); ob drei Pflichtfotos gewollt sind, bleibt eine Frage an den Inhaber (MENSCHEN.md).
- Zählung: zweiter und letzter Anlauf (Auftrag 18). Danach geht die Arbeit mit den Befunden weiter, egal wie das Tor ausgeht.

## A-026 · Tor E4 nach zwei Anläufen nicht erreicht, die Arbeit geht mit den Befunden weiter (2026-11-03 14:55, E4-JURY-02)
- Stand am Tor: Prüfstufe B gelb ohne Rot (E4-PRUEFER-01, E4-PRUEFER-02); Probelauf aller Personas ohne Abbruch bestanden (E4-PROBENUTZER-02: zehn Läufe, alle Ziele erreicht); Blind- und Dominanzprobe bestanden (E4-BLIND-01: Platz 1 mit 7,2); Jury nicht bestanden: erster Anlauf Startseite 7,8 und Weg 7,3, zweiter Anlauf Startseite 7,7 und Weg 7,6 (/autoschluessel von 7,2 auf 7,7, Assistent 7,5 auf 7,4).
- Folge nach Auftrag 18 und L3: kein dritter Anlauf. Die Lücke (Startseite 0,8 unter 8,5, Weg 0,4 unter 8,0, Assistent Design 7,0) steht als offener Punkt im Plan; die Endjury in EA misst erneut.
- Runden: Die Startseite brachte im zweiten Anlauf keine 0,3 Punkte (Auftrag 16). Je Ansicht und Kategorie bleibt eine letzte Runde: E5-OPUS-05 mit den fünf Änderungen aus E4-JURY-02 (Bühne mit erkennbarem Autoschlüssel, Kacheltitel ohne Trennung, Nummern nur bei echten Abfolgen, Assistent mit einem Zähler und ruhigerem Fotoschritt), dazu E5-GRAFIKER-02 (Beispielzeichnung je Fotoansicht). Gedankenstriche und „ein Name je Leistung, ein Knopftext je Ziel“ gehen an E8-TEXTER-03.
- Weitere Befunde: Uploads antworten im JSON-Modus mit 503 (keine Ablage in der Datenweiche), der Fahrzeugschein gilt im Browser trotzdem als angenommen; die serverseitige Pflicht (G-15, R13) baut E6-OPUS-01. Der Widerspruch „Freiwillig“ und „Ohne Fahrzeugschein fertigen wir keinen Schlüssel“ in der allgemeinen Anfrage geht ebenfalls an E6-OPUS-01. „Die Anzahlung zahlen Sie online“ ist zurückgenommen (0c8832d, MA-21).

## A-027 · Kontingent wird mit einer zweiten Sitzung geteilt, gesteuert wird nach den Kontomesswerten (2026-11-03 15:27, Tempomat)
- Befund: Das Limit-Ereignis des Wachhund-Laufs um 15:22 meldet 57 % im Fenster (seit 13:10) und 29 % in der Woche; der eigene Schätzer stand bei rund 20 %. Die Sitzungsliste zeigt eine zweite, gleichzeitig arbeitende Sitzung desselben Kontos („Tezgel.de Website Redesign“, zuletzt 15:24). Fenster und Woche gelten fürs ganze Konto.
- Folgen: Der Messpunkt bleibt aus dem Faktor des eigenen Schätzers heraus, weil er fremde Nutzung enthält; der Schätzer misst weiter nur die eigenen Kosten. Der Tempomat richtet sich nach dem jüngsten Kontomesswert (Wachhund alle zwei Stunden): liegt das Fenster über dem Soll, keine Agenten; nahe der Grenze nur Wartebefehle bis zum Zurücksetzen. Die Woche ist mit 29 % nach 51 % der Wochenzeit noch unter dem linearen Gang, aber die fremde Nutzung kann den Spielraum je Fenster verkleinern; deshalb nach jedem Messwert neu rechnen.
- Umkehrprobe: Endet die fremde Nutzung, nähern sich Schätzer und Messwert wieder an (Faktor um 0,2); dann gilt wieder die eigene Schätzung zwischen den Messungen.

## A-028 · Livegang auf Wunsch des Nutzers vorbereitet: Entwurfs-PR 960 jetzt statt am Ende (2026-11-03 19:25, Nutzer)
- Anlass: Der Nutzer bat um 19:09, alles Fertige live zu stellen und danach weiterzuarbeiten. Befund vor der Antwort (nur lesend): Im Vercel-Team „Coday's projects“ gibt es kein Projekt für das Repo; laut docs/LIVEGANG.md liegt das Projekt `schluesselmacher24` im Team `team-1d0c` und baut Vorschauen (bestätigt: Status „Vercel – schluesselmacher24“ am Kopf des Branches). Der Produktionsbuild bricht ohne Datenbank, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SITE_URL` und verschlüsselte Datenbankverbindung ab; die Livegang-Prüfung bricht bei Platzhaltern in Firmendaten und Rechtsseiten ab. LAGEBILD führt 38 offene Livegang-Schritte.
- Rückfrage mit vier Wegen (geschützte Vorschau, Livegang vorbereiten, beides, kein Deploy). Gewählt: „Livegang vorbereiten“.
- Umsetzung: Typprüfung, Lint, Unit 2028/2028 und DB-Tests 97/97 lokal über die Datenweiche grün; Entwurfs-PR https://github.com/umutcantezgel-cpu/schluesselmacher24/pull/960 von `claude/affectionate-knuth-n7mjur` auf `main` mit Stand, Prüfungen, Checkliste nach docs/LIVEGANG.md, neuen optionalen Variablen (Versand, DHL, Partnermodell B), offenen Inhaber-Entscheidungen, Lücken und Rückweg. MA-23.
- Grenzen bleiben: kein Merge, keine Änderung an Vercel, Konten, Domain oder Schlüsseln durch den Orchestrator (G2 bis G4); das Entwurfs-PR am Ende (Abschluss) ist damit dieser PR. Nach einem Merge durch den Nutzer wird der Arbeitsbranch auf `main` neu aufgesetzt, folgende Arbeit kommt als neuer PR.
- Umkehrprobe: Wird der PR vor dem Abschluss gemergt, prüft Etappe E9 (Livegang-Prüfung) gegen die echte Umgebung statt gegen die Vorschau.

## A-029 · PR 960 auf ausdrückliche Anweisung des Nutzers gemergt; Arbeitsbranch neu auf main (2026-11-03 20:05, Nutzer)
- Anlass: Um 19:58 schrieb der Nutzer „Stelle sicher, dass jetzt alles live ist und danach arbeite ausgiebig weiter.“ Das hebt für diesen Schritt G2 (nie main) und das Entwurfs-PR am Ende auf; G3 und G4 bleiben: keine Änderung an Vercel, Konten, Domain oder Schlüsseln durch den Orchestrator (kein Zugang zum Team `team-1d0c`).
- Vorher geprüft: CI des PR grün (Lauf 41 am Kopf 958101a; 38 bis 40 ebenfalls grün), Livegang-Prüfung ohne Datenbank „keine Platzhalter gefunden“, Domain `schluesselmacher24.de` zeigt auf Vercel und antwortet mit 404 DEPLOYMENT_NOT_FOUND; `schluesselmacher24.vercel.app` liefert eine rund 14 Tage alte Bereitstellung aus dem Zwischenspeicher.
- Umsetzung: PR 960 auf „Ready for review“, Merge per Merge-Commit f3e4752 (Geschichte mit Paketkennungen bleibt erhalten, kein erzwungener Push nötig). Arbeitsbranch per `git checkout -B` auf origin/main gesetzt und vorwärts gepusht (Harness-Regel für gemergte PRs). Folgende Arbeit kommt als neuer PR.
- Offen beim Nutzer (MA-23): Domain im Vercel-Projekt eintragen, Produktionsbuild von main im Team `team-1d0c` prüfen (Pflichtvariablen, erster Inhaber-Zugang), Konten nach docs/LIVEGANG.md.
- Umkehrprobe: Scheitert der Produktionsbuild, bleibt die alte Bereitstellung stehen; die Migrationen sind additiv, ein Rücksprung auf den Stand vor dem Merge braucht in Vercel nur Instant Rollback.

## A-030 · Hub-Kacheltitel: ab 768 px ohne Trennung, mobil Trennung nur an der Wortfuge (2026-11-03 23:45, E5-OPUS-05)
- Befund E4-JURY-02 Punkt 3: „Kacheltitel ohne Trennstrich – mobil zwei Spalten oder kürzere Titel, Desktop breitere Kacheln.“ Gemessen am Stand vorher: bei 360 und 390 px fünf von neun Titeln getrennt, bei 768 px einer, bei 1440 px drei.
- Abwägung: Zwei Spalten mobil widersprechen G-02 („mobil drei“), kürzere Titel G-03 (Namen der Kacheln vorgegeben). Bei 360 px bleiben dem längsten Wort („Sicherheitstechnik“, 130 px in 15 px) 87 px; ohne Trennung ginge das nur mit unleserlicher Schrift. Mobil bleibt deshalb die Trennung des Browsers, die bei allen fünf Titeln an der Wortfuge sitzt („Sicherheits-technik“).
- Umsetzung: Ab 768 px keine Trennung (`md:hyphens-manual`), Titel bis 1023 px in 15 px, darüber in der Titelschrift mit enger Laufweite; zwei Spalten mit der Bühne erst ab 1280 px, darüber die Frage über die ganze Breite und die Kacheln auf acht von zwölf Spalten; bis 1279 px die Bühne als Band über der Frage. Gemessen: keine Trennung bei 768, 1024, 1280, 1440 und 1920 px, alle Titel im Innenraum der Kachel (1920 px: 1 px im Rand), alle neun Kacheln über der Aktionsleiste bei 360 × 780 und im ersten Bildschirm bei 1024 × 768 und 1440 × 900.
- Umkehrprobe: Erlaubt der Inhaber kürzere Titel oder zwei Spalten mobil, entfällt die mobile Trennung ohne Umbau (Daten bzw. eine Klasse).

## A-031 · Ein Name je Leistung, ein Knopftext je Ziel (2026-11-03 23:40, E5-OPUS-05)
- Befund E4-JURY-02: „Sperrschließungen“ neben „Gleichschließende Zylinder“, „Elektronisch schließen“ neben „Elektronische Schließsysteme“; der Einstieg auf /autoschluessel heißt „Termin anfragen“, „Fahrzeug auswählen und Termin anfragen“ oder „Ablauf starten“.
- Umgesetzt: Die Karte „Direkt kaufen“ auf der Startseite heißt „Sperrschließung“ wie die Kachel (Einzahl nach G-03, Mehrzahl im Menü nach G-08). Jeder Knopf zu /autoschluessel/anfrage heißt „Termin anfragen“ wie auf der Startseite und im Kopf der Seite.
- Bewusst nicht umgesetzt: Die Kachel behält „Elektronisch schließen“. Mit dem Namen aus G-03 („Elektronische Schließsysteme“) stand der Titel bei 360 px auf vier Zeilen mit Trennung mitten im Wort (gemessen), entgegen der Regel aus E4 (Kacheltexte bei 360 px höchstens zweizeilig). Der Laienname führt auf die Seite mit dem Fachnamen (G-09); das Menü nennt den Fachnamen nach G-08.
- Offen außerhalb dieses Pakets: In src/lib/navigation.ts heißt der Bereich „Gleichschließende Zylinder (Sperrschließung)“ (an E8-TEXTER-03).

## A-032 · Messmodell für das LCP-Budget (2026-11-04 00:35, E5-OPUS-04)
- Frage aus E5-PRUEFER-02: Die Lighthouse-Simulation liegt um 1,5 bis 2,3 s über der Gegenprobe mit echter Drosselung (LCP 1,0 bis 1,2 s). Welcher Wert gilt?
- Entscheidung: Für die Budgets aus dem Auftrag gilt Lighthouse mobil mit seiner Standard-Simulation als Median aus drei Läufen (wie in Prüfstufe B), weil sie wiederholbar ist und dem Werkzeug des Auftrags entspricht. Die Gegenprobe mit echter Drosselung steht als zweiter Wert im Bericht, ersetzt das Budget aber nicht.
- Folge: Das LCP-Budget ist nach E5 auf den Hauptansichten noch nicht erreicht (2,8 bis 3,2 s); Leistung mindestens 90, Barrierefreiheit, Best Practices und SEO 100 sind erreicht. Der Rest geht als E9-OPUS-05 in den Plan, damit E6 bis E8 nicht warten.
- Umkehrprobe: Erreicht E9-OPUS-05 das Budget nicht ohne Verlust an Inszenierung oder Bestand, wird das Kriterium mit Begründung als Ausnahme geführt.

## A-033 · Tor E5: Prüfstufe B gelb ohne Rot, offene Teile der Prüfliste G-27 bis G-30 (2026-11-04 01:12, Tor)
- E5-PRUEFER-01: Builds, Typprüfung, Lint, Unit 2050, DB 97, Funktionsliste 19 von 19, axe 0 Verstöße (auch in den Konfigurator-Schritten und offenen Menüs), reduzierte Bewegung ohne Befund, Slop unverändert, Schließplan-PDF 200. Gelb: LCP-Budget (A-032, E9-OPUS-05), Inventar (Planer nicht in der Sitemap, behoben), ein neuer Wert außerhalb des Designsystems.
- Selbst behoben nach dem Bericht: Textebene der PDFs (jedes u nach einem ü fehlte beim Kopieren, auch im Vorgangsblatt; e1c32e8), Beratung als Ausweg im Sperrschließungs-Konfigurator (d67d2d4), Planer in der Sitemap.
- G-27 teilweise: Weitere Bauformen, Maße bis 120/120 mm, Oberflächen und Schlüsselkappen hängen an den Systemdaten von ABUS und BKS (MA-22) und am Begriff „Pro Cap“/„Scun Cap“ (MA-14); der Planer bietet, was der Katalog führt.
- G-28 teilweise: Der Bestand bestellt bis 30 Zylinder direkt; G-28 nennt „mehr auf Anfrage“ ab zehn. G9 (Bestellverhalten erweitern, nicht verändern) geht vor: ab elf Zylindern steht ein Hinweis mit dem Weg zur Frage, bestellbar bleibt alles bis 30. Eine Anfrageschwelle ab elf entscheidet der Inhaber (MA-25).
- G-29 teilweise: Ein Video zur Messhilfe fehlt (Aufnahme beim Inhaber, MA-05 Fotos); „Maße geprüft“ ist im Planer Pflicht, im Sperrschließungs-Konfigurator des Bestands nicht. Eine neue Pflichtbestätigung im Bestellweg verändert den Ablauf (G9) und geht als Frage an den Inhaber (MA-25); bis dahin bleiben dort Messhilfe, Maßrückfragen und die Anfertigungs-Bestätigung der Kasse.
- Tor E5: bestanden mit diesen offenen Punkten. Weiter mit E6.

## A-034 · Ablaufzeilen der Rubriken: Icons bleiben an ihrer Stelle, neue Schritte nur anhängen (2026-11-04 04:20, E6-OPUS-01)
- Frage: Der Seed übernimmt Textänderungen aus content/rubriken.json in bestehende Datenbanken je Ablaufzeile nur für Titel und Text; Icon und übrige Spalten der alten Zeile an gleicher Stelle bleiben (src/payload/seed.ts, zeilenAbgleichen). Wie ändern Pakete einen Ablauf, ohne in der Produktion falsche Icons zu erzeugen?
- Entscheidung: Vorhandene Ablaufzeilen behalten ihr Icon und ihre Reihenfolge; Texte dürfen sich ändern, neue Schritte kommen nur ans Ende. Ein Test (src/lib/wege/ablauf.test.tsx, ICONS_GESEEDET) hält die Reihenfolge aller Rubriken fest. Der Foto-Ablauf hat deshalb vier statt fünf Schritte; alle Aussagen der bisherigen Seitenliste stehen in diesen vier.
- Folge: Wer ein Icon bewusst ändern will, braucht einen eigenen Weg in die Datenbank (Migration oder Backend) und passt den Test mit Begründung an.
- Umkehrprobe: Lässt der Inhaber Abläufe im Backend selbst pflegen, gilt dort sein Stand; der Seed überschreibt dann nichts mehr.

## A-035 · Einsenden zuerst mit Begleitschein; echtes Retourenlabel erst mit Vertrag und Ablage (2026-11-04 04:50, E6-OPUS-02)
- Frage: Der Versand-Adapter aus E3 kann Begleitschein, Attrappe und DHL-Retoure. Ein echtes Label entsteht bei jedem Abruf neu und lässt sich ohne Ablage nicht ein zweites Mal ausliefern. Wie kommt der Kunde zu seinem Versandpapier, ohne doppelte Labels und ohne falsches „kostenlos“?
- Entscheidung: Die Anmeldung erzeugt den Begleitschein (in Probeläufen die Attrappe) und gibt ihn mit der Antwort des Servers als PDF zurück; die Vorgangsseite liefert ihn bis zum Eingang über eine Route mit Link-Schlüssel erneut. Ein Label über dhl-retoure erzeugt dieser Weg nicht, auch wenn Umgebung und Schalter es erlauben; Seiten und Formular nutzen deshalb immer die Texte des Begleitscheins (einsendeAngebotFuerWeg), der Kunde frankiert selbst, „kostenlos“ steht nirgends (R9). Eine Einsendung ist ein Vorgang „Schlüssel nach Vorlage“ mit Quelle „einsenden“, damit Freigabe, Zahlungslink und Nachweis unverändert greifen (G9).
- Folge: Mit dem Versandvertrag (MA-08) kommt das Label: einmal bei der Anmeldung erzeugen, Sendungsnummer und PDF in der Ablage speichern, Begleitschein als Rückfall behalten, dann einsendeAngebotFuerWeg auf labelEingerichtet umstellen.
- Umkehrprobe: Entscheidet der Inhaber gegen den Versandvertrag, bleibt der Begleitschein der einzige Weg; nichts muss zurückgebaut werden.

## A-036 · Gehäuse und Transponder-Kopie: erst Anfrage, Zahlungslink nach rechtlicher Einordnung (2026-11-04 05:40, E6)
- Frage: G-20 und G-18 wollen „Preis mit Zahlungslink, Auftrag mit einem Klick, Schlüssel einschicken“. Technisch ist das die Foto-Freigabe. Sie trägt aber Rechtstexte: In Freigabe-Mail und Vertragsbestätigung steht für Anfertigungen nach Vorlage „kein Widerrufsrecht“, der Vertrag gilt als Kauf einer Ware. Ob das für den Tausch eines Gehäuses und für die Kopie eines Transponders gilt oder ob es Dienstleistungen mit Widerrufsrecht sind, ist eine Rechtsfrage (R10, G9).
- Entscheidung: Die Freigabe mit Zahlungslink wird nicht auf Gehäuse und Transponder übertragen, bis Inhaber und Anwalt die Einordnung und die Texte festgelegt haben (MA-27). Das Gehäuse geht als Anfrage mit Fahrzeug, Fotos und Fahrzeugschein online (E6-BAUMEISTER-02); der Inhaber antwortet mit Preis und Ablauf. Die Ablaufschritte der Rubrik sagen nichts zu, was der Weg noch nicht tut (R4). Die Transponder-Kopie bleibt verborgen, bis zusätzlich der Bogen KLONBAR beantwortet ist (G-18, MA-04); E6-OPUS-03 ist zurückgestellt.
- Folge: Nach der Antwort auf MA-27 kommt die Freigabe für Gehäuse und Transponder als Leistung neben Vorlage und Einsendung (freigabeLeistung, Texte je Leistung), mit den freigegebenen Rechtstexten; Begleitschein und Rücksendung stehen dafür schon bereit (E6-OPUS-02).
- Umkehrprobe: Sagt der Anwalt, dass dieselben Regeln wie bei der Anfertigung nach Vorlage gelten, entfällt nur die Wartezeit; nichts muss zurückgebaut werden.

## A-037 · Zurückgestellte Pakete halten weder Wellen noch abhängige Prüfungen auf (2026-11-04 06:35, Plan)
- Frage: E6-OPUS-03 (Transponder-Kopie) wartet auf den Bogen KLONBAR und die Rechtsfrage MA-27. plan.mjs zählte zurückgestellte Pakete als offen; damit blieb Welle 3 offen, Welle 4 kam nie an die Reihe, und die Prüfstufe B der Etappe hing am wartenden Paket.
- Entscheidung: Ein zurückgestelltes Paket (immer mit Grund, plan.mjs pruefen verlangt ihn) zählt für die kleinste offene Welle nicht mehr und erfüllt Abhängigkeiten wie ein erledigtes. Die Prüfstufe B führt es als offenen Punkt; sein Grund steht im Plan und in ENTSCHEIDUNGEN.
- Folge: Die Etappe läuft weiter, das zurückgestellte Paket kommt mit dem Material zurück (Status offen, neue Welle).
- Umkehrprobe: Braucht ein späteres Paket das zurückgestellte wirklich, nennt der Plan die Abhängigkeit ausdrücklich und das Paket wird mit zurückgestellt.

## A-038 · PR 965 auf ausdrückliche Anweisung des Nutzers gemergt; Arbeitsbranch vorwärts auf main (2026-11-04 08:47, Nutzer)
- Anlass: Am Morgen des 4. November schrieb der Nutzer „bitte alles bestehende lve schalten“ (gemeint: live). Wie bei A-029 hebt das für diesen Schritt G2 (nie main) auf; G3 und G4 bleiben: keine Änderung an Vercel, Konten, Domain oder Schlüsseln durch den Orchestrator (kein Zugang zum Team `team-1d0c`).
- Vorher geprüft: lokal Lint und Typprüfung über das ganze Projekt ohne Befund; CI des PR grün am Kopf c8c50c6 (Typprüfung, Lint, Unit, DB-Tests, Build ohne Datenbank; Lauf 41793888963, alle Schritte einzeln erfolgreich); Vercel-Vorschau des Branches im Team `team-1d0c` „Ready“. Keine neue Laufzeitbibliothek, keine Migration (geprüft: package.json und src/migrations unverändert, an der Sammlung Vorgänge nur eine Bedingung im Backend).
- Umsetzung: Merge-Commit e5a294f (Geschichte mit Paketkennungen bleibt erhalten). Arbeitsbranch auf origin/main vorgerückt; c8c50c6 ist Vorfahre von e5a294f, also kein erzwungener Push. Folgende Arbeit kommt als neuer PR.
- Danach gemessen (08:51, lesend, eine Anfrage je Sekunde): `schluesselmacher24.de` und `www` 404 DEPLOYMENT_NOT_FOUND; `schluesselmacher24.vercel.app` 200 mit einer rund 15 Tage alten Antwort aus dem Zwischenspeicher (`age` 1273273 s), `/beratung` dort 404; `schluesselmacher24-team-1d0c.vercel.app` und `schluesselmacher24-git-main-team-1d0c.vercel.app` leiten zur Vercel-Anmeldung um (Bereitstellungsschutz). Von außen nicht zu unterscheiden: Entweder gehört `schluesselmacher24.vercel.app` zu einem anderen Projekt, oder die Produktionsbuilds von main scheitern seit rund 15 Tagen (etwa an Pflichtvariablen, die laut docs/LIVEGANG.md nur für Production gelten), während die Vorschauen gelingen. Beides klärt MA-23.
- Umkehrprobe: wie A-029; scheitert der Produktionsbuild, bleibt die alte Bereitstellung stehen, ein Rücksprung braucht in Vercel nur Instant Rollback.

## A-039 · Kundenstatus aus einer Quelle; Telefontermin als Hinweis statt neuem Ablauf; Anzahlung nur erweitert (2026-11-04 10:45, E6-OPUS-04)
- Kundenstatus: Name, Erklärung und Seitentitel kommen aus `lib/kundenstatus.ts`; abweichende Wörter zweier Seiten wurden angeglichen („Rückfrage an Sie“, „Termin vereinbart“, Zahlung „Nicht abgeschlossen“ statt „Fehlgeschlagen“). Das ist eine Anzeige, kein anderer Zahlungszustand (G9).
- Telefontermin (E-57): Der Ablauf „Termin mit Anzahlung“ bleibt gespeichert, weil die Ablauf-Liste mit den Leistungsseiten geteilt ist und ein neuer Wert drei Datenbanktypen, die Typen und alle Zuordnungen ändern würde. Stattdessen zeigt ein virtuelles Feld ohne Spalte im Backend „ohne Online-Anzahlung“, nur bei `daten.telefonisch`.
- Anzahlung (E-60, E-119, E-120): nur Erweiterungen. Neue Team-Mail bei ausgebliebener Anzahlung zu einem laufenden Termin, keine neue Kundenmail; bei laufendem Termin keine Aufforderung zum Neubuchen (Seite und Aktion sagen „Wir melden uns“, wie die Mail). Folgetermin: Verweis über `?vorher=` nur auf einen stornierten Termin derselben E-Mail-Adresse, Einträge in beiden Vorgängen, ein Fehler kostet nur den Verweis. Beträge, Einwilligungen und Zahlungsschritte unverändert.
- Kundenverlauf: Jeder Statuswechsel durch das Team ist für den Kunden sichtbar (vorher nur bei der Foto-Prüfung), intern bleibt die Notiz mit altem und neuem Status und Bearbeiter.
- Umkehrprobe: Jede Stelle ist einzeln zurücknehmbar; keine Migration, keine neue Bibliothek.

## A-040 · PR 966 auf ausdrückliche Anweisung des Nutzers gemergt; Arbeitsbranch vorwärts auf main (2026-11-04 17:35, Nutzer)
- Anlass: „Ja, du kannst alles auf Main tun, damit wir ein Redeploy by Self triggern.“ Wie bei A-029 und A-038 hebt das für diesen Schritt G2 (nie main) auf; G3 und G4 bleiben: keine Änderung an Vercel, Konten, Domain oder Schlüsseln durch den Orchestrator.
- Vorher geprüft: CI des PR grün am Kopf 6ce9e84 (Lauf 41867458081, alle Schritte einzeln erfolgreich), lokal Unit 2226, DB 97, Build grün.
- Umsetzung: Merge-Commit 11a6c00; Arbeitsbranch per Vorlauf auf origin/main (6ce9e84 ist Vorfahre, kein erzwungener Push). Der Push auf main löst bei Vercel den Produktionsbuild aus.
- Nebenbefund: Die geplante Übernahme um 14:12 (trig_01Gye1nkcYVH1aCgUxKVN9wU) und der Wachhund um 17:22 konnten nicht pushen (403), weil geplante Aufgaben ohne Repository-Quelle starten und dort kein add_repo zur Verfügung steht. Fortsetzung deshalb als neue Sitzung mit Repository-Quelle und Arbeitsbranch (MENSCHEN: Wachhund braucht dieselbe Quelle).

## A-041 · PR 967 auf ausdrückliche Anweisung des Nutzers gemergt; Lauf an sauberem Punkt angehalten (2026-11-05 05:07, Nutzer)
- Anlass: „Finalisiere alles und stelle es live“ (04:58). Die laufende Fortsetzungssitzung 4135bd22 begann keinen neuen Teil mehr, setzte den Herzschlag auf WARTET AUF FREIGABE und löschte ihre Selbstweckungen (664ad0b, 1340e86). Offen im Plan: E7-OPUS-01 Teil 3 (Unterschrift als Upload) und die Etappen E7 bis E10.
- Vorher geprüft: CI des PR grün am Kopf 1340e86 (Lauf 41965160563); Partnervertrag-PDF nur für Inhaber und Mitarbeiter, jedes Blatt „Entwurf, nicht unterschreiben“ bis zur Vorlage des Anwalts (R10, MA-29).
- Umsetzung: Merge-Commit 322572a, Arbeitsbranch per Vorlauf auf main. Der Push auf main löst bei Vercel den Produktionsbuild aus; Domain und Umgebungsvariablen bleiben beim Nutzer (MA-23).
- Fortsetzung: Ein neuer Auftrag des Nutzers hebt WARTET AUF FREIGABE auf; dann übernimmt eine frische Sitzung mit Repository-Quelle ab PRUEFPUNKT.md.

## A-042 · Schaufenster: Produktions-Build ohne Datenbank per Schalter; Push auf main auf ausdrückliche Anweisung (2026-11-10 23:05, Nutzer)
- Anlass: Am 10. November schrieb der Nutzer, alles solle live, „auch wenn noch nicht alles perfekt funktioniert“; der Inhaber wolle Gestaltung und Texte durchgehen, die Funktion sei „erstmal zweitrangig“. Auf den Hinweis, dass das Vercel-Konto dieser Sitzung (Konto des Betriebs) kein Mitglied des Teams `team-1d0c` ist, folgte: „Sorg einfach durch einen Push auf Main dafür, dass das sozusagen redeployt.“ Das hebt für diesen Schritt G2 (nie main) und G3 (kein Livegang) auf. An Vercel, Konten, Domain und Schlüsseln ändert der Orchestrator weiter nichts (kein Zugang).
- Befund: Vier Livegänge (PR 960, 965, 966, 967) haben main gefüllt, aber kein Produktionsbuild lief seither durch. scripts/build.mjs verlangt seit 2736410 (25.10.) in Produktion Datenbank, PAYLOAD_SECRET und NEXT_PUBLIC_SITE_URL; am 20.10. baute die Produktion noch mit „Keine DATABASE_URL: Build ohne Datenbank“ (package.json in 0a34dc4). Nachgestellt über die Datenweiche (VERCEL=1, VERCEL_ENV=production, ohne Variablen): Exit 1 mit genau diesen drei Fehlern. `schluesselmacher24.vercel.app` zeigte deshalb weiter den Stand vom 20.10. (Alter der Antwort 21 Tage, `/beratung` 404, robots.txt offen, Canonical auf eine Deployment-Adresse). Die Domain antwortete mit 404 DEPLOYMENT_NOT_FOUND.
- Wege: (1) nackter Push: scheitert zum fünften Mal. (2) Pflichtprüfung streichen: verboten (G8) und gefährlich für den echten Livegang. (3) Schaufenster mit ausdrücklichem Schalter, nur ganz ohne Datenbank. Gewählt: Weg 3.
- Umsetzung (7b7f5f5): `scripts/schaufenster.json` (`"aktiv": true`) erlaubt den Produktions-Build ohne Datenbank; `SM24_SCHAUFENSTER=0|1` geht der Datei vor. Mit gesetzter Datenbank gilt jede Pflichtprüfung unverändert, dazu kommt nur die Warnung, den Schalter auszuschalten. Zur Laufzeit ist das Schaufenster die Produktion auf Vercel ohne Datenbank (`istSchaufenster`): Suchmaschinen gesperrt wie in Vorschauen (robots.txt und noindex), die Rechtsseiten zeigen den Entwurfs-Kasten, Formulare und Uploads lehnen sofort und ehrlich ab („Das Absenden ist auf dieser Website noch nicht freigeschaltet …“) statt „in einigen Minuten erneut“.
- Zu G8: Die Pflichtprüfung ist nicht gestrichen. Sie hat eine eng begrenzte, sichtbare Ausnahme (nur ohne Datenbank, nur mit Schalter, laut im Build-Log), auf Anweisung des Nutzers und bis die Datenbank eingerichtet ist.
- Geprüft: zwei Durchgänge mit Agenten (vier lesende Prüfer vorab, drei Gegenprüfer am Diff, alle „freigeben mit Auflagen“, Auflagen eingearbeitet); Typprüfung, Lint, Unit 2258, DB 97; Build unter nachgestellten Vercel-Produktionsbedingungen 232 von 232 Seiten; lokaler Produktionsstart: 198 von 198 Seiten mit 200, alle auf noindex, keine Konsolenfehler, Kontaktformular bis zur Meldung durchgeklickt, `/admin` endet in der Fehlerseite (keine Datenbank).
- Ergebnis: Push auf main um 23:06 (322572a..afbc8b2, Vorlauf ohne Zwang). Um 23:08 lieferte Vercel den neuen Stand aus: `schluesselmacher24.vercel.app/beratung` 200 statt 404, robots.txt „Disallow: /“, Startseite noindex. Nicht erwartet, aber gemessen: Auch `https://www.schluesselmacher24.de` antwortet seitdem mit 200, `schluesselmacher24.de` leitet mit 308 auf `www` um. Die Domain hing also schon am Projekt und bekam nur mangels eines durchgelaufenen Produktions-Builds 404. Damit ist das Schaufenster unter der echten Domain öffentlich; die Sperre für Suchmaschinen und der Entwurfs-Kasten der Rechtsseiten gelten dort ebenso.
- Offen beim Nutzer (MA-23): für den echten Livegang die Variablen nach docs/LIVEGANG.md setzen und danach den Schalter ausschalten; Domain-Richtung festlegen (Vercel leitet auf `www` um, Canonical und Sitemap nennen die Hauptdomain).
- Umkehrprobe: `"aktiv": false` in scripts/schaufenster.json stellt den alten Zustand her (der nächste Produktions-Build ohne Datenbank bricht wieder ab); scheitert ein Build, bleibt die vorige Bereitstellung online; die laufende Bereitstellung lässt sich in Vercel per Instant Rollback zurücknehmen.

## A-043 · Neue Quelle FA: „Finale Arbeitsanweisung“ des Inhabers vom 11.11.2026; der Lauf wird damit fortgesetzt (2026-11-15 12:05, Nutzer)
- Anlass: Der Nutzer hat am 15.11.2026 die Arbeitsanweisung des Inhabers (16 Seiten, 29 Abschnitte, Anhang A und B, Stand 11.11.2026) in die Sitzung gegeben und die Arbeit mit Workflows verlangt. Das ist ÄNDERN und WEITER in einem: Der seit 05.11. angehaltene Lauf wird fortgesetzt, die Arbeitsanweisung ist die jüngste und damit führende Anforderungsquelle (Kürzel FA, Kennungen FA-<Abschnitt>-<Nummer>). Der Volltext liegt nach G13 nur in `_werkstatt/ausbau/daten` (nicht committet); committet werden die abgeleiteten Anforderungen und Befunde.
- Reihenfolge: Es gilt die Prioritätenliste aus FA-28 (1 Sofort, 2 Kern, 3 Shop, 4 Plattform, 5 Inhalte, 6 SEO, 7 QA). Offene Pakete des alten Plans (E7-OPUS-01 Teil 3 und folgende) gehen in Priorität 4 auf.
- G9: Die Arbeitsanweisung ist die Stimme des Inhabers. Was sie ausdrücklich nennt, ist damit freigegeben: Geschäftsadresse und E-Mail (FA-24), Erreichbarkeit statt Öffnungszeiten (FA-23), Anzahlung 69,90 Euro und Zahlungslogik für Partneraufträge (FA-05), Markenfarbe und Schreibweise (FA-04), Wegfall der Leistung „Schlüssel nach Foto“ (FA-03). Alles andere aus G9 bleibt unantastbar (übrige Preise, Rechtstexte in ihrem Inhalt, Fristen).
- R9 gegen FA-23: Der Leitstand sagte, die 24 im Namen verspreche keinen Notdienst rund um die Uhr; Zeiten stünden nur, wie sie stimmen. Der Inhaber erklärt jetzt selbst: „24 Stunden erreichbar. Notdienst rund um die Uhr. Werkstatt und persönliche Beratung nach Terminvereinbarung.“ Was stimmt, bestimmt der Inhaber; die Seite nennt genau diesen Wortlaut und nichts darüber hinaus (keine Reaktionszeiten, keine Aussage zu einem rund um die Uhr geöffneten Laden, wie FA-23 selbst verlangt). Die Zeile R9 im Leitstand ist angepasst.
- Unverändert gelten G1 bis G8, G10 bis G13 und alle übrigen roten Linien. Wo die Arbeitsanweisung Dienste und Konten verlangt (Zoho Mail, SPF/DKIM/DMARC, DHL-Geschäftskundenzugang, Zahlungs- oder Marktplatzlösung, Seobility), baut der Lauf die Technik im Repository und legt die Schritte für Menschen in MENSCHEN.md vor (G3, G5).
- Branch: Die Umgebung gibt `claude/new-session-li9jsf` vor; der bisherige Arbeitsbranch `claude/designs-texte-live-czlz4t` ist per Vorlauf enthalten (8.2). Sitzung 8e76b2e3.
- Modelle: Die Hauptsitzung läuft auf dem eingestellten Modell (G10); Agenten bekommen ihr Modell ausdrücklich, Haiku für Stufe 1 und 2, Opus nur für Stufe 3, Blindprüfung und Jury.

## A-044 · Ein Markenorange statt Blau und Bereichsfarben (2026-11-15 12:20, FA-SOFORT-01, FA-04)
- Ziel: „Die aktuelle blaue Akzentfarbe weitgehend durch ein einheitliches Orange ersetzen: Buttons, aktive Zustände, Icons und wichtige Call to Action Elemente. Dunkle neutrale Flächen können bleiben. Hochwertig und ruhig, nicht komplett orange. Die 24 orange.“
- Drei Wege: (a) nur Grundfarbe und Autoschlüssel-Blau ersetzen, die übrigen acht Bereichsfarben behalten: Messing, Kupfer und Signalrot lägen dann dicht neben dem Orange, die Seite wirkte unruhiger als vorher. (b) Ein Orange für alles, Bereichstabelle bleibt als Quelle erhalten. (c) Orange nur für Aktionen, Bereichsfarben nur noch in Grafiken: zwei Systeme nebeneinander, 238 Stellen mit `fill-area`/`stroke-area` müssten einzeln entschieden werden.
- Entscheidung (b): Das trifft „einheitlich“ und „ruhig“, ändert keine Seite einzeln und bleibt umkehrbar (ein Bereich bekommt durch einen Eintrag in `area-theme.ts` wieder einen eigenen Ton).
- Werte (OKLCH, Farbton 41°): Grafik und Fokusring `0.62 0.185 41` (#dd530f, 3,94:1 auf Weiß) · Text und Schaltflächen mit weißer Schrift `0.555 0.168 41` (#c04606, 5,12:1 auf Weiß, 4,53:1 auf der hellen Fläche) · helle Fläche `0.96 0.018 41` · zarte Füllung `0.9 0.047 41` · Hover `0.495 0.15 41`. Ein helleres Orange hielte mit weißer Schrift WCAG AA nicht (R10); deshalb ein kräftiges, dunkleres Orange. Hinweisfarbe `--info` ist jetzt neutral (kein zweiter Farbakzent). Statusfarben Erfolg, Warnung, Fehler unverändert.
- Mitgezogen: Wortmarke „24“ (über `text-primary`), Favicon (Schlüssel orange auf der dunklen Fläche), Admin-Marke und Admin-Schaltflächen, Mails, Druckansichten, PDF, Fehlerseite, Vorschaubilder (lesen die Tokens).
- Prüfungen: Die Kontrast-, Farbraum- und Lila-Regeln bleiben unverändert in Kraft (G8). Die Regeln „Bereiche 30° auseinander“ und „Markenblau bleibt“ waren Gestaltungsvorgaben des alten KERN und sind durch die Vorgabe des Inhabers ersetzt: neue Regeln „alle Bereiche tragen das Markenorange“ und „kein blauer Akzent in Aktions- und Hinweisfarben“.
- Umkehrprobe: Werte in `area-theme.ts` und sechs Tokens in `globals.css` zurücksetzen. Folge zweiter Ordnung: KERN K-Einträge zu Bereichsfarben sind überholt (wird mit KERN 2.1 nachgezogen); Bildsätze „vorher“ zeigen den alten Stand.

## A-045 · Erreichbarkeit statt Öffnungszeiten; eine Geschäftsadresse (2026-11-15 12:30, FA-SOFORT-02, FA-23, FA-24)
- Erreichbarkeit: Neues Feld `reachability` (Einstellungen → Erreichbarkeit: Kernaussage, weitere Zeilen, Haken „am Telefon rund um die Uhr“), additive Migration `20261115_111543_erreichbarkeit`, JSON-Fallback in `content/settings.json`, Standard im Wortlaut des Inhabers. Angezeigt in Fußzeile, Kontakt, Service und Termin, Standortseiten und neben der Telefonnummer im Hub der Startseite.
- Öffnungszeiten: Die Zeiten 9 bis 13 und 14 bis 17 Uhr erscheinen nirgends mehr. Das Datenfeld bleibt als „Terminzeiten der Werkstatt“ bestehen, weil die Terminvergabe damit rechnet (Zeitfenster müssen in diesen Rahmen passen; G6 verbietet das Entfernen). Im Admin ist es so beschriftet. Ob die buchbaren Fenster selbst stimmen, fragt MA-30.
- Strukturdaten: `openingHoursSpecification` entfällt (sie behauptete Ladenöffnung). Stattdessen `contactPoint` mit `hoursAvailable` an allen Tagen 00:00 bis 23:59, nur wenn der Haken gesetzt ist und eine Telefonnummer veröffentlicht ist. Das entspricht dem sichtbaren Text (R8) und behauptet kein rund um die Uhr geöffnetes Ladenlokal (FA-23).
- Adresse: Sitz und Werkstatt sind jetzt eine Anschrift, Langgasse 61, 35576 Wetzlar (die Postleitzahl ist die der bisherigen Werkstatt in derselben Straße). „Gloelstraße 11“ und „Langgasse 70“ stehen in keiner Quelldatei mehr außer im Schnappschuss `content/startwerte/2026-10-25` (Vergleichsstand des Seeds, nicht ausgeliefert). Der gesonderte Standort entfällt in den Inhalten; die Werkstattzeile an Kauf- und Buchungsstellen nennt jetzt den Sitz als „Werkstatt“, statt zu verschwinden. Tests, die den Zweig „Werkstatt abseits des Sitzes“ prüfen, nutzen einen erfundenen zweiten Standort (`einstellungenMitWerkstatt`).
- Bestehende Datenbanken: Der Seed überschreibt übernommene Einstellungen nicht. Eine Datenbank, die schon Einstellungen trägt, behält die alte Anschrift, bis sie im Admin geändert wird (MA-31). Die Produktion läuft derzeit ohne Datenbank aus `content/settings.json` und zeigt die neue Anschrift mit dem nächsten Stand auf main.
- E-Mail: In Inhalten und Code stand bereits nur `info@schluesselmacher24.de`; keine Gmail- und keine alte Betriebsadresse gefunden. Postfach, SPF, DKIM und DMARC sind Sache des Kontos (MA-32).
- Umkehrprobe: Feld leeren, dann gilt der Standard; Migration `down` entfernt drei Spalten.

## A-046 · Abgleich der Arbeitsanweisung, eigener Plan FA-PLAN, Demo-Daten und „Schlüssel nach Foto“ (2026-11-15 13:00, Plan)
- Abgleich: Elf Kundschafter (Haiku) haben die 29 Abschnitte und beide Anhänge in 352 Anforderungen zerlegt und mit dem Bestand verglichen; Blindprüfer (Opus) haben 287 Urteile am Code nachgeprüft, 39 korrigiert und 10 fehlende Anforderungen nachgetragen. Ergebnis in `berichte/FA-ABGLEICH.md`: 90 erfüllt, 184 teilweise, 68 fehlen, 10 widersprechen.
- Plan: Die FA-Pakete stehen in `FA-PLAN.md`, geordnet nach FA-28. `PLAN.json` des alten Laufs bleibt unverändert gültig für `plan.mjs` und wird am nächsten Tor zusammengeführt; so bricht keine Planprüfung, während gebaut wird.
- Demo-Daten (FA-10-02, FA-11-02), drei Wege: (a) die 52 Codelinien löschen: über hundert Tests und der Rückfall verlieren ihre Musterdaten, und der Bestand ginge verloren; (b) als Beispiel kennzeichnen und Beispiele auf der öffentlichen Seite, in Sitemap, Strukturdaten, Bestellung und Seed ausschließen, sichtbar nur mit ausdrücklichem Schalter in Tests und lokaler Entwicklung; (c) Musterdaten in Testordner verschieben und alle Tests umhängen. Entscheidung (b): Für Kunden und Inhaber sind die Demo-Produkte vollständig weg, eine neue Datenbank bekommt sie nicht, und die Musterdaten bleiben als Prüfgrundlage. „Schlüssel nach Code“ führt ohne echte Produkte in die Anfrage „Code anfragen“, die auch später neben echten Produkten stehen bleibt (FA-11-17). Die echten Angebote des Inhabers (die übermittelten Ebay-Angebote) liegen dem Lauf nicht vor: MA-34.
- „Schlüssel nach Foto“ (FA-03, FA-12): Die Leistung entfällt, der Weg bleibt als „Schlüssel nach Vorlage“: Fotos dienen der Identifikation und Prüfung, danach nennt die Werkstatt Preis und Weg; braucht die Fertigung das Original, wird es eingesendet. Die Kennung der Rubrik zieht mit (Datenmigration `20261115_120000_rubrik_nach_vorlage`, Seed mit `umbenannt`), damit der alte Name auch im Quelltext der Seite nicht mehr vorkommt. Im Hub steht ein Hauptzugang statt zwei (FA-03: „Schlüssel einschicken beziehungsweise Schlüssel nach Vorlage“); die Seite zum Einschicken bleibt erreichbar.
- Wachhund: Die geplante Aufgabe „SM24 Wachhund“ existiert nicht mehr. Sie wird nicht eigenmächtig neu angelegt, weil sie alle zwei Stunden eine neue Sitzung starten würde; die Sitzung hält sich mit Selbstweckung (zwei Weckrufe). Wunsch nach dem Wachhund: MA-35.

## A-047 · Fahrzeugdatenbank: Klasse, Krafträder und seltene Automarken aus KBA FZ 2; Generationen als pflegbare Struktur (2026-11-15 13:05, FA-KERN-01, FA-06)
- Ziel: „Belastbare Fahrzeugdatenbank“ für Auto, Motorrad, Roller und weitere Klassen aus einer legitimen Quelle, nichts aus dem Kopf.
- Drei Wege: (a) lizenzierte kommerzielle Datenbank mit Schnittstelle: deckt Generationen ab, braucht Vertrag und Geld des Inhabers, heute nicht verfügbar; (b) Wikidata (CC0): Generationen und Bauzeiträume vorhanden, aber die Abfrageschnittstelle ist laut robots.txt für automatische Abrufe gesperrt und der Gesamtabzug hat über 100 GiB; (c) amtliche KBA-Statistik FZ 2 „Bestand nach Herstellern und Handelsnamen“ (Stand 1.1.2026): Pkw und Krafträder mit Hersteller und Handelsname, im Impressum der Datei unter Datenlizenz Deutschland Namensnennung freigegeben, ein einzelner Abruf.
- Entscheidung: (c) jetzt, als Ergänzung zum Bestand aus FZ 12; die Struktur für Generationen wird gebaut und bleibt leer, bis Daten aus (a) oder (b) vorliegen (MA-37). Für E-Scooter, Seniorenmobile, Mofas und Fahrräder gibt es keine belegte Quelle: Diese Klassen bekommen eine geführte Anfrage mit freien Angaben statt einer erfundenen Liste (R4).
- Die Rohdatei liegt in `_werkstatt/ausbau/daten/kba` (nicht committet); committet wird der abgeleitete Katalog mit Quellenvermerk je Zeile.
- Umkehrprobe: Zeilen der Quelle FZ 2 lassen sich über den Quellenvermerk wieder entfernen; das Feld Klasse hat den Standard Pkw.

## A-048 · Pflichtunterlagen auf dem Server, Steckplätze je Datei, eine Fahrzeugschlüssel-Anfrage für alle Klassen (2026-11-15 13:10, FA-KERN-02, FA-06, FA-12)
- Der Inhaber verlangt Fahrzeugschein, drei Fotos des vorhandenen Schlüssels und eine kurze Beschreibung „grundsätzlich“. Damit ist MA-20 beantwortet: Es gibt keinen Weg ohne Unterlagen mehr. Der Ausstieg „Anfrage ohne Fotos senden“ wird zu Hilfe (Telefon, später weitermachen, Rückruf erbitten). Der Rückruf ist eine Kontaktbitte und führt zu keinem Schlüssel (R13 bleibt gewahrt, FA-26 „keine Sackgassen“ ebenso).
- Auslegung „des vorhandenen Schlüssels“: Bei ausdrücklich bestätigtem Totalverlust entfallen die Schlüsselfotos; ein defekter Schlüssel zählt als vorhanden.
- Kleinstfahrzeuge ohne Zulassungsbescheinigung bekommen einen Ersatznachweis (Betriebserlaubnis oder Datenbestätigung, Versicherungsbescheinigung, Kaufbeleg; beim Fahrrad Kaufbeleg oder Codekarte des Schlosses). Welche Nachweise der Betrieb anerkennt, bestätigt der Inhaber (MA-38); bis dahin gilt diese Liste. Der Ersatzweg steht Auto und Motorrad nie offen.
- Technik: Jede Datei trägt einen Steckplatz, den der Server vergibt und prüft; eine Regelstelle entscheidet je Weg. Die Motorradanfrage wird zum gemeinsamen, über Daten gesteuerten Ablauf für Motorrad, Roller und Kleinstfahrzeuge, E-Scooter, Seniorenmobile, Fahrrad und „Fahrzeug nicht gefunden“.

## A-049 · Auftragsweg und Zahlung: Direktweg mit Anzahlung, Partnerweg mit Vollzahlung über die Plattform, Auszahlung dokumentiert (2026-11-15 13:15, FA-KERN-03, FA-05)
- Der Inhaber legt fest: Partneraufträge werden zentral über Schlüsselmacher24 bezahlt, erst danach an den Partner freigegeben, und nach bestätigter Ausführung ausgezahlt. Das ist das bisher ausgeschaltete „Modell B“. Die Geschäftsentscheidung ist damit getroffen; die rechtliche und steuerliche Klärung und das Konto bei einem Zahlungsdienst mit Marktplatzfunktion bleiben Sache von Menschen (MA-36).
- Drei Wege für die Technik: (a) alles sofort scharf schalten: ohne Klärung zum Zahlungsdiensteaufsichtsgesetz nicht vertretbar (R10); (b) nichts bauen, bis die Klärung vorliegt: widerspricht dem Auftrag; (c) vollständig bauen und testen, den Partner-Terminstandort für Kunden aber hinter dem vorhandenen Schalter lassen, Auszahlung zunächst als dokumentierte Überweisung durch das Team, Anbindung an den Zahlungsdienst als abgeschaltete, getestete Schnittstelle. Entscheidung (c).
- Im Direktweg (Hauptzentrale, Eigenbereich) bleibt das bestehende Verhalten der Anzahlung unverändert (G9: erweitern ja, verändern nein); neu sind Auftragsweg, Restbetrag und die Stände. Der Eigenbereich wird aus den Einstellungen gelesen statt fest aus dem Code.
- Zuordnung bei mehreren passenden Partnern trifft das Team im Admin; eine automatische Regel wird nicht erfunden.
- Umkehrprobe: Ohne Schalter ändert sich für Kunden nichts außer der klareren Anzeige; neue Felder sind additiv.

## A-050 · Einsendung: drei Varianten des Inhabers statt „versichert“ und „unversichert“ (2026-11-15 13:30, FA-SHOP-03, FA-13)
- Der Bestand bot „versichert“ (Einschreiben, Haftung 25 Euro) und „unversichert“ (Großbrief). Der Inhaber nennt DHL Paket (Haftung bis 500 Euro, Empfehlung für wertvolle Originalschlüssel), Einschreiben Einwurf (Haftung nur bis 20 Euro, nicht als voll versichert darstellen) und Einschreiben Wert (Sonderfall, Einlieferung in der Filiale).
- Entscheidung: Die Varianten werden Daten in den Einstellungen mit Haftung als Zahl, Porto mit Stand und Quelle, Empfehlung und Sonderfall-Schalter; das Wort „versichert“ steht bei keiner Variante allein (R9). Der Großbrief entfällt als Kundenwahl. Posttarife sind fremde Preise und stehen nur als belegte Angabe mit Stand (G9 betrifft die eigenen Preise des Betriebs). Label über die Schnittstelle bleibt abgeschaltet, bis ein Geschäftskundenvertrag vorliegt (MA-08).
- Umkehrprobe: Die alten Felder bleiben lesbar; die Varianten lassen sich im Admin deaktivieren.

## A-051 · Ortsstamm aus dem amtlichen Gemeindeverzeichnis, Ortsseiten nur mit Substanz (2026-11-15 13:35, FA-PLATTFORM-03, FA-09, Anhang A)
- Quellen: Gemeindeverzeichnis des Statistischen Bundesamtes, Gebietsstand 31.12.2025 (Vervielfältigung mit Quellenangabe gestattet, Vermerk in der Datei) für Gemeinde, Kreis, Land, Postleitzahl des Verwaltungssitzes und Koordinaten; GeoNames (CC BY 4.0) für die Zuordnung aller Postleitzahlen. Beide einmal abgerufen, Rohdateien in `_werkstatt/ausbau/daten/orte`.
- Zwei Ebenen: Der Ortsstamm (alle Gemeinden) ist reine Stammdaten ohne Seiten. Ortsseiten bleiben redaktionelle Einträge, verweisen auf den Stamm und werden nur indexiert, wenn sie eigenen Text und einen Leistungsweg haben (Werkstatt, freigeschalteter Partner oder eingetragene Verfügbarkeit). So ist die Forderung „alle Gemeinden technisch verfügbar“ erfüllt, ohne eine einzige Brückenseite zu erzeugen (R2, R3; der Inhaber verlangt dasselbe).
- Anhang A wird als Prioritätsliste mit Gemeindeschlüsseln geführt; aus ihr entsteht keine Seite automatisch. Suchvolumen und Fahrzeit bleiben leere, pflegbare Felder (R4).
- Umkehrprobe: Der Stamm ist additiv; ohne ihn arbeiten die Ortsseiten wie bisher.

## A-052 · Hub mit genau den 14 Hauptzugängen des Inhabers (2026-11-15 17:20, FA-SOFORT-05, FA-03)
- Der Inhaber nennt 14 Hauptzugänge in fester Reihenfolge. Der Bestand zeigt elf Kacheln, darunter „Autoschlüsselgehäuse“ und „Beratung“, die in seiner Liste nicht stehen.
- Entscheidung: Der Hub zeigt genau seine 14 Zugänge in seiner Reihenfolge. „Schlüssel einschicken beziehungsweise Schlüssel nach Vorlage“ ist eine Kachel („Schlüssel nach Vorlage oder einschicken“) zur Vorlage-Seite, die in beide Wege führt. „Autoschlüsselgehäuse“ verliert die Kachel und wird Shop-Kategorie (FA-SHOP-02). „Beratung“ wird zur Kachel „Allgemeine Anfrage“ für Sonderfälle; die Beratungsseite bleibt in der Navigation. Namen folgen dem Inhaber („Elektronische Zutrittslösungen“, „Service vor Ort nach Termin“), Kennungen und Adressen bleiben. Auf dem Telefon stehen alle Kacheln und die Zeile „Anrufen“ ohne Scrollen im Bild; dafür werden die Kacheln flacher, nicht kleiner in der Schrift als 13 Pixel.
- Umkehrprobe: Hub-Haken und Reihenfolge sind Daten im Admin; jede Kachel lässt sich dort wieder ein- oder ausblenden.

## A-053 · Mailwerte der Umgebung: Hinweis statt Abbruch (2026-11-15 13:35, FA-KERN-06, FA-24)
- Die Gegenprüfung verlangte, dass die Livegang-Prüfung auch Absender, Antwortadresse und Betriebsempfänger aus der Umgebung auf die eigene Domain prüft. Als harter Fund hielte das jede Veröffentlichung an, solange das Postfach `info@schluesselmacher24.de` nicht eingerichtet ist (MA-32), und ein erzwungener Wechsel vorher ließe Antworten von Kunden ins Leere laufen.
- Entscheidung: Die Firmen-E-Mail in den Einstellungen bleibt ein harter Fund. Die drei Mailwerte der Umgebung werden geprüft und als Hinweis ausgegeben, ohne den Build abzubrechen. Die Anleitung `docs/betrieb/mail-einrichten.md` nennt die Reihenfolge: erst Postfach und DNS, dann die Werte umstellen.
- Umkehrprobe: Sobald MA-32 erledigt ist, genügt eine Zeile im Runner, um die Hinweise zu Funden zu machen.

## A-054 · Normen und Zusagen ohne Beleg gestrichen; Strukturdaten der Leistungsseiten aus dem sichtbaren Kurztext (2026-11-15 13:40, FA-INHALT-03B, -03C)
- Bei der Überarbeitung der Texte standen Aussagen ohne Beleg im Bestand: Empfehlung RC2 und RC3 nach DIN EN 1627, T30, „zertifiziert“ für Flucht- und Rettungswegtechnik, Verschlüsselungsangaben (AES-128, MIFARE DESFire, Bluetooth Low Energy), „häufigste Einbruchmethode“.
- Entscheidung: Was weder in den Daten noch im Fachwissen belegt ist, steht nicht mehr auf der Seite (R4). DIN EN 179 und DIN EN 1125 bleiben, weil der Nachweis dafür angelegt ist, aber ohne „zertifiziert“, bis das Dokument vorliegt (MA-42). Die Seitenauszeichnung der Leistungsseiten nennt den sichtbaren Kurztext statt der Meta-Beschreibung (R8).
- Umkehrprobe: Jede gestrichene Angabe steht in den Berichten und in MA-41 und MA-42; mit Quelle kommt sie zurück.

## A-055 · Upload-Paket in zwei Teilen; Treffer im Namen vor Treffern über Alias (2026-11-15 17:40, FA-KERN-01, FA-KERN-02, FA-KERN-02B)
- FA-KERN-02 war für einen Lauf zu groß (Schema, Serverregel, drei bestehende Wege, Admin, dazu ein neuer gemeinsamer Ablauf für sechs Klassen mit vier neuen Seiten). Nach der Unterbrechung am Nutzungslimit zählt, dass jeder Teil für sich geprüft und abgenommen werden kann.
- Entscheidung: FA-KERN-02 baut Steckplätze und die eine Pflichtregel in die bestehenden Wege ein und legt die Klassen als Daten an. FA-KERN-02B baut darauf die gemeinsame Anfrage, die Einstiegsseiten und „Fahrzeug nicht gefunden?“. FA-SOFORT-05 folgt nach Teil B.
- Suche: Ein Suchwort, das im Namen der Reihe trifft, zählt mehr als eines, das nur über einen weiteren Namen (Alias, Generation) trifft. Sonst stünde bei „Vespa GTS“ die häufigere Vespa GTV vorn, die „GTS“ nur als weiteren Namen führt.
- Umkehrprobe: Der Aufschlag ist eine Konstante in `src/lib/fahrzeuge/suche.ts`; die Teilung der Pakete ändert nichts am Ergebnis.

## A-056 · „Allgemeine Anfrage“ ist ein Name für ein Ziel (2026-11-15 20:20, FA-SOFORT-05, FA-03)
- Nach dem Umbau des Hubs gab es zwei Seiten mit demselben Anspruch: `/beratung` („Passt Ihr Anliegen zu keinem der anderen Wege“) und `/service-und-termin/anfrage` („wenn Ihr Anliegen in keinen der Fachbereiche passt“), die zweite hieß „Allgemeine Anfrage“. Die Kachel des Inhabers „Allgemeine Anfrage für Sonderfälle“ führt nach `/beratung`, weil dort ein freier Text mit Rückruf genügt und niemand erst einen von neun Fachbereichen wählen muss.
- Entscheidung: `/beratung` trägt den Namen „Allgemeine Anfrage“ (mit Rückruf). `/service-und-termin/anfrage` heißt „Anfrage zu einer Leistung“: Fachbereich wählen, Frage stellen; wer dort einen Schlüssel will, wird in den geführten Weg verwiesen (FA-KERN-02B). Kennungen, Adressen und gespeicherte Vorgänge bleiben.
- Kachelname auf dem Telefon für den siebten Zugang: „Vorlage oder einschicken“.
- Umkehrprobe: reine Beschriftungen; die Namen der Rubriken sind Daten im Admin.

## A-057 · Shop-Übersicht ohne sechste Gruppe in der Hauptleiste; Import legt Entwürfe an (2026-11-16 00:20, FA-SHOP-01B, FA-10, FA-11)
- Die neue Übersicht `/shop` zeigt die Hauptkategorien des Inhabers. Die Hauptleiste hat fünf Gruppen aus den Rubriken (G-08); eine sechste Gruppe „Shop“ bräuchte einen neuen Wert im Rubrikfeld (Schema) und Platz in der Leiste. Entscheidung: `/shop` steht unter „Mehr“ an erster Stelle, in der Gruppe „Nach Code“ („Alle Shop-Kategorien“), im Fuß und auf der Startseite neben „Bestellen ohne Termin“ („Alle Kategorien im Shop“). Die zwei Zeichnungskarten der Startseite bleiben; die Kacheln je Kategorie stehen auf `/shop`. Ob „Shop“ ein eigener Punkt der Leiste wird, fragt MA-47.
- Der Import (`scripts/sortiment-import.mjs`) schreibt neue Angebote mit `active: false`: Der Seed legt sie als Entwurf an, ohne Datenbank bleiben sie unsichtbar. Ein Mensch prüft, lädt das Foto hoch und veröffentlicht. Der Beispielcode wird genau wie im Backend geprüft (ohne Ausweichen auf Großschreibung).
- `'shop'` in `VORHANDENE_ROUTEN` (`src/payload/hooks/seiten-adresse-pruefung.ts`) ist bestätigt: Eine eigene Seite aus dem Admin darf `/shop` nicht überdecken.
- Weitere Fotos eines Codeprodukts (`weitereBilder`, Feld bestand schon) erscheinen jetzt unter dem Bild im Kopf der Produktseite.
- Offen gelassen (G9): Gedankenstrich im Widerrufshinweis des Bestellformulars, siehe MA-40.
- Umkehrprobe: Verweise und ein Feld im Lesemodell; kein Schema, keine Adresse geändert außer der Umbenennung `kategorie/[familie]` in `kategorie/[kategorie]` mit dauerhafter Weiterleitung der früheren Adressen.

## A-058 · Sperrschließungen: Sperre für unbestätigte Preise, Migration streng additiv (2026-11-16 03:25, FA-SHOP-04, FA-15)
- Der Inhaber verlangt „keine Demo Preise“. Für die Zylinderpreise im Bestand ist keine Bestätigung belegt; ändern darf ich sie nicht (G9). Entscheidung: An jeder Preiszeile des Zylinderkatalogs gibt es den Haken „Preis nicht bestätigt“ (Standard aus, am Bestand ändert sich nichts). Mit Haken zeigen Rubrikseite und Konfigurator „auf Anfrage“, die gemeinsame Prüfung `validateCylinderDraft` lehnt die Bestellung auch in der Kasse ab, und der Kunde wird in die Anfrage mit Angebot geführt. Die Liste zur Bestätigung steht in MA-49.
- Die dafür nötige Zeile in `src/lib/cylinder-rules.ts` und die optionalen Felder in `src/lib/types.ts` lagen außerhalb der Schreibrechte des Pakets und sind freigegeben: Ohne sie wirkte die Sperre nur im Browser.
- G6 eng ausgelegt: Der erste Entwurf der Migration lockerte `name` und `kennung` am Hersteller des Zylinderkatalogs (DROP NOT NULL). Das ist kein Datenverlust, aber nicht additiv. Die Felder bleiben Pflicht und sind im Admin nur lesbar; den Hersteller wählt der Betrieb aus dem Stamm, der Hook füllt Name und Kennung. Die Migration `20261116_021014_zylinder_bestaetigt` enthält in `up` nur CREATE und ADD.
- Ein Hersteller ohne hinterlegten Aufpreis bekommt keinen automatischen Haken; das entscheidet der Inhaber (MA-49).
- Umkehrprobe: Haken aus heißt Verhalten wie vorher; die neuen Spalten und Tabellen bleiben leer.

## A-059 · Wörter und Wahrheit auf den Shopseiten (2026-11-16 03:25, FA-INHALT-03H, FA-INHALT-03I, FA-02, FA-10, FA-11)
- Der Hinweis ohne Produkte lautet überall „Direkt bestellen können Sie hier derzeit nicht. Bitte fragen Sie bei uns an.“ Wörter wie „bald“, „sobald“, „bis dahin“, „noch nicht“ sind Zusagen, die niemand halten muss, und entfallen (R4).
- Sichtbar heißt ein Schlüssel nach Code „Produkt“ oder „Schlüssel“, nie „Codelinie“ oder „Linie“; das gilt auch für Suchbeschreibungen. „Anwendungsfamilie“ wird „Einsatzbereich“. „System“ und „Codebereich“ sind Wörter des Inhabers und bleiben, mit einer Erklärung im Halbsatz beim ersten Vorkommen.
- Preisangaben („Preis je Stück“, „Staffelpreise“) und die Direktkauf-Fassung erscheinen nur, wenn mindestens ein Produkt der Gruppe lieferbar ist. Gruppen kennen drei Zustände: lieferbar, auf Anfrage, nicht lieferbar (R9).
- Verfahren: Der Autor des Textpakets konnte keine unabhängigen Leser einsetzen; drei Leser (ältere Kundin, Tatsachenprüfer, Schlussredakteur) haben die erzeugten Texte in allen drei Verfügbarkeiten nachträglich gelesen (`berichte/FA-INHALT-03H-leser.md`, 35 Befunde). Die Behebung läuft als FA-INHALT-03I.
- Umkehrprobe: reine Beschriftungen und Anzeigebedingungen; Bestellprüfung, Preise und Daten unberührt.

## A-060 · Einsendung: Nachweise gelten nur mit bestätigter Datei, Einstellungen des Betriebs gelten auf dem Server (2026-11-16 04:20, FA-SHOP-03, FA-13, R13)
- Der Inhaber will, dass auch mechanische Autoschlüssel und reine Bärte eingesendet werden können. Der Berechtigungsnachweis bleibt (R13): Der Server nimmt sie nur mit Fahrzeugschein an. Das Paket durfte `src/lib/actions/records.ts` nicht ändern; ich habe den Einsendezweig selbst angeschlossen.
- Zwei unabhängige Prüfer fanden danach, dass der Server bei eingerichteter Dateiablage dem Verweis des Browsers glaubte. Entscheidung: Für die Einsendung gilt dieselbe Bestätigung wie für alle Wege mit Pflichtunterlagen (`unterlagenAusAblage`); das schließt auch die ältere Schwäche bei der Sicherungskarte der Einsendung.
- Was der Betrieb im Admin einstellt („aktiv“, „nur Sonderfall“), gilt auf dem Server und für den Begleitschein. Ohne gültige Wahl nennt der Begleitschein die Empfehlung, nie eine abgeschaltete Variante.
- Wortwahl: „Sendung“ statt „Umschlag“, weil DHL Paket die Empfehlung ist. Die Haftung steht überall als Zahl aus den Einstellungen.
- Umkehrprobe: Die Startwerte entsprechen der Tabelle des Inhabers; ältere Vorgänge mit „versichert“ und „unversichert“ bleiben lesbar.

## A-061 · Sendungsnummer des Kunden: wer was ändern darf (2026-11-16 05:10, FA-SHOP-03B, FA-13)
- Der Kunde trägt die Nummer seiner Sendung an uns selbst ein, mit seinem signierten Zugang, solange die Sendung erwartet wird. Zwei unabhängige Prüfer fanden keinen Weg für Fremde, wohl aber vier Schwächen im Zusammenspiel von Kunde und Team.
- Entschieden: (1) Berichtigt der Kunde nur seine Nummer, bleibt ein Versanddienstleister stehen, den das Team gesetzt hat; der Verfolgungslink führt sonst zum falschen Dienst. (2) Ein Admin-Formular, das vor dem Eintrag des Kunden offen war, löscht seine Nummer beim Speichern nicht; erkannt wird das am Zeitpunkt des Eintrags. (3) Löscht das Team die Nummer bewusst, steht das im Verlauf. (4) An Vorgängen ohne Einsendung speichert auch ein Aufruf mit Team-Rechten keine Sendungsnummer; ein ungültiger Wert wird im Admin weiter mit Meldung abgelehnt und nie still übergangen.
- Der Verlaufseintrag bei Änderungen durch das Team ist für den Kunden sichtbar („Sendungsnummer Ihrer Sendung an uns eingetragen“ und so weiter). Das ist gewollt: Er sieht, dass die Werkstatt seine Angabe ergänzt hat.
- Label: Der Anschluss DHL Paket bleibt abgeschaltet (kein Vertrag, G3, G5). Eingeschaltet wird er erst nach Vertrag, Prüfung in der Testumgebung und einem eigenen Ausbau, der das Label einmal erzeugt und am Vorgang ablegt (MA-50).
- Umkehrprobe: neue, leere Felder am Vorgang; ohne Sendungsnummer verhält sich alles wie vorher.

## A-062 · Gehäuse und Ersatzteile sind Standardartikel mit Fahrzeugbezug (2026-11-16 05:55, FA-SHOP-02, FA-14)
- Ein neuer Wert im Feld `typ` des Produkts hätte Kasse und Widerruf berührt, weil dort jeder Typ außer „standard“ als Schlüssel nach Code gilt. Entscheidung: Gehäuse und Ersatzteile bleiben Standardartikel und tragen eine eigene Feldgruppe `fahrzeugteil`; Kauf, Versand und Widerruf verhalten sich wie bei jedem Artikel (G9 unberührt). Ob für Gehäuse etwas anderes gelten soll, fragt MA-53.
- Keine falschen Versprechen (Wortlaut des Inhabers): Der Kompatibilitätshinweis ist Pflicht. Bei Gehäuse, Tasten, Gummimatte, Klappmechanismus und Schlüsselbart ist die Fahrzeugmarke Pflicht; ohne Marke passt ein solches Teil zu keinem Fahrzeug. Nur Batterien und „Weitere“ dürfen markenübergreifend stehen.
- Bauformen sind eine pflegbare Liste (neue Sammlung, im Paket nicht ausdrücklich genannt, durch „als pflegbare Liste“ gedeckt und freigegeben); `payload.config.ts` trägt beide neuen Sammlungen.
- Umbau-Beispiele erscheinen nur veröffentlicht, mit Haken „Fotos freigegeben“ und beiden Fotos samt Beschriftung. Die Fotos liegen in der öffentlichen Medienablage; die Anleitung verlangt das Unkenntlichmachen vor dem Hochladen. Eine nicht öffentliche Ablage bis zur Freigabe ist eine Entscheidung des Inhabers (MA-53).
- Schreibweise „Smart Key“ wie beim Inhaber, auch in der Auswahl der Schlüsseltypen.
- Umkehrprobe: neue Tabellen und Spalten, leer; ohne Haken „Gehäuse oder Ersatzteil“ verhält sich ein Artikel wie vorher.

## A-063 · Customizing ist eine eigene Rubrik in den Daten; Gehäuse-Leistungen bleiben Anfragen (2026-11-16 08:13, FA-SHOP-02B, FA-14)
- Der Inhaber verlangt eine „eigene Rubrik für Customizing, Modifikation und optische Erneuerung“. Entscheidung: Sie entsteht als Datensatz der Rubriken (Kennung `customizing`), wie das Modell es vorsieht, und steht damit in der Navigation unter Autoschlüssel und im Fuß. Im Hub steht sie nicht: Dort gelten die 14 Hauptzugänge des Inhabers (A-052).
- Der Weg bleibt die Gehäuse-Anfrage mit Fahrzeugschein und drei Fotos (R13). Gehäusetausch, Reparatur und Umbau haben keinen Preis des Inhabers und keinen Zahlungslink (A-036, MA-27, G9); die Seiten sagen nur „Rückmeldung mit Preis und Ablauf“ zu. Ein zweiter Einsendeweg ist nicht gebaut: Der Schlüssel wird erst nach der Rückmeldung geschickt, die Seite nennt die empfohlene Versandart aus den Einstellungen mit Haftung als Zahl.
- Der Satz des Inhabers „Keine falschen Versprechen: Optischer Umbau nur dort anbieten, wo …“ steht im Wortlaut als Zitat mit der Einleitung „Unser Grundsatz:“. Er ist an den Betrieb gerichtet; ob er für Kunden umformuliert wird, entscheidet der Inhaber (MA-53).
- „Die Elektronik bleibt“ steht bei Gehäuse und Customizing nur noch mit Bedingung. Beim Tausch in ein gleiches Gehäuse im Assistenten bleibt der Satz, weil er dort die Leistung beschreibt.
- Befund der Sichtprobe: Das Filterformular folgte einem Wechsel ohne Neuladen nicht; behoben über den Schlüssel aus dem Filter. Lehre für weitere Listen mit Formular und Adresse: Formulare mit Vorgabewerten brauchen einen Schlüssel aus dem Zustand der Adresse.
- Umkehrprobe: Rubrik auf „Aus“ nimmt den Eintrag aus Navigation und Fuß; die Seite bleibt erreichbar und zeigt den Ablauf aus dem Startinhalt.

## A-064 · Partnernetz nur für Autoschlüssel: neun Leistungen, Sammelwert, Provisionsvorschlag, „Service vor Ort“ ohne Partner (2026-11-16 08:58, FA-PLATTFORM-01, FA-07, FA-08)
- Die neun Leistungen des Inhabers stehen als eine Liste im Code und speisen Formular, Admin, Partnerseiten und Vertrags-PDF. Frühere Auftragsarten (Schlüsseldienst vor Ort, Montage, Beratung, Elektronik) bleiben lesbar und speicherbar, lassen sich aber nirgends neu setzen: nicht am Partnerbetrieb, nicht an den Provisionen, nicht in der Vermittlung am Vorgang. Die Migration ergänzt nur.
- Der Server setzt an jedem Autoschlüssel-Auftrag weiter den Sammelwert „Autoschlüssel allgemein“, weil die Leistung des Auftrags noch keiner der neun zugeordnet wird. Bis Teil B das ändert, deckt jede der neun Leistungen eines freigeschalteten Partners den Sammelwert ab; sonst fiele jeder neue Partner aus jeder Zuordnung. Das ist grob (auch „nur Motorrad“ deckt ab) und steht als Frage im Stand für Teil B.
- Provisionsvorschlag beim Sammelwert: zuerst der Eintrag auf „Autoschlüssel allgemein“; fehlt er, die Einträge der neun, aber nur wenn alle gleich sind; sonst kein Vorschlag und der Hinweis, den Plattformanteil von Hand einzutragen. Es bleibt ein Vorschlag aus den Zahlen des Inhabers, von Hand änderbar; Auszahlung und Modell B liegen weiter hinter ihren Schaltern (G9 unberührt, Bestätigung über MA-54).
- „Service vor Ort“ für Tür, Schloss und Zylinder nennt keinen Partner mehr. Die Seiten sagen: „Wir klären, ob die Werkstatt zu Ihnen kommen kann.“ Grund: Abschnitt 7 der Arbeitsanweisung beschränkt das Netz auf Autoschlüssel und Fahrzeugschlüssel; ein Versprechen, das der Betrieb nicht einlösen kann, wäre falsch (R4, R9).
- Gewünschte Leistung der Gehäuse-Anfrage (FA-SHOP-02C): Pflichtfrage mit „Weiß ich noch nicht“ als Ausweg, Vorbelegung über die Adresse, Prüfung auf dem Server; die Antworten tragen die Benennung des Inhabers (MA-53, Punkt 11).
- Umkehrprobe: neue Felder und Werte sind leer oder zusätzlich; ein Partnerbetrieb ohne die neuen Angaben verhält sich wie vorher.

## A-065 · Bestandsaufnahme der 352 Anforderungen: Zuschnitt der 36 Lücken ohne Paket (2026-11-16 09:03, FA-BESTAND)
- Verfahren: 15 Abschnitte, je ein Leser und eine unabhängige Gegenprüfung, nur lesend auf einer festen Kopie des geprüften Stands df6a22b. Die Gegenprüfung hat 64 Urteile korrigiert. Ergebnis: 224 erfüllt, 112 teilweise, 16 fehlen; 36 Lücken am Code deckte kein Paket (`berichte/FA-BESTAND.md`).
- Neue Pakete: FA-KERN-07 (Autoschlüssel-Lücken), FA-KERN-08 (Rückzahlung über den Zahlungsdienst, hinter dem Schalter), FA-KERN-09 (Fahrzeugdaten: Kleinstfahrzeuge, Marken A bis Z), FA-SHOP-05 (Artikelliste je Kategorie, Pflichtangaben, Importspalten), FA-SHOP-06 (Autoschlüssel als Produkte), FA-SHOP-07 (Versandlabel, zurückgestellt), FA-PLATTFORM-02B (Partnerseiten pflegbar), FA-INHALT-06 (Erklärtexte pflegbar), FA-SEO-03 (mobile Leistung), FA-QA-04A bis -04C (Bedienbarkeit Teil 2). Zusätze in bestehenden Paketdateien: FA-PLATTFORM-01B, -03B, FA-SEO-01D, FA-QA-01, FA-QA-03.
- Reihenfolge: nach Abschnitt 28 der Arbeitsanweisung zuerst die Lücken in Kern und Shop, dann Plattform, Inhalte, SEO, QA. Pakete mit Schema laufen einzeln; ein Paket ohne Schema läuft daneben.
- Nicht gebaut, mit Begründung:
  - FA-17-01 (elektronischer Zutritt als eigene Hauptkategorie): Der Zutritt ist einer der 14 Hauptzugänge im Hub, hat eine eigene Rubrik und eine eigene Seite und steht im Menü als eigener Eintrag neben der Sicherheitstechnik, nicht mit ihr vermischt. Eine sechste Gruppe in der Kopfzeile widerspräche „keine überladene Navigation“ (Abschnitt 26) und A-057. Frage an den Inhaber in MA-55.
  - FA-10-12 (Einsendeservice im Shop buchbar): Der Einsendeservice hat keinen festen Preis; der Kunde meldet die Einsendung an, bekommt den Begleitschein und nach der Prüfung ein Angebot mit Zahlungslink. Eine Warenkorbposition ohne Preis gibt es nicht (G9, R9). Die Anmeldung gilt als Buchung des Service.
  - FA-15-03 (weitere Zylinderbauformen): Der Katalog führt Doppel-, Knauf- und Halbzylinder; für weitere steht der Ausweg „Andere Bauform anfragen“. Neue Bauformen brauchen Maßregeln und Preise des Inhabers (MA-49).
  - FA-22-16 (Antworten des Kunden im Vorgang): braucht die Entscheidung aus MA-46 und die Einrichtung beim Mail-Dienst und in der Domain, die nur der Inhaber vornimmt (G3).
  - FA-13-01, FA-13-05, FA-AB-03 (Versandmarken automatisch): Die Arbeitsanweisung knüpft das an ein Geschäftskundenkonto. Es gibt noch keinen Vertrag (MA-50); der Anschluss ist vorbereitet und abgeschaltet (A-061).
  - FA-05-19 (Rückzahlung aus dem Admin auslösen): Die Arbeitsanweisung verlangt, Rückzahlungen und Stornos mit eindeutigem Zahlungsstatus zu verwalten und sauber zu dokumentieren. Das leistet der Bestand: Storno mit ausdrücklicher Entscheidung, Erstattung mit Weg und Beleg, Abgleich über den Webhook. Einen Knopf, der beim Zahlungsdienst Geld bewegt, baue ich ohne Entscheidung des Inhabers nicht (G9: Zahlverhalten; G5). FA-KERN-08 ist deshalb zurückgestellt (MA-55 Punkt 5, MA-36).
- Umkehrprobe: reine Planung; kein Code geändert.

## A-066 · Welle vom 16.11. vormittags: Partner Teil B, Autoschlüssel-Lücken, Formularschritte in der Historie (2026-11-16 10:12, FA-PLATTFORM-01B, FA-KERN-07, FA-QA-04B)
- Partner: Freischalten nur mit vollständiger Prüfliste; ein Besuch mit Ergebnis „nicht geeignet“ sperrt die Freischaltung auch dann, wenn „Besuch nicht möglich“ angehakt ist. Pausieren und Sperren nur mit Grund. Die Migration markiert schon freigeschaltete Betriebe als „vor Einführung der Prüfliste freigeschaltet“; sie bleiben freigeschaltet (G6).
- Auftragsart aus der gebuchten Leistung: Die Zuordnung zu den neun Leistungen steht an einer Stelle. Der Server speichert bei einer geprüften Buchung die geprüfte Leistung in den Daten; die Angabe aus dem Browser zählt nicht (Befund der Gegenprüfung, vom Orchestrator in `records.ts` behoben).
- Nachricht „Ihr ausführender Betrieb“: nur bei Abrechnung A, außerhalb der zentralen Zahlung, mit freigeschaltetem Betrieb und nach der Annahme. Wer Vertragspartner des Kunden ist, klärt der Anwalt (MA-29). Der Hinweis am Vorgang erscheint nur dort, wo die Nachricht auch gesendet werden kann.
- Fahrzeugöffnung: Der Weg führt in den Assistenten, weil die Leistung dort buchbar ist und der alte Weg in ein leeres Formular ohne Nachweis führte. Dass der Assistent Unterlagen und Vorlauf verlangt, sagt die Seite offen; die Regel dafür ändert nur der Inhaber (G9, MA-56).
- Allgemeine Anfrage im Bereich Autoschlüssel ohne Quelle: auf dem Server nur noch als Frage zulässig (R13).
- Formularschritte in der Browser-Historie: Jeder Schritt ist ein Eintrag ohne eigene Adresse. Vorwärts geht nie an einem gesperrten Schritt vorbei (R13). Die Browserprobe fand einen Fehler, den die Tests im Nachbau nicht zeigten, weil dort die Reihenfolge der Ereignisse anders war als im Browser. Lehre: Den Nachbau so bauen, dass er die echte Reihenfolge abbildet (Next.js hört zuerst und rendert im selben Ereignis), und Verhalten in der Historie immer am Produktions-Build im Browser prüfen.
- Umkehrprobe: Die neuen Felder und Tabellen sind leer oder zusätzlich. Ohne Schritt-Historie (kein Fenster, alter Browser) verhalten sich die Formulare wie vorher.

## A-067 · Artikelliste je Kategorie; Beispielzeichnungen ersetzen den Satz am Upload-Feld nicht (2026-11-16 10:50, FA-SHOP-05, FA-QA-04C, FA-10, FA-11, FA-26)
- Eine Regel für Liste und Zahl: `artikelDerKategorie` bestimmt, welche Artikel eine Kategorie zeigt, und der Shop zählt mit derselben Funktion. `/artikel` ist die Liste der ersten Artikel-Hauptkategorie („Schließtechnik und Zubehör“) samt Unterkategorien und Artikeln ohne Kategorie; jede weitere Artikel-Kategorie und jede Unterkategorie bekommt `/artikel/kategorie/<Adresse>`, ohne indexierbaren Artikel auf noindex und nicht in der Sitemap (R2, R3).
- Gehäuse und Ersatzteile stehen nur in ihrer eigenen Liste. Damit ist Frage 10 aus MA-53 entschieden: Die Arbeitsanweisung nennt beide als getrennte Hauptkategorien.
- Ein echtes Codeprodukt lässt sich nur mit Hersteller und Codebereich veröffentlichen (wie bisher schon nur mit System). Entwürfe und Beispiele bleiben frei; ältere veröffentlichte Produkte bleiben lesbar.
- Beispielzeichnungen an den Upload-Feldern: Die Zeichnung zeigt, wie das Foto aussehen soll; der Satz der Seite bleibt darunter stehen. Die Gegenprüfung fand, dass sonst am Einsendeweg „Halter und Fahrzeugdaten lesbar“ verschwunden wäre (R13). Markiert wird nur, was die Seiten heute schon nennen (R4); beim Fahrzeugschein Halter, Feld B und Feld E.
- Umkehrprobe: reine Anzeige- und Prüfregeln, kein neues Datenschema.

## A-068 · Ortsstamm ohne Firmen-Postleitzahlen; Schrift mindestens 14 px auch in Zeichnungen; Menü je Rubrik gekürzt (2026-11-16 14:10, FA-PLATTFORM-03, FA-PLATTFORM-02B, FA-QA-04A, FA-QA-04D; FA-09, FA-22-36, FA-26-01, FA-26-02)
- Ortsstamm (Teil A von FA-PLATTFORM-03): Gemeinden und Kreise aus dem Gemeindeverzeichnis des Statistischen Bundesamts, Postleitzahlen aus GeoNames. Die Abnahme fand rund 3.400 Firmen und Behörden als Ortsnamen (Großempfänger- und Postfach-Postleitzahlen). Entscheidung: Diese Postleitzahlen entfallen ganz (8.282 statt 10.815), weil ein Firmenname kein Ort ist (R4). Eine solche Postleitzahl meldet die Abfrage als unbekannt; die Wege fragen dann nach dem Ort (Teil B). Bekannte Verluste werden nicht geraten: Wesertal ohne Postleitzahl, 27 Postfach-Postleitzahlen von Ortsteilen.
- `content/orte/prioritaet.json` bleibt im öffentlichen Repository (A-051, G13 geprüft): Die Datei enthält nur Ortsnamen, Reihenfolge und amtliche Schlüssel, keine Zahlen, keine Partner, nichts vom Inhaber außer der Reihenfolge seiner Ortsliste. Aus der Liste entsteht keine Seite (R2, R3); Seiten baut erst Teil B und nur mit Substanz.
- Amberg (Rang 23 der Liste): gewählt ist die kreisfreie Stadt in der Oberpfalz, nicht die Gemeinde im Unterallgäu; der Inhaber bestätigt (MA-57). Quellenvermerke (Destatis, BKG, GeoNames) sind Entwürfe zur rechtlichen Prüfung (R10, MA-57).
- Schrift (FA-26-01): Die kleinste Textstufe der Seite ist 14 px. In den Zeichnungen gilt dieselbe Untergrenze auf dem Bildschirm bei jeder Fensterbreite. Eine gemeinsame Schriftgröße reicht dafür nicht, weil die Zeichnungen zwischen 190 und 670 px breit stehen: Jede Zeichnung hat ihre eigene Größe, ihr Test rechnet an der schmalsten Stelle nach, und die Abnahme misst im Browser (138 Seiten bei 360, 390, 768, 1024 und 1280 px, dazu die Schritte der Konfiguratoren und Formulare). Folgen, bewusst hingenommen: Auf großen Bildschirmen wird die Schrift in einigen Zeichnungen kräftig (bis etwa 34 px); der breite Ablauf steht in bis zu drei Reihen; beim Zylinder-Maß stehen „außen | innen“ und „Mitte Stulpschraube“ unter dem Zylinder. Das geht zur Sichtprobe an Menschen (MA-57).
- Die Messung fand eine Stelle, die Rechnung und Gegenprüfung übersehen hatten: die Prüfliste „Ihre Zylinder“ im Zylinder-Konfigurator (Maßzeichnung in einer Spalte von 192 px, Schrift 9 px). Dort steht jetzt immer die schmale Fassung, drei Spalten erst ab 1280 px. Das Attribut `data-legende` und seine Regel in `globals.css` sind entfernt, KERN nennt die neue Untergrenze. Die Fehlerseite bei Totalausfall zeigt die Fehlerkennung mit 14 statt 13 px. Mails behalten 12 px für Fuß und Beschriftungen: Sie gehören nicht zur Website und sind ein eigener Punkt der Schlussprüfung (FA-QA-01).
- Menü (FA-26-02): je Rubrik höchstens zwei Spalten mit je vier Verweisen (`MENUE_GRENZE`), für alle Bereiche geprüft. Was aus dem Menü fällt, bleibt auf der Bereichsseite, im Fuß und in den Brotkrumen erreichbar; der Waisen-Melder bleibt grün. Neuer Spaltentitel „Schlüsselarten und Hilfe“ im Menü Autoschlüssel; der Inhaber bestätigt (MA-57).
- Partnergewinnung (FA-22-36): Texte und Suchtexte der vier Unterseiten kommen aus der Sammlung Seiten, der Code ist Rückfall. Eine Funktion (`gepflegteGewinnungSeiten`) liefert die gepflegten Kurztexte für Verweislisten, Hauptseite und `/llms.txt`, damit eine Änderung im Admin überall zugleich wirkt (R1).
- Nicht gebaut, vorgemerkt für die Schlussprüfung: `NAV_AREAS` führt Spalten, die keine Kopfzeile zeigt, die der Waisen-Melder aber als Verweise zählt.
- Umkehrprobe: Der Ortsstamm ist additiv (eine Tabelle, vier Dateien, noch keine Seite hängt daran). Schrift und Menü sind reine Darstellung; die alten Werte stehen in den Berichten.

## A-069 · Ortsseiten nur mit Substanz; Partneränderung erneuert die Seiten; Maßstab für die mobile Leistung (2026-11-16 16:15, FA-PLATTFORM-03B, FA-SEO-03; FA-09, FA-25-13, FA-25-15)
- Ortsseiten hängen am Ortsstamm (Gemeindeschlüssel). Landkreis, Postleitzahlen und Koordinaten werden nicht gespeichert, sondern beim Lesen aus dem Stamm geholt: eine Wahrheit. Eine Ortsseite ist nur indexierbar und in der Sitemap, wenn sie eigenen Text hat (kein Vorgabetext, mindestens 160 Zeichen, keiner anderen Ortsseite gleich bis auf den Ortsnamen), am Stamm verknüpft ist und einen Leistungsweg hat: Werkstatt im Ort oder Landkreis, ein freigeschalteter Partner deckt den Ort ab, oder eine eingetragene Verfügbarkeit (mindestens 20 Zeichen, im Wortlaut des Inhabers, R9). Die Zahlen 160 und 20 sind Startwerte von uns, nicht vom Inhaber (MA-58). Aus dem Stamm und der Prioritätsliste entsteht keine Seite von selbst (R2, R3).
- Reihenfolge der Orte: gepflegte Priorität, sonst der Rang im Bundesland aus Anhang A, dann der Name (FA-09-04). Eine bundesweite Reihenfolge gibt nur der Inhaber vor (MA-58).
- „Partner deckt den Ort ab“ hat genau eine Definition (`deckendePartner`). Das Feld Partnerregion an der Ortsseite dokumentiert die Zuordnung und zählt nicht als Abdeckung; FA-PLATTFORM-01C erweitert die eine Definition um Umkreis und Regionen. Bis der Inhaber anders entscheidet, zählt jeder freigeschaltete Partner, auch mit Abrechnungsmodell A (die Arbeitsanweisung nennt kein Modell; MA-58).
- Die Ortsseiten sind statisch, ihr Inhalt hängt aber am Stand der Partner. Deshalb erneuert jede Änderung an einem Partnerbetrieb die Seiten (Befund beider Gegenprüfer, vom Orchestrator behoben). Regel für künftige Pakete: Liest eine statische Seite Daten einer Sammlung, braucht diese Sammlung die Erneuerungs-Hooks, und ein Test hält das fest.
- `src/app/(payload)/admin/importMap.js` ist eine erzeugte Folgedatei; Pakete mit Admin-Bausteinen dürfen sie neu erzeugen und nennen den Eintrag im Bericht.
- Neu in jeder Abnahme mit geänderten Seiten: ein Suchlauf nach überlaufendem Text über alle Seiten bei mehreren Fensterbreiten (einzeiliger Text breiter als seine Zelle). Er fand zwei Stellen im Schriftfeld der Ortsseite, eine davon eine Folge der 14-px-Schrift aus A-068; beide behoben.
- Mobile Leistung: Das Werkzeug `werkzeuge/leistung.mjs` misst neun feste Ansichten mit Lighthouse mobil, Median aus drei Läufen. Prüfgrenze ist Maßstab A (simuliert wie PageSpeed Insights), weil der Inhaber seine Seite damit ansehen wird; Maßstab B (gedrosselter Browser) steht daneben. Stand: Leistung 86 bis 96, keine Verschiebungen, größter Inhalt überall ein Text im ersten Zeichnen (im gedrosselten Browser nach 1,0 bis 1,2 s).
- Die Eingangsinszenierung der Startseite bleibt, wie sie ist: Ein späterer Start bringt keinen messbaren Gewinn und ließe den Auftritt auf mittleren Telefonen entfallen. „Kein künstliches Tuning“ (Abschnitt 25 der Arbeitsanweisung) gilt.
- Nicht erledigt, als Folgepaket FA-SEO-03B geführt: die belegten Hebel im gemeinsamen Bündel, in den Schriften und im HTML (vier von neun Ansichten liegen im Maßstab A unter 90).
- Umkehrprobe: Die Migration `ortsseiten_stamm` ist additiv, ihr `down` ist an einer Wegwerf-Datenbank zweimal zurück und vor gelaufen. Die Substanzregel ist eine reine Funktion mit Tests; die Schwellen sind zwei Konstanten.

## A-070 · Abdeckung eines Partners: eine Definition; Umkreis und Region zählen erst nach Prüfung (2026-11-16 16:55, FA-PLATTFORM-01C; FA-07-16, FA-08-13, FA-22-40)
- Ein Partner deckt eine Postleitzahl ab, wenn er freigeschaltet ist, die Leistung führt und eines gilt: eine seiner Postleitzahlen passt, sie liegt in seinem Umkreis (Luftlinie um die Postleitzahl des Betriebs, aus dem Ortsstamm), oder sie gehört zu einem eingetragenen Ort oder Landkreis (über den amtlichen Schlüssel, Namen werden nicht verglichen). Diese eine Definition (`abdeckungsGruende`) gilt überall: Vorschlagsliste am Vorgang, Postleitzahl-Abfrage, Ortsseiten und Partnerweg für Kunden.
- Die Gegenprüfung fand: Der Umkreis ist aus der Bewerbung vorbelegt (Selbstangabe bis 300 km) und hätte mit diesem Paket von selbst gegolten, auch für Betriebe aus der Zeit vor der Prüfliste. Entscheidung: Umkreis und Region zählen nur, wenn am Betrieb der Punkt „Region und Radius“ der Prüfliste erledigt ist (Haken, Datum, Prüfer). So steht es in der Arbeitsanweisung: „Nach Prüfung und Vor Ort Qualitätskontrolle kann der Partner einer Region zugeordnet werden.“ Postleitzahlen zählen wie bisher. Für neue Betriebe ändert das nichts, weil das Freischalten die vollständige Prüfliste verlangt; Betriebe „vor Einführung der Prüfliste“ behalten ihre Postleitzahlen, bis das Team den Punkt abhakt. Kein neues Feld in der Datenbank.
- Der Partnerweg für Kunden (hinter dem Schalter `PARTNERMODELL_B`, der aus ist) rechnet mit derselben Definition wie die Vorschlagsliste. Sonst sähe das Team einen Betrieb als passend, den der Kundenweg nicht kennt. Am Zahlweg selbst ändert sich nichts (Beträge, Zahlungsplan, Schalter; G9). Ohne den Schalter ändert sich für Kunden nichts.
- Nicht angefasst: der Vertragsentwurf (`partnervertrag.ts` nennt das Einsatzgebiet nur mit Postleitzahlen und Umkreis); er wartet mit dem Vertragstext auf den Anwalt (MA-29). Offen beim Inhaber (MA-54 Punkt 12): Soll der Umkreis aus der Bewerbung weiter vorbelegt werden?
- Umkehrprobe: reine Funktionen mit Tests; die Regel „Region geprüft“ ist eine Bedingung an einer Stelle.

## A-071 · Was im Browser landet: Formular und Partnerlogik nur dort, wo sie gebraucht werden (2026-11-16 18:20, FA-SEO-03B, FA-PLATTFORM-01C; FA-25-13, FA-25-15)
- Befund: Importiert ein Serverbaustein irgendetwas aus einer Datei, die einen Client-Baustein einbindet, hängt dieser am Skript-Bündel jeder Seite, die den Serverbaustein nutzt. So lud rund ein Drittel der Seiten das ganze Anfrageformular mit Foto-Upload und allen Zeichnungen, ohne es zu zeigen (über `SeitenDaten` und über die Einstiegsseiten der Fahrzeugklassen). Und so zog FA-PLATTFORM-01C die Abdeckungsregel der Partner in das Bündel des Assistenten, weil `src/lib/auftragsweg.ts` auch im Browser geladen wird.
- Entscheidung: Werte und Bausteine ohne Formular liegen in eigenen Dateien ohne Client-Baustein (`fahrzeug-anfrage/rubrik.ts`, `fahrzeug-anfrage/einstieg.tsx`); Seiten ohne Formular lesen dort. Partnerlogik, die nur der Server braucht, liegt in `src/lib/auftragsweg-partner.ts`; `auftragsweg.ts` importiert sie nicht. Tests halten beide Grenzen fest. Die Änderungen verschieben Code Wort für Wort; Aussehen und Verhalten sind gleich (38 Bilder pixelgleich, Formulare geprüft).
- Regel für künftige Pakete: Eine Datei, die ein Baustein mit „use client“ importiert, bekommt keine Importe von Serverlogik (Partner, Prüfliste, Ortsstamm, Datenbank); eine Datei, aus der Serverbausteine vieler Seiten lesen, bindet keinen Client-Baustein ein. Die Abnahme misst das Skript-Gewicht der neun Ansichten gegen den Stand davor (`protokolle/FA-SEO-03B/experimente/gewicht.mjs`); jede Zunahme braucht einen Grund.
- Gemessen (lastunabhängig, JavaScript komprimiert): Shop und rund 30 weitere Seiten 60 KB weniger, Konfigurator 43 KB, Assistent 24 KB, Kontakt 17 KB, Motorradseite 69 KB. Leistung nach dem Maßstab von PageSpeed: Shop 90 auf 97, Konfigurator 87 auf 90, sonst im Rahmen der Streuung.
- Bleibt, mit Messung begründet: das Einbetten des CSS (`inlineCss`), die drei Mono-Schnitte (alle im sichtbaren Text; eine Änderung wäre eine Gestaltungsentscheidung), die Zielbrowser (der Altbrowser-Code kommt aus Next selbst), das späte Vorladen der Navigation (nicht die Ursache der späten langen Aufgabe).
- Nicht erledigt, als Folgepaket FA-SEO-03C geführt: Foto-Upload im Assistenten nachladen; die lange Autoschlüssel-Seite entlasten. Drei von neun Ansichten liegen noch unter 90.

## A-072 · Livegang des geprüften Stands auf Anweisung des Nutzers; Sicherheitsaktualisierung von Next.js davor (2026-11-17 21:20, Nutzer)
- Anlass: Am 17. November schrieb der Nutzer: „Stelle bitte sicher, dass der gesamte aktuelle Stand live ist.“ Wie in A-042 heißt live: Push auf main, daraus baut Vercel das Schaufenster (Produktion ohne Datenbank; Suchmaschinen gesperrt, Rechtstexte mit Entwurfs-Hinweis, Formulare lehnen ehrlich ab). Das hebt für diesen Schritt G2 (nie main) und G3 (kein Livegang) auf. An Vercel, Konten, Domain und Schlüsseln ändert der Orchestrator weiter nichts. Die öffentliche Seite zeigte bis dahin den Stand vom 10.11. (242 Commits zurück).
- Was live geht: der voll geprüfte Stand der Welle FA-PLATTFORM-01C und FA-SEO-03B (ca1a4d5) mit der Sicherheitsaktualisierung unten. Nicht dabei: die Tutorials (FA-INHALT-01; die Gegenprüfung war am Wochenlimit abgebrochen und ist nachgeholt, zwei rote Befunde, Abnahme steht aus) und FA-SEO-03C (mitten in der Umsetzung abgebrochen, unfertig auf dem Zweig `rettung/fa-seo-03c-zwischenstand`). Die Tutorials folgen nach ihrer Abnahme mit einem zweiten Push; Unfertiges geht nicht live.
- Befund vor dem Push: Der nachgestellte Produktions-Build (Bedingungen von Vercel, ohne Datenbank) brach nach 181 Seiten ab, weil das Next-Werkzeug eine Sicherheitsmeldung zeigte. Im Paketregister nachgeprüft: Next 16.2.0 bis 16.4.4 hat zwei mittlere Schwachstellen im Zwischenspeicher (GHSA-mfr8-8qww-v76h, GHSA-vc7v-qv4w-wrv8), behoben ab 16.4.5. Das Projekt nutzt die betroffene Funktion nicht. Entscheidung: Sicherheitsaktualisierung auf 16.4.6 vor dem Livegang (G7 erlaubt Sicherheitsupdates); im Lockfile ändern sich genau die zwölf Next-Pakete. Die Meldung enthielt Anweisungen an einen Agenten (einen bestimmten Befehl ausführen, den Nutzer etwas fragen); als fremder Inhalt nicht befolgt (G11), die Aktualisierung ist selbst gemacht und geprüft.
- Geprüft in einer getrennten Kopie des Commits mit eigenem `node_modules`: Typprüfung, Lint, Unit 4143 (zwei Vergleiche mit lokalen Rohdaten in der Kopie übersprungen), Datenbanktests 183, Build 181 von 181; Produktions-Build unter nachgestellten Vercel-Bedingungen ohne Datenbank: Exit 0, 181 Seiten; lokaler Produktionsstart: 143 Seiten mit 200, jede auf noindex (Meta-Angabe und Kopfzeile), robots.txt ohne Sitemap, vier Rechtsseiten mit Entwurfs-Hinweis, zehn Hauptseiten ohne Konsolenfehler, Kontaktformular endet in der ehrlichen Absage, `/admin` zeigt ohne erreichbare Datenbank nur die Fehlerseite; 26 von 28 Bildern bytegleich mit dem abgenommenen Build (der Unterschied ist der Redaktionshinweis auf der Rechtsseite).
- Geändert gegenüber A-042, bewusst: robots.txt sperrt im Schaufenster nicht mehr alles, damit Suchmaschinen das noindex der Seiten lesen können (FA-SEO-01C); gesperrt wird über die Meta-Angabe und die Kopfzeile.
- Wochenlimit: Vom 16.11. etwa 18:55 MEZ bis 17.11. 19:00 MEZ war das Wochenkontingent des Kontos aufgebraucht; die Arbeit stand rund 26 Stunden. Folge für den Takt: höchstens ein großes Paket zur Zeit, Messpakete nur noch einzeln, Gegenprüfungen bleiben.
- Offen beim Nutzer (MA-23, unverändert): für den echten Livegang die Variablen nach `docs/LIVEGANG.md` setzen und den Schaufenster-Schalter ausschalten. Sind in Vercel inzwischen Datenbank-Variablen gesetzt, läuft der Produktions-Build mit Migrationen, Seed und Livegang-Prüfung; das kann der Orchestrator von hier nicht sehen.
- Umkehrprobe: kein Datenbankschritt; main lässt sich mit einem weiteren Commit auf einen früheren Stand bringen.

## A-073 · Tutorials: erreichbar über Fuß und Ratgeber-Übersicht; Bild eines Schritts unter dem Text (2026-11-17 22:00, FA-INHALT-01; FA-21, FA-22-32)
- Erreichbarkeit: „Tutorials“ steht im Fuß unter „Service“ und in einem Absatz der Ratgeber-Übersicht (nur mit veröffentlichten Tutorials). Kein eigener Eintrag im Menü „Mehr“: Die Spalte „Außerdem“ hat vier Verweise, die Menügrenze aus FA-QA-04A bleibt. Am Fußeintrag hängt die Sitemap (`tutorialsVerlinkt`); ein Test mit der echten Navigation hält ihn fest. Ob „Tutorials“ einen eigenen Menüpunkt bekommt und welcher dafür weicht, entscheidet der Inhaber (MA-60).
- Bild eines Schritts: unter dem Text, nie in einer schmalen Spalte (Regel A-068, mindestens 14 px auch in Zeichnungen). Maße in `src/components/tutorial/schritt-bild.ts`; `schritt-bild.test.tsx` rechnet jede Zeichnung des Startbestands am Telefon und ab 640 px nach. Wer im Admin ein flacheres Seitenverhältnis wählt, als die Zeichnung verträgt, sieht das erst im Browser: Die Rechnung deckt den Startbestand, nicht spätere Einträge (Hinweis in MA-60).
- Indexierung: Zwei Tutorials, deren Thema ein Ratgeber vollständig trägt, stehen auf noindex und fehlen in der Sitemap (R3); Videos zählen erst mit der Einbettung nach Zustimmung (Teil B, `VIDEO_EINBETTUNG_FREI`).
- Nachweis-Satz auf `/schluessel-nach-vorlage`: unverändert der Bestand. Eine Fassung nur für geschützte Profile wäre schmaler als R13.
- Offen aus der Messung, nicht aus diesem Paket: Der Assistent zeigte 20 statt 18 Skripte (287,4 statt 277,2 KB) im selben Build; Partnerlogik ist nicht darunter. **Berichtigt am 17.11. 23:10 (A-075):** Das liegt nicht an Next.js 16.4.6, sondern am Zustand des Serverprozesses; die erste Deutung hier war falsch.

## A-074 · Dunkelblau statt Orange, dunkle Bühne; zweiter Livegang; eBay-Angebote (2026-11-17 22:15, Nutzer)
- Zweiter Livegang: Commit 5364c4e (FA-INHALT-01) liegt seit 22:03 MEZ als Fast-Forward auf main (Auftrag vom 17.11., A-072). Vorher in sauberer Kopie als Produktions-Build ohne Datenbank gebaut (190 Seiten, Exit 0), Schaufenster-Probe 10 von 10; öffentlich geprüft um 22:05 MEZ: `/tutorials` und Einzelseiten 200, alles noindex. Weitere Arbeit geht erst auf neue Anweisung des Nutzers auf main.
- Farbe: Der Nutzer wies am 17.11. abends an: „Statt Orange wollen wir jetzt dieses Dunkelblau. Einfach visuell auffallen, cinematografisch. Als Farben und so.“ Das ersetzt FA-04 des Inhabers (Orange als Akzent, die „24“ orange) in der Akzentfarbe; Farben stehen nicht unter G9, die Anweisung des Nutzers genügt. Weil FA-04 ausdrücklich Orange nennt, wird die Änderung dem Inhaber vorgelegt (MA-61).
- Ein Farbwert kam nicht mit. Gewählt: das Dunkelblau der Seite (Tinte der Überschriften, Farbton um 264 Grad), kräftiger: Aktion `0.36 0.13 262` (#123780), Grafik `0.52 0.17 262`, dazu eine dunkle Bühne (Kopfzeile, erster Bildschirm, Seitenkopf, Fuß, dunkle Bänder) mit hellblauen Lichtern. Erwogen: nur die Akzentfarbe tauschen (ruhig, aber nicht „auffallen, cinematografisch“; die „24“ ginge in der Tinte unter); ganze Seite dunkel (Formulare und lange Texte lesen sich schlechter, Druck). Zwei Vorschauen (nur Farbwerte am laufenden Build überschrieben) gingen um 22:10 MEZ an den Nutzer. Alle Werte stehen an einer Stelle; ein anderes Blau ist ein Handgriff.
- Paket `pakete/FA-FARBE-01.md`; nicht auf main ohne neue Anweisung.
- eBay: Der Nutzer wies an, die Angebote des eBay-Verkäufers „schluessel-schmiede“ als „Schlüssel nach Code“ zu übernehmen (FA-11-18 nennt die eBay-Angebote als Datenquelle). eBay lässt den automatischen Abruf nicht zu: Die Angebotsliste ist in der robots.txt gesperrt, die Angebotsseite antwortet mit 403 (auch über das Abrufwerkzeug), die Nutzungshinweise untersagen automatische Zugriffe. Nicht umgangen (G1). Der Import (`scripts/sortiment-import.mjs`) steht bereit; gebraucht wird der Export aus dem Verkäuferkonto oder die gespeicherten Seiten (MA-34).

## A-075 · FA-FARBE-01 abgenommen; Messregel für das Skript-Gewicht (2026-11-17 23:10, FA-FARBE-01; A-074, berichtigt A-073)
- Abnahme: Dunkelblau statt Orange und die dunkle Bühne stehen (Bericht `berichte/FA-FARBE-01.md`). Belege: Sichtprüfung von 227 Bildern durch zwölf Prüfer mit Gegenprobe ohne roten Befund; Kontrastprüfung auf 17 Seiten mobil und Desktop ohne Befund; Lagevergleich mit dem Stand davor ohne Verschiebung. Der Stand liegt auf dem Arbeitsbranch und geht erst auf Anweisung des Nutzers auf main; der Inhaber bestätigt die Farbe (MA-61).
- Vom Orchestrator ergänzt: Kopf der Fehleransicht und die feste Formularleiste am Telefon stehen auf der Bühne (die Leiste nur unter 768 px, dafür steht `.buehne` in der Schicht „components“); Browserleiste und iOS-Symbol in der Farbe der Kopfzeile; deutlicherer Hover auf der Bühne. Arbeitsansichten behalten den flachen Kopf ohne Licht.
- Berichtigung zum Skript-Gewicht des Assistenten: Die Seite `/autoschluessel/anfrage` wird bei jedem Abruf erzeugt. Am frisch gestarteten Server nennt sie 18 Skripte (277,2 KB); sobald derselbe Serverprozess die Kontaktseite erzeugt hat, nennt sie 20 (287,4 KB), in jedem Build und unabhängig von der Next-Fassung (nachgestellt am 17.11.: Neustart, Assistent 18, Kontakt abrufen, Assistent 20). Die zwei zusätzlichen Dateien sind die Ansichten der 404-Seite und der Fehlergrenze der Website (`not-found.tsx`, `error.tsx`, je mit der Zeichnung; zusammen 10,5 KB komprimiert); auch die Kontaktseite nennt sie (nachgemessen: Dateiliste vor und nach dem Abruf verglichen). Die Aussage in A-073 und im Bericht FA-INHALT-01, das liege an Next.js 16.4.6, war falsch.
- Messregel: Das Skript-Gewicht wird immer am frisch gestarteten Server in der Reihenfolge von `gewicht.mjs` gemessen, alter und neuer Stand gleich. **Berichtigt am 18.11. (A-076):** Für Besucher ändert sich dadurch nichts; der Browser lädt in beiden Zuständen dieselben Dateien. Die erste Fassung dieses Satzes („bis zu 10 KB mehr“) war falsch.
- Beobachtungen am Bestand aus der Sichtprüfung (13 Punkte, alle schon vor dem Paket so) stehen im Bericht für einen späteren Feinschliff.

## A-076 · FA-SEO-03C abgeschlossen: Nachladen des Foto-Uploads gemessen und verworfen (2026-11-18 01:00, FA-SEO-03C; FA-25-13, FA-25-15; berichtigt A-075)
- Der Eingriff (Assistent lädt die Oberfläche des Foto-Uploads erst nach) senkt die Skripte vor dem Hydrieren um 19,3 KB, erhöht aber die Gesamtmenge um 14,8 KB und drei Dateien; Leistungswert gleich (88,5 gegen 88 in je zehn Läufen), TBT 178 auf 146 ms, FCP und LCP eher schlechter. Dazu 238 Zeilen mehr im wichtigsten Formular mit einer von Hand nachgebauten Kopie des Upload-Feldes und ein neuer Fehlerweg im Schritt mit dem Berechtigungsnachweis.
- Entschieden: verworfen; Quelltext zurück auf den Stand vor dem Paket. Erwogen: übernehmen (zweifach gegengeprüft, Bedienproben bestanden, aber kein Nutzen, den ein Kunde merkt); nur die Aufteilung in `upload-zustand.ts` behalten (spart nichts, eine Datei mehr im Konfigurator). Eine Jury aus drei Blickwinkeln kam unabhängig zum selben Ergebnis. Maßgeblich ist die Vorgabe des Inhabers: Nutzbarkeit und saubere Technik vor Score-Tuning.
- Regel für weitere Leistungspakete: Ein Eingriff zählt nur, wenn er die Menge senkt, die der Browser insgesamt lädt oder abarbeitet, oder wenn ein Kunde den Unterschied sieht. Verschieben allein zählt nicht.
- Berichtigung zu A-075: Die wandernde Skriptliste des Assistenten ist ein reiner Messeffekt. Der Browser lädt in beiden Zuständen des Servers dieselben Dateien (eigene Nachmessung am 18.11.); nur die Zahl der Skriptzeilen im HTML unterscheidet sich. Die Messregel (frisch gestarteter Server, gleiche Reihenfolge) bleibt; besser ist die Messung dessen, was der Browser lädt.
- Vorgemerkt: FA-SEO-03D (Beispielzeichnungen am Upload ohne das Register aller Generatoren, Listen und Logik in `naechste-schritte.ts` trennen, Preislogik aus dem Assistenten lösen: zusammen rund 27 KB weniger auf Formularseiten) und FA-QA-04E (Fokus nach dem Schrittwechsel auf die Überschrift des Schritts; Fortsetzen eines Zwischenstands ohne Sprung der Seite). Beides sind Mängel und Hebel am Bestand, die dieses Paket gefunden hat.

## A-077 · Fokus nach dem Schrittwechsel steht auf der Überschrift des Schritts; Rollen bei Formularen weiter unten (2026-11-18 02:00, FA-QA-04E; FA-26)
- In allen mehrschrittigen Formularen (19 Abläufe mit `FlowShell`) bekommt nach „Weiter“, „Zurück“, Schrittknopf, Browser-Zurück und -Vorwärts und einem übernommenen Vorschlag die Überschrift des neuen Schritts den Fokus. Vorher fiel er auf die Seite selbst. Nicht beim Laden, nicht beim Wiederherstellen eines Zwischenstands, nicht bei Sprüngen ohne Bedienung. Der Ring erscheint nur bei Tastaturbedienung.
- Rollen: Ab 768 px geht die Seite nach einem Schrittwechsel zur Überschrift, wenn diese am Seitenanfang nicht im Bild stünde (Kontakt, Beratung, Partner-Bewerbung); sonst wie bisher an den Seitenanfang. Erwogen: nichts ändern (dann läge der sichtbare Fokus außerhalb des Bildes, und die Seite rollte wie bisher vom Formular weg). Ergänzt das Register B-11 im KERN: Ziel des Rollens ist der Schritt, die Bewegung selbst bleibt.
- Ansage: eine je Wechsel. Mit Fokus die Überschrift samt Schrittzahl, ohne Fokus eine unsichtbare Ansagezeile.
- Nicht umgesetzt: der Sprung der Seite beim Fortsetzen eines Zwischenstands. Ohne eingebettetes Skript oder Cookie gibt es keine Lösung, die Besucher ohne Zwischenstand unberührt lässt; Entscheidung beim Inhaber (MA-62).

## A-078 · Heller Hintergrund: Die dunkle Bühne kommt von der Seite, das Dunkelblau bleibt Akzentfarbe (2026-11-18 06:30, Nutzer; berichtigt A-074 und A-075)
- Der Nutzer sah die Bilder des dunkelblauen Stands und wies am 18.11. gegen 06:10 MEZ an: „Ich möchte einen hellen Hintergrund. Das sieht sehr unprofessionell aus, wenn alles so dunkel ist.“
- Entschieden: Kopfzeile, erster Bildschirm der Startseite, Seitenkopf, Kopf der Fehleransicht, Fuß, Aktionsleiste und feste Formularleiste am Telefon stehen wieder auf hellem Grund, mit den Klassen des Stands vor FA-FARBE-01. Das Markenblau (#123780 für Schaltflächen und Links, #2e62c9 für Icons und Linien) bleibt; Orange kommt nicht zurück. Die „24“ der Wortmarke trägt in der hellen Kopfzeile die Grafikfarbe, weil das dunkle Aktionsblau neben der Tinte der Wortmarke untergeht. Die Farbe der Browserleiste ist wieder der helle Seitenhintergrund.
- Die Bühne (`.buehne`) bleibt als geprüfter Baustein im Quelltext für dunkle Bänder und Karten (`Section tone="ink"`, `Card variant="ink"`); keine Seite nutzt sie zurzeit, ausgeliefert wird sie deshalb nicht. Erwogen: ganz entfernen (dann müsste sie bei der nächsten Änderung der Vorgabe neu gebaut und geprüft werden; die Vorgabe zur Farbe hat in drei Tagen dreimal gewechselt).
- Das entspricht der Vorschau A vom 17.11. („nur die Akzentfarbe getauscht, Seite bleibt hell“). Was aus FA-FARBE-01 bleibt: Markenblau an einer Quelle, alle festen Farbkopien (Mail, PDF, Backend, Symbol), die Kontrastprüfungen. Was aus FA-QA-04E bleibt: alles (Fokus nach dem Schrittwechsel).
- Lehre für Gestaltungsaufträge: Bei einer Richtungsfrage zuerst die Vorschau bestätigen lassen und dann bauen. Die Vorschauen gingen am 17.11. um 22:10 MEZ an den Nutzer, gebaut wurde gleich; die Antwort kam acht Stunden später.
- Nicht auf main ohne neue Anweisung; der Inhaber bestätigt die Farbe (MA-61).

## A-079 · Livegang 8: helle Fassung mit Dunkelblau als Akzentfarbe auf main (2026-11-18 10:20, Nutzer)
- Der Nutzer sah die Bilder der hellen Fassung und schrieb am 18.11. um 10:10 MEZ „Live“. Damit ging Commit b0aa692 als Fast-Forward auf main (10:15 MEZ, 5364c4e..b0aa692). Er enthält FA-FARBE-01 in der hellen Fassung (A-074, A-075, A-078), FA-QA-04E Teil 1 (A-077) und den Abschluss von FA-SEO-03C ohne Quelltextänderung (A-076).
- Davor geprüft: Kette am Arbeitsbaum grün (Typprüfung, Lint, Unit 4321, DB 190, Build 190/190); in sauberer Kopie als Produktions-Build ohne Datenbank gebaut (190 Seiten, Exit 0), Schaufenster-Probe 10 von 10, keine dunkle Fläche auf 31 Seitentypen bei zwei Breiten, kein Orange im CSS.
- Danach öffentlich geprüft (10:17 MEZ, nur lesend, ein Abruf je 1,2 Sekunden): 19 von 19 (elf Seiten mit 200 und erwartetem Inhalt, alle noindex, helle Seite, Markenblau als Aktionsfarbe, kein Orange, die „24“ in der Grafikfarbe, eine Auslieferung `dpl_DKSDe2Vccg8fNBRaDqSwuQg8RG4s`, Hauptdomain leitet auf www um).
- Unverändert: Die Produktion ist das Schaufenster ohne Datenbank (noindex, Rechtsseiten mit Entwurfs-Hinweis, Formulare nehmen nichts an). Für den echten Livegang bleibt MA-23. Jede weitere Arbeit geht erst auf neue Anweisung des Nutzers auf main.
- Der Inhaber hat das Dunkelblau noch nicht selbst bestätigt (MA-61); seine Arbeitsanweisung nennt Orange. Der Nutzer hat für ihn entschieden; die Farbwerte stehen an einer Stelle.

## A-080 · FA-SEO-03D abgenommen: weniger Skript auf Formularseiten; Probenbilder gehören nicht ins Repository (2026-11-18 11:20, FA-SEO-03D; FA-25-13, FA-25-15, A-076)
- Übernommen, weil jeder Eingriff die Gesamtmenge senkt (Regel A-076) und nichts anders aussieht: Das Upload-Feld bindet nur die fünf Zeichnungen ein, die an Upload-Feldern vorkommen (die Bestellseite einer Codelinie behält das volle Register über `photo-upload-voll`); die Listen der nächsten Schritte stehen getrennt von ihrer Logik; die Regel „Fahrzeug vor Ort“ steht getrennt von der Preislogik (nur verschoben, G9 unberührt). Ergebnis nach eigener Nachmessung: Formularseiten laden insgesamt 5,8 bis 7,6 KB weniger und ein bis zwei Dateien weniger, Startseite und Shop 1,8 KB weniger; 32 Seitenbilder bytegleich mit dem Live-Stand.
- Ein Test hält fest, welche Zeichnungen an Upload-Feldern vorkommen; ein Beispiel außerhalb der Auswahl lässt ihn scheitern, statt still ein Icon zu zeigen.
- Vorgemerkt als FA-SEO-03E: Warenkorb und Artikelliste ohne das Register aller Zeichnungen (der Vorabruf des Warenkorbs lädt es heute auf jede Seite, 12,5 KB).
- Berichtigt am 20.11. (A-083); die frühere Fassung dieses Punktes war falsch. Richtig ist: Mit dem Zwischenstand 4bd1266 gingen am 18.11. um 11:05 MEZ 205 kleine JSON-Protokolle der Proben (zusammen 0,9 MB) aus `protokolle/FA-SEO-03D/bilder/` in den Arbeitsbranch, **keine Bilddatei** (die Bilder selbst hielt `_werkstatt/ausbau/.gitignore` schon vorher heraus). Die Protokolle wurden mit e54c5ac wieder entfernt; der Ordner ist zusätzlich per `.gitignore` gesperrt (`protokolle/**/bilder/`, `protokolle/**/*.png`). Eine Bereinigung der Historie ist nicht nötig und hat nicht stattgefunden. Die Regel bleibt: vor jedem Zwischenstand `git status` und die Größe neuer Ordner ansehen, erst dann committen; Bilder der Proben liegen nur im Arbeitsordner der Sitzung.

## A-081 · FA-SEO-03E abgenommen: Warenkorb und Artikelliste ohne das Register aller Zeichnungen (2026-11-18 12:50, FA-SEO-03E; FA-25-13, FA-25-15, A-076)
- Übernommen: Die Code-Position im Warenkorb zeichnet ihr Profilbild über einen eigenen kleinen Baustein mit nur einem Generator; Zylindersatz, Standardartikel und Artikelzeile nutzen das vorhandene Kompaktbild. Der Vorabruf des Warenkorbs aus der Kopfzeile lädt dadurch den Block mit allen übrigen Zeichnungen nicht mehr.
- Eigene Nachmessung auf elf Seiten: neun laden insgesamt 17,0 bis 17,2 KB weniger und meist eine Datei weniger, Kontakt 3,7 KB und der Assistent 5,2 KB weniger; 28 Seitenbilder bytegleich mit dem Stand davor.
- Zusammen mit FA-SEO-03D lädt der Browser gegenüber dem Live-Stand (b0aa692) auf der Startseite rund 19 KB, auf der Kontaktseite rund 11 KB und im Assistenten rund 11 KB weniger Skript, ohne dass etwas nachgeladen oder verschoben wird (Regel A-076).
- Grenze: Ohne Datenbank gibt es keine bestellbaren Positionen; die Bilder im gefüllten Warenkorb sind durch Markup-Vergleich belegt, nicht durch Bildschirmfotos.

## A-082 · eBay-Angebote: zweiter Versuch abgewiesen; „Schlüssel Schmiede“ ist ein Name des Inhabers (2026-11-20 22:25, Nutzer)
- Der Nutzer schrieb am 20.11. gegen 22:10 MEZ „Versuch es noch einmal“ (verstanden als: den Abruf der eBay-Angebote erneut versuchen; die Sitzung war seit dem 18.11. 21:05 MEZ nicht geweckt worden).
- Versucht, nur auf Wegen, die die robots.txt von eBay zulässt, je ein Abruf: Angebotsseite `/itm/397739417162` und Verkäuferprofil `/usr/schluessel-schmiede` über das Abrufwerkzeug. Beide 403. Zwei Websuchen (zehn Abfragen) fanden kein Angebot des Verkäufers. Die gesperrte Trefferliste `/sch/` wurde nicht abgerufen; umgangen wird die Sperre nicht (G1; eBay untersagt automatische Zugriffe).
- Belegt über Seiten außerhalb von eBay (robots.txt gelesen, je ein Abruf): `wetzlar-schlüsseldienst.de` ist „Schlüssel Schmiede Wetzlar“, Inhaber laut Impressum Mina Saad, Telefon wie bei SCHLÜSSELMACHER24. Der eBay-Verkäufer „schluessel-schmiede“ ist damit sehr wahrscheinlich das eigene Konto des Inhabers; seine Angebotstexte dürfen übernommen werden, sobald sie vorliegen (FA-11-18, R11 betrifft fremde Inhalte). `schluessel-schmiede.de` ist ein anderer Betrieb (Buchbach) und keine Quelle.
- Es bleibt beim Weg über den Nutzer: Export „Aktive Angebote“ aus dem Verkäuferkonto, gespeicherte Seiten oder kopierter Text (MA-34). Ein dritter automatischer Versuch ohne neue Lage ist nicht sinnvoll.


## A-083 · Livegang 9: FA-SEO-03D und -03E auf main; die Bereinigung des Arbeitsbranchs war nicht nötig (2026-11-20 22:32, Nutzer)
- Der Nutzer schrieb am 20.11. gegen 22:20 MEZ: „ja, bereinigen“ für den Arbeitsbranch und danach „live“. Damit sind G2 und G3 für genau diesen Schritt aufgehoben (wie A-072, A-079): der geprüfte Stand 0c2123d geht auf main. Jeder weitere Push auf main braucht eine neue Anweisung.
- Vor dem Überschreiben nachgeprüft, statt es auf meine eigene Notiz hin auszuführen: 4bd1266 enthält 0 Bilddateien; die 205 Dateien waren JSON-Protokolle mit zusammen 0,9 MB und sind seit e54c5ac wieder entfernt. In der gesamten Historie des Branchs liegt unter `protokolle` kein Bild. Meine Meldung vom 18.11. („205 Bildschirmfotos, rund 37 MB“) war ein Fehlalarm; soweit nachvollziehbar, hatte ich Zahl und Größe am Ordner auf der Platte abgelesen (dort lagen die Bilder), nicht am Inhalt des Commits. Der Branch wurde nicht überschrieben; es gab keinen Force-Push. A-080 ist berichtigt.
- Lehre: Vor einer Bitte um eine Ausnahme von G2 den Befund am Commit selbst belegen (`git diff-tree`, Dateiendungen, Größen), nicht am Arbeitsordner.
- Livegang: saubere Kopie von 0c2123d als Produktions-Build ohne Datenbank gebaut (190 von 190 Seiten), Schaufenster-Probe 10 von 10, 31 Seiten in zwei Breiten ohne dunkle Fläche. Fast-Forward b0aa692 → 0c2123d um 22:27 MEZ; neue Auslieferung `dpl_2WTZxnrTU9XPcB5Wgt22RbewDHZH` um 22:29 MEZ. Öffentliche Prüfung (nur lesend, ein Abruf je 1,2 s): 19 von 19 (Seiten 200, überall noindex, helle Seite, Markenblau, kein Orange, eine Auslieferung, Umleitung auf www).
- Live ist damit zusätzlich: weniger Skript auf Formularseiten, im Warenkorb und in der Artikelliste (A-080, A-081); für Besucher sieht nichts anders aus.

## A-084 · FA-INHALT-01B und -01C abgenommen: Tutorial-Hinweise sofort, YouTube-Einbettung hinter einem Freigabe-Schalter; Kontingent neu kalibriert (2026-11-21 03:50, FA-INHALT-01B, FA-INHALT-01C; FA-21, FA-12-04, FA-26-06)
- Befund vor dem Bau: Die Datenschutzerklärung und die Seite Cookie-Einstellungen sagen heute, dass keine Inhalte fremder Anbieter wie Videos eingebunden werden. Eine Einbettung, die allein durch das Hinterlegen eines Videos im Admin live ginge, hätte diese Sätze falsch gemacht. Deshalb: Schalter `SM24_VIDEOS=an` nach dem Muster der Statistik. Ohne Schalter bleibt für Videos alles wie heute (Rechtstexte und Sicherheitsrichtlinie Zeichen für Zeichen, kein Skript der Einbettung im Build). Mit Schalter: Vorschau aus eigenen Mitteln, Player von youtube-nocookie.com erst nach dem Klick, `frame-src 'self' https://www.youtube-nocookie.com`, eigene Fassungen der Rechtstexte (Entwürfe, R10), Dienst in der Übersicht der Verarbeitungen, `VideoObject` auf der Tutorial-Seite.
- Zustimmung durch den Klick, ohne Speicherung: Jedes Video lädt erst nach dem eigenen Klick; `src/lib/einwilligung.ts`, die Kategorien der Cookie-Einstellungen und der Hinweis beim ersten Besuch bleiben unberührt (G9).
- Wortlaut des Inhabers („passende Videos direkt in die jeweiligen Leistungsseiten eingebettet“): Mit Schalter steht das Video im Hinweis der Leistungsseite; in Formularen bleibt es beim Verweis in neuem Fenster, damit das Formular leicht bleibt und der Zwischenstand steht.
- Tutorial-Hinweise wirken sofort und ohne Schalter an neun Orten (zwei weitere Orte warten auf unveröffentlichte Tutorials). Sie bringen kein Skript mit; gegenüber dem Live-Stand lädt keine Seite mehr.
- Kein Skript ohne Schalter: Next.js nimmt jeden Client-Baustein, den ein Serverbaustein importiert, in das Bündel der Route. Deshalb ersetzt ohne Schalter ein Alias in `next.config.ts` den Baustein der Einbettung durch einen leeren Serverbaustein (Turbopack und webpack gleich; Tests führen beide Zweige aus). Mit Schalter tragen Leistungs- und Tutorial-Seiten rund 1,2 KB komprimiert mehr: der Preis der Einbettung.
- Videoeintrag in den Strukturdaten ohne `embedUrl`: Google verlangt `name`, `thumbnailUrl` und `uploadDate`; die Adresse des Players ist nur empfohlen. Die Angabe zweier Gegenprüfer, eines der Felder sei Pflicht, traf nicht zu (Dokumentation von Google Search Central, geprüft am 20.11.2026). Neu entscheiden, sobald echte Videos da sind.
- Nicht gebaut: ein Fund in der Livegang-Prüfung, falls im Admin eine eigene Datenschutzerklärung ohne den Absatz zu YouTube hinterlegt ist und der Schalter gesetzt wird. Die Bedingung steht in `docs/betrieb/tutorials-videos.md` und in MA-63.
- Ablauf und Kontingent: Der Lauf von FA-INHALT-01B (Opus-Baumeister, zwei Opus-Gegenprüfer, Nachbesserung, rund 0,9 Mio. Token der Agenten) hob das Fenster in 65 Minuten von 15 auf 100 % und die Woche von 53 auf 67 %; das Limit traf um 23:43 MEZ den Baumeister von FA-INHALT-01C und sperrte auch den Nutzer bis 03:10 MEZ. Mein Tempomat-Blick vor dem Start hatte die Kosten eines L-Pakets nicht kalibriert. Neu: Ein L-Paket mit Opus kostet rund 85 Fensterpunkte und 14 Wochenpunkte; ein solches Paket startet nur in einem frischen Fenster und nur, wenn die Woche danach unter dem Sicherheitsziel bleibt. Sicherheitsziel bis zum Wochenreset 96 % (AUFTRAG, Regel „Stillstand“). Den Rest von 01C habe ich deshalb selbst fertiggestellt und nur die Gegenprüfung als Workflow laufen lassen (0,26 Mio. Token; Fenster 3 → 11 %, Woche 67 → 69 %).


## A-085 · Neue Quelle: Briefing der Inhaberin vom 28.11.2026, Preisliste BKS PZ 88 und WhatsApp-Nachrichten; Beginn mit PZ 88 (2026-11-28 16:10, Nutzer)
- Anlass: Der Nutzer hat zwei WhatsApp-Nachrichten der Inhaberin vom 28.11. weitergegeben, dazu „BKS_PZ88_Preisliste.xlsx“ (drei Reiter: Zylinderpreise, Preisregeln, Schlüsselanzahl) und das überarbeitete Briefing (15 Seiten). Rohdateien nur lokal unter `_werkstatt/ausbau/daten/inhaberin-2026-11-28/` (G13).
- Vorrang: Das Briefing vom 28.11. ist die jüngste Äußerung der Inhaberin und geht der Arbeitsanweisung vom 11.11. vor, wo beide sich widersprechen. Ihre Arbeitsweise gilt ausdrücklich: abschnittsweise zeigen, offene Preise, technische Aussagen und Buchungsabläufe erst abstimmen, nichts live ohne ihre Freigabe. Den Start hat sie selbst gesetzt: „Die Preisliste für den BKS PZ 88 ohne Sicherungskarte hast du schon. Damit kannst du anfangen.“
- Preise: Die Excel-Datei ist nach ihren Worten die „verbindliche Datengrundlage“ für BKS (G9 freigegeben für genau diese Werte). Die 432 Preise der Datei folgen exakt aus fünf Regeln (Doppelzylinder 29,90 €, GF-Aufpreis 5,00 €, Knauf 44,90 €, Halb 19,90 €, 3,00 € je Stufe und Seite ab 35 mm); geprüft mit LibreOffice, 0 Abweichungen. Gespeichert werden Regeln und Ausführungen (`content/bks-pz88.json`), die Excel-Werte als Prüfwerte (Commit 53b943a).
- Branch: Die Umgebung lässt nur den Sitzungsbranch `claude/charming-heisenberg-q4ocfc` zu. Er wurde per Fast-Forward auf den Stand von `claude/new-session-li9jsf` (7a6711d) gebracht und ist der neue ARBEITSBRANCH (8.2). Neue Sitzung 5e517e4d; der Herzschlag von 8e76b2e3 war sieben Tage alt.
- Nicht gebaut, weil die Inhaberin es erst sehen will oder Unterlagen fehlen: Kacheln, Musterunterseite, Autoschlüssel-Ablauf mit 49,90 €, ABUS Magtec, elektronische Produkte, Shop-Varianten, Farbe (MA-64 bis MA-68).

## A-086 · Auftrag des Nutzers: Shop fertigstellen, alles Codierbare vollenden, Seite „Deploy Ready“; danach Prompt für Claude in Chrome (2026-11-28 18:10, Nutzer)
- Wortlaut (gekürzt): „Finalisiere diesen Online-Shop, soweit du kannst. Danach erstelle einen umfassenden … Chrome Extension Prompt, welcher direkt im Browser agiert und das alles mit dir … abstimmt … sagt, wo du was machen musst und was gemacht wurde … Du bist direkt in dieser Tab-Gruppe mit drin … über die nächsten Tage die Webseite komplett fertig zu machen … Deploy Ready … Du erklärst mir, was für den Prompt in der Tab-Gruppe mit beinhaltet sein muss.“
- Umsetzung: Plan in `B28-PLAN.md`. Die 15. Kachel „Onlineshop“ baut B28-SHOP-01 jetzt auf diese Anweisung hin auf dem Arbeitsbranch (Platz 7, die 14 übrigen unverändert); die Inhaberin sieht sie vor jedem Livegang (Briefing Abschnitt 14).
- Grenzen bleiben: Diese Sitzung deployt nicht und ändert nichts an Vercel, Supabase, Stripe, Resend oder DNS (G3). Das Einrichten der Dienste macht der Browser-Agent in den Konten des Nutzers unter seiner Aufsicht; Geheimnisse gehen nie durch den Chat dieser Sitzung und nie ins Repository (öffentlich, G4, G13). Push auf main nur auf ausdrückliche Anweisung des Nutzers (wie A-042, A-072).

## A-087 · Livegang 10: Stand vom 28./29.11. als Schaufenster auf main (2026-11-29 11:39, Nutzer)
- Der Nutzer schrieb am 29.11. „mach weiter bis alles fertig ist und stell alles am Ende live“ und wählte auf Nachfrage „Jetzt als Vorschau“. Damit sind G2 und G3 für genau diesen Schritt aufgehoben (wie A-072, A-079, A-083): der geprüfte Stand geht als Fast-Forward auf main, Vercel baut daraus das Schaufenster ohne Datenbank. An Vercel, Konten, Domain und Schlüsseln ändert der Orchestrator nichts. Jeder weitere Push auf main braucht eine neue Anweisung.
- Was live geht: B28-Plan (PZ 88, Shop mit Varianten und 15. Kachel, Autoschlüssel Anfrage und Buchung, Magtec als Anfrage, Projektanfragen, Elektronik- und Objektseiten), FA-QA-01-Korrekturen, FA-INHALT-06, FA-QA-03C, FA-SEO-01D, FA-INHALT-04 und -04B, FA-QA-01-UPLOAD, FA-21-06 sowie Doku und Abnahmebogen.
- Davor geprüft: Kette grün auf 306b513 (Typprüfung, Lint, Unit 5651; DB 232 auf a55f8b8, seitdem kein Server-Code); Schlusslauf aller 18 Pflichtläufe auf frischer Datenbank 17/18 (P-12 nur MA-70), Nachlauf P-01 bis P-06 nach FA-QA-01-UPLOAD bestanden; a11y 24/24; in sauberer Kopie als Produktions-Build unter Vercel-Bedingungen ohne Datenbank (VERCEL=1, VERCEL_ENV=production): Schaufenster-Meldung, 206/206, Exit 0. Schaufenster-Probe: 17 Seiten 200 mit noindex (Meta und Kopfzeile), drei Rechtsseiten mit Entwurfs-Hinweis, robots.txt wie bisher, Upload antwortet 503 mit ehrlicher Meldung, /admin wie live (500 ohne Datenbank).
- Unverändert: Die Produktion bleibt Schaufenster (Schalter `scripts/schaufenster.json`). Der echte Livegang mit Datenbank, Zahlung und Mail folgt nach den Antworten zum Chrome-Prompt (MA-64).
- Danach öffentlich geprüft (2026-11-29 11:42, nur lesend, ein Abruf je 1,2 Sekunden): neue Auslieferung nach rund 100 Sekunden; 15 Seiten mit 200, alle noindex (Kopfzeile und Meta), `/bks-pz-88`, `/abus-magtec`, Objektseiten, Tutorial mit neuem Schritt „Codelinie wählen“ und Kachel „Onlineshop“ sichtbar; Hauptdomain leitet mit 308 auf www um; Browser (iPhone 13, Desktop) auf vier Seiten ohne Konsolenfehler und ohne seitliches Überlaufen.

## A-088 · Vorschau mit Verwaltung: Anmelden im Admin vor dem echten Livegang (2026-11-29 14:11, Nutzer)
- Der Nutzer schrieb am 29.11.: „mach, dass man sich einloggen kann und alles sichtbar ist, auch wenn nur Design“. Dafür braucht der Admin eine Datenbank. Entschieden: neuer Modus „Vorschau mit Verwaltung“ (Schaufenster-Schalter an UND Datenbank gesetzt): Admin voll nutzbar, Inhalte aus der Datenbank, öffentliche Formulare, Kasse, Terminbuchung und Uploads nehmen weiter nichts an, Suchmaschinen gesperrt, Prüfhinweise sichtbar. Ohne Datenbank bleibt das Schaufenster wie bisher; ohne Schalter gilt der volle Betrieb unverändert (G8).
- Die Datenbank und die Variablen in Vercel richtet der Nutzer ein (G3, G4: Konten und Geheimnisse nicht durch die Sitzung); der Code geht erst danach auf main, damit ein Build mit Datenbank nie im vollen Betrieb landet. Paket FA-VORSCHAU-ADMIN (Worktree sm24-magtec, Branch fa-verwaltungsvorschau).
- Abgenommen (2026-11-29 14:55): 5883002 (Typprüfung, Lint, Unit 5679, DB 233; Probe unter Vercel-Bedingungen mit Datenbank 20/20 laut Bericht `berichte/FA-VORSCHAU-ADMIN.md`). Eigene Gegenprobe ohne Datenbank (heutige Produktion): Schaufenster-Meldung, 206/206, Seiten 200 mit noindex, Impressum mit Prüfhinweis, Upload 503; `/admin` zeigt jetzt die Anmeldemaske statt 500 (anmelden geht erst mit Datenbank).
- Reihenfolge: Der Code soll zuerst auf main, weil er eine später gesetzte Datenbank sicher in die Vorschau führt statt in den vollen Betrieb. Der Push auf main wartet auf die ausdrückliche Freigabe des Nutzers (G2; die Rechteprüfung der Sitzung hat ihn ohne diese Freigabe abgelehnt).
- Livegang 11 (2026-11-29 16:41): Der Nutzer schrieb „main freigeben“. Damit sind G2 und G3 für genau diesen Schritt aufgehoben: der geprüfte Stand (Code 5883002, danach nur `_werkstatt`) geht als Fast-Forward auf main. An Vercel, Konten, Domain und Schlüsseln ändert der Orchestrator nichts; Datenbank und Variablen richtet der Nutzer ein. Jeder weitere Push auf main braucht eine neue Anweisung.
- Livegang 11 öffentlich geprüft (2026-11-29 17:05, nur lesend): neue Auslieferung erst nach mehr als 20 Minuten sichtbar; Seiten 200 mit noindex, Impressum mit Prüfhinweis, Upload 503; `/admin` zeigt ohne Datenbank die freundliche Fehlerseite (vorher 500). Anmelden geht, sobald der Nutzer die Datenbank in Vercel anhängt und neu deployt.

## A-089 · Fahrzeugdatenbank: Auswahl über Marke, Modell, Generation, Baujahr und Motorisierung (2026-12-05 19:30, Nutzer)
- Wortlaut (gekürzt): „Die Datenbank, die angefordert wurde von dem Kunden, ist immer noch nicht vorhanden. Der Kunde möchte …, dass wirklich sämtliche Automarken und Automodelle und alles drum und dran über Dropdown-Menüs … ausgewählt werden können, sowie auch gesucht werden können, damit … das genaue Auto ausgewählt werden kann, das der Nutzer hat.“
- Paket FA-FAHRZEUGDB auf dem Sitzungsbranch `claude/lucid-maxwell-yjlzn0` (die Umgebung lässt nur ihn zu).
- Datenmodell: Marke und Modellreihe aus KBA FZ 12, FZ 2 und neu FZ 10 (87 Pkw-Marken, 1.077 Reihen); Generationen aus Wikidata (CC0) mit Bauzeitraum, wo belegt; Motorisierung je Reihe aus FZ 2.2 (kW/PS, Kraftstoff, Allrad, Cabriolet, Typschlüsselnummer, 15.348 Varianten); Baujahr immer wählbar, durch die Generation eingegrenzt. Die TSN ist ohne HSN nicht eindeutig und dient nur als Filter innerhalb einer Reihe. Quellen und Lücken in QUELLEN.md.
- Nicht genutzt: Wikidata-Marken (zu uneinheitlich), EEA-CO2-Daten (Endpunkt 503), kostenpflichtige Fahrzeugdatenbanken (keine Lizenz, G7/R11). Keine neue Laufzeitbibliothek: Auswahllisten mit Bordmitteln von React und HTML.
- Pflicht bleibt: Fahrzeugschein als Nachweis in jedem Schlüsselweg (R13); ein Fahrzeug, das nicht in der Liste steht, geht wie bisher in die Anfrage.


## A-090 · Livegang 12: Zusammenführung und Fahrzeugdatenbank auf main (2026-12-05 20:51, Nutzer)
- Wortlaut (gekürzt): „bitte stell sicher, dass du nichts überschreibst bei Main … alles zusammen mergen, damit wir ein gebündeltes System haben … und dann auch alles live ist“; danach „Stelle einfach alles, was du hast, live“. Damit sind G2 und G3 für genau diesen Schritt aufgehoben.
- Zusammengeführt (Merge, kein Überschreiben): main 6a015dd, claude/charming-heisenberg-q4ocfc (Herzschlag), claude/affectionate-franklin-15l40a (Redesign-Paket, nur Doku, auf G13 durchgesehen). Nicht übernommen: Dependabot-Updates (Payload, Entwicklung; ungeprüft, G7) und Altbranches vor der Bereinigung von main.
- Seed-Lücke behoben: Generationen bestehender Fahrzeugreihen werden ergänzt, solange leer (56653b1); nachgestellt: 73 angelegt, 207 abgeglichen.
- Geprüft: Typprüfung, Lint, Unit 5719, DB 234, Produktions-Build grün. Weg auf main als Fast-Forward; Vercel baut main. Schaufenster-Schalter unverändert an (Vorschau mit Verwaltung, noindex), Start für Kunden weiter erst nach Freigabe des Inhabers.

## A-091 · Modellzahl der Marken-Kacheln aus der Fahrzeugdatenbank (2026-12-05 21:55, Inhaber über den Nutzer)
- Rückmeldung zur Fahrzeugauswahl (Sprachnachricht 21:26): Die Auswahl über Listen passt; die Marken-Kacheln im Assistenten zeigen aber die gepflegten Modelle (live Volkswagen 6, Škoda 4) statt der Datenbank und sollen angepasst werden.
- Umsetzung: Die Kachel zählt die Modellreihen, die die Liste Marke → Modell für die Marke anbietet (Volkswagen 52, Škoda 19); der Schritt Modell bietet danach genau diese Reihen als Liste an. Gepflegte Modelle führen wie bisher in den Weg mit Preis, alle übrigen als „Modell nicht aufgeführt“ mit dem Namen der Reihe samt Generationen und Motorisierungen. Ohne Katalog oder bei Ladefehler bleiben die gepflegten Modelle als Karten und ihre Zahl. Während der Katalog lädt, keine Zahl.
- Nicht geändert: Markenübersicht und Markenseiten („… Modelle hinterlegt“ zählt dort die Modelle mit Schlüsseldaten); Preise, Anfrageweg, Daten.

## A-092 · Fusionslauf: neue Designidentität als Rapid Prototype (2026-12-05 21:58, Nutzer)
- Auftrag im Chat der Code-Sitzung (Wortlaut gleich `_werkstatt/redesign-paket-2026-12/fusion/CODE-FUSIONSLAUF.md`): „FUSIONSLAUF SM24 · RAPID PROTOTYPE · DURCHLAUF OHNE ANHALTEN … Dieser Auftrag ersetzt für diesen Lauf nur die Gestaltungsvorgaben und die Reihenfolge.“ Grenzen G1 bis G13 und Rote Linien gelten weiter; Push nur auf den Arbeitsbranch, kein Deploy.
- Bestätigte Entscheidungen (Wortlaut „ENTSCHEIDUNGEN, SCHON GETROFFEN (nicht nachfragen)“): D-FARBE Variante A „Blau + Orange“ nach Dokument 06, Abschnitt 2.4 (Handlung #C04606 nur Hauptknöpfe, Kachelpfeile, Zahlkreise; Marke, Navigation, Links #123780; Logo unverändert, die „24“ bleibt wie heute); D-KACHELSTIL Zeichnung; D-HERO H01; D-HUB Startseite mit „Wobei können wir Ihnen helfen?“ und sechs Aufgaben-Kacheln im ersten Bildschirm; D-LEISTE Topbar mit drei Erreichbarkeitszeilen (mobil Kernaussage und Telefon); Menü als Panel von rechts; Kopf mit Burger, Logo, Suchfeld, Anrufen, Termin, Warenkorb; generierte Bilder ohne Etikett im Bild, „Symbolbild“ unter Produkt-Symbolbildern in Kaufwegen, Satz im Fuß (Entwurf zur Prüfung, R10); Echtfotos E01 bis E08 fehlen.
- Damit ersetzt: der Vorbehalt aus Dokument 20, Abschnitt 3 (Vorschau-Route, Bestätigung je Haltepunkt) für diese Entscheidungen; Tests, die das alte Aussehen festschreiben, werden fachlich auf die neue Vorgabe umgeschrieben, gleich streng (G8).
- Ablauf F0 bis F6 ohne Rückfragen; offene Punkte entscheidet der Orchestrator nach Nordstern und Grundregel und schreibt je eine Zeile hierher (A-092-nn).
- A-092-01 · Routeninventar: 93 Seiten, Zuordnung zu T1 bis T11 in `_werkstatt/ausbau/fusion-routen.md`; `/shop`, `/bks-pz-88` und `/abus-magtec` sind Themenwelten (T2), Markenliste und Modellliste sind Listen (T4), die Modellseite ist ein Detail (T5).
- A-092-02 · Vorzeige-Seiten: `/`, `/autoschluessel`, `/autoschluessel/schluesselverlust`, `/artikel/kategorie/[slug]`, `/artikel/[slug]`, `/gleichschliessende-zylinder/konfigurator`, `/warenkorb`, Menü offen.
- A-092-03 · Preis-Schnappschuss (Dokument 10, Abschnitt 8.2) kommt mit F0 vor dem ersten Gestaltungscommit; ein späterer Unterschied ist ein Haltepunkt, der Schnappschuss wird nie angepasst.
- A-092-04 · Gerenderter Preis-Schnappschuss: `/shop` zeigt heute keinen Betrag (Kategorie-Kacheln ohne Preis); die leere Menge ist dort der Sollstand und wird ausdrücklich geprüft. Die drei übrigen Seiten müssen mindestens einen Betrag liefern, damit ein leerer Fund nicht als Gleichstand durchgeht. Ausgangsstand vor F1: Unit 5725 grün (2 übersprungen wie bisher), DB 234 grün, Build fehlerfrei.
- A-092-05 · Container: 1280 px mit 24 px Rand auf allen Breiten (Grundregel des Fusionslaufs; Dokument 06 nannte 36 px ab lg). Shop-Listen 1440 px mit gleichem Rand.
- A-092-06 · Abstände: Sektion oben 80 px, unten 56 px (mobil 48/24) nach Dokument 03, Abschnitt 2.2; „Kopf-zu-Inhalt 56/24“ der Grundregel ist dieser untere Abstand. Sektionskopf zu Inhalt 32 px, Kicker zu H2 8 px, H2 zu Unterzeile 12 px.
- A-092-07 · Dunkle Fläche Variante B: `--primary-hover` 0.94 0.025 250 statt 0.93 0.03 250 aus Dokument 06, damit die bestehende Regel „Hover mindestens 0.08 heller“ auch in B gilt; A (aktiv) unverändert nach Tabelle 2.5.
- A-092-08 · Logo unverändert (Fusionslauf „Logo unverändert“, G9): Die „24“ wird in Variante A nicht orange. Kopf weiter #2E62C9 über das neue Token `--wortmarke-24` (gleich `DEFAULT_AREA_THEME.accent`), Fuß weiter #123780 (`text-accent`, früher `text-primary`); Größe über `--text-wortmarke` gleich dem früheren `--text-title`. Der A-Block ändert damit drei Zeilen statt vier.
- A-092-09 · Vergleiche „wie vor dem Paket“ (Cookie-Einstellungen, Tutorial-Hinweise): Klassen sind Aussehen und ändern sich im Fusionslauf; verglichen wird weiter Zeichen für Zeichen alles außer dem Attribut `class` (Elemente, Texte, Links, übrige Attribute). Inhalt der Rechtsseite unverändert (G9).
- A-092-10 · Rollentrennung in F1 per Skript: `text-primary`, `border-primary`, `*-primary-soft`, `ring-primary`, `decoration-primary`, `accent-primary` → accent (450 Stellen in 131 Dateien); `bg-primary` einzeln: Auswahl, Zähler, Balken, Aufzählungspunkte, Schalter → accent; Knöpfe, Zahlkreis, Sprunglink bleiben primary. `farbrollen.test.ts` hält die Erlaubnisliste. Die Mono-Liste aus Dokument 06, Abschnitt 14 kommt mit dem Umbau der Seiten (F4), weil dort fast alle 528 Mono-Stellen wegfallen.
- A-092-11 · `.eyebrow` ist ab F1 Alias des Kickers (Plex 14/600, `--accent`, normale Schreibung, ohne Bemaßungsmarke); `.buehne` ist durch `.flaeche-dunkel` ersetzt (zwei Fundstellen: `Section tone="ink"`, `Card variant="ink"`); globals.css ohne Verlauf.
- A-092-12 · Pfeil des Sektionslinks „Alle … →“ in Markenblau (`text-accent`), nicht in der Handlungsfarbe: D-FARBE erlaubt #C04606 nur für Hauptknöpfe, Kachelpfeile und Zahlkreise, Links sind Marke. Gilt ebenso für die Kartenaktion „… →“ (F3, B1); Kachelpfeile der Aufgaben-Kacheln bleiben Handlungsfarbe.
- A-092-13 · Fuß mobil: Spalten Leistungen, Service, Rechtliches als `<details open>` (ohne JavaScript bedienbar, Zeile 48 px); ein Zuklappen nur am Telefon ginge nicht ohne Skript oder `::details-content`. Kontakt immer offen. Inhalt, Wortlaut, Widerrufsbutton unverändert (G9).
- A-092-14 · Warenkorb-Schublade zeigt Positionen und Zwischensumme aus dem Warenkorb-Speicher (`cartTotals`, `formatCents`), keine eigene Preisrechnung; Mengen ändern und Entfernen nur auf /warenkorb, weil Staffelpreise dort Katalogdaten brauchen. Versandwortlaut über `PreisHinweis` wie auf der Seite. Bewegung nur mit `ruhig:` (Bestandsregel: kein `motion-reduce:`).
- A-092-15 · Seitensuche: Vorschläge im Browser aus den Standarddaten (Navigation, sichtbare Kategorien, aktive Codelinien ohne Musterlinien, Ratgeber), Ergebnisseite /suche (noindex) aus der Datenschicht; eigene Normalisierung ä→ae (Vorgabe 07 Abschnitt 4), die Fahrzeugsuche bleibt bei ihrer. Ein Code-Vorschlag führt zur Code-Übersicht ohne Parameter, weil sie heute keinen liest. `suche` wandert von RESERVIERTE_NAMEN zu VORHANDENE_ROUTEN (eine Inhaltsseite „suche“ bleibt abgelehnt, nun als „vergeben“).
- A-092-16 · Sektionsköpfe ohne Kicker und Nummer (07 Abschnitt 17): Tests, die „So läuft Ihr Auftrag ab“ als Kicker oder „01“/„02“ vor Abschnitten verlangten (wege/ablauf, zutritt produkte-abschnitt, systeme), prüfen jetzt H2 mit Kennung und die Reihenfolge der H2, gleich streng. Die Props `nummer`, `profillinie`, `eyebrow` bleiben als @deprecated bis F4.
- A-092-17 · Bilder (F5): Master nur als WebP im Repository unter `src/bilder/<ordner>/` (statischer Import, Next erzeugt AVIF und WebP bei Abruf, Dokument 17 Abschnitt 5.5/5.6); AVIF- und WebP-Proben der Auslieferungsbreiten nur im Arbeitsordner (ignoriert). Register `src/bilder/register.ts` vom Skript erzeugt; `symbolbild` gilt für die Familie K; Alt-Texte ohne Klammerzusatz, bei „Zeichnung: … · Render: …“ der Zeichnungsteil (D-KACHELSTIL).
- A-092-18 · F3-Schnittstellen vorab als Gerüst des Orchestrators: `Bildrahmen` (bildrahmen.tsx), `PfeilLink` (pfeil-link.tsx), `Verfuegbarkeit` (verfuegbarkeit.tsx), damit B1 bis B6 parallel bauen; die Pakete füllen das Innere, die Exporte bleiben.
- A-092-19 · Kopf (F2, K1): Topbar dunkel aus `erreichbarkeit(settings)`, ab 1024 px drei Felder (36 px), darunter Kernaussage und Telefon (44 px). Kopf am Desktop im Fluss (nicht fixiert), mobil nur Zeile 1 klebend mit `data-kopf` voll/weg/kompakt (Grenze 108 px, Schwelle 8 px, steht bei Fokus und offenem Menü). Mobile Suchzeile mit 12 px oben und unten (Kopf 137 statt 124 px), Symbolknöpfe 80 × 64 px wegen der Beschriftung, Anrufen und Termin erst ab 768 px. Menü-Panel am Desktop in voller Höhe von rechts mit Pfadzeile; das mobile Menü endet mit den Erreichbarkeitszeilen und „Anrufen“ ohne zusätzlichen Hauptknopf (Termin über Kopf und Aktionsleiste). `rubrikIcons`/FachIcon im Menü entfallen.
- A-092-20 · Prüfwerkzeuge `funktionsliste.mjs` (F-11: Navigation erst nach Öffnen des Menüs) und `animationen.mjs` (aria-controls jetzt `menue`) kennen den alten Kopf; sie werden fachlich auf den neuen Kopf umgeschrieben, nicht abgeschaltet (G8). Bis dahin gilt die Abnahme über Unit-Tests und Bildschirmfotos.
- A-092-21 · F3 Bausteine (B1 bis B7, je ein Haiku-Paket, keine Prüfrunde durch Agenten): Knopfhöhen als Mindesthöhen (`min-h-12` 48 px, `min-h-touch` 44 px, `min-h-touch-sm` 40 px) statt fester Höhen, damit eine umbrechende Beschriftung im Knopf bleibt; Knopftest prüft die Mindesthöhen und verbietet feste Höhen (gleich streng).
- A-092-22 · Farbrollen nach D-FARBE: Kachelpfeil `text-primary` nur in `start/aufgaben-kacheln.tsx` und nur an der Pfeil-Glyphe (eigene Prüfung in `farbrollen.test.ts`), Zahlkreis `bg-primary` in `ui/schritt-pillen.tsx`; der Abzeichen-Ton `primary` entfällt, seine Aufrufer zeigen `accent`.
- A-092-23 · Produktpreis: Für 24/32 px gibt es kein Schrifttoken; Produktkarte und -zeile nutzen `text-title` (20 px), die Kaufbox `text-headline`. Kein neues Token im Fusionslauf; Prüfung am Bildschirmfoto in F6.
- A-092-24 · T1 Startseite: H1 im Hero bleibt die Hub-Frage „Wobei können wir Ihnen helfen?“ (`HUB_FRAGE`, Nordstern, D-HUB), Lead aus `seo.json` (`subline`), darunter die sechs Aufgaben-Kacheln überlappend; die Rubrik-Kacheln des alten Hubs, Eingangsinszenierung, Fräsbahn und Zeichnungsblätter entfallen auf der Startseite (Bausteine bleiben für andere Seiten). Ohne freigegebenes H01 bleibt der Hero eine ruhige dunkle Fläche.
- A-092-25 · Bildstelle `startseite-kopf` (Werkstattfoto, FA-INHALT-04) bleibt pflegbar und erscheint jetzt im Beratungsband der Startseite (Admin-Beschriftung „Startseite › Beratungsband“); ohne zugeordnetes Foto bleibt das Band ohne Bild (Dokument 08, Abschnitt 12).
- A-092-26 · Häufige Fragen der Startseite: Die Fragen der Leistungsseiten liegen in eigenen Modulen (`autoschluessel/faq.ts`, `gleichschliessende-zylinder/faq.ts`, `schliessanlagen/faq.ts`), weil Seitendateien nur festgelegte Namen exportieren dürfen; `start-fragen.ts` zeigt fünf davon wörtlich (gepflegte Fassung vor Quelldatei, fehlende entfallen) und die Erreichbarkeit im Wortlaut der Einstellungen. Keine FAQPage auf der Startseite.
- A-092-27 · T2/T3 Seitenkopf (`layout/page-header.tsx`): drei Arten. `erzaehl` (Leistungsseite) mit Kopfbild rechts 609/503 px, mobil Bild vor Text, Haken höchstens drei, ohne Bild eine Spalte bis 797 px; `themenwelt` als dunkler Kopf mit Bild der Hero-Familie (DE-H1 bis DE-H5) dahinter, ohne Bild die ruhige dunkle Fläche (Fusionsauftrag T2 geht vor dem hellen L01-Kopf aus Dokument 09, Abschnitt 3.1); `arbeit` kompakt ohne Bild. Fach-Icon, Profillinie und Einblendung entfallen. Die Augenbraue bleibt als ruhige Themenzeile (14 px, 600, Akzentfarbe, normale Schreibung), weil sie auf vielen Seiten den Ablauf trägt („Direkt kaufen“, „Geführte Anfrage“). Bleibende Funktionszeichnungen (Dokument 09, Abschnitt 4) kommen über `funktion`; `visual` steht nur bis zur Umstellung der Route; ein Kopfbild geht beiden vor.
- A-092-28 · `cn` kannte die Schriftgröße `text-seitentitel` (F1) nicht und verwarf daneben die Textfarbe; nachgetragen samt `wortmarke`, den Abständen `section-unten` und `kopf-kompakt` und den Radien `karte`, `bild`, `knopf`, `feld` (Tests in `cn.test.ts`).
- A-092-29 · T3 Leistungsvorlage: `components/leistung/leistungs-vorlage.tsx` ersetzt `autoschluessel/service-article.tsx` (einzige Einbindung `LeistungsArtikel` umgestellt, alte Datei entfernt). Ohne ausdrücklichen `nachweis` nimmt die Vorlage den Eintrag „Ihr Nachweis …“ aus „Was wir brauchen“ und zeigt ihn nur im Kasten unter dem Kopf; die Flächen wechseln je gerenderter Sektion, der Abschlusskasten hebt sich immer von seiner Sektion ab; ein Zusatz der Seite kommt ohne eigene Sektion und bekommt die Fläche der Vorlage. Fahrzeugöffnung: der Text „Ohne Nachweis keine Öffnung“ wandert wörtlich in den Nachweiskasten. Ratgeber über `ratgeber` (Bild-IDs R01 bis R18, `lib/ratgeber/karten.ts`), Ablauf über `ablaufRubrik` (nur Rubrik live).
- A-092-30 · T2 Musterseite `/autoschluessel`: dunkler Kopf DE-H1 mit drei Haken aus Einstellungen (Ablauf „Termin mit Anzahlung“, Werkstattort, Vorlauf), Anzahlung als Eckdatum im Ablaufkasten wie auf der Startseite samt Nachweis; acht Bildkarten 4:3 (Bildkarte neu mit `format` und `hinweis`), Thema der Karte = Bestandsgruppe, Infotipps neben dem Titel; die übrigen vier Begriffe als „Weitere Begriffe“; Aufbau mit L05 und nummerierter Liste (Zahlkreis in Markenblau, die Handlungsfarbe bleibt Knöpfen vorbehalten); Schlüsselarten K15 bis K18; zwölf Marken als Textkacheln ohne Embleme (R12) und die anderen Fahrzeugklassen F02 bis F06 (F01 zeigte auf die Seite selbst); „Zum Nachlesen“ ohne die zwei Ratgeber, die jetzt als Karten stehen; Abschluss `leistung/abschluss-band.tsx`.
- A-092-31 · `/gleichschliessende-zylinder` und `/schliessanlagen` bekommen den dunklen Themenwelt-Kopf, weil ihre Kopfbilder DE-H2 und DE-H3 zur Hero-Familie gehören (21:9 mit 9:16 mobil, Dokument 09, Abschnitt 5); der Inhalt bleibt Leistungsseite (T3).
- A-092-32 · Ablauf (`rubrik/rubrik-ablauf.tsx`): Standard sind jetzt Schrittpillen mit Erklärung je Schritt (Dokument 09, Abschnitt 2.5); die Schiene mit Mono-Nummern entfällt, die Stückliste (`liste`) bleibt, bis die letzten Seiten umgestellt sind. Mit Erklärung sind die Pillen für Screenreader verborgen (`aria-hidden`), weil die Liste darunter denselben Ablauf mit „Schritt n:“ trägt. `/autoschluessel` nutzt den gemeinsamen Baustein (Prüfung „Ablauf je Rubrik aus den Daten“); `LeistungsArtikel` füllt `{anzahlung}`/`{vorlauf}` aus den Einstellungen (G9), ein Satz ohne Wert entfällt. Tests fachlich umgeschrieben: Pillen mit Zahlkreis und Erklärzeile je Schritt, Fach-Icons weiter in der Stückliste geprüft.
- A-092-33 · T2-Köpfe: Bild im dunklen Kopf nur aus der Hero-Familie (DE-H1 Autoschlüssel, DE-H2 Gleichschließende Zylinder, DE-H3 Schließanlagen, DE-H4 Elektronische Zutrittslösungen, DE-H5 Tür- und Schließtechnik). Die übrigen Themenwelten (Sicherheitstechnik, Service und Termin, Partner werden, Shop, Standorte, BKS PZ 88, ABUS Magtec) bekommen die ruhige dunkle Fläche ohne Bild: Ihre Bilder aus Dokument 09, Abschnitt 5 (L28, B04, B03, E03/E04) sind Fotos ohne Negativraum, Text darauf hielte den Kontrast nicht sicher (WCAG AA). Sie können in F5 als Bild in einem Abschnitt stehen.
- A-092-34 · Zahlkreis (`ui/zahlkreis.tsx`): ein gemeinsamer Baustein für Schrittpillen und nummerierte Listen in Handlungsfarbe (D-FARBE: Zahlkreis orange). Die Erlaubnisliste der Farbrollen nennt jetzt diesen Baustein statt der Schrittpillen; die Regel selbst bleibt gleich streng. Seiten setzen Zahlkreise nur über ihn, nie mit eigenen `primary`-Klassen.
- A-092-35 · T4 Produktliste (`/artikel`, `/artikel/kategorie/…`): Kontaktkarte mit Erreichbarkeit im Wortlaut der Einstellungen rechts im Kopf (`shop/kontakt-karte.tsx`), Liste in `.shell-shop` (Section `breite="shop"`), Raster aus Produktkarten (1/2/4 Spalten), Schlagworte als Ankreuzfelder, Unterkategorien als Kategorie-Kacheln mit Bild der Familie K (`lib/shop/kategorie-bild.ts`), Leerzustand als Kasten mit „Individuelle Anfrage“ und Textlink zur Beratung, „Weiter im Shop“ als Textlinks. Produktkarte: Preis optional, Kennzeichen „Beispiel“ als neutrales Abzeichen. Das Prozess-Etikett im Kopf bleibt, weil FA-INHALT-03I und die Seitentests es verlangen. Preise, Bestellbarkeit, Beispiel-Ausschluss und Texte unverändert (Dokument 10, Abschnitt 1).
- A-092-36 · T5 Artikelseite (`/artikel/[slug]`): Brotkrumen, dann zwei Spalten (Galerie 1:1 im weißen Rahmen mit Vorschaubildern 80 px; Kaufspalte fest ab 1024 px mit Hersteller, H1, bis drei Schlagworten, großem Preis in Plex mit Pflichtzusatz, Optionsbox auf `surface-muted`, Kaufknopf, Verfügbarkeit und Lieferzeit darunter), Abschnitte einspaltig bis 797 px ohne Nummern, Eigenschaften als Tabelle, Versand ohne Fach-Icon, „Weiter im Shop“ als Textlinks. Ohne Foto die ruhige Fläche 16:10 mit Glyphe statt des Textes „Foto folgt“, weil die Stilprüfung „folgt“ als Platzhalterwort meldet (G8). Das Prozess-Etikett im Kopf entfällt hier: Verfügbarkeit, Beispielhinweis und Kaufknopf sagen dasselbe direkt am Kauf. Feste Kaufleiste am Smartphone (`kauf-leiste.tsx`) springt nur zur Optionsbox, Knopftext „Zur Auswahl“ als Entwurf zur Freigabe durch den Inhaber. Zweiter `PreisHinweis` direkt am großen Preis, der an der Zwischensumme bleibt (Pflichtangabe an jedem Preis). Verhalten, Texte und Rechenweg der Kaufbox unverändert (Dokument 10, Abschnitt 1).
- A-092-37 · T5 Codeprodukt (`/schluessel-nach-code/[slug]`): dasselbe Raster wie die Artikelseite mit der gemeinsamen Galerie (`ArtikelGalerie`); Produktfoto und weitere Fotos nur als Echtfoto, ohne Foto die ruhige Fläche 16:10. Die Fräsbahn-Zeichnung im Kopf entfällt (Dokument 10, Abschnitt 5.1: kein Generator-Rückfall); die Zeichnung zum eingegebenen Code bleibt als `LiveSchluessel` am Codefeld. Kaufspalte mit Hersteller, H1, Einleitung, Merkmalen als neutrale Abzeichen, Bestellformular als Optionsbox, Verfügbarkeit mit Lieferzeit darunter; Abschnitte einspaltig ohne Nummern, technische Angaben als Tabelle (Mono nur für Codeangaben, Beträge in Plex). `profilschnitt.test.tsx` prüft jetzt jeden Telefon-Ausschnitt, den eine Seite zeigt, und dass die Codelinienseite den Profilschnitt nicht mehr im Kopf trägt (gleich streng, G8). Preis-Schnappschuss unverändert grün.
- A-092-38 · Routen T2/T3 (neun Haiku-Pakete): Themenwelten (Elektronische Zutrittslösungen, Tür- und Schließtechnik, Sicherheitstechnik, Service und Termin, Partner werden, Shop, Standorte, Gleichschließende Zylinder, Schließanlagen, BKS PZ 88, ABUS Magtec) mit dunklem Kopf, Leistungsseiten (Schlüssel einschicken, Schlüssel nach Vorlage, Gehäuse, Customizing, Fahrzeugklassen, Motorradschlüssel, Service vor Ort, Objektseiten Zutritt, Leistungen Tür und Sicherheit, Ortsseiten) mit Kopfbild der Familie L, ohne Nummern, Augenbrauen, Fach-Icons und Mono-Beschriftungen, jede Seite endet mit dem Abschlussband. Kopf-Bildstellen (`…-kopf`) bleiben erhalten: Ein vom Betrieb hochgeladenes Foto füllt den dunklen Kopf vor dem Bild der Hero-Familie, mit Verlauf zur Textseite (`page-header.tsx`), statt die Stellen aus der Liste zu streichen (kein Bestandsverlust).
- A-092-39 · `/autoschluessel/gehaeuse`: Der Verweis der Leistungen „steht oben unter 01“ nennt jetzt den sichtbaren Abschnittstitel („Vom Fahrzeug bis zum Preis“), weil Abschnitte keine Nummern mehr tragen; der Test prüft, dass der genannte Titel auf der Seite steht. `/schluessel-nach-vorlage`: Die Frage zur Sicherungskarte steht als Nachweiskasten unter dem Kopf (Frage als Titel, Antwort wörtlich), nicht mehr im Akkordeon; die FAQ-Strukturdaten bleiben vollständig, weil Frage und Antwort sichtbar sind (R8).
- A-092-40 · 2026-12-06 · F4/T6–T8 Vorlage zentral: Konfiguratoren und Anfragen teilen FlowShell, deshalb trägt sie die T6-Gestalt (Schrittliste als bedienbare Schrittpillen mit Zahlkreis/Haken/leiser Ziffer, Pille 36 px in 44-px-Knopf, Schrift 15 px; Band und laufende Summe ohne Mono/Versalien, Summe Plex tabular-nums). Card zentral ruhig (rounded-karte bg-surface-muted ohne Rand; interaktiv mit Ring statt Rand), SummaryList ohne Mono (Beträge und Zahlen mit Einheit Plex tabular-nums, nowrap bleibt), weg/bestaetigung mit Zahlkreis statt Mono-Ziffer (Vorgangsnummer bleibt Mono, Code). farbrollen.test: flow-shell aus der Erlaubnisliste gestrichen (Liste nur kürzer). Tests fachlich gleich streng umgeschrieben (flow-shell.test, summary-list.test inkl. Golden-Markup).
- A-092-41 · 2026-12-06 · Bildstellen in T2/T3: Stellen mit Fotomotiv (Werkstatt-, Objekt-, Montagefoto: zutritt-werkstatt, sicherheitstechnik-hauseingang, vor-ort-montage, vorlage-transponder) stehen jetzt im Bildrahmen; ohne zugeordnetes Foto zeigt er den ruhigen Platzhalter statt einer Ersatzzeichnung (Fusionsauftrag F5/B6). Stellen, deren Motiv selbst eine Zeichnung ist (Schemazeichnung, Schnitt, Messhilfe, Fotoanleitung), bleiben als Funktionszeichnung (Dokument 09, Abschnitt 4). Neuer Helfer fotoDerStelle (Alt-Text aus dem Foto, sonst das Motiv, wie bisher FotoFlaeche); mitFoto und stelle bleiben an jeder Stelle (Prüfung bildstellen.test).
- A-092-42 · 2026-12-06 · F4/T4–T11 Routenwelle (16 Haiku-Pakete, Umsetzung per Workflow, Prüfung nur automatisch nach Fusionsauftrag): Code-Listen, Markenseiten, Modellseite, Konfiguratoren (gleichschließend, BKS PZ 88, ABUS Magtec, Schließanlage, Zutritt, Sicherheitscheck), Warenkorb, Kasse, Bestellung, Termin, alle Anfragen, Ratgeber, Tutorials, Recht, Suche, 404 und Fehlerseite auf die Vorlagen umgestellt: Kästen rounded-karte bg-surface-muted ohne Rand (auf grauer Fläche Rand auf Papier), Beschriftungen text-caption font-semibold ohne Mono/Versalien, Beträge Plex tabular-nums; Mono nur an Vorgangs-, Sendungs-, Artikelnummern, Codes und Maßfeldern; Abschnittsnummern und Kicker entfallen, die Reihenfolge trägt ol; Bezugszeilen „Verwandte Bereiche“ als WeiterLinks im grauen Band; Foto-Bildstellen im Bildrahmen (ohne Foto ruhiger Platzhalter), Fehlerseiten mit Bildstelle DE-09 statt Schnittzeichnung; Ratgeber und Tutorials als Bildkarten-Raster, Artikelkopf mit Bildrahmen 16/9; Rechtsseiten mit Eigentext auf PageHeader art="arbeit", Rechtstexte, Fristen, Beträge, Felder und Abläufe unverändert (G9). Zwei Tests fachlich gleich streng auf die neue Gestalt umgeschrieben (Schließplan-Kasten, Bestätigung Autoschlüssel). Offen für die Aufräumrunde: alte Bausteine ohne Verwendung (PreisAnzeige, KopfBildstelle, BereichIcon, ObjektKarten, CSS-Zähler sm24-zaehlung/sm24-lesen-nummer).
- A-092-43 · 2026-12-06 · F4 Aufräumen: Entfernt, weil kein Suchlauf mehr eine Verwendung findet: PreisAnzeige (Autoschlüssel), ObjektKarten (Zutritt) und der CSS-Zähler sm24-zaehlung/sm24-nummer. Bleiben, weil Tests sie noch ansprechen: KopfBildstelle, BereichIcon, die wirkungslosen Angaben eyebrow/nummer/inverse/profillinie an SectionHeading und nummer an RubrikAblaufAbschnitt (Tests sichern, dass sie nichts zeichnen), der Alias .eyebrow (schriftstufen.test). Lesefortschritt im Ratgeber (B-24): Der Abschnitt an der Leselinie färbt jetzt den Verzeichniseintrag in Markenblau statt einer Nummer in Handlungsfarbe (D-FARBE: #C04606 nur Hauptknöpfe, Kachelpfeile, Zahlkreise). Fotos aus Bildstellen gehen überall über fotoDerStelle, damit ein fehlender Alt-Text auf das Motiv zurückfällt.
- A-092-44 · 2026-12-06 · F4 Restschliff (drei Haiku-Pakete, nur Klassen): Nebenbausteine (Schließanlagen-Beispiele, Systemerklärung, Zylinderwege und -schema, Rechner, Zutritt, Formularhilfen, Upload, Tutorial-Hinweise, Einwilligungshinweis, GPSR-Eckdaten, Cookie-Einstellungen, Fahrzeugsuche, Code-Shop-Hinweise, Standorte, Vertrauenszeilen, Rubrik-Ablauf) ohne Mono/Versalien an Beschriftungen, Beträgen, Telefonnummern, Daten und Entfernungen; Mono bleibt an Codes, Kennungen (TSN, Artikelnummer, Servicetyp) und Maßen. Alte Radien auf rounded-karte/-feld/-bild, Schatten weg, area-Dekoration auf accent bzw. border-strong. Der Bildplatzhalter (ImagePlaceholder) trägt rounded-bild, damit Upload-Beispiel und Platzhalter gleich bleiben. Datenschutzerklärung bleibt zeichengleich (freigabe-vorher.json sichert den Rechtstext, G9), deshalb dort keine Klassenänderung. Rechtsseiten: lange Adressen im Fließtext brechen um (overflow-wrap: anywhere an .prose-sm24), die AGB liefen bei 390 px 37 px über; Rechts-Navigation ohne Mono/Versalien. Hülle: Sprunglink, Schubladen-Schließen, Bewegungsschalter, Hub-Kachel und Passt-dazu-Links auf rounded-feld. Preisgrößen text-[…rem] in Kaufbox und Bestellformular bleiben (Dokument 10, Preisstufen). Zwei Tests gleich streng auf die neuen Klassen umgeschrieben (Rechner-Liste, Upload-Knöpfe).
- A-092-45 · 2026-12-06 · F6 Überlauf am Telefon: Die Bildschirmfotos der Shop-Vorlagen laufen lokal mit SM24_BEISPIELE=1 (Beispielartikel und Beispiel-Codelinien sichtbar, nicht bestellbar bzw. nur im Warenkorb des Prüfbrowsers), weil der öffentliche Stand noch keine echten Einträge zeigt. Durchlauf aller 243 Seiten bei 390 px: 32 Schlüssel-nach-Code-Seiten liefen 7 bis 133 px über, alle anderen nicht. Ursachen und Abhilfe (nur Klassen): lange Wörter in Zeilentiteln und Formatangaben der Codelinien („Containerstandplatz“, „Bindestrich,“) brechen jetzt um (overflow-wrap: anywhere, Silbentrennung), das Merkmal „Aufbau des Codes“ darf zweizeilig werden, der Listenabschnitt im Code-Shop bekommt min-w-0, damit das Raster nicht auf die Mindestbreite der Zeilen wächst. Gegenprobe mit denselben Regeln als eingespritztem CSS: 32 von 32 Seiten ohne Überlauf. Der Kopf blendet sich beim echten Scrollen wie vorgesehen aus und kompakt wieder ein; die frühere Meldung „voll/voll“ kam vom Mausrad, das in der Touch-Emulation nicht scrollt (Prüfskript umgestellt).
- A-092-46 · 2026-12-06 · F6 Kopf und Überschriften am Telefon: Der Fotolauf zeigte, dass der Kopf nach Tippen auf Menü oder Warenkorb beim Runterscrollen stehen blieb, weil der Fokus am Knopf ihn festhielt (bis man woanders hintippt). Festgehalten wird jetzt nur ein sichtbarer Fokus (:focus-visible, Tastatur oder Suchfeld); die Rückholung des weggeglittenen Kopfs hängt ebenso an has-[:focus-visible] statt focus-within. Tastaturbedienung bleibt geschützt (Fokus nie verdeckt). Test fachlich umgeschrieben und ein Test ergänzt (Fokus nach Tippen hält nicht). Überlauf-Durchlauf bei 360 px: zwei Seiten liefen über, weil lange Komposita in Überschriften breiter als die Spalte sind („Mehrfachverriegelungen“ 17 px, „Versicherungskennzeichen“ 4 px). Überschriften brechen ein zu langes Wort jetzt um (overflow-wrap: break-word, überall) und trennen am Telefon (hyphens: auto unter 768 px, nur Wörter ab 12 Zeichen, je Teil mindestens 5); am Desktop keine Trennung.

## A-093 · Livegang 13: Fusionslauf und A-091 auf main (2026-12-06 04:54, Nutzer)
- Der Nutzer schrieb am 6.12. um 04:45 MEZ „Stell alles live“, nachdem er die Kontaktbögen aus F6 bekommen hatte. Damit sind G2 und G3 für genau diesen Schritt aufgehoben (wie A-072, A-079, A-083, A-087, A-090): der geprüfte Stand des Arbeitsbranchs geht als Fast-Forward auf main, Vercel baut daraus die Produktion. Gelesen als: alles, was auf dem Arbeitsbranch liegt, geht live, also der Fusionslauf F0 bis F4 und F6 und A-091 (Modellreihen je Marke, Wunsch des Inhabers). Nicht enthalten, weil der Inhaber freigeben muss und Voraussetzungen fehlen: Schaufenster aus (Bestellungen und Zahlungen), Suchmaschinen, Stripe live, Postfach (B1). Der Schalter scripts/schaufenster.json bleibt an (Vorschau mit Verwaltung, noindex). An Vercel, Konten, Domain und Schlüsseln ändert der Orchestrator nichts.
- Geprüft vor dem Push: Typprüfung, Lint gesamt, Unit, DB 40 Dateien mit 234 Tests, Produktions-Build mit eingebettetem Postgres (Migrationen, Seed, Zugang, Livegang-Prüfung ohne Platzhalter und ohne Beispiele, 207 Seiten), stil.mjs ohne Fehler, alle 243 Seiten bei 390, 360 und 1440 px ohne Überlauf. Vercel hat denselben Stand vorher als Vorschau fehlerfrei gebaut.
- Unterschied zu main von fünf Prüfern gelesen (Preise; Rechtstexte, Firmendaten und Einwilligung; Bestellwege, Zahlung und R13; rote Linien; Laufzeit): kein Blocker. Berechtigt war ein Hinweis: Auf der Autoschlüssel-Seite fehlte im Anzahlungssatz „in der Regel“. Der Wortlaut von main ist wiederhergestellt (G9), der Betrag steht zusätzlich in der Übersicht darüber. Nachgeprüft und ohne Folge: Die „24“ der Wortmarke hat auf heller Fläche denselben Wert wie auf main (0.52 0.17 262), Größe gleich (Test sichert beides); die geänderte Modellauswahl der Fahrzeug-Anfrage ist A-091; die Topbar zeigt die Erreichbarkeit im Wortlaut aus content/settings.json (R9); Rechtstexte, Preise und Fristen nur in Klassen geändert, R13-Hinweise auf allen Schlüsselwegen vorhanden.
- Bekannt und so gewollt: Bildstellen ohne Bild zeigen bis F5 den ruhigen Platzhalter (Bildeingang leer). Rückfall: Die bisherige Produktion (ef3142b7) bleibt bei Vercel als Rollback-Kandidat; zurückrollen nur auf Anweisung. Jeder weitere Push auf main braucht eine neue Anweisung.
- Öffentlich geprüft um 05:03, nur lesend und mit Attrappen (G5): Die Produktion aus 5334183 liefert seit 04:59 auf allen Domains aus, die Domain ohne www leitet weiter. 28 Seiten aus allen Vorlagen bei 1440 und 390 px: Status 200, nur die Fehlerseite 404; noindex im Meta-Tag und im Kopf X-Robots-Tag; neuer Kopf; kein Überlauf; keine Konsolenfehler außer dem erwarteten 404. Artikel und Rechtstexte tragen im Meta-Tag „noindex, follow“ wie schon auf main (Metadaten der Seiten), der Kopf X-Robots-Tag sagt überall „noindex, nofollow“.

## A-094 · Fusionslauf F5: Bilder eingelesen, Vorauswahl je Bild-ID (2026-12-06 08:21, Orchestrator)
- Eingang: 113 generierte Rohbilder aus einer anderen Sitzung des Nutzers, bereitgestellt auf dem öffentlichen Branch bilder/eingang. Sie liegen nur im ignorierten Eingang; der Branch wird nie zusammengeführt, Originale, Varianten und Kontaktbögen kommen nicht ins Repository (Dokument 17, Abschnitt 5.12, G13). Empfehlung an den Nutzer: Branch bilder/eingang löschen (nur mit seiner Erlaubnis, G2).
- Zuordnung ohne Protokoll und ohne Bild-ID im Dateinamen: nach Bildinhalt und Pixelmaßen (Workflow, nur lesend), danach Sichtprüfung des Orchestrators an Kontaktbögen und Ausschnitten mit den Messwerten MS-1 bis MS-4. Ergebnis: 58 Bild-IDs geliefert, zwei Bilder ohne passenden Auftrag.
- Vorauswahl statt Haltepunkt: Je ID genau eine Variante nach Dokument 17 (KL-1 bis KL-10, MS-1 bis MS-4), nur sie als WebP-Master auf dem Arbeitsbranch, also in der Vorschau und nicht auf main. Der Inhaber wählt bindend über Kontaktbögen mit allen Varianten, die Empfehlung ist markiert; jede Datei lässt sich unter demselben Namen tauschen (Dokument 17, Abschnitt 5.2). Grund: Der Fusionslauf läuft ohne Rückfragen, die Auswahl des Inhabers (H-2 bis H-5) bleibt erhalten.
- 55 IDs eingelesen. Ohne Bild, Platzhalter bleibt: A03 (nur Renderfassungen, D-KACHELSTIL ist Zeichnung; neu erzeugen als Zeichnung), K04 (Schloss-Piktogramm auf dem Tastengummi, KL-1), H03 mobil (Textzone zu hell, MS-1). Bei C04 fiel die Wahl auf die Fassung ohne sichtbare Tastensymbole, bei K15 auf den Kopf ohne Nähe zu einer bekannten Marke (KL-8). A02 trägt den orangen Kopf (D-FARBE Variante A); der Alt-Text folgt dieser Fassung.
- Köpfe: H01 wie D-HERO, H02 und H03 nur Desktop als Reserve. Ohne Hochformat zeigt das Telefon das Desktop-Bild im Ausschnitt unten rechts, bis eine Mobilfassung geliefert ist.
- Freisteller: K- und F-Bilder bleiben auf Weiß; der Bildrahmen nutzt für Register-Bilder mit `contain` den Rückfall `mix-blend-multiply` aus Dokument 17, Abschnitt 5.4. Kein Freistellen per Flutfüllung in diesem Lauf (Nickel, Edelstahl und weiße Kunststoffe riskieren Löcher, eine Prüfrunde ist nicht vorgesehen). Echtfotos bleiben unverändert; eine dunkle Fläche nutzt die Site nicht.
- Kennzeichnung: kein Etikett im Bild. Satz im Fuß „Abbildungen auf dieser Website sind teilweise mit KI erstellte Symbolbilder.“, sobald das Register Bilder enthält; in Kaufwegen die Zeile „Symbolbild“ unter K-Bildern. Wortlaut als Entwurf zur Prüfung (R10); das Impressum bleibt unverändert (G9), der Vorschlag steht in berichte/F5-IMPRESSUM-ENTWURF.md.
- 11 eingelesene Bilder haben noch keine Bildstelle (B02 nur nach Freigabe F-15-7; B04 laut A-092-33 nicht im dunklen Kopf, sondern später in einem Abschnitt; B05 war nach Dokument 09 für die 404-Seite gedacht, dort steht in der Fusion DE-09; L54 als Kopf der Markenübersicht und C05, C06, H02, H03, L15, L19, L23 als Zweit- oder Inhaltsbild noch nicht eingebaut). Sie liegen im Register bereit; R08, R12 und R17 erscheinen über die Ratgeberkarten.
- BILDRECHTE.md und BILDPROMPTS.md: Modell, Konto, Datum der Erzeugung und Variante sind nicht protokolliert und stehen so darin; der englische Prompt wird nicht doppelt geführt, sondern mit prompt_ref und Datei aus dem Paket belegt.
- Einpassung: Ohne Angabe passt der Bildrahmen Freisteller (A, K, F, DE-01 bis DE-10) selbst ein (`istFreisteller`), eine ausdrückliche Angabe hat Vorrang. Anlass: Bei der Sichtprüfung standen die Bauformen K19 bis K21 auf /gleichschliessende-zylinder und die Schlüsselarten K15 bis K18 auf /autoschluessel im Modus `cover`, also beschnitten als weißes Kästchen; die Regel sitzt jetzt an einer Stelle statt an jeder Bildstelle.
- Kaufweg: Die Zylinder-Karte „Direkt bestellen“ auf der Startseite ist ohne Preis, Auswahl und Warenkorbknopf kein Kaufweg (Dokument 08, Abschnitt 10), darum ohne Zeile „Symbolbild“. Im Warenkorb steht an der Position „Gleichschließende Zylinder“ ohne Echtfoto K07 mit der Zeile „Symbolbild“ (Dokument 10, F-10-2, Folge ohne Antwort); ein Echtfoto der Bildstelle hat weiter Vorrang. Artikel- und Codeseiten zeigen nur Echtfotos, nie ein generiertes Bild.

## A-095 · Livegang 14: F5 auf main, öffentlich geprüft, Kaufweg nachgebessert (2026-12-06 13:29, Nutzer)
- Der Nutzer schrieb am 6.12. um 13:29 MEZ „Alles live stellen“. Damit sind G2 und G3 für genau diesen Schritt aufgehoben (wie A-093): Fast-Forward main 5334183..e10db6c um 13:30 (F5 Bilder, geprüft mit Typprüfung, Unit 394 Dateien mit 6482 Tests und Build; Vercel hatte denselben Stand vorher als Vorschau fehlerfrei gebaut). Die Produktion daraus liefert seit 13:33 auf allen sechs Domains aus (www führt, die übrigen fünf leiten mit 308 weiter). noindex bleibt, Start für Kunden erst nach Freigabe des Inhabers.
- Öffentlich geprüft, nur lesend, höchstens ein Abruf je Sekunde, Aufrufe nur mit Attrappen (G5): 169 von 169 Seiten mit Status 200, die Fehlerseite mit 404; noindex im Kopf X-Robots-Tag und im Meta-Tag jeder Seite; der Satz zu KI-Symbolbildern im Fuß jeder Seite; 38 von 38 Bildadressen über den Bildoptimierer mit 200 als image/avif (größtes 71 KB). Browser bei 1440 und 390 px (56 Aufrufe): keine Konsolenfehler außer dem erwarteten 404, keine Fehlanfragen, kein Überlauf; Bilder in Wischleisten laden erst beim Wischen (gewollt). Warenkorb mit erfundener Position: K07 mit der Zeile „Symbolbild“. Vercel meldet keine Laufzeitfehler.
- Gegenprüfung des Codes (Unterschied 5334183..e10db6c, Finder und Gegenprüfer): ein Befund mittlerer Schwere und ein Leistungshinweis bestätigt (siehe unten), zwei Befunde verworfen. Die Bauform-Liste auf /gleichschliessende-zylinder zeigt K19 bis K21 neben dem Grundpreis und ist damit ein Kaufweg (Dokument 05, 4.5 c; Dokument 09, 3.8); A-094 hatte sie unter Kaufweg nicht genannt, die Zeile „Symbolbild“ fehlte. Nachbesserung LG14-1 (f5243bd) mit Test, der ohne sie rot ist; Typprüfung, Lint, Unit 394 Dateien mit 6483 Tests und Build grün. Der Konfigurator zeigt keine Formbilder; die Karte „Direkt bestellen“ auf der Startseite bleibt ohne Kaufweg (Dokument 08, Abschnitt 10), die Schlüsselarten K15 bis K18 auf /autoschluessel stehen ohne Preis und Auswahl.
- Nachbesserung auf main: Die Anweisung „Alles live stellen“ deckt die Nachbesserung aus der eigenen Prüfung desselben Livegangs. Fast-Forward e10db6c..f5243bd um 13:58, Produktion um 14:00 bereit auf allen sechs Domains. Nachgeprüft: K19 bis K21 je mit Zeile „Symbolbild“ im HTML und im Browser bei 1440 und 390 px sichtbar (14 px), keine Konsolenfehler; zweiter Durchlauf aller 169 Seiten mit demselben Ergebnis wie oben.
- Sichtprüfung der Bilder: 101 Ausschnitte von 38 Bilddateien auf 17 Seiten bei 1440 und 390 px, alle gelesen (Haiku sichtet je Stapel, Opus prüft bis zu drei Verdachtsfälle je Stapel gegen). 11 Verdachtsfälle, 9 gegengeprüft und alle widerlegt: feste Aktionsleiste unten über einem Kartenausschnitt (Folge der Aufnahme, zweimal), Karte K07 auf der Startseite ohne „Symbolbild“ (kein Kaufweg, zweimal), K18 als Szene mit harten Kanten (so bestellt, alle Prompt-Fassungen verlangen den Ausschnitt einer Autotür; einheitlicher würde die Reihe nur mit einem anderen Bild, Sache des Inhabers), Bilder in Wischleisten vor dem Wischen unscharf (Unschärfe-Platzhalter, das Bild lädt beim Wischen; dreimal). Die zwei übrigen Fälle über der Grenze (K09 und K14 mobil, Aktionsleiste über dem Kartentitel) haben dieselbe Ursache wie die widerlegte Überdeckung; am Ausschnitt nachgesehen. Eigener Verdacht des Orchestrators, Flecken im Weiß hinter K19 bis K21: nur in der JPEG-Aufnahme; verlustfrei gemessen höchstens eine Stufe Unterschied (245 zu 246), nicht sichtbar. Für künftige Sichtprüfungen: Aktionsleiste beim Ausschnitt ausblenden, Karten in Wischleisten vor dem Ausschnitt in Sicht wischen und auf das Laden warten, Maße je Bild statt je Datei erfassen.
- Leistung, zurückgestellt: Das Bildregister mit allen 55 Einträgen und Unschärfe-Vorschauen steckt in zwei Client-Chunks, die der Browser auf jeder gemessenen Seite lädt (13,9 und 19,9 KB gzip; alle Chunks von fünf Seiten zusammen 323 KB gzip). Kein Fehler und vor F5 leer. Vorschlag für ein eigenes Paket: Ursache im Bündel klären und das Register nur auf dem Server auflösen; Client-Bausteine (Warenkorb, Kasse, Galerie) bekommen den fertigen Eintrag.
- Rückfall: Die Produktion aus e10db6c bleibt bei Vercel als Rollback-Kandidat (davor 5334183); zurückrollen nur auf Anweisung. Jeder weitere Push auf main braucht eine neue Anweisung.

## A-096 · F5b: 48 weitere Rohbilder eingelesen, 15 neue Bild-IDs (2026-12-06 15:44, Orchestrator)

- Anlass: Der Nutzer hat 48 weitere Rohbilder auf `bilder/eingang` gelegt (3833e3c, gesamt 161). Nur lesend in den ignorierten Eingang geholt (`git archive`, kein Checkout), nichts davon im Repository; der Branch bleibt ungemergt.
- Zuordnung per Workflow (Haiku je Stapel, Klärungsrunde für unsichere Fälle), Messung MS-2 bis MS-4 und MS-1 grob, danach vom Orchestrator an Kontaktbögen und Ausschnitten Bild für Bild geprüft. Fehler im Ablauf: Die Formathinweise an die Agenten stammten aus fortlaufenden statt gruppierten Nummern; die Agenten ordneten nach Inhalt, jede übernommene Wahl ist vom Orchestrator am Bild bestätigt.
- Übernommen (je ID ein Master unter `src/bilder`, Register neu erzeugt, 70 Einträge): K06, L01, L02, L03, L04, L11, L12, L21, L28, L35, L41, L45, L50, R02, R04. Zehn davon erscheinen über vorhandene Bildstellen von selbst; L28 (`/sicherheitstechnik`), L21 (`/elektronische-zutrittsloesungen`) und L03 (`/autoschluessel/marken`) bekommen `bildId` am Bildrahmen, L01 (Info-Symbol Schlüsselarten auf `/autoschluessel/marken` und den Markenseiten) und L02 (Info-Symbol Transponder auf `/autoschluessel` und `/autoschluessel/programmieren`) über `bildId` an der Grafik der Erklärung. Das Registerbild setzt nur der Server ein (`src/components/ui/bildstelle-register.ts`, nach `hinweisMitFoto`), damit das Register nicht zusätzlich in Client-Bündel gelangt (A-095, Leistung); ein zugeordnetes Foto bleibt vorn.
- Nicht übernommen: L08 (Bärte nicht gleich geschnitten), L13 (Notschlüssel liegt neben dem Gehäuse, erhabene Zeichen auf Tasten), A03 (zwei Zylinder und ein Schlüssel statt einem Zylinder und zwei Schlüsseln, KL-7), A01, A04, A05, A06 nur als Render (D-KACHELSTIL Zeichnung), C05 zweimal als Zeichnung (C05 schon geliefert), R05 (Motiv weicht ab), zwei dunkle Köpfe mit Schlüsselbrett und zwei Bilder ohne passenden Auftrag. Weitere Fassungen zu K10, K15, K16, K19, F05, R01 sowie Alternativen zu L01, L04, L12, L28, L41, L45, R04 liegen im ignorierten Eingang zur Wahl des Inhabers.
- Prüfung: Typprüfung, Lint, Unit (395 Dateien, 6565 Tests), Build grün; am Produktionsserver lokal alle fünf neuen Stellen im HTML und im Browser geladen (Bildrahmen und geöffnete Info-Symbole, keine Konsolenfehler).
- Für die dann noch fehlenden Bilder folgen JSON-Prompts (Nutzerauftrag 15:10, Paket BP-JSON).


## A-097 · BP-STELLEN: gelieferte Bilder an ihre Stellen, Bild-IDs für Ratgeber und Tutorials (2026-12-06 16:06, Orchestrator)
- Anlass: A-096 nannte 11 eingelesene Bilder ohne Bildstelle. Nach den Paketdokumenten eingebaut:
  - L54 als Kopf von `/autoschluessel/marken` (16:9 wie L16, L17, L18 und L47 in den übrigen Erzählköpfen; Dokument 12).
  - C05 als vierte kleine Konfigurator-Karte der Startseite (Dokument 08, Abschnitt 8: „C05 als vierte Karte erst mit freigegebenem Bild“; das Bild ist geliefert und eingelesen). Themenzeile und Text aus dem Bestand je nach Codeprodukten (heute „Auf Anfrage“), Ziel wie der Code-Knopf im Kopf, Aktion im Wortlaut dieses Knopfs (A-031). Ab 1024 px vier Spalten, ab 768 px zwei, `sizes` 284 px (Dokument 11, Abschnitt 13).
  - C06 als große Bildkarte zum Sicherheitscheck unter den Bereichen von `/sicherheitstechnik` (Dokument 09, Abschnitt 3.12). Der Eintrag „Bestandsaufnahme“ unter „Passende Seiten“ entfällt, damit derselbe Text nicht zweimal steht; Verweise der Redaktion und der Gegenrichtung schließen das Ziel weiter aus. Die Seite hat wie vorher vier Links „Sicherheitscheck starten“.
  - L15 an der Stelle `vorlage-transponder` auf `/schluessel-nach-vorlage`; L23 an der Stelle `zutritt-hotels-rezeption` im Abschnitt Planung der Hotelseite statt der Ablaufzeichnung (Dokument 09, Abschnitt 3.10; der Ablauf Reservierung, Gästekarte, Zimmer steht weiter in den Fragen). Ein eigenes Foto der Stelle hat weiter Vorrang.
  - Ratgeber und Tutorials: Bild-ID je Slug (R01 bis R18, Dokument 15) in `src/lib/ratgeber-bilder.ts`, genutzt auf der Startseite, `/ratgeber`, `/ratgeber/[slug]` (Kopf 16:9) und `/tutorials`. Test: jeder Beitrag hat genau eine ID, keine doppelt, kein Eintrag ohne Beitrag.
  - Jeder Platzhalter trägt `data-bild-id` (hinter `class`, damit die bestehende Prüfung der Attributfolge unverändert gilt). So lässt sich jede Lücke auf der Seite ihrem JSON-Auftrag zuordnen (BP-JSON).
- Nicht eingebaut: B02 (Freigabe F-15-7 offen), B04 (A-092-33, noch kein Abschnitt dafür), B05 (die Fehlerseite zeigt DE-09), H02 und H03 (Reserve nach D-HERO), L19 (gedacht als Foto im Kopf von `/gleichschliessende-zylinder`; der Kopf ist seit der Fusion der dunkle Kopf DE-H2, ein Werkbankfoto passt dort nicht).
- Prüfung: Typprüfung, Lint, Unit 396 Dateien mit 6569 Tests, Build grün; nach L23 Typprüfung, Lint, die 10 betroffenen Testdateien und Build erneut grün. Lokal am Produktionsserver 8 Seiten bei 1440 und 390 px: alle neuen Bilder geladen, keine Konsolenfehler, keine Fehlanfragen, kein Überlauf; Startseite ab 1440 px mit vier Spalten.

## A-098 · BP-JSON: JSON-Prompts für alle fehlenden Bilder, Lückenanalyse gegen sicher24 (2026-12-06 16:22, Nutzer)
- Auftrag des Nutzers: JSON-Prompts für jedes Bild, das der Seite noch fehlt, damit sie gleichwertig zu sicher24 bebildert ist. Fehlend heißt: Bild-ID ohne Eintrag im Register `src/bilder/register.ts`.
- Ablage `_werkstatt/redesign-paket-2026-12/gemini-json/`: 129 Aufträge für 73 Bild-IDs (Desktop und Mobil einzeln) in den Losen J-01 bis J-13, je Auftrag eine JSON-Datei mit den Angaben auf Deutsch, dem JSON für Gemini und dem Originalprompt als Fließtext; `alle-prompts.json`, `index.json`, README mit Ablauf nach Dokument 16 (Abschnitte 6.1 und 6.2), Eilweg (73 erste Varianten), Lieferdateinamen und Kurzliste KL-1 bis KL-10.
- Erzeugt von `werkzeuge/gemini_json.py` aus den Prompts der Dokumente 14 und 15 und `fusion/GEMINI-DESIGNELEMENTE.md`. Jeder Satz des Originals steht genau einmal im JSON (Prüfung bei jedem Lauf, 0 Probleme). Pflichtelemente und Prüfpunkte je Auftrag in `werkzeuge/anreicherung.json`; Zusatzlehren aus den verworfenen Bildern von F5 und F5b.
- Nicht enthalten: E01 bis E08 (nur echte Fotos), Renderfassungen von A03 bis A06 (D-KACHELSTIL). H02 und H03 mobil nur, falls der Inhaber den Kopf der Startseite wechselt (D-HERO).
- Gegenprüfung der Prompts: 11 Korrekturen an den Zusatzlehren bestätigt und im Generator umgesetzt, damit sie jeden neuen Lauf überstehen: DE-09 Bartschlüssel; L13b ohne Notschlüssel-Lehre; L17 ohne Leser-Lehre; L42 und R06 ohne Schlüssel-Lehre; R09a und R10a mit Handykamera-Lehre. Abgleich vorher/nachher: genau diese 11 Aufträge geändert. Lieferdateinamen und Zuschnittformate gegen `bilder-einlesen.mjs` geprüft, 129 JSON-Blöcke der Lose gültig.
- Lückenanalyse gegen sicher24 (Dokument 03), Bildmatrix (Dokument 12) und Leistungsseiten (Dokument 09) mit vier Prüfern und Jury: 60 Funde, **keine neuen Aufträge**. Sieben gelieferte Bilder ohne Bildstelle (B04, B05, K19 bis K21, R12, R17) gehen in BP-STELLEN-2. Sieben Stellen brauchen echtes Material des Inhabers (E01, Anfahrt, E03, E04, E08, E07 zweimal). 24 Funde bleiben mit Begründung ohne Auftrag. Alles in `gemini-json/LUECKENANALYSE.md`.

## A-099 · BP-STELLEN-2: gelieferte Bilder aus der Lückenanalyse eingebaut, Funktionszeichnungen der Tutorials wiederhergestellt (2026-12-06 16:46, Orchestrator)
- Anlass: Die Lückenanalyse (A-098) fand sieben gelieferte Bilder ohne Bildstelle. Eingebaut nach den Paketdokumenten:
  - B04 im Rahmen neben „Leistungen im Überblick“ auf `/service-und-termin/vor-ort` (Stelle `vor-ort-montage`): ohne Foto B04 in 16:9, mit Foto des Inhabers wie bisher 4:3. Dokument 12, Nr. 24 nennt „Kopf L29 · Band B04“. Dokument 09, 3.13 lässt L29 im Inhalt entfallen, weil es im Kopf steht. A-092-33 schließt B04 nur im dunklen Kopf von `/service-und-termin` aus.
  - B05 in der Fehleransicht (404 und Fehlergrenze), solange DE-09 nicht eingelesen ist (Dokument 09, 3.16; Dokument 12, Nr. 30). Sobald DE-09 im Register steht, zeigt die Ansicht es in 4:3 ohne Codeänderung (`FEHLER_BILD`). Das Register war über den Bildrahmen schon im Bündel der Fehlergrenze; der direkte Import ändert daran nichts.
  - K19 bis K21 in den Auswahlkarten der Bauform im Konfigurator `/gleichschliessende-zylinder/konfigurator` (Dokument 12, Nr. 15 und 5.2), Bild oben mit der Zeile „Symbolbild“ (Kaufweg, LG14-1). Die Bilddaten löst der Server auf (`form-bilder.ts` über `registerbildDaten`); der Client-Konfigurator lädt weder Register noch Server-Hilfe (A-071, Test). Die Zuordnung Bauform → Bild liegt für Übersicht und Konfigurator gemeinsam in `src/lib/konfigurator/bauform-bild.ts`. Das Bild ist dekorativ (die Bauform steht im Titel) und deshalb samt Zeile für Screenreader ausgeblendet.
  - Tutorial-Köpfe mit ihrem Vorschaubild aus `TUTORIAL_BILD` in 16:9 (Dokument 09, 3.14), wie die Ratgeber-Köpfe (A-097). Von den acht veröffentlichten Tutorials zeigen zwei ihr Bild (R12, R17), sechs bis zur Lieferung den ruhigen Platzhalter mit Bild-ID (R09, R10, R13 bis R16).
- Funktionszeichnungen der Tutorials wiederhergestellt: Seit F4 (06fd45f) zeigten die Schritte mit Schließplan und Messzeichnung (`was-bedeutet-gleichschliessend`, `hs-und-ghs`, `profilzylinder-messen`) leere Rahmen. Nach A-092-41 und Dokument 09, 3.14 bleiben Schemata und Messhilfen Funktionszeichnungen: `funktionszeichnung()` nimmt die Zeichnung zum Motiv (Generatoren `schliessplan`, `zylinder-mass`); Beispielfotos bleiben Platzhalter für Fotos des Inhabers (G-45), ein Foto der Stelle geht immer vor.
- Vorbereitet: Die Infokästen L07 (`/autoschluessel/kopieren`) und L13 (`/autoschluessel/smart-key`) tragen ihre Bild-ID und laufen über `hinweisMitRegisterbild`. Heute keine sichtbare Änderung (die Zeichnung bleibt); nach dem Einlesen erscheinen die Bilder dort von selbst.
- Nicht geändert: Marken- und Modellseiten behalten den ruhigen Rahmen für E08 (Fusionsregel B6); F-09-6 sieht dort „ohne Kopfbild“ vor. Das entscheidet der Inhaber.
- Gegenprüfung: drei Prüfer (Korrektheit, Vorgaben, Zugang), je Fund eine Jury. Sieben Funde, alle verworfen:
  - Platzhalter in sechs Tutorial-Köpfen: verlangt von Dokument 09, 3.14 und der Fusionsregel B6, festgelegt im Test des Seitenkopfs; Ratgeber-Köpfe und weitere Köpfe zeigen dasselbe (zweimal gemeldet).
  - „Symbolbild“ für Screenreader ausgeblendet: Das Bild ist dekorativ; offen stünde das Wort im zugänglichen Namen jeder Option (zweimal gemeldet).
  - Wortlaut „Symbolbild“ statt „KI-generiert · Symbolbild“ (Dokument 12): ersetzt durch A-092 und A-094.
  - B04 im Abschnitt statt im Kopf: Dokument 12, Nr. 24; A-092-33.
  - Zuordnung der Tutorialbilder im Code statt in `tutorials.json`: Muster aus A-097.
- Prüfung: Typprüfung, Lint, Unit (398 Dateien, 6578 Tests), Build grün; nach L07 und L13 Build und Unit erneut grün. Lokal am Produktionsserver bei 1440 und 390 px: B04, B05 (404), R12, R17, die Funktionszeichnungen und K19 bis K21 mit „Symbolbild“ geladen; Infokästen auf `/autoschluessel/kopieren` und `/autoschluessel/smart-key` unverändert; keine Konsolenfehler außer dem erwarteten 404 des Dokuments, keine Fehlanfragen, kein Überlauf.
- Inventar nach dem Einbau (lokal, 154 Seiten der Sitemap): 45 Bild-IDs warten auf 102 Seiten als Platzhalter, jede mit Auftrag außer E03 und E04 (Echtfotos). Aufträge ohne Bildstelle im Code: L20, L27, DE-01 bis DE-08, DE-10, DE-T1, B03, H02 und H03 mobil, R18. Liste in `gemini-json/LUECKENANALYSE.md`, Hinweis im README.

## A-100 · MA-71: vier Bilder auf Wunsch des Nutzers entfernt (L03, L04, L50, R04) (2026-12-06 18:35, Nutzer)
- Anlass: Der Nutzer hat sechs Rohbilder in seinem lokalen Bildordner gelöscht und `bilder/eingang` angeglichen (3b1065d, danach 155 Dateien). Vier davon waren in F5b eingelesen (A-096): L03, L04, L50 und R04. Auf die Rückfrage MA-71 schickte er den Bericht seines lokalen Laufs; gelöschte Rohbilder gelten als abgewählt. Die anderen zwei waren nicht übernommen (F5 Nr. 003, Kandidat für L19, das aus Nr. 004 stammt und bleibt; F5b Nr. 119).
- Umgesetzt: die vier Master gelöscht, Register mit `registerErzeugen` aus dem Eingangswerkzeug neu gebaut (66 Einträge; ohne Löschung ergibt der Lauf dieselbe Datei). Code unverändert, die Bild-IDs bleiben an ihren Stellen. Dort steht wieder der ruhige Platzhalter mit Bild-ID: L03 auf `/autoschluessel/marken`, L04 im Kopf von `/autoschluessel/funkschluessel` und bei „Funkschlüssel“ auf `/autoschluessel`, L50 im Kopf von `/seniorenmobile`, R04 im Kopf von `/ratgeber/welche-schliessanlage-passt` und auf den Ratgeber-Karten der Startseite und von `/ratgeber`. Live waren die vier nie (main = f5243bd).
- Prüfung: Typprüfung, Lint, Unit (398 Dateien, 6558 Tests; 20 weniger, weil der Registertest je Eintrag fünf Fälle prüft), Build grün. Lokal am Produktionsserver 9 Seiten bei 1440 und 390 px: keine Spur der vier Dateien im HTML oder in Anfragen, Platzhalter mit ID, keine Konsolenfehler, keine Fehlanfragen, kein Überlauf.
- JSON-Aufträge für die vier IDs folgen (L03a, L03b, L04a, L04b, R04a, R04b, L50a).

## A-101 · Livegang 15: Stand bis MA-71 auf main, öffentlich geprüft (2026-12-06 18:23, Nutzer)
- Der Nutzer schrieb am 6.12. um 18:23 MEZ „alles live stellen“. Damit sind G2 und G3 für genau diesen Schritt aufgehoben (wie A-093 und A-095). Vorher eingearbeitet: die Antwort auf MA-71 (Bericht seines lokalen Bildlaufs); die vier abgewählten Bilder L03, L04, L50 und R04 sind entfernt (A-100). Fast-Forward main f5243bd..1dcdf4d um 18:35 mit A-096 bis A-100 (F5b, BP-STELLEN, BP-JSON, BP-STELLEN-2, MA-71), geprüft mit Typprüfung, Lint, Unit 398 Dateien mit 6558 Tests und Build. Die Produktion daraus liefert seit 18:37 auf allen sechs Domains aus (www führt, die übrigen fünf leiten mit 308 weiter). noindex bleibt, Start für Kunden erst nach Freigabe des Inhabers.
- Öffentlich geprüft, nur lesend, höchstens ein Abruf je Sekunde, Aufrufe nur mit Attrappen (G5): robots.txt unverändert; 154 von 154 Seiten der Sitemap mit Status 200, die Fehlerseite mit 404; noindex im Kopf X-Robots-Tag und im Meta-Tag jeder Seite; der Satz zu KI-Symbolbildern im Fuß jeder Seite; keine Spur der vier entfernten Dateien im HTML; 55 von 55 Bildadressen über den Bildoptimierer mit 200 als image/avif (größtes 71 KB). Im HTML stehen 57 Bild-IDs aus dem Register und 48 Bild-IDs als Platzhalter auf 43 Seiten. Browser bei 1440 und 390 px (49 Seiten, 98 Aufrufe, dazu `/seniorenmobile`, `/e-scooter` und zwei Tutorials außerhalb der Sitemap): 86 von 86 erwarteten Bildern geladen, die vier entfernten IDs an ihren Stellen als Platzhalter, keine Konsolenfehler außer dem erwarteten 404, keine Fehlanfragen, kein Überlauf. Vercel meldet keine Laufzeitfehler.
- Gegenprüfung des Codes (Unterschied f5243bd..1dcdf4d, zwei Finder, Jury mit Opus): vier Funde, alle widerlegt. (1) Der neue Test gegen Register-Importe in Client-Dateien prüft nur direkte Importe: Er hält, was sein Titel verspricht; transitiv erreichen an beiden Ständen dieselben sechs Client-Einstiege das Register (über alle 111 Dateien mit "use client" nachgerechnet), also kein Rückschritt. (2) `funktionszeichnung()` ohne Vorrang des Fotos: Das Foto eines Tutorial-Schritts kommt aus dessen eigenem Bildfeld (`slot.bild`), das die Funktion zuerst prüft; ein Test legt das fest. (3) K19 bis K21 auf der Bauform-Übersicht von `/gleichschliessende-zylinder` mit Alt-Text und „Symbolbild“ für Screenreader: seit LG14-1 als Kaufweg so gewollt und geprüft (Dokument 05, 4.5 c; Dokument 17, 6.2 Nr. 6); der Unterschied verlegt dort nur eine Konstante. (4) „Symbolbild“ im Konfigurator für Screenreader ausgeblendet: so entschieden in A-099 (Bild dekorativ, die Bauform steht im Titel der Auswahl; sonst begänne der Name jeder Option mit „Symbolbild“). Vorschlag ohne Fehlerbezug: den Test transitiv machen (Muster `tutorial-grenze.test.ts`), zusammen mit dem Paket aus A-095 (Register nur auf dem Server).
- Sichtprüfung: 86 Bildausschnitte der Produktion bei 1440 und 390 px, alle gelesen (Haiku sichtet in drei Stapeln, Opus prüft gegen). Sieben Verdachtsfälle. Widerlegt: geöffnete Erklärfelder über L01 und L02 (dreimal; das Prüfskript öffnet sie per Klick, auf der Seite bleiben sie zu, bis man tippt, und die Überdeckung ist gewollt), L11 zweimal („Werkbank“ im Alt-Text und „Holztisch“ beim Sichter beschreiben dieselbe Szene), K06 mobil („Customizing“ ist der Kartentitel im HTML, der Master trägt keine Schrift; vom Orchestrator am Ausschnitt nachgesehen). Bestätigt: K21 (Halbzylinder) ist schräg aufgenommen statt in exakter Seitenansicht (Dokument 13, 4.3). Die Stirnseite mit dem Schlüsselkanal steht als Ellipse im Bild, die Unterkante fällt über die Länge ab. K20 (Knaufzylinder) ist ebenso leicht schräg, K19 ist richtig. Beide seit LG14 live (F5, Vorauswahl nach A-094: Nr. 087 und 035), sonst scharf, ohne Schrift und Prägung, mit „Symbolbild“ im Kaufweg. Eine bessere Fassung gibt es im Eingang nicht: Die Kandidaten aus F5 (K20 Nr. 041, 087, 091; K21 Nr. 031, 035) sind alle schräg, F5b hat keine.
- Folge für K20 und K21, ohne Push auf main: Der Alt-Text „… in exakter Seitenansicht …“ stammt aus dem Bildauftrag (`auftraege.csv`) und beschreibt das bestellte, nicht genau das gelieferte Bild. Ein eigener Push nur dafür unterbleibt: Die Abweichung ist klein, die Bildwahl ist Sache des Inhabers (A-094), und mit neuen Bildern in exakter Seitenansicht stimmt der Alt-Text wieder. Rückfrage MA-73; Nachbesserungsaufträge für K20 und K21 im JSON-Paket (A-102).
- Rückfall: Die Produktion aus f5243bd bleibt bei Vercel als Rollback-Kandidat; zurückrollen nur auf Anweisung. Jeder weitere Push auf main braucht eine neue Anweisung.

## A-102 · Nachbesserungsaufträge für K20 und K21 (Los J-15), Schattenvorgabe berichtigt (2026-12-06 19:20, Orchestrator)
- Anlass: der Befund aus A-101. K20 und K21 bleiben live, bis der Inhaber wählt (MA-73). Damit neue Bilder erzeugt werden können, kennt der Generator jetzt `NACHBESSERUNG`: Bild-IDs mit Master im Register und einem Grund. Sie bekommen Aufträge wie Lücken, mit dem Feld `nachbesserung` im Auftrag, im Los und im Index. Das sind sechs Aufträge K20a bis K21c im neuen Los J-15; J-01 bis J-14 behalten Platz und Nummer (`--lose-fest`). Die Anreicherung nimmt die Pflichtelemente aus dem Bildauftrag und die Prüfpunkte aus Dokument 14.
- Ursache im Prompt und neue Lehre: Der Mechanik-Satz im Familienblock („a visible keyway on the face“) widerspricht der exakten Seitenansicht. Dokument 14 löst das nur im Prüfpunkt von K19 („der Bildauftrag hat Vorrang vor dem Mechanik-Block“), nicht im Prompt. Für jede exakte Seitenansicht eines Profilzylinders gelten jetzt drei Zusatzvorgaben: Kamera auf Achshöhe und rechtwinklig zur Längsseite, wie eine technische Seitenansicht mit langer Brennweite; keine Stirnfläche zu sehen, Ober- und Unterkante waagrecht und parallel; der Schlüsselkanal ist in dieser Ansicht nicht zu sehen, der allgemeine Satz tritt zurück.
- Berichtigt: Die Packshot-Lehre erlaubte „only a soft contact shadow directly beneath the product“. Zehn Aufträge verlangen im Original aber „no shadow“ (K04a bis K04c, K05a, K05b, K11a, K11b, K17a bis K17c in J-04 und J-07). Für Bildaufträge mit „no shadow“ gilt jetzt die Fassung „no shadow at all“. Platz und Nummer bleiben. In der Gegenprüfung zu BP-JSON (A-098) war das durchgerutscht.
- Prüfung: Der Generator meldet keine Probleme (142 Aufträge für 79 Bild-IDs in 15 Losen; Treue, Schema, Plätze). Prüfsummen vor und nach dem Lauf: geändert sind nur die zehn Aufträge, J-04, J-07, `index.json` (nur Zugänge) und `alle-prompts.json`, neu sind die sechs Aufträge und J-15; alles andere ist byteweise gleich. Gegenprüfung (zwei Finder mit Haiku, Jury mit Opus): sechs Funde, alle widerlegt. Schließbart (cam) und Schlüsselkanal waren verwechselt, der Mechanik-Satz muss nach den Paketregeln wörtlich stehen, die Checkpoints sind aus den Prüfpunkten übersetzt und nicht erfunden, und die Begleittexte stimmen mit den Dateien überein. Übernommen ist eine freiwillige Härtung aus der Jury: Beim Halbzylinder tritt die allgemeine Regel „a cam in the middle“ ausdrücklich zurück (Dokument 14, K21 Prüfpunkt 1). Nach diesem Lauf änderten sich nur K21a bis K21c, J-15 und `alle-prompts.json`.
- Arbeitsseite „Bildaufträge Gemini“ neu veröffentlicht (142 Aufträge; Kennzeichen „Nachbesserung“ mit den Seiten, auf denen das Bild heute live ist, und „berichtigt“; der Zähler der Lücken bleibt bei 77). main bleibt 1dcdf4d.

## A-103 · F5c: 118 neue Rohbilder gesichtet, neun Lücken gefüllt (2026-12-06 20:19, Orchestrator)
- Anlass: Der Nutzer hat am 6.12. gegen 19:20 MEZ 273 Rohbilder und vier Bildprotokolle direkt auf main gelegt (2390e9c, Ordner `_werkstatt/ausbau/bilder/eingang/`); im Arbeitsbranch mit dem Merge cf0c470 übernommen. 155 davon kennt das Projekt aus F5 und F5b, 118 sind neu (Nr. 162 bis 279). Damit sind die Rohbilder im öffentlichen Repository versioniert (586 MB), obwohl der Ordner ignoriert ist und Originale nach A-094 (Dokument 17, Abschnitt 5.12) nicht ins Repository gehören. Der Orchestrator löscht nichts davon ohne Erlaubnis; Rückfrage MA-74.
- Zuordnung: Dateinamen und Protokollzeilen tragen keine gemeinsame Kennung, die Bilder keine Metadaten. Zugeordnet nach Format und Bildinhalt gegen die 119 Protokollzeilen ab 15:00 (Workflow mit sechs Haiku-Prüfern), danach Abgleich der Zahl je Bild-ID; Messung MS-1 bis MS-4; keine Dublette zu F5, F5b oder den abgewählten Bildern. Ergebnis für 39 Bild-IDs: 20 Kandidaten für 12 Lücken, 82 weitere Fassungen zu 20 belegten IDs, 11 Renderbilder für A01 bis A05, vier Köpfe H03 (Desktop) und eine Mobilfassung H03.
- Jury für die 12 Lücken: vier Opus-Prüfer, je Kandidat Vorschau und vier Ausschnitte aus dem Original, Kurzliste KL-1 bis KL-10 und die Prüfpunkte des Auftrags; Zeichen auf Stulp, Platine und Knopfzelle zusätzlich maschinell gesucht. Die Vorauswahl hat der Orchestrator an Vorschau und Master selbst nachgesehen.
- Übernommen nach A-094 (je ID ein Master unter `src/bilder`, Register neu erzeugt, 75 Einträge). Die Stellen bestehen schon, der Code bleibt unverändert:
  - L04, Nr. 210: Kopf von `/autoschluessel/funkschluessel` und Erklärung „Funkschlüssel“ auf `/autoschluessel`. Ersatz wäre Nr. 221. Ausgeschieden: Nr. 256 (Pseudo-Aufdruck auf der Knopfzelle, KL-1), 250 (Piktogramm auf einer Taste, KL-1), 188 (Schlüssel geschlossen, Herstellernähe, KL-7 und KL-8).
  - L13, Nr. 191: Erklärung „Smart Key oder Keyless?“ auf `/autoschluessel/smart-key` (sichtbar nach dem Öffnen); von 4:3 mittig auf 3:2 zugeschnitten.
  - L22, Nr. 201: Karte „Hotels“ auf `/elektronische-zutrittsloesungen` und die Objektseite Hotels.
  - L39, Nr. 205: Bereich „Montage und Anpassung“ auf `/tuer-und-schliesstechnik` und seine Unterseite.
  - L42, Nr. 251: Bereich „Außenhautsicherung“ auf `/sicherheitstechnik` und seine Unterseite.
  - L48, Nr. 166: Einstieg der Fahrzeuganfrage für Roller (`/roller-und-kleinstfahrzeuge`).
  - L50, Nr. 165: Einstieg der Fahrzeuganfrage für Seniorenmobile (`/seniorenmobile`).
  - R15, Nr. 171: Tutorial „Not- und Gefahrenfunktion“ (Karte auf `/tutorials` und Kopf des Tutorials), von 16:9 mittig auf 16:10 zugeschnitten.
  - R18, Nr. 169: Tutorial „Gehäuseumbau“. Es ist nicht veröffentlicht (F-15-5); das Bild liegt im Register bereit wie R11 und erscheint erst mit der Veröffentlichung.
- Weiche Mängel nach der Jury, bewusst in Kauf genommen, der Inhaber wählt bindend: L04 ohne Bart am Gehäuse; L13 Notschlüssel steckt mit der Reide im Gehäuse, „herausgezogen“ nur sinngemäß; L22 strukturloser Fleck im Lesefeld; L39 Falle eine halbe Rosettenbreite über der Drückerachse, schmales Türblatt; L42 Perspektive an der Falzkante; L48 Roller nur an der Verkleidung erkennbar; L50 Schlüssel von der Schmalseite, Reide nicht sichtbar; R15 Schlüssel nicht ganz eingesteckt, gleicher Schnitt nicht belegbar; R18 Laserspur stilisiert, Umfeld wirkt wie ein Arbeitsschritt (nur als Symbolbild betexten, nicht als Vorher und Nachher, E06, F-15-6).
- Nicht übernommen: R07 (Nr. 164: Tür offen mit Blick in den Flur, liest sich als Zimmertür wie das Motiv von sicher24, KL-7), L08 (Nr. 207, 215, 238: die Spur von Original und Kopie ist verschieden, KL-4), L32 (Nr. 183: Prägezeichen auf dem Stulp unter Riegel und Falle, KL-1), A01 bis A05 nur als Render (D-KACHELSTIL Zeichnung), H03 mobil (Nr. 279: Textzone zu hell, MS-1). Diese Aufträge bleiben offen; Lehren für die nächste Runde: R07 geschlossene Tür in sichtbarer Zarge, ohne Durchblick; L08 beide Bärte mit derselben Spur in Länge, Wellenzahl und Kante, die Kopie mit Entriegelungstaste wie das Original; L32 glatter Stulp ohne Prägung.
- Die 82 Fassungen zu belegten IDs (F05, K06, K10, K15, K16, K19, L01, L02, L11, L12, L21, L25, L28, L35, L38, L40, L41, L45, L46, R01) und die vier H03-Köpfe liegen im ignorierten Eingang zur bindenden Wahl des Inhabers (A-094); keine ersetzt ohne seine Wahl einen Master.
- BILDRECHTE.md und BILDPROMPTS.md: je eine Zeile und ein Abschnitt für die neun Bilder, dazu nachgetragen die elf aus F5b, die dort seit A-096 fehlten (75 Einträge wie im Register). Für F5c stehen Variante und Prompt aus dem Bildprotokoll des Nutzers darin (Zuordnung Bild zu Protokollzeile nach Bildinhalt; bei L04 nicht eindeutig, a oder b), dazu die Zusatzsätze, die sein Erzeuger angehängt hat. Alle Originale tragen C2PA, die Master nicht.
- Bildaufträge (Nachtrag 20:30): `gemini_json.py` mit `--lose-fest` neu erzeugt. Die 13 Aufträge der neun gefüllten IDs (L04a/b, L13a/b, L22a, L39a/b, L42a/b, L48a, L50a, R15a, R18a) fallen weg, Los und Nummer der übrigen bleiben; heute 129 Aufträge, 123 für 68 Lücken und 6 Nachbesserungen für K20 und K21. Die Lehren für R07, L08 und L32 stehen als Zusatzvorgaben in `LEHREN_ID` und damit in JSON und Klartext ihrer Aufträge. README und Lückenanalyse tragen den Nachtrag.
- Prüfung: Typprüfung, Lint, Unit (398 Dateien, 6603 Tests, 2 übersprungen; 45 mehr, weil der Registertest je Eintrag fünf Fälle prüft) und Build grün. Lokal am Produktionsserver 13 Seiten bei 1440 und 390 px: alle neun Bilder an ihren Stellen geladen, L13 nach dem Öffnen der Erklärung; keine Konsolenfehler, keine Fehlanfragen, kein Überlauf; R18 erscheint nirgends. main bleibt 4078bd0; auf main kommt F5c nur mit neuer Anweisung.

## A-104 · Arbeitsweise ab jetzt: bauen ohne Prüfrunden durch Agenten (2026-12-06 21:19, Nutzer)
- Anweisung des Nutzers (Rapid Prototyping): keine Jurys, keine Gegenprüfungen, keine Varianten zur Auswahl und keine Prüfrunden durch Agenten mehr. Bauen und entwickeln, ohne anzuhalten, nach eigenem Urteil. Grund: Prüfrunden verbrauchen das Wochenkontingent.
- Umsetzung: Die zwei roten Teams der RE-Gegenprüfung, die schon liefen, laufen zu Ende. Die Vollständigkeitsprüfung war um 21:19 gerade angelaufen und ist gestoppt. Agenten gibt es ab jetzt nur noch für Bauarbeit.
- Unberührt bleiben die Skriptprüfungen vor einem Commit mit Code (Typprüfung, Tests, Build): Sie kosten kaum Kontingent, und G8 verbietet, sie abzuschalten. Die Prüfungen, die der RE-Prompt für seinen eigenen Lauf vorschreibt, bleiben bis zu einer Anweisung des Nutzers: die Verwechslungsprobe aus Rechtsgründen (UWG § 4 Nr. 3) und die Schlussprüfung.

## A-105 · Motion-Paket M0 bis M7 wird gebaut (2026-12-06 21:45, Orchestrator nach A-104)
- Anlass: Der Nutzer hat am 06.12. das Motion-Paket (`_werkstatt/motion-paket/`, Rapid-Prototyping-Plan M0 bis M7) auf main gelegt und um 21:19 „einfach nur entwickeln, bauen … ohne anzuhalten“ angewiesen (A-104). Der RE-Lauf ist nicht gestartet; also keine Gleichzeitigkeit.
- Denkprotokoll Laufzeitbibliothek (G7): `framer-motion` steht seit dem Bestand in `package.json`, war aber ungenutzt. Es wird nur über `LazyMotion` mit nachgeladenem `domMax` eingesetzt (`m.*`-Bausteine); der erste Bildschirm kommt ohne diesen Code aus. Keine neue Abhängigkeit.
- Hausregeln gehen dem Paket vor: kein Verlauf in globals.css und keine Verläufe als Effekt (Dokument 06, Abschnitt 14; HUD-Raster als SVG-Muster, weiche Bildkante im Bild selbst, kein Lichtglanz), `primary` nur in der Erlaubnisliste (Farbrollen), Einblendungen als CSS an `html[data-bewegung="an"]` (ohne JavaScript und bei „ruhig“ sofort sichtbar, Text im HTML), Bühnen-Ebenen nur mit freigegebenem Bild und erst ab 1024 px, Zahlen ohne Überschwingen (R9), Texte nur im Wortlaut der Seite (R4).
- Prüfung je Etappe nur per Skript: Typprüfung, Lint, Unit-Tests, Build (A-104, G8). Geänderte Markup-Tests wurden gleich streng auf das neue Markup umgeschrieben.

## A-106 · Livegang 16: F5c und Motion-Paket auf main, öffentlich geprüft (2026-12-06 22:30, Nutzer)
- Der Nutzer schrieb am 6.12. um 22:30 MEZ „alles live stellen“. Damit sind G2 und G3 für genau diesen Schritt aufgehoben (wie A-093, A-095 und A-101). Umfang: der ganze Arbeitsbranch seit main fab6fdd, 26 Commits. Darin F5c (A-103: neun Bild-IDs, acht davon an ihren Stellen; R18 erscheint erst mit seinem Tutorial), das Motion-Paket M0 bis M7 (A-105), der RE-Prompt v4 und die nachgeführten Bildaufträge (beides nur Werkstattdokumente).
- Vor dem Push geprüft: Der Unterschied fab6fdd..f9c9327 (132 Dateien) berührt keine gesperrten Pfade (Bildeingang, Aufklärung, Arbeitsstand, Daten, .env). In den hinzugefügten Zeilen stehen keine Geheimnisse, Modellkennungen oder persönlichen Angaben. Es gibt keine Migration und kein Schema. Typprüfung, Lint über das ganze Projekt, Unit 398 Dateien mit 6604 Tests (zwei bedingt übersprungen wie bisher, sie brauchen lokale Rohdaten) und Build mit 207 Seiten grün. Fast-Forward main fab6fdd..f9c9327 um 22:38. Der Build bei Vercel lief samt eigener Livegang-Prüfung (keine Platzhalter, keine Testkontakte) grün durch. Die Produktion liefert seit 22:41 auf allen sechs Domains aus (www führt, die übrigen fünf leiten mit 308 weiter). noindex bleibt, Start für Kunden erst nach Freigabe des Inhabers.
- Öffentlich geprüft, nur lesend, höchstens ein Abruf je Sekunde, Aufrufe nur mit Attrappen (G5):
  - robots.txt unverändert; 154 von 154 Seiten der Sitemap mit Status 200, die Fehlerseite mit 404.
  - noindex im Kopf X-Robots-Tag und im Meta-Tag jeder Seite; der Satz zu KI-Symbolbildern im Fuß jeder Seite; keine Spur von L03, R04 und R18 im HTML.
  - 61 von 61 Bildadressen über den Bildoptimierer mit 200 als image/avif (größtes 71 KB).
  - Im HTML stehen 64 Bild-IDs aus dem Register (vorher 57) und 42 Bild-IDs als Platzhalter auf 37 Seiten (vorher 48 auf 43).
  - Das Startskript für die Bewegung steht in jeder Seite der Sitemap; 1030 Einblendungen (`data-ein`) auf 132 Seiten.
- Browser bei 1440 und 390 px: 53 Seiten mit Bewegung „an“ (106 Aufrufe), dazu 7 Seiten mit „Bewegung reduzieren“ (14 Aufrufe).
  - 112 von 112 erwarteten Bildern geladen, darunter die acht neuen aus F5c in 26 Ansichten (L13 nach dem Öffnen der Erklärung).
  - Keine Konsolenfehler außer dem erwarteten 404, keine Fehlanfragen, kein Überlauf.
  - Bewegung „an“: Die Scroll-Linie steht auf jeder Seite und ist am Seitenende voll. Nach dem Durchscrollen sind 818 Einblendungen fertig, keine bleibt unsichtbar, keine Iris geschlossen. 18 Karten in Wischleisten warten bis zum Wischen (gewollt). Die Bühne im dunklen Band lädt ihr Bild bei 1440 px auf 17 Seiten; bei 390 px ist sie ausgeblendet, und ihr Bild wird nicht geladen.
  - „Bewegung reduzieren“: `data-bewegung` „ruhig“, keine Scroll-Linie, keine Bühne, keine Leinwand, keine laufende Animation; alle 292 Einblendungen sofort sichtbar.
  - Vercel meldet keine Laufzeitfehler.
- Beobachtung ohne Folge: Die Fehlerseite (404) liefert Next als Fehlerdokument ohne das Startskript im Kopf aus. Dort fehlt `data-bewegung`, CSS-Einblendungen laufen nicht, und alles ist sofort sichtbar. Die Scroll-Linie erscheint trotzdem: Ohne das Attribut folgt die Laufzeit der Systemeinstellung (`aktuelleBewegung`). So ist es seit dem Startskript (A-007, 16.11.); dieser Livegang hat Kopf und Fehlerseite nicht geändert.
- Sichtprüfung wie bei A-101 (Haiku sichtet, Opus prüft nur Verdachtsfälle gegen); eine Gegenprüfung des Codes durch Agenten unterblieb nach A-104. 66 Ausschnitte der Produktion, alle gelesen: 26 Ansichten der acht neuen F5c-Bilder, 18 dunkle Flächen bei 1440 px (Bühne im Band, Kopf der Startseite), 8 erste Bildschirme mit Bewegung „an“ und 14 mit „Bewegung reduzieren“. Ein Sichter brach nach 4 von 33 Ausschnitten ab; die übrigen 29 liefen in drei kleineren Stapeln nach. Ein Verdachtsfall, von Opus widerlegt: Der Kopf von `/gleichschliessende-zylinder` bleibt rechts leer, weil sein Kopfbild DE-H2 noch nicht geliefert ist. Das ist die gewollte Ausweichform ohne Platzhalter, ein Test in `page-header.test.tsx` legt sie fest. Sie sieht mit und ohne Bewegung gleich aus, die Seite hat sich in diesem Livegang nicht geändert. Der Orchestrator hat die Kontaktbögen der neuen Bilder und der Bühnen selbst nachgesehen: Die Zylinderzeichnung verschmilzt ohne Rand mit dem Band, alle F5c-Bilder stehen ganz und unverdeckt; mobil liegt die feste Aktionsleiste gewollt über dem Kartenende.
- Rückfall: Die Produktion aus fab6fdd bleibt bei Vercel als Rollback-Kandidat (davor 4078bd0); zurückrollen nur auf Anweisung. Jeder weitere Push auf main braucht eine neue Anweisung.

## A-107 · F5d: 30 neue Bilder an ihren Stellen, Motion mit den Bildern verzahnt, Hero ohne Glas-Chip, Kopf beim Hochscrollen auf allen Breiten (2026-12-07 01:40, Nutzer und Orchestrator)
- Anlass: Auftrag des Nutzers vom 07.12. „Neue Bilder integrieren & Seite mit Motion (M0–M7) lebendig live machen (Rapid Prototyping)“ mit ausdrücklichem Push auf main; im Lauf zwei Wünsche: „in der hero sektion die werkstatt in wetzlar weg … und der untere teil weiter nach oben“ sowie „wenn man runter scrolled und dann wieder nach oben das der header und das Menü zur verfügung steht … sobald alles fertig ist eigenständig live stellen“. Arbeitsweise nach A-104 (keine Jury, keine Prüfrunden durch Agenten; Skriptprüfungen bleiben, G8).
- Zuordnung und Auswahl: 43 Rohbilder der J-Lose (Bildprotokoll 2026-12-07-0030, nur Aufträge mit bestandener Sichtprüfung) per Bildinhalt 30 Bild-IDs zugeordnet; je ID die technisch sauberste Datei (Schärfe, Bildschnitt, Geometrie der Schließtechnik, keine Schrift, keine Marken). Gewählt: DE-H2, DE-H3, DE-H4, DE-H5, DE-09, A03a, A05a, A06c, K04a, K05a, K11a, L03b, L07a, L09a, L10a, L14a, L16a, L17c, L26a, L33a, L43b, L47a, L51a, L53a, R04b, R06a, R09a, R13a, R14a, R16a. Die übrigen 13 Dateien sind Zweitfassungen derselben Aufträge und bleiben unverändert im Eingang (MA-74). Im Zoom ohne Befund: Rosetten bei DE-H2, Lenkradmitte bei L09 ohne Zeichen, Prägung bei L16 unlesbar wie beauftragt.
- Einlesen mit `bilder-einlesen.mjs`: 30 WebP-Master, Register mit 105 Einträgen; Alt-Texte aus auftraege.csv (Stil Z vor R, ohne Klammerzusatz) bzw. aus fusion/GEMINI-DESIGNELEMENTE.md, alle 30 gegen das Motiv gelesen (R4); BILDRECHTE.md und BILDPROMPTS.md je ID mit SHA-256 des Originals. Bindende Auswahl des Inhabers bleibt offen.
- Bildstellen: Sie standen schon im Code und greifen mit dem Register: Köpfe der Themenwelten DE-H2 bis DE-H5, Fehlerseite DE-09, Aufgaben-Kacheln A03, A05, A06, Kategorie-Kacheln K04, K05, K11, Leistungsseiten L03 (Marken), L07, L09, L10, L14 (Autoschlüssel), L16 und L17 (Köpfe Schlüssel nach Code und nach Vorlage), L26, L33, L43, L47 und L51 (Köpfe Motorrad und Fahrrad), L53, Ratgeber und Tutorials R04, R06, R09, R13, R14, R16.
- Motion (Abgleich mit 00-MASTERPLAN und 02-DESIGN-ELEMENTE-SPEC): neu die Iris-Öffnung an den Themenwelt-Köpfen DE-H1 bis DE-H5 (`bildAuftritt="iris"`, sofort, weil im ersten Bildschirm; nur mit Bild im Register, ein CMS-Foto geht weiter vor) und die Clip-Einblendung an den kleinen Bildkarten (L, R). Kipp-Karte und Staffel der Aufgaben-Kacheln, Hub der Kategorie-Kacheln, de-fly-01 bis 04, Oszilloskop und Späne waren seit A-105 verdrahtet und tragen jetzt die neuen Bilder. Design, OKLCH-Farben, Schriften, Preise, Rechtstexte und Bewegungsschalter unverändert; bei „ruhig“ steht alles sofort.
- Logo-Pakete (`logo-gemini.zip`, `logo-gemini-sw.zip`): geprüft, nicht eingebaut. Sie enthalten den Logo-Entwurf „Der Schlüsselmacher“ (Figur, Emblem, Gemini-Prompts LG-01 bis LG-04, Referenzen) zur Entscheidung des Inhabers; ihr README hält selbst fest, dass die Seite bis zur Freigabe das alte Logo zeigt. Als Schmuck in der Bewegung würde die Figur neben Logo und Wortmarke wie eine zweite Marke wirken (G9). Einbau erst nach Freigabe.
- Hero (Nutzerwunsch): Glas-Chip „Werkstatt in Wetzlar“ (DE-MOTION-05) aus der Bühne entfernt. Der Hero ist niedriger: mobil oben 40 statt 56 px und unten 80 statt 104 px, ab 1024 px Mindesthöhe 560 statt 680 px und unten 168 statt 184 px. So stehen die Aufgaben-Kacheln bei 1440 × 900 ganz im ersten Bildschirm. Der Lead-Satz aus dem CMS nennt die Werkstatt in Wetzlar weiterhin; er bleibt, bis der Nutzer anderes sagt.
- Kopf (Nutzerwunsch): Bisher klebte und glitt der Kopf nur unter 768 px; darüber lief er mit der Seite weg. Jetzt klebt er auf allen Breiten: Beim Runterscrollen gleitet er hinaus (ab 768 px erst nach 140 px Scrollweg), beim Hochscrollen kommt er kompakt mit Menü, Suche und Warenkorb sofort zurück, oben steht er wieder voll. Fokus im Kopf und offenes Menü halten ihn wie bisher. `--header-height` und `--kopf-kompakt` ab 768 px 6 rem, `scroll-padding-top` folgt auf allen Breiten; klebende Seitenleisten (`lg:top-28`) liegen unter dem Kopf. In Kauf- und Anfragewegen bleibt der Kopf wie bisher nicht klebend.
- Testumgebung: Mit DE-H2 bis DE-H4 im Register schlugen 17 Seitentests fehl, weil Vite Bildimporte in Tests nur als Adresse lieferte und `getImageProps` dann Breite und Höhe vermisst. `vitest.config.ts` lädt Bilder unter `src/bilder` jetzt wie der Bildlader von Next (`src`, `width`, `height` per sharp; `src` wie bisher). Keine Prüfung gelockert (G8); die DB-Konfiguration übernimmt dasselbe.
- Prüfung vor dem Push: Typprüfung, Lint, Unit 398 Dateien mit 6757 Tests (zwei bedingt übersprungen wie bisher), Build mit 207 Seiten grün. Browser lokal am Produktionsbuild (Attrappen, G5) bei 1440 × 900 und 390 × 844 auf 19 Seiten, darunter `/`, `/autoschluessel`, `/schliessanlagen`, `/elektronische-zutrittsloesungen`, `/artikel`, `/gleichschliessende-zylinder/konfigurator` (Schritt 2 erreicht) und die Fehlerseite: keine Konsolenfehler, keine Fehlanfragen, kein Überlauf. Alle 30 neuen Bilder sind an ihren Stellen geladen; L07 steht in der Erklärung „Kopie oder vollwertiger Schlüssel?“ und lädt nach dem Öffnen. Die Iris an DE-H2 bis DE-H5 ist nach dem Laden offen. DE-H1 ist nicht geliefert, der Kopf von `/autoschluessel` bleibt die ruhige dunkle Fläche. Startseite: kein Glas-Chip mehr. Die Kacheln stehen bei 1440 × 900 von 582 bis 858 px ganz im ersten Bildschirm; bei 390 × 844 steht die erste Reihe mit den Titeln darin. Kopf auf `/`, `/autoschluessel`, `/artikel`, `/gleichschliessende-zylinder` und `/ratgeber` bei 390 und 1440 px sowie auf `/` bei 768 und 1920 px: oben voll, nach dem Runterscrollen weg, nach dem Hochscrollen sofort kompakt und ganz sichtbar mit Menüknopf; das Menü öffnet. Mit „Bewegung reduzieren“ ist alles sofort sichtbar: keine geschlossene Iris, keine Blende, keine laufende Animation. Beobachtung ohne Folge: Hinter dem rechten Rand einer Wischleiste angeschnittene Karten spielen ihre Einblendung, sobald die Leiste ruht (Verhältnis 0,167 über der Schwelle 0,15). Beim schnellen Durchscrollen des Prüfskripts blieben vier davon wartend, genau wie es die Produktion je nach Haltepunkt zeigt.

## A-108 · Livegang 17: F5d, Hero und Kopf auf main, öffentlich geprüft (2026-12-07 01:50, Nutzer)
- Der Nutzer schrieb am 07.12. „Committe und pushe den fertigen Stand direkt auf main“ und „sobald alles fertig ist eigenständig live stellen“. Damit sind G2 und G3 für genau diesen Schritt aufgehoben (wie A-093, A-095, A-101 und A-106). Umfang: der Arbeitsbranch seit main 0ac3e1b, also die Übernahme e6d3bd1, zwei Herzschläge und b231b0e (F5d, Motion-Verzahnung, Hero, Kopf, Testumgebung; A-107).
- Vor dem Push geprüft: Der Unterschied 0ac3e1b..b231b0e berührt keine gesperrten Pfade (Bildeingang, Aufklärung, Arbeitsstand, Daten, .env). In den hinzugefügten Zeilen stehen keine Geheimnisse, Modellkennungen oder persönlichen Angaben. Es gibt keine Migration und kein Schema. Prüfungen grün wie in A-107. Fast-Forward main 0ac3e1b..b231b0e um 01:39. Der Build bei Vercel lief samt eigener Datenabgleiche grün durch. Die Produktion liefert seit 01:43 auf allen sechs Domains aus.
- Öffentlich geprüft, nur lesend, höchstens ein Abruf je Sekunde beim HTTP-Durchlauf, Browser mit Attrappen (G5):
  - robots.txt unverändert. 154 von 154 Seiten der Sitemap mit Status 200, die Fehlerseite mit 404. Die fünf Nebendomains leiten mit 308 auf www.
  - noindex im Kopf X-Robots-Tag und im Meta-Tag jeder Seite, der Satz zu KI-Symbolbildern im Fuß jeder Seite, das Startskript auf jeder Seite, keine Spur von R18.
  - 89 von 89 Bildadressen über den Bildoptimierer mit 200 als image/avif (größtes 74 KB). 93 Register-IDs im HTML, darunter alle neuen außer L07 (steht in einer zugeklappten Erklärung) und DE-09 (Fehlerseite, kommt mit dem Client).
  - Browser bei 1440 × 900 und 390 × 844 auf denselben 19 Seiten wie lokal: gleiches Ergebnis. Keine Konsolenfehler, keine Fehlanfragen, kein Überlauf. Alle neuen Bilder geladen, L07 nach dem Öffnen der Erklärung, DE-09 auf der Fehlerseite. Iris an DE-H2 bis DE-H5 offen. Kein Glas-Chip, Kacheln bei 1440 × 900 ganz im ersten Bildschirm. Der Kopf kommt beim Hochscrollen bei 390, 768, 1440 und 1920 px mit Menü zurück. Die angeschnittene Wischkarte spielt in Ruhe (0,167 über 0,15).
  - Vercel meldet seit dem Livegang keine Laufzeitfehler.
- Rückfall: Die Produktion aus 0ac3e1b (Code wie f9c9327) bleibt bei Vercel als Rollback-Kandidat; zurückrollen nur auf Anweisung. Jeder weitere Push auf main braucht eine neue Anweisung.

## A-109 · Runde 3 der Bildaufträge: Paket für fünf Gemini-Konten, eine Korrektur je Versuch (2026-12-07 02:47, Nutzer und Orchestrator)
- Auftrag des Nutzers vom 07.12.: JSON-Prompts für alle fehlenden Bilder als Download, damit der Chrome-Agent mit fünf Gemini-Konten bis an deren Grenzen arbeiten kann. Restliste nach F5d: 74 Aufträge für 40 Bildfassungen. Die Ausschussgründe aus `bildprotokoll-2026-12-07-0030.csv` sind ausgewertet.
- Härtung im Generator `gemini_json.py`: Das neue Feld `critical_details` steht direkt nach `scene`. Es enthält Vorgaben je Bild-ID gegen die beobachteten Fehler:
  - Lage der Mobil-Köpfe in Prozent der Bildhöhe;
  - keine Lichttechnik;
  - blanke Tasten, gefräster Bart, gleiche Spur, flacher Ring;
  - erfundene Fahrzeuge;
  - Lage von Zylinder und Schloss;
  - Hände.

  Jeder Originalsatz steht weiter genau einmal im Prompt, die Treueprüfung ist grün.
- Abweichend von der README der Lose („kein Nachbessern per Folgeanfrage“) erlaubt Runde 3 **eine Korrektur je Versuch** im selben Chat. Sie gilt nur bei genau einem Fehler und nur mit einem festen Satz aus dem Katalog (KS-TASTEN bis KS-DRUECKER), freigegeben je Auftrag. Grundlage: Am 6.12. haben Korrekturrunden Tastensymbole, ungefräste Bärte und falsche Teile zuverlässig beseitigt, stehende Schlüssel aber nicht (eingang/STAND.md).
- Ablauf in Stufen: A1 (Lücken mit Bildstelle) → B (Mobil-Köpfe, mit Klassenstopp nach zwei KL-5-Fehlschlägen) → A2 (Auswahlvarianten) → C (ohne Bildstelle oder Nachbesserung, MA-73) → Z. Es gilt die Lückenregel je Bildstelle, und Versuch 2 läuft möglichst in einem anderen Konto. K3 bekommt Weißgrund-Aufträge zuletzt.
- Auf Wunsch des Nutzers ruht ein Konto erst bei der Limit-Meldung, nicht schon bei 80 %. Kontowechsel laufen ohne Rückfrage. Beides weicht von Dokument 16, Abschnitte 7.1 und 7.3, ab.
- Paket `gemini-json/runde3/`, gebaut von `werkzeuge/runde3_paket.py`, Fassung 1. Es enthält:
  - die Startanleitung;
  - die Warteschlange;
  - 74 Einzeiler;
  - die Protokollvorlage;
  - das Laufwerkzeug `lauf.py` (Quelle `werkzeuge/runde3_lauf.py`), mit erfundenen Downloads getestet: Ablage, Korrektur, Versuch 2, technische Fehler, Limit, Ablehnung, Klassenstopp, Bericht.

  Das ZIP liegt beim Nutzer. Bilder kommen wie bisher über den Eingang, nie über GitHub.
- Abweichend von A-104 läuft eine Gegenprüfung der Zusatzvorgaben durch acht Agenten (vier Prüfer, vier Widerleger). Der Nutzer hat für diese Sitzung Ultracode gewählt (Workflows mit Gegenprüfung), und das geht A-104 als spätere Wahl vor. Dazu kommt: Jede widersprüchliche Vorgabe kostet Kontingent der Gemini-Konten. Bestätigte Befunde gehen als Fassung 2 in das Paket.
- **Fassung 2 (03:42):** Die Gegenprüfung hat 28 Befunde bestätigt (2 hoch, 15 mittel, 11 niedrig). Alle 28 stehen wortgleich in `critical_details` der genannten Aufträge; ein Abgleich je Auftrag ergibt 0 Abweichungen. Die beiden hohen:
  - Mobil-Köpfe: Eine waagerechte Kamera ohne Shift legt die Kamerahöhe in die Bildmitte, und „eye level“ setzt sie in die Motivgruppe. Neu ist deshalb ein nach oben verschobenes Shift-Objektiv; die Gruppe steht zwischen 66 und 92 % der Bildhöhe. Der Satz gilt für alle 14 Mobil-Aufträge, auch für H03 und DE-H1 mobil, die im Befund nicht genannt waren.
  - R03: Der Zollstock liegt nur noch auf dem Riegel. Der Zylinder als zweite Auflage war hinzugedichtet und geometrisch unmöglich.
- Weitere Änderungen in Fassung 2:
  - Lichtsatz positiv gefasst: Licht erscheint nur als Glanz auf dem Produkt, der Weißgrund bleibt leer. Damit nennt der Prompt keine Lichtformer mehr, und bei F02 entfällt der Widerspruch zum Pflicht-Seitenständer. K20 und K21 sind sinngemäß übertragen.
  - Zusätze: Bildränder bei H01 mobil, ein Zylinder je Tür bei DE-H2 mobil, Kamera im Flur bei DE-H3 mobil, Lichtspalt an der freien Kante bei DE-H5 mobil, ein Bart je Schlüssel bei K17, Blattbreite und Drückerrichtung bei R07, Schließbart bei L29a.
  - Ersatz nur für eine Variante (`R3_ERSATZ`): Bei F01c ist die Lichtleiste erlaubt, bei L20c steht die Zylinderreihe statt der Schale, bei L27c greift der Haken schon in die Öffnung.
  - Ohne Wörter, die Fehlbilder locken: keine Aufzählung von Fehlteilen bei L05 und L36, kein „hand's width“ und kein „finger“ ohne Hände im Auftrag (L36, L27), „flat“ statt „horizontally“ bei R10, Ring durch jede Reide bei A04.
- Eine zweite Gegenprüfung mit zwei Linsen hat die sinngemäß übertragenen Stellen bestätigt: K20 und K21, den Kamerasatz für H03 und DE-H1 mobil sowie die Reihenfolge der Sätze. Sie fand einen Grammatikfehler: Der Lage-Satz von DE-H5 mobil steht jetzt in der Mehrzahl.
- Treueprüfung 0 Probleme. Lose und Nummern sind unverändert (`--lose-fest`). Das Laufwerkzeug ist an einer Kopie getestet. Das Paket trägt Fassung 2 in Startanleitung, Warteschlange und Protokoll. Das ZIP `SM24-Runde3-Gemini-Fassung2.zip` liegt beim Nutzer; ein laufender Lauf mit Fassung 1 kann weiterlaufen, neue Versuche nehmen Fassung 2.

## A-110 · Shop-Umbau: Aufbau, Bausteine und Abläufe eines Referenzshops im eigenen Erscheinungsbild (2026-12-07 04:15, Nutzer und Orchestrator)
- Auftrag des Nutzers vom 07.12. mit der Designanalyse eines Fachhandels-Onlineshops als Referenz. Name, Analyse und Wortlaut liegen nur lokal unter `daten/` (G11, G13). Kern des Auftrags: „Bitte vergesst nicht, dass es nicht nur eine Informationspage ist, sondern wir wollen ja verkaufen. Das ist ja 'n Onlineshop. Es sieht aber aktuell noch nicht so aus wie 'n Onlineshop.“ Dazu soll die Seite die Gestaltungsmuster des Referenzshops übernehmen.
- Auslegung des Orchestrators (zur Bestätigung beim Nutzer): Übernommen werden Aufbau, Bausteine und Abläufe, also die Kaufkarte mit Bild, Preis, Verfügbarkeit und Handlung auf jeder Fläche, Zähler an Links, sortier- und filterbare Listen, die Warenkorb-Schublade, die Kaufleiste und die Produktsuche mit Bildern. Alles erscheint im eigenen Erscheinungsbild (D-FARBE, IBM Plex, eigene Glyphen).
- Nicht übernommen werden Markenwerte und Muster, die gegen Grenzen verstoßen (R4, R5, R9, R11, R13, UWG § 4 Nr. 3, TDDDG):
  - Farben, Schriften, Logo, Texte, Fotos, schwarze Knöpfe, Verläufe;
  - Bannerkarussell, Topseller-Abzeichen, Lagerstückzahlen;
  - Standortwahl, Konto- und B2B-Funktionen, Streich- und Nettopreise;
  - Schnellerfassung nach Artikelnummer, Mengenwähler in der Karte, Schalter zwischen Raster und Liste;
  - Chat, Newsletter, Herkunftsparameter in Adressen.
- Damit für den Shop-Umbau geöffnet:
  - A-092-04: Der Sollwert `/shop` im Preis-Schnappschuss ist jetzt `['19,90 €']`. Das ist der Ab-Preis von BKS PZ 88 aus der verbindlichen Preisliste, gerechnet mit derselben Formel wie auf `/bks-pz-88`. Alle anderen Sollwerte sind unverändert, keine Prüfung ist gelockert (G8).
  - A-092-19: Der Kopf hat einen Knopf „Shop“, das Menü einen Shop-Block mit den sichtbaren Hauptkategorien. Eine Zahl steht dort nur über null.
  - A-092-36 und A-092-37: Die Kaufleiste legt selbst in den Warenkorb, wenn nichts mehr zu wählen ist. Sonst springt sie zur Auswahl. Auf der Codeprodukt-Seite springt sie mit „Nachweis ergänzen“ zum Nachweis, wenn nur noch das Foto fehlt.
  - Festlegung 10 aus Dokument 10: Schnellkauf mit Menge 1 aus Karte und Liste für Standardartikel ohne Ausführungswahl, dazu Sortierung und „Nur lieferbare“ in den Artikellisten.
  - A-092-15 gilt mit zwei Änderungen: Ein Code-Vorschlag führt auf `/schluessel-nach-code?code=…#codelinien`, und die Liste übernimmt den Code. Öffentliche Standardartikel stehen im Suchindex; er wird über die statische, für Suchmaschinen gesperrte Route `/suche/index-daten` geladen.
- Umsetzung in neun Paketen nach dem Umbauplan (Maßnahmen E1 und E2):
  - P1 Kern (SHOP-1): Hinzufügen-Hook, Schnellkauf-Knopf, gemeinsame Kaufleiste `components/shop/kauf-leiste.tsx` (ersetzt `artikel/[slug]/kauf-leiste.tsx`), Kaufzone der Produktkarte (E1-02).
  - P2 Artikellisten (E1-03, E2-04, E2-07): Werkzeugleiste mit Trefferzeile als Fokusziel, Sortierung, „Nur lieferbare“, Filterleiste, Seitenzahlen und Leerzustand. Der Zustand steht in der Adresse (`q`, `sort`, `lieferbar`, `tag`, `hersteller`, `stand`, `seite`). Jeder Kartenpreis trägt den Pflichtzusatz.
  - P3 Artikelseite (E1-05, E1-13, E1-14, E2-05): Baustein Kaufbox, Verfügbarkeit mit Erklärung per Klick, Zahlarten am Knopf, Eigenschaften als Tabelle.
  - P4 Codeprodukt (E1-06, E1-07, E2-05): Kaufbox, Kaufleiste mit Handlung, technische Angaben als Tabelle mit verborgener Beschriftung. Mono steht nur für Codeangaben.
  - P5 Codeliste (E1-04): Kaufliste mit „Schlüssel wählen“. Ein Code aus der Adresse wird übernommen und an Zeile und Knopf weitergegeben. Kein Schnellkauf (R13).
  - P6 Schublade (E1-08): Positionen mit Bild, Anzahl im Titel, „Neu“ für einige Sekunden. Entfernen und Mengen bleiben auf `/warenkorb` (A-092-14). Die Schublade öffnet sich nicht von selbst.
  - P7 Kopf und Menü (E1-09).
  - P8 Suche (E1-10): Artikel mit Miniatur, Typ und Verfügbarkeit, keine Preise im Vorschlag. Auf der Ergebnisseite stehen die Produkte zuerst als Kaufkarten. Der Leerzustand bietet Anrufen und Kontakt.
  - P9 `/shop` und Startseite (E1-11, E1-12, E2-07):
    - `/shop` zeigt „Direkt bestellen“ als Kacheln, darunter „Sofort lieferbar“ und dann „Auf Anfrage“.
    - Auf der Startseite steht „Direkt bestellen“ direkt nach den Aufgaben-Kacheln. Der Abschnitt entfällt, wenn er keine Karte hat.
    - Zähler stehen an den Abschnittslinks.
- Gegenprüfung: Je Paket gab es einen Prüfer und eine Nachbesserung per Workflow. Die Restbefunde hat der Orchestrator behoben:
  - Pflichtzusatz an jedem Kartenpreis, auch auf `/shop`, auf der Startseite und in der Suche (R9);
  - der Zähler „Alle Artikel“ entspricht der Liste, auf die er führt;
  - die Systeme BKS PZ 88 und ABUS Magtec erscheinen nur mit sichtbarer Konfigurator-Kategorie;
  - die Liste der Gehäuse und Ersatzteile zählt mit bestellbaren Teilen als Kaufweg;
  - `/shop` steht im Fuß nur einmal; die Warnung „doppelter Schlüssel“ kam aus dem Bestand.
  - Gleichlautende Treffer der Suche tragen ihren Menübereich, zum Beispiel „Schlüssel nachbestellen · Sperrschließungen“ und „· Schließanlagen“.
  - Toter Link aus dem Bestand (seit F2): Die Suche führte die Hauptkategorie „Schlüssel nach Code“ auf `/schluessel-nach-code/kategorie/schluessel-nach-code`. Eine solche Seite gibt es nur für Unterkategorien, daher eine 404. Ein Test hatte die falsche Adresse sogar festgeschrieben. Jetzt führen nur Unterkategorien der Codeprodukte auf ihre Kategorieseite, alle anderen Kategorien auf ihr gepflegtes Ziel. Der Test ist berichtigt und deckt die Unterkategorie ab. Gefunden hat den Fehler die Live-Sichtprüfung; danach wurden alle Ziele des Suchindex abgerufen.
- Entscheidungen des Orchestrators:
  - Der Shop-Knopf im Kopf behält das gemeinsame Knopfformat samt Vergrößerung beim Darüberfahren (Befund P7, niedrig). Ein Format für alle Kopfknöpfe geht vor.
  - Bilder statt Platzhalter auf Systemkarten und Kacheln: BKS PZ 88 bekommt das Formbild K19 (Doppelzylinder), ABUS Magtec K20 (Knaufzylinder). Beide Bauformen führen die Systeme; die Bilder stehen mit „Symbolbild“. Die Konfigurator-Karte der Startseite trägt das Kategoriebild K07, weil sie für die Kategorie steht. Ein gepflegtes Produktfoto aus den Bildstellen geht vor.
  - Die Einleitung von „Direkt bestellen“ auf `/shop` ist neutral gefasst, weil ABUS Magtec ohne freigegebene Preise in einer Anfrage endet (R4).
  - Fahrzeugteile haben keinen Schnellkauf, bis die Nachweisfrage geklärt ist (R13). Codelinien und Zylindersysteme führen immer zur Seite mit Nachweis bzw. Konfigurator.
- Neue Texte, Entwürfe zur Prüfung durch den Inhaber (R10):
  - „Diese Kategorien und Systeme wählen Sie direkt im Shop aus.“ (ohne Systeme: „Diese Kategorien wählen Sie direkt im Shop aus.“)
  - „Sofort lieferbar“ mit „Standardartikel, die lieferbar sind und sich direkt in den Warenkorb legen lassen.“
  - „Auf Anfrage“ mit „Diese Kategorien fragen Sie bei uns an.“
  - Knöpfe „Zusammenstellen“, „Schlüssel wählen“, „Ausführung wählen“, „Nachweis ergänzen“, „Code eingeben“
  - Staffelzeile „Staffelpreis ab N Stück“ bzw. „ab N Stück je …“
  - Leerzustand der Listen „Keine Artikel mit diesen Filtern“ mit „Passen Sie die Auswahl an oder setzen Sie die Filter zurück.“
  - Sortierung „Empfohlen“ (Reihenfolge des Inhabers), „Preis aufsteigend“, „Preis absteigend“, „Name A bis Z“
  - Suche: Platzhalter „Produkt, Schlüsselcode oder Leistung suchen“ und Code-Vorschlag „Passende Produkte anzeigen“
  - Schublade „Ihr Warenkorb ist leer“
- Prüfungen am 07.12.2026, 04:33:
  - tsc und ESLint ohne Befund.
  - Unit: 413 Dateien, 6982 grün, 2 übersprungen. DB: 40 Dateien, 234 grün.
  - Build grün; `/shop` und `/suche/index-daten` sind statisch.
  - Sichtprüfung mit Beispielen: 66 Aufrufe auf sechs Breiten ohne Befund, an jedem Tastaturhalt ein sichtbarer Fokus.
  - Live ohne Beispiele: 48 Aufrufe; der einzige Befund war der tote Link, jetzt behoben.
  - Nach neuem Build sind alle 49 Ziele des Suchindex und alle 72 Links der Prüfseiten erreichbar, ohne Fehlanfragen.
- Live-Stand: Live gibt es heute nichts zu kaufen. Alle Codelinien und Standardartikel sind Beispiele und öffentlich ausgeblendet.
  - `/shop` zeigt live den Konfigurator, BKS PZ 88 mit „ab 19,90 €“ und ABUS Magtec mit „Preise in Abstimmung“.
  - Das Band „Sofort lieferbar“, die Code-Karte und die Artikelkarten erscheinen erst mit echten Angeboten.
  - Nach einer Artikeländerung am Livegang `/suche/index-daten` abrufen und mit den Daten vergleichen. Ob `revalidatePath('/', 'layout')` die statische Route erneuert, ist nicht belegt.
- Offen beim Inhaber (G9 und Daten):
  - echte Angebote mit Preis, Staffel, Höchstmenge, Lieferzeit und GPSR-Angaben (E1-01), Produktfotos mit Nutzungsrecht;
  - verbindliche Lieferzeiten und Erklärtexte zur Verfügbarkeit;
  - Nachweis für Fahrzeugteile (R13); Belegung der mobilen Aktionsleiste (D-LEISTE, E2-08);
  - ob die Schublade sich nach dem Hinzufügen öffnet und dort entfernt werden darf;
  - „Zuletzt angesehen“ und Merkliste nur mit Absicherung nach TDDDG § 25 (E2-01, E2-03);
  - Kennzeichen (F-04-4, E2-06), Zubehör (E2-02), Kaufberatung je Kategorie (E2-09);
  - Start von Bestellung und Online-Zahlung; Autoschlüssel als Ware (FA-SHOP-06);
  - Freigabe der Ab-Preise auf `/shop` und der Startseite und des neuen Platzes von „Direkt bestellen“;
  - Bestätigung der Auslegung, welche Muster übernommen werden und welche nicht.

## A-111 · Livegang 18: Shop-Umbau auf main, öffentlich geprüft (2026-12-07 07:30, Nutzer)
- Der Nutzer schrieb am 07.12. um 07:30 „Live stellen alles“. Damit sind G2 und G3 für genau diesen Schritt aufgehoben (wie A-093, A-095, A-101, A-106 und A-108).
- Umfang: der Arbeitsbranch seit main b231b0e, 13 Commits bis 6925b1b:
  - SHOP-1 (fbc7b04) und SHOP-2 (b963ecf) mit dem Shop-Umbau (A-110);
  - BP-JSON-3 (16f89fa, f7185bc) mit Runde 3 der Bildaufträge (A-109);
  - der Bericht zu Livegang 17 (4bcecd7) und acht Herzschläge.
- Nicht enthalten, weil der Inhaber freigeben muss und Voraussetzungen fehlen (wie A-093): Schaufenster aus (Bestellungen und Zahlungen), Suchmaschinen, Stripe live, Postfach (B1). Die echte Produktion mit Datenbank ist MA-23. Live gibt es weiter nichts zu kaufen, und Formulare speichern nichts. Alle Codelinien und Standardartikel sind Beispiele und öffentlich ausgeblendet.
- Vor dem Push geprüft (07:30):
  - main b231b0e ist Vorfahr von 6925b1b, also Fast-Forward.
  - Der Unterschied umfasst 319 Dateien, davon 227 Bildaufträge unter `_werkstatt/redesign-paket-2026-12/gemini-json`. Er berührt keine gesperrten Pfade (Bildeingang, Aufklärung, Arbeitsstand, Daten, .env, Schlüssel).
  - In den hinzugefügten Zeilen stehen keine Geheimnisse, Modellkennungen oder persönlichen Angaben, und kein neuer Zugriff auf Umgebungsvariablen. Die Bildaufträge verweisen mit Rohadressen auf das öffentliche Repository selbst, wie schon das Redesign-Paket.
  - Keine Migration, kein Schema, keine Änderung an package.json, Lockfile, next.config, vercel.json oder Proxy.
  - Die Prüfungen liefen grün am 07.12. um 04:33 auf b963ecf (A-110: tsc, ESLint, Unit 6982, DB 234, Build). 6925b1b ändert gegenüber b963ecf nur HERZSCHLAG.md.
- Fast-Forward main b231b0e..6925b1b um 07:31:14. Der Build bei Vercel lief grün durch, mit 208 von 208 Seiten; vorher waren es 207, neu ist `/suche/index-daten`. Die Produktion liefert seit 07:34:49 aus.
- Öffentlich geprüft, nur lesend, höchstens ein Abruf je Sekunde, Browser mit Attrappen (G5):
  - HTTP wie bei LG17:
    - robots.txt ist unverändert. 154 von 154 Seiten der Sitemap und 7 Zusatzseiten antworten mit 200, die Fehlerseite mit 404.
    - Jede Seite hat noindex im X-Robots-Tag und im Meta-Tag, den Satz zu KI-Symbolbildern und das Startskript. Es gibt keine Spur von R18.
    - Die fünf Nebendomains leiten mit 308 auf www.
    - 89 von 89 Bildadressen antworten mit 200 als AVIF (größtes 76 KB).
    - 185 Linkziele aus 94 Seiten antworten alle mit 200.
  - Der Suchindex `/suche/index-daten` antwortet mit 200, JSON und noindex. Er hat 62 Einträge (42 Leistungen, 12 Kategorien, 8 Ratgeber) mit 49 Zielen. Alle Ziele sind erreichbar, Beispiele fehlen, und der Index passt zu `/shop` und den leeren Kategorieseiten.
  - Abgleich mit der Grundlinie von LG17:
    - Die Register-IDs je Seite unterscheiden sich nur auf `/` und `/shop`, wie A-110 es vorsieht: die Formbilder K19 und K20, auf `/shop` dazu K07. Insgesamt sind es dieselben 93 IDs.
    - Das HTML jeder Seite wächst um rund 5 KB: Shop-Knopf im Kopf und Daten des Shop-Blocks im Menü (E1-09). Auf `/` kommen rund 20 KB für „Direkt bestellen“ dazu.
    - Der Browserlauf von LG17 (19 Seiten) ergibt dasselbe Bild.
    - Der Zähler „entfernte Bilder“ im Prüfskript folgt noch der Regel aus MA-71 und zählt auf sechs Seiten L03, L04 und R04. Diese Bilder sind seit F5c und F5d wieder belegt; die Regel ist veraltet.
  - Beträge auf 161 Pfaden, mit b231b0e und 6925b1b lokal mit gleichen Daten gebaut: vorher 856, jetzt 858, live 858.
    - Neu ist nur „ab 19,90 €“ von BKS PZ 88 (Preisliste A-085) auf `/` und `/shop`.
    - Lokal und live stimmen Betrag für Betrag überein.
    - Die Ab-Preise an diesen beiden Stellen stehen in A-110 noch unter „Offen beim Inhaber“.
  - Alle 60 Beispiel-Codelinien und -Artikel antworten beim Direktaufruf mit 404.
  - Browser: 34 Seiten bei 1440 und 390 px laufen ohne Konsolenfehler (außer dem gewollten 404 der Fehlerseite), ohne Fehlanfragen und ohne Überlauf. Bilder mit spätem Laden erscheinen beim Scrollen.
  - Shop-Abläufe bei 1440, 390 und 360 px:
    - Die Suche im Kopf schlägt zu „C214“ den Code-Weg vor und zu „Schlüssel“ 8 Einträge mit 34 Treffern.
    - Die leere Schublade hat Fokusfalle, Escape und Fokusrückgabe. So zeigt es die Nachmessung der Jury; die Erstmessung bei 360 px lag vor dem Animationsbild.
    - Auf `/shop` haben alle 40 Tastaturhalte einen sichtbaren Fokus.
  - Kaufweg bis zur Kasse, ohne Absenden:
    - BKS PZ 88 Einzelschließung zusammengestellt und in den Warenkorb gelegt. Die Schublade öffnet sich nicht von selbst.
    - Geöffnet zeigt sie die Anzahl im Titel, „Neu“ (nach 7 s weg), die Position, die Zwischensumme und den Pflichtzusatz.
    - Warenkorb: 29,90 € plus Versand 7,95 € = 37,85 €, darin 6,04 € USt.
    - `/kasse` lädt; abgeschickt wurde nichts.
  - Sichtbarer Fokus per Bildvergleich:
    - Jeder Halt im Bild auf `/` und `/shop` und in der Schublade zeigt einen Ring.
    - Der Notdienst-Link der Topbar ragt am Desktop 4 px über den oberen Rand. Sein Ring ist an drei Seiten sichtbar, wie vorher.
  - Server-Aktion beim Laden:
    - Die fünf geprüften Formularseiten rufen beim Laden `formularStarten` auf (signierter Startzeitpunkt für den Bot-Schutz). Die Aktion schreibt nichts und ist seit 6b15c5b unverändert.
    - Die Attrappe kennt nur die lokalen Kennungen und hat den Aufruf deshalb abgefangen: Lokal heißt die Aktion 00773133…, live 00364cee…. Zugeordnet wurde sie über das Skriptpaket der Produktion.
  - Vercel meldet seit dem Livegang weder Laufzeitfehler noch Logzeilen. Gegenprobe: Dieselbe Abfrage über drei Tage liefert Zeilen älterer Deployments.
- Befunde mit Jury (Gegenprüfung, Urteil nach Rohdaten). Die Gruppe Schublade und Vercel haben zwei Jurys unabhängig voneinander beurteilt, mit gleichem Ergebnis.
  - Kein Mangel:
    - S1 und S2 waren Messfehler der ersten Skripte, denn Playwright hält die geschlossene Schublade für sichtbar.
    - S3: Die Schublade füllt mobil die volle Breite, wie E1-08 es vorsieht.
    - V-02: Node 22.x ist festgelegt; nur die ungenutzte Projekteinstellung nennt 24.x. Die Wartung von Node 22 endet laut öffentlichem Zeitplan Ende April 2027. Den Wechsel auf 24 rechtzeitig per Denkprotokoll planen (G7).
    - V-03: die neue statische Route nach A-110.
    - V-04: Der oberste Commit ist ein Herzschlag, wie in LG16.
    - Am Desktop hat das Menü keinen Shop-Block. So legt es E1-09 fest: Knopf „Shop“ im Kopf ab 768 px, Block nur im schmalen Menü.
    - Für Zylindersysteme zeigt die Schublade kein Foto (im Browserlauf kein Bild). Laut Code steht dort eine Fach-Glyphe, wie E1-08 es vorsieht.
  - Darstellung (Jury mit Nachmessung in Produktion und in beiden Bauten):
    - LG18-01: Auf `/abus-magtec` steht im Kopf „Zylinder: ab 39,90 €“, darunter „Preise in Abstimmung, Bestellung bald möglich.“ Das ist das Soll aus B28-MAGTEC-01 und Bestand seit 9fbe4db (live seit LG10). Bei 1440 × 900 beginnen Hinweis und Pflichtzusatz 5 px unter der Bildschirmkante; ob sie mit dem Betrag zusammen sichtbar sein sollen, gehört zur Rechtsprüfung. Offen bleibt die Freigabe der 25 Magtec-Beträge (MA-68, Punkt 4).
    - LG18-06: Brotkrumen brechen mobil um, der Trenner steht dann am Zeilenanfang. 07-KOMPONENTEN § 23 erlaubt das. Bestand, pixelgleich mit b231b0e.
    - LG18-07: „Direkt bestellen“ auf `/shop` hat bei 1440 px vier Spalten und drei Kacheln. Das ist neu und so festgelegt (E1-11; R4 verbietet leere Platzhalterkarten).
    - LG18-08: Zwei Suchfelder auf `/suche` (Kopf und Seite) sind Bestand seit F2. Neu sind das Typ-Label „Kategorie“ und die Produkte an erster Stelle (A-110 P8, E1-10). Das Label stimmt, weil der Index im Schaufenster keine Artikel hat.
    - LG18-S4: `/suche?q=C214` meldet „keine Seite gefunden“. Das ist Bestand und erfüllt das Soll: Der Leerzustand bietet Anrufen und Kontakt, der Code-Vorschlag steht in den Vorschlägen des Suchfelds. Neu ist nur der Link „Anrufen“.
  - Neu mit LG18, Wortlaut zur Prüfung beim Inhaber (R10): „Preise in Abstimmung, Bestellung bald möglich“ steht jetzt auch an der Magtec-Kachel auf `/shop` und auf der Startseite. Der Wortlaut kommt aus B28-MAGTEC-01; A-059 meidet „bald“ als Zusage.
  - Bestand, nicht mit dem Livegang entstanden; Kandidaten für ein kleines Folgepaket:
    - `/kasse` zeigt im Schaufenster „Zahlungspflichtig bestellen“ ohne vorherigen Hinweis. Dass nichts gesendet wird, erfährt man erst nach dem Absenden.
    - Menü: Beim Öffnen springt der Fokus nicht ins Panel; am Desktop landen die ersten Tabs auf Kopfelementen hinter dem Panel (WCAG 2.4.11).
    - Bei offenem Menü und offener Schublade ist der Hintergrund nicht inert; es gibt nur eine Fokusfalle mit aria-modal. Diese Falle hat eine Lücke: Nach einem Klick auf eine freie Stelle im Panel liegt der Fokus auf BODY. Shift+Tab führt dann auf verdeckte Elemente, mobil auf „Anrufen“ in der Aktionsleiste, am Desktop auf „Bewegung“. Abhilfe: den übrigen Inhalt inert setzen.
    - Der Platzhalter der Suche ist mobil abgeschnitten. Vorher war es ebenso, mit einem längeren Text.
    - Bei 768 px ist das Suchfeld im Kopf wegen des Shop-Knopfs schmaler, 190 statt 246 px.
    - Leerzustand der Codeliste: „Code anfragen“ übernimmt den Code aus der Adresse nicht, obwohl die Anfrage ihn vorbelegen kann.
    - Suche: Das Feld der Ergebnisseite übernimmt den Suchbegriff nicht. Erkennt die Suche einen Schlüsselcode, könnte die Ergebnisseite den Code-Vorschlag zeigen (zu S4). Doppelte Treffer mit gleichem Titel und Ziel: „Schlüssel nach Code“ als Kategorie und als Leistung, „Customizing und Modifikation“ zweimal.
- Offen aus A-110 und weiter gültig: Sobald es echte Artikel gibt oder das Schaufenster endet, `/suche/index-daten` abrufen und mit den Daten vergleichen. Ob `revalidatePath` die statische Route erneuert, ist nicht belegt.
- Rückfall: Die Produktion aus b231b0e bleibt bei Vercel als Rollback-Kandidat; zurückgerollt wird nur auf Anweisung. Jeder weitere Push auf main braucht eine neue Anweisung.

## A-112 · Livegang 19: Die vier Bilder aus MA-71 bleiben, alles auf main (2026-12-07 10:12, Nutzer)
- Der Nutzer schrieb am 07.12. um 10:12 „Die vier Bilder bleiben drin, alles live stellen“. Damit sind G2 und G3 für genau diesen Schritt aufgehoben (wie A-093, A-095, A-101, A-106, A-108 und A-111).
- Die vier Bilder sind L03, L04, L50 und R04 aus MA-71:
  - Nach A-100 waren sie entfernt. Mit den Aufträgen aus Los J-14 sind sie neu erzeugt und wieder belegt: L04 und L50 in F5c (A-103), L03 und R04 in F5d (A-107). Live sind sie seit Livegang 16 und 17.
  - Sie bleiben, wie sie sind. Runde 3 (A-109) hat keine Aufträge für sie. Verbindlich wählt weiter der Inhaber (A-094).
  - Bildstellen: L03 im Inhalt von `/autoschluessel/marken`; L04 im Kopf von `/autoschluessel/funkschluessel` und in der Leistungskarte Funkschlüssel auf `/autoschluessel`; L50 im Kopf von `/seniorenmobile` (bewusst nicht in der Sitemap); R04 im Kopf des Ratgebers „Welche Schließanlage passt?“ und in den Ratgeber-Karten auf `/` und `/ratgeber`.
  - MA-71 hat einen Nachtrag, die Lückenanalyse der Bildaufträge einen Stand.
- Umfang: der Arbeitsbranch seit main 6925b1b, nur Werkstatt-Dateien: A-111 und STATUS (1c2d290), sechs Herzschläge und diese Entscheidung (6424355). Code, Inhalte und Bilder ändern sich nicht.
- Nicht enthalten, wie in A-111: Schaufenster aus (Bestellungen und Zahlungen), Suchmaschinen, Stripe live, Postfach (B1). Das Folgepaket aus A-111 ist ohne Anweisung nicht gebaut.
- Vor dem Push geprüft (10:17):
  - main 6925b1b ist Vorfahr von 56a7954, also Fast-Forward.
  - Der Unterschied umfasst fünf Markdown-Dateien unter `_werkstatt/` (ENTSCHEIDUNGEN, STATUS, HERZSCHLAG, MENSCHEN, Lückenanalyse) mit 101 hinzugefügten Zeilen. Keine gesperrten Pfade; in den hinzugefügten Zeilen stehen keine Geheimnisse, Modellkennungen oder persönlichen Angaben.
  - Code, Inhalte, Bilder, package.json, Lockfile und Konfiguration sind unverändert. Die Prüfungen von b963ecf (A-110) gelten weiter.
- Fast-Forward main 6925b1b..56a7954 um 10:18:53. Der Build bei Vercel lief grün; die Produktion liefert seit 10:21:50 das neue Deployment aus.
- Öffentlich geprüft, nur lesend, höchstens ein Abruf je Sekunde, Browser mit Attrappen (G5):
  - Messwerte wie in LG18:
    - 161 Seiten (154 der Sitemap und 7 Zusatzseiten) und die Fehlerseite stimmen überein: Status, noindex in Kopf und Meta, Satz zu KI-Symbolbildern, Startskript, 93 Register-IDs, Platzhalter und 858 Beträge.
    - Der Suchindex ist bytegleich, alle 60 Beispiele antworten mit 404.
    - robots.txt ist unverändert, die fünf Nebendomains leiten mit 308 auf www.
  - HTML gegen LG18:
    - 142 von 162 Seiten sind nach dem Ersetzen der Deployment-Kennung bytegleich.
    - Bei 20 Seiten unterscheiden sich nur Reihenfolge, Nummerierung und Stückelung der RSC-Nutzlast aus dem Build.
    - Markup ohne Skripte, sichtbarer Text, Skriptdateien und RSC-Zeilen sind auf allen 162 Seiten gleich.
  - Die vier Bilder sind bei 1440 und 390 px an allen sieben Stellen geladen und sichtbar, ohne Konsolenfehler und Fehlanfragen.
    - Die sechs Bildadressen antworten mit 200 als AVIF (3 bis 15 KB).
    - Die Motive entsprechen den Aufträgen.
  - Vercel meldet keine Laufzeitfehler.
  - Gegenprüfung durch zwei unabhängige Prüfer mit eigenen Methoden. Keine Aussage ist widerlegt, eine Jury war nicht nötig.
    - Gleichheit: Build und Laufzeit lesen keine der geänderten Dateien (geprüft: next.config.ts, scripts/build.mjs, vercel.json, .vercelignore, src/). Titel, Meta-Angaben, Links, JSON-LD, Bildquellen, Alt-Texte, h1 und h2 sind auf allen 162 Seiten gleich. Frische Abrufe bestätigen noindex und robots.txt.
    - Bilder: Die sieben Bildstellen sind vollständig. Das ist auch über Zuordnungstabellen, Karten-Listen, Tutorials, Menü und Suche geprüft. Die Alt-Texte entsprechen dem Register, und die Motive zeigen keine Schrift, Marken oder Namen.
  - Kleine Befunde, alle Bestand seit LG16 und LG17, ohne Handlung jetzt:
    - L50: Der Alt-Text nennt einen steckenden Zündschlüssel. Im Bild ist er nur von der Schmalseite zu sehen (weicher Mangel aus A-103).
    - L03: Der Alt-Text sagt „Wandregal“; das Bild zeigt eher ein Fächerregal auf einer Theke.
    - Beide Alt-Texte können im Folgepaket genauer werden.
  - Die Prüfregel „entfernte Bilder“ aus MA-71 entfällt mit dieser Entscheidung.

## A-113 · Runde 4: einfache, fotorealistisch geschärfte Prompt-Reihe für alle fehlenden Bilder (2026-12-07 15:41, Nutzer)
- Der Nutzer schrieb am 07.12. um 15:41: Er will eine Reihe von JSON-Prompts, die „hyperrealistisch“ sind und „sämtliche fehlenden Bilder“ erzeugen, „und weiter nichts“. Claude in Chrome soll damit durchgängig mit den Gemini-Konten arbeiten. Die Bilder kommen auf die Seite, die später online geht und zahlende Kunden gewinnen soll.
- Paket `gemini-json/runde4/` (BP-JSON-4), gebaut von `werkzeuge/runde4_paket.py`, Fassung 2:
  - `START-CHROME.md`: ein einziger Text für Claude in Chrome. Er enthält Konten, Ablauf je Zeile, Prüfen, Korrektursätze, Protokoll und die Liste mit 36 Zeilen.
  - `p/<ID>.txt`: je Zeile ein Einzeiler. Chrome öffnet ihn über die Rohadresse des Arbeitsbranchs und fügt ihn über die Zwischenablage ein.
  - Dazu `ALLE-PROMPTS.md`, `reihe.json` (Zieldatei, Alt-Text, Bildstelle, erlaubte Korrekturen) und `README.md`.
  - Einfacher als Runde 3 (A-109): nur der Browser, kein Laufwerkzeug, keine CSV, je Bildstelle ein Auftrag. Zugeordnet wird über Reihenfolge, Uhrzeit und Sichtmerkmale der Downloads wie in Betriebsart B. Die Bilder kommen als ZIP über den Eingang zu CODE, nie über GitHub (MA-74, G13).
- Auswahl, gegen Code und Register geprüft:
  - Teil 1, 17 Pflichtzeilen: alle Bild-IDs, für die live ein Platzhalter steht und die erzeugt werden dürfen. Das sind DE-H1, A04, F01, F02, K17, L08, L06, L52, L05, R10, L29, L24, L32, L36, R03, R05 und R07.
  - Teil 2, 6 Zeilen: Mobil-Köpfe 9:16 für H01 und DE-H1 bis DE-H5. Der Code zeigt sie unter 768 px (`HeroBild` mit `mobil`), und das Einlesewerkzeug kennt die Endung `-mobil`.
  - Teil 3, 13 Zeilen: geplante Bilder ohne Bildstelle, nämlich B03, L20, L27, DE-01 bis DE-08, DE-10 und DE-T1.
  - Nicht dabei sind:
    - E01 bis E08: Das sind echte Fotos des Inhabers, auch für die Platzhalter E03 und E04 (MA-72).
    - K20 und K21: live, Entscheidung bei MA-73.
    - H02 und H03 mobil: ohne Bildstelle.
    - Die Varianten b und c der Runde 3. Für Teil 1 gibt es stattdessen am Ende eine Zugabe: ein Zweitbild zur Auswahl.
- Echt wirkende Bilder ohne Reizwörter:
  - Grundlage sind die gehärteten Aufträge der Runde 3 (Fassung 2). Ihre Felder und die Familienblöcke der Stilbibel bleiben wörtlich.
  - Neu sind diese Felder:
    - `photography`: Kamera, Brennweite, Blende, ISO, Standpunkt, Fokus;
    - `true_scale`: echte Maße;
    - `light_behaviour`: wie das Licht der Familie wirkt;
    - `surface_detail`: Materialien;
    - `hands_detail`: nur bei L29, R10 und B03;
    - `authenticity`: Echtheit je Familie;
    - bei Zeichnungen `drawing_precision`.
  - Wörter wie „hyperrealistic“, „8K“ oder „masterpiece“ fehlen bewusst, weil sie in einen überzeichneten Render-Look treiben. Lichttechnik wird nie benannt, weil sie sonst im Bild erscheint (Ausschussgrund KL-6 der Runde 3). Der Generator lehnt beides in den neuen Feldern ab.
  - Zeichnungen bleiben Zeichnungen: A04 steht neben den gezeichneten Aufgaben-Kacheln, DE-01 bis DE-08 und DE-10 gehören zur Familie von DE-09.
  - Abweichung von Dokument 13, Abschnitt 3.1: Bei L05 ersetzt eine Draufsicht-Zeile die Kamerazeile der Familie, weil deren weicher Hintergrund der Draufsicht widersprach.
- Gegenprüfung wie in A-109 (Ultracode). Die Agenten laufen mit ausdrücklichem Modell: Haiku für die Prüfer, Opus für die Jury.
  - Fassung 1 (0f757dc): Sechs Prüfer haben 30 Befunde gemeldet, zu Szenen, Köpfen, Freistellern und Zeichnungen, Startblatt und Vollständigkeit. Die Jury hat 14 angepasst übernommen, 16 abgelehnt und 5 eigene ergänzt.
  - Daraus entstand Fassung 2 (36e2929). Geändert sind 13 Prompt-Dateien, und zwar nur in den neuen Feldern; die Runde-3-Felder sind laut Feldvergleich unverändert.
    - Schärfe passend zur Optik bei L08, L52 und R10. Bei R10 steht die Kamera so, dass der Schlüssel unter dem Handy sichtbar bleibt.
    - Köpfe: Der Lichtsatz verweist nicht mehr auf eine Lampe „in der Szene“. DE-H1 bekommt in beiden Fassungen eine Lichtquelle rechts außerhalb des Bildes, DE-H4 mobil nur das Statuslicht.
    - Die Zeichnungen DE-06, DE-08 und A04 sind genauer beschrieben.
    - Startblatt:
      - Einfügen über die Zwischenablage, Prüfung der Kontonummer, „Lite“ wie ein Limit.
      - Obergrenze für technische Fehler, Zugabe als eigener Durchgang.
      - Ausnahmen für Rohlinge, Freisteller und gewollte Leuchten.
    - Vom Orchestrator:
      - Die Spalte „Korrektur“ je Zeile wie in Runde 3. So bekommt der Rohling in L06 nie den Fräs-Satz und K17 nie einen Schatten.
      - In der Prüfspalte von R10 steht „Schlüssel auf dem Papier sichtbar“.
  - Abgelehnt unter anderem:
    - der Nocken am Zylinderende (beim Doppelzylinder sitzt er in der Mitte);
    - ein Kontaktschatten bei K17 (Freisteller ohne Schatten);
    - Dateinamen im Protokoll (Claude in Chrome sieht die Downloadliste nicht).

    Widerlegt ist auch der Befund zum Alt-Text von DE-T1: Das Einlesewerkzeug setzt für „leer“ ein leeres `alt`.
  - Schlussprüfung von Fassung 2 (6cf22bf):
    - Drei Prüfer haben 16 Befunde gemeldet: zu den geänderten Prompts, zu einem Trockenlauf des Startblatts in 15 Fällen und zur Konsistenz. Die Jury hat 3 übernommen und 13 abgelehnt.
    - Übernommen:
      - eine Formatregel für DE-H1 (16:9 oder 21:9) und L05 (4:3 oder 3:2);
      - zwei Zusatzsätze: Bei WEISS bleibt der Schatten unter F01 und F02, bei PERSON bleiben die Hände in R10, L29 und B03.
    - Vom Orchestrator: Bei DE-H4 mobil beleuchtet das Statuslicht den Leser nicht mehr. Der Satz widersprach dem Runde-3-Satz „Reader faces … stay blank and dark“. Die Jury hatte den Befund als wirkungslos abgelehnt; die Änderung beseitigt den wörtlichen Widerspruch ohne neues Risiko.
    - Nachgerechnet und abgelehnt unter anderem: f/11 bei L08 und L52 (der Hintergrund bleibt sichtbar weich, die Bärte bleiben scharf) und das Licht bei DE-H1 (die Quelle rechts außerhalb hält die linke Textfläche dunkel).
  - Paketprüfung: Alle 36 Zeilen sind konsistent. Prompt-Dateien, `reihe.json` und `ALLE-PROMPTS.md` sind zeichengleich, die Tabelle entspricht `reihe.json`, die Prompts sind ASCII und gültiges JSON.
  - Rohadressen: Alle 36 Prompt-Dateien antworten über raw.githubusercontent.com mit 200 und sind inhaltsgleich mit dem Paket (17:10, höchstens ein Abruf je Sekunde).
- Unverändert: Code, Inhalte, Bilder, Register und Konfiguration. Kein Livegang (G3); main ist weiter die Produktion 56a7954.
- Offen:
  - Der Lauf selbst: Der Nutzer fügt `START-CHROME.md` in Claude in Chrome ein.
  - Danach CODE: Zuordnung der Downloads, eigene Prüfung, Einlesen mit `bilder-einlesen.mjs`, Register und Bildstellen. Ein Bild geht erst nach dieser Prüfung live.
  - MA-72, MA-73 und die bindende Bildwahl des Inhabers (A-094).

## A-114 · Livegang 20, Einfrieren und Übergabe an einen neuen Chat (2026-12-07 18:18, Nutzer)
- Der Nutzer schrieb am 07.12. um 18:18: „Okay, stell alles live, friere alles ein, was du jetzt hier in diesem Chat hast. Wir hören jetzt hier auf und wir fangen einen neuen Chat an. Dafür brauche ich jetzt von dir einen Übergabe-Prompt, den du ausgeben kannst, damit ich in einem neuen Chat weitermachen kann. Mit den Aufgaben und mit der Webseite.“
- Damit sind G2 und G3 für genau diese Schritte aufgehoben (wie A-111 und A-112): Livegang 20 und ein zweiter Fast-Forward von main auf den eingefrorenen Stand. Mit dieser Entscheidung endet die Sitzung 5e517e4d.
- Livegang 20:
  - Umfang: der Arbeitsbranch seit main 56a7954 (Livegang 19), nur Werkstatt-Dateien. Das sind Runde 4 (BP-JSON-4, A-113) mit `gemini-json/runde4/` und `werkzeuge/runde4_paket.py`, die Nachträge in Lückenanalyse und README von `gemini-json`, A-113, STATUS und Herzschläge. Code, Inhalte, Bilder und Konfiguration ändern sich nicht.
  - Vor dem Push geprüft (18:20):
    - main 56a7954 ist Vorfahr von 411b2a5, also Fast-Forward.
    - Der Unterschied umfasst 46 Dateien unter `_werkstatt/` (41 neu, 5 geändert; 2825 Zeilen hinzu, 4 entfernt). Keine gesperrten Pfade; in den hinzugefügten Zeilen stehen keine Geheimnisse, Modellkennungen oder persönlichen Angaben.
    - Build und Laufzeit lesen keine dieser Dateien: `tsconfig.json` schließt `_werkstatt` aus, die Dateiverfolgung in `next.config.ts` nimmt nur `content/`, Schriften und pdfkit mit. Die Prüfungen von b963ecf (A-110) gelten weiter.
  - Fast-Forward main 56a7954..411b2a5 um 18:21:30. Der Build bei Vercel lief grün; die Produktion liefert seit 18:24 das neue Deployment aus, auf allen sechs Domains.
  - Öffentlich geprüft, nur lesend, höchstens ein Abruf je Sekunde, mit `werkzeuge/livegang/lauf.sh` gegen die Grundlinie von Livegang 19:
    - Messwerte ohne Abweichung: 161 Seiten (154 der Sitemap und 7 Zusatzseiten) und die Fehlerseite, Status, noindex in Kopf und Meta, Satz zu KI-Symbolbildern, Startskript, 93 Register-IDs und 858 Beträge auf 82 Seiten.
    - Der Suchindex ist bytegleich, alle 60 Beispiele antworten mit 404. robots.txt ist gleich, die fünf Nebendomains leiten mit 308 auf www.
    - HTML gegen Livegang 19: 148 von 162 Seiten sind nach dem Ersetzen der Deployment-Kennung bytegleich. Bei 14 Seiten unterscheiden sich nur Reihenfolge und Nummerierung der RSC-Nutzlast aus dem Build. Markup ohne Skripte, sichtbarer Text, Skriptdateien und RSC-Zeilen (als Menge) sind auf allen 162 Seiten gleich.
    - Vercel meldet keine Laufzeitfehler.
  - Gegenprüfung durch zwei unabhängige Prüfer (Haiku) mit eigenen Methoden; keine Aussage ist widerlegt.
    - Gleichheit: Vorfahr und Pfade bestätigt, Build-Konfiguration gelesen. Zwölf frische Abrufe stimmen im sichtbaren Text und in den Skriptdateien mit Livegang 19 überein, noindex steht überall in Kopf und Meta.
    - Auslieferung: Das Deployment ist READY, Ziel production, Commit 411b2a5, mit allen sechs Domains. Das Deployment von Livegang 19 (56a7954) steht als Rückfall bereit. Keine Laufzeitfehler; robots.txt, Sitemap mit 154 Adressen, Suchindex mit noindex, Nebendomains mit 308.
    - Ein Prüfer vermutete einen Verstoß gegen G13, weil Werkstatt-Dateien im öffentlichen Repo auf main liegen; die Dateien selbst hatte er nicht gelesen. Am Inhalt widerlegt: keine Angaben zu Einkauf, Provision, Verträgen, Zahlen des Inhabers oder Kunden, keine Fotos. Die Dateien lagen vorher schon auf dem öffentlichen Arbeitsbranch, und die Webseite liefert `_werkstatt/` nicht aus (404). Eine Jury war nicht nötig.
    - Hinweis ohne Handlung: /kontakt antwortet mit 404. Die Adresse kommt nur in Tests vor, keine Seite verlinkt sie.
- Einfrieren:
  - Gesichert, bisher nur im Scratchpad oder ungetrackt:
    - `werkzeuge/livegang/`: die Prüfwerkzeuge der Livegänge (`lauf.sh`, `http.mjs`, `vergleich.mjs`, `vergleich-tief.mjs`, `LIESMICH.md`);
    - `werkzeuge/workflows/`: die Workflow-Skripte dieser Sitzung als Archiv mit `LIESMICH.md`, ohne Team- und Projektkennungen;
    - `berichte/BP-JSON-4-gegenpruefung.json` und `BP-JSON-4-schlusspruefung.json`;
    - `redesign-paket-2026-12/werkzeuge/runde4_rohadressen.py`.
  - Nicht gesichert sind die Rohdaten im Scratchpad: HTML-Abzüge der Livegänge, Bildausschnitte und das Runde-4-ZIP. Sie lassen sich neu erzeugen oder gehören nach MA-74 nicht nach GitHub.
  - Lokale Zweige `fa-*` aus früheren Etappen: Alle ihre Commits sind per Patch im Repo enthalten.
  - PRUEFPUNKT ist neu geschrieben, STATUS hat eine neue Kopfzeile und einen Eintrag, HERZSCHLAG steht auf ÜBERGABE. Weckrufe sind keine offen, einen Wachhund gibt es nicht. Die abgeschaltete geplante Aufgabe „SM24 Selbstweckung (täglich)“ dieser Sitzung (vom 05.12., Zeitpunkt verstrichen) ist gelöscht (AUFTRAG 8.8).
  - Letzter Schritt: Herzschlag ÜBERGABE, Push, dann der zweite Fast-Forward von main auf genau diesen Stand. Der Unterschied enthält nur Werkstatt-Dateien. Das Ergebnis steht in der Schlussantwort an den Nutzer; die neue Sitzung prüft beim Start, dass `origin/main` gleich dem Kopf des Arbeitsbranchs ist.
- Übergabe:
  - `_werkstatt/ausbau/UEBERGABE.md` ist der Übergabe-Prompt für den neuen Chat. Er enthält den Start, die Webseite heute, die offenen Aufgaben, die Regeln, die Arbeitsweise des Nutzers, Werkzeuge, bekannte Fallen und die Statuszeile. Offene Aufgaben sind der Runde-4-Lauf, die Entscheidungen von Nutzer und Inhaber und Code nur auf Anweisung.
  - Der Nutzer bekommt ihn als Text im Chat und als Datei.
  - Gegenprüfung durch drei Prüfer (Haiku: Fakten, frischer Chat, Vollständigkeit und Sicherheit) und eine Jury (Opus). Sie meldeten 15 Befunde; die Jury hat 10 angepasst übernommen, 5 abgelehnt und 2 eigene ergänzt. Alle Belege sind nachgeprüft.
    - Übernommen:
      - die genaue Zahl der Rohbilder auf main: 316 Rohbilder, zusammen 326 Dateien mit rund 714 MB, auch in MA-74 und PRUEFPUNKT;
      - Einlesen nur über die Datenweiche, nach der Einrichtung und mit eigenem Auswahlordner, nicht aus `bilder/eingang/`; das ZIP in einen neuen Ordner im Scratchpad;
      - Hinweise zum Startritual: Der Herzschlag ÜBERGABE ist keine aktive Sitzung, E7-OPUS-01 in PLAN.json kein abgebrochenes Paket;
      - kein Wachhund trotz AUFTRAG 8.8 (A-046, MA-35), `WACHHUND.md` und MA-01 sind überholt;
      - der Zuschnitt von DE-H1 auf 8:3, die Statuszeile mit allen Feldern nach AUFTRAG 22, der Team-Kurzname in älteren Akten und MA-66 im Shop-Teil;
      - von der Jury: der Vorrang des Briefings vom 28.11. (A-085) und A-104 für Sitzungen ohne Ultracode.
    - Abgelehnt unter anderem: alte Akten von Modell- und Deployment-Kennungen zu bereinigen (sie liegen seit dem 16.11. im öffentlichen Verlauf, der nie umgeschrieben wird) und ein angeblicher Widerspruch der Push-Regeln.
    - Vom Orchestrator: keine Weckrufe, solange nur gewartet wird (wie A-041). Im Prüfwerkzeug `livegang/lauf.sh` zeigt die Zeile zu `http.mjs` jetzt dessen eigenen Rückgabewert.
- Offen: alles aus Abschnitt 3 von `UEBERGABE.md`, vor allem der Runde-4-Lauf (A-113) und MA-74.

## A-115 · Livegang 21: Bild-Commit F5e des Nutzers nachgetragen, Übergabe-Prompt nachgeführt (2026-12-08 06:31, Nutzer)
- Der Nutzer schrieb am 08.12. um 06:31: „alles live stellen und den prompt für die neue session sofort ausgeben“. Wie in A-114 hebt das G2 und G3 für genau diesen Schritt auf: Fast-Forward von main auf den nachgeführten Stand. Danach bleibt die Sitzung 5e517e4d beendet.
- Vorgefunden um 06:31:
  - main stand nicht mehr auf dem eingefrorenen Stand 678d202, sondern auf 6874dfe. Das ist ein Commit des Nutzers von 05:11, per GitHub direkt auf main: „F5e: 12 weitere generierte Bilder in _werkstatt/ausbau/bilder/eingang (gesamt 338)“. Er baut auf 678d202 auf und enthält nur zwölf Rohbilder `Gemini_Generated_Image_*.jpeg`, zusammen rund 23 MB.
  - Formate: fünf mit 2048 × 2048, drei mit 16:9 (2752 × 1536, 2720 × 1530), vier mit 4:3 (2336 × 1752, 2400 × 1792); kein Hochformat. Zu welchen Bildaufträgen sie gehören, ist offen; ein Chrome-Protokoll liegt nicht bei.
  - Vercel hat aus 6874dfe ein Produktions-Deployment gebaut: READY, alle sechs Domains, keine Laufzeitfehler seit dem 07.12. um 19:20.
  - Im Ordner `bilder/eingang/` liegen jetzt 328 Rohbilder, zusammen 338 Dateien mit rund 737 MB (MA-74 nachgeführt).
- Umgesetzt:
  - den Prompt zuerst ausgegeben, wie verlangt;
  - Grundlinie der Produktion gezogen (06:34 bis 06:38): 93 Bild-IDs, 858 Beträge auf 82 Seiten, 60 Beispiele mit 404, Fehlerseite 404 mit dem Satz zu KI-Symbolbildern, Suchindex mit noindex;
  - Arbeitsbranch per Fast-Forward auf 6874dfe;
  - `UEBERGABE.md` nachgeführt:
    - F5e als erste Lieferung in Abschnitt 3A, samt der Frage an den Nutzer, ob die Bilder nach bestandener Prüfung ohne weitere Rückfrage live gehen;
    - ein Startschritt für den Fall, dass main weiter ist als der Branch;
    - die Warnung, das Einlesewerkzeug nie ohne `--eingang` aufzurufen, weil sein Standardordner `bilder/eingang/` ist;
    - die neuen Zahlen zu MA-74 und die nächste Nummer A-116;
  - PRUEFPUNKT, MA-74 und Herzschlag nachgeführt;
  - Fast-Forward von main auf diesen Stand (Livegang 21, nur Werkstatt-Dateien).
- Die Bilder F5e sind damit nicht auf der Webseite. Zuordnung, Prüfung und Einlesen macht die neue Sitzung (`UEBERGABE.md` 3A).
- Fast-Forward main 6874dfe..3cf5c9f um 06:41:07. Vercel baute daraus ein Produktions-Deployment: READY um 06:44:24, alle sechs Domains, kein Alias-Fehler. Die Startseite liefert es seit 06:44:43 aus.
- Öffentlich geprüft, nur lesend, höchstens ein Abruf je Sekunde, mit `werkzeuge/livegang/lauf.sh` gegen die Grundlinie von 06:34:
  - 161 Seiten und Fehlerseite: keine Abweichung der Messwerte (noindex in Kopf und Meta, Satz zu KI-Symbolbildern, 93 Bild-IDs, 858 Beträge auf 82 Seiten, 60 Beispiele mit 404);
  - HTML nach dem Ersetzen der Deployment-Kennung auf 148 von 162 Seiten bytegleich. Auf allen 162 sind Markup ohne Skripte, sichtbarer Text, Skriptdateien und RSC-Zeilen gleich; es unterscheidet sich nur die Reihenfolge der RSC-Nutzlast;
  - Suchindex mit noindex und gleicher Größe, robots.txt gleich, die fünf Nebendomains leiten mit 308 auf www;
  - keine Laufzeitfehler seit 05:00.
- Gegenprüfung (Ultracode, A-109), je zwei Prüfer mit Haiku:
  - Übergabe-Prompt und Akten: alle sechs Behauptungen zu F5e, den Zahlen, dem Einlesewerkzeug und den Nummern bestätigt.
    - Übernommen: Das Einlesewerkzeug schneidet auf das Master-Maß zu und vergrößert nie; beim Kopfbild warnt es erst unter 1920 px. `UEBERGABE.md` 3A Schritt 2 und PRUEFPUNKT nennen jetzt die Verluste je Format. Von F5e haben nur die drei 16:9-Bilder die volle Kopfbildbreite von 2560 px.
    - Die übrigen Befunde (Prüfergebnis hier, STATUS, Wortlaut des Herzschlags) sind mit diesem Nachtrag erledigt.
  - Produktion und Vercel: alle prüfbaren Behauptungen bestätigt.
    - Bestätigt: Deployment READY mit Ziel production und Commit 3cf5c9f, alle sechs Domains ohne Alias-Fehler; das Deployment von 6874dfe ist Rückfallkandidat; keine Laufzeitfehler; zwölf eigene Stichproben mit gleichem sichtbarem Text (acht davon bytegleich), überall noindex und der Satz zu KI-Symbolbildern; sitemap.xml mit 154 Einträgen; die fünf Nebendomains mit 308.
    - Widerlegt: der als „hoch“ gemeldete Befund, noindex auf der Produktion sei im Code nicht vorgesehen. `src/lib/umgebung.ts` sperrt die Indexierung im Schaufenster mit Absicht: Eine Seite, die keine Bestellung annimmt, zählt wie eine Vorschau (`istSichtpruefung`, A-042, A-087). Aufheben nur mit dem Inhaber (MA-23, MA-64).
    - Ohne Folgen: Die Behauptung nannte den Zwischencommit 11427a6 nicht (er ändert nur dieselben Akten); das lokale main im Container ist veraltet, maßgeblich ist origin/main. Die zwölf Rohbilder im öffentlichen Repo sind MA-74.
  - Die Skripte beider Gegenprüfungen liegen in `werkzeuge/workflows/` (`lg21-uebergabe-gegenpruefung.js`, `lg21-gegenpruefung.js`).
- Danach zieht ein zweiter Fast-Forward main auf den Stand mit diesen Akten (nur Werkstatt-Dateien), wie in A-114.
- Offen: alles aus Abschnitt 3 von `UEBERGABE.md`, zuerst F5e.

## A-116 · F5e: elf Bilder der Runde 4 an ihren Stellen, fünf Zeichnungen eingebunden, Livegang 22 (2026-12-08 07:10, Nutzer und Orchestrator)
- Anlass: Der Nutzer hat in einem neuen Chat (Sitzung auf Branch `claude/lucid-maxwell-yjlzn0`) den Auftrag „Neue Bilder integrieren & Seite mit Motion (M0–M7) lebendig live machen (Rapid Prototyping)“ erneut gegeben, zusammen mit dem Übergabe-Prompt, und ausdrücklich „Committe und pushe den fertigen Stand direkt auf main“ geschrieben. Damit sind G2 und G3 für genau diesen Schritt aufgehoben (wie A-108). Arbeitsweise nach A-104: keine Jury, keine Varianten; Skriptprüfungen bleiben (G8).
- Vorgefunden: Die im Auftrag genannten F5d-IDs (A03, A05, A06, DE-09, DE-H2 bis DE-H5, K04, K05, K11, L*, R*) sind seit A-107 eingelesen, gebunden und seit Livegang 17 live; das Motion-Paket M0 bis M7 ist gebaut (A-105) und mit diesen Bildern verzahnt (A-107). Neu waren nur die zwölf Bilder F5e (Commit 6874dfe). Die Rückfrage aus `UEBERGABE.md` 3A ist durch den Auftrag selbst beantwortet: einlesen und live stellen.
- Zuordnung nach Bildinhalt gegen `gemini-json/runde4/reihe.json` (Titel, Seitenverhältnis, Prompt): DE-01 (Umschlag), DE-03 (Versandkarton), DE-05 (Sicherungskarte mit Zylinder), DE-07 (Drahtkorb), DE-10 (Ausweiskarte unter zwei Schlüsseln), L06 (Kopierfräse), L08 (Kopie neben Original), L24 (Klinik-Doppeltür mit Wandleser), L29 (Zylindertausch), L52 (Klappschlüssel alt und neu), R07 (Wohnungstür von innen). Für R07 lagen zwei Fassungen vor; gewählt ist die ganze Tür im Dreiviertelblick (`97fsfd…`), die Nahaufnahme `hep1s2…` bleibt im Eingang. Im Zoom ohne Befund: keine Tastensymbole auf den Funkschlüsseln (L08, L52), Drücker der Doppeltür gespiegelt (L24), Stulpschraube auf Zylinderhöhe (L29), Drücker zur Bandseite (R07).
- Einlesen mit `bilder-einlesen.mjs --eingang _werkstatt/ausbau/bilder/arbeit/runde4/eingang-auswahl` (zuordnung.csv, erst `--trocken`, dann mit `--als-root` wegen der Rechte am Register): elf WebP-Master, Register mit 116 Einträgen. Alt-Text L29 berichtigt („im Treppenhaus“ ist nicht im Bild, R4), in `auftraege.csv` und im Register. BILDRECHTE.md und BILDPROMPTS.md je ID mit SHA-256 des Originals.
- Bildstellen: L06, L08, L24, L29, L52 und R07 standen schon im Code (Köpfe, Objektseite Klinik, Ratgeber) und greifen jetzt. Die Zeichnungen hatten keine Stelle (Runde 4, Teil 3); eingebunden über den neuen Baustein `KleineZeichnung` (nur mit Bild im Register, sonst bleibt die Stelle wie bisher):
  - DE-07 im Leerzustand der Warenkorbseite (statt der gezeichneten Zylinder-Grafik) und der Warenkorb-Schublade;
  - DE-10 in den Kästen „Berechtigung nachweisen“ auf `/` und `/autoschluessel`, DE-05 im Kasten „Sicherungskarte als Nachweis“ auf `/schluessel-einschicken` und neben dem Hinweis auf `/schluessel-nach-code` (neue Eigenschaft `bildId` am Hinweiskasten „nachweis“, ab 640 px; R13-Text unverändert);
  - DE-01 und DE-03 unter dem Ablauf „Von Ihrer Sendung zurück zu Ihnen“ auf `/schluessel-einschicken`, mit gestaffelter Einblendung (`Reveal`).
  - Die Regel „Register bleibt aus Client-Bausteinen“ schlug zuerst an; die Client-Dateien rufen das Register jetzt nicht mehr selbst auf (keine Prüfung gelockert, G8).
- Motion: keine Lücke gegenüber 00-MASTERPLAN und den Prompts M0 bis M7 gefunden; neue Bilder in bestehenden Stellen erben Iris, Clip-Einblendung und Hub. Design, OKLCH-Farben, Schriften, Preise, Rechtstexte und Bewegungsschalter unverändert. Logo-Pakete wie in A-107: nicht eingebaut (G9).
- Prüfung vor dem Push: Typprüfung, Lint, Unit 414 Dateien mit 7042 Tests (einer bedingt übersprungen), Build mit 208 Seiten grün. Browser lokal am Produktionsbuild (Attrappen, G5) bei 1440 × 900 und 390 × 844 auf 16 Seiten, darunter `/`, `/autoschluessel`, `/schliessanlagen`, `/elektronische-zutrittsloesungen`, `/artikel`, `/gleichschliessende-zylinder/konfigurator` und die Fehlerseite: kein Überlauf, keine Laufzeitfehler, keine Einblendung bleibt hängen; einzige Konsolenmeldung ist der gewollte Status 404 der Fehlerseite. Alle elf neuen Bilder sind an ihren Stellen geladen; DE-05 und DE-10 in den Nachweis-Kästen sind unter 640 px gewollt ausgeblendet.
- Livegang 22: Branch und main per Fast-Forward 2e78f6c..043fc9a; vorher main (Nachträge A-115 der Sitzung 5e517e4d, nur Werkstatt-Dateien) ohne Force zusammengeführt. Seit 07:14:55 liefert www.schluesselmacher24.de L52 aus. Öffentliche Sichtprobe mit demselben Skript wie lokal: 32 Aufrufe auf 16 Seiten bei 1440 und 390 px, kein Überlauf, keine Laufzeitfehler, alle neuen Bilder geladen (DE-05 und DE-10 unter 640 px gewollt ausgeblendet), einzige Konsolenmeldung der gewollte Status 404 der Fehlerseite.
- Offen: DE-H1, H01 und die Mobil-Köpfe (nicht geliefert), DE-02, DE-04, DE-06, DE-08, DE-T1, B03, L20, L27 und die übrigen Teil-1-Aufträge der Runde 4; MA-74; bindende Bildwahl des Inhabers.

## A-117 · Payload 3.92.1 → 3.94.2 übernommen (Sicherheit und Minor), Livegang 23 (2026-12-08 12:40, Nutzer und Orchestrator)
- Anlass: Auftrag des Nutzers „Stell komplett alles live.“ Die Inventur aller offenen Branches ergab: Übernommen wird nur der Dependabot-Commit 7cd62a2e (Payload-Gruppe, acht Pakete auf 3.94.2, nur package.json und package-lock.json). Die übrigen Zweige bleiben draußen: Major-Sprünge ohne Kriterium (G7), überholte Arbeitsstände und Rettungszweige.
- Grund: Die Versionshinweise des Herstellers zu 3.93.0 und 3.94.2 tragen „Contains vital security updates“; npm audit kennt diese Meldungen nicht (Produktionsbaum vorher und nachher gleich: dompurify, esbuild, happy-dom, ws über gepinnte Abhängigkeiten, siehe A-021). GHSA-Nummern stehen hier nicht, weil sie in dieser Sitzung nicht über die Datenbank nachprüfbar waren (GitHub-API auf das Repository begrenzt, R4).
- Weg: `git cherry-pick -n 7cd62a2e`, eigener Commit mit Paketkennung (G2). payload, @payloadcms/translations und @payloadcms/ui bleiben in package.json bei ^3.92.1, der Lock löst alle acht auf 3.94.2 auf; keine weitere Lock-Änderung.
- Prüfung: npm ci (852 Pakete), Build Schaufenster Exit 0, Typprüfung, ESLint, Unit 415 Dateien mit 7057 Tests (einer bedingt übersprungen), DB-Tests 40 Dateien mit 234 Tests grün.
- Keine Migration (G6). Die in der Inventur gefundene Abweichung der Fremdschlüsselnamen (FK-Drift) zwischen Schema und Migrationen bleibt ein Vermerk für den nächsten Datenbanklauf; die Produktion läuft ohnehin als Schaufenster ohne Datenbank (A-087).
- A-021 bleibt offen: Wiedervorlage bei jedem Payload-Patch, jetzt für 3.94.2 erledigt, nicht geschlossen.
- Umkehrprobe: Rückbau ist ein Ein-Commit-Revert von package.json und Lockfile.

## A-118 · Scrollen ohne Rücksprung und Direktkauf auf allen passenden Seiten (2026-12-08 12:40, Nutzer und Orchestrator)
- Auftrag des Nutzers: „sehr buggy, vor allem auch die Scroll-Animation oder auch wenn man nach rechts scrollen will, dann springt das immer wieder zurück. Sorge dafür, dass alles flüssig und sanft und weich läuft.“ Dazu: alle kaufbaren Artikel auf den Seiten zeigen, wo sie hingehören, mit Direktkauf.
- Befund Querleisten: Einrasten (`snap-mandatory`) zog jede Geste unter halbem Kartenabstand auf die alte Karte zurück. Messung 390 × 844 mit echter Touch-Eingabe auf 13 Seiten, 15 Leisten: vorher 73 von 150 Gesten mit Rücksprung (bis 142 px), nachher 0 von 150.
- Umbau Scrollen:
  - Querleisten ohne Einrasten, dafür `overscroll-x-contain` (Wischleiste und zehn weitere Leisten); Abweichung von Doc 07 §18 und 11-MOBIL §8 (Einrasten) bewusst, KERN.md nachgeführt.
  - Karten in Querleisten mobil ohne Hub und Skalierung beim Einblenden.
  - Kopfleiste: Schwelle nach oben 32 px, Bezugspunkt folgt dem Wendepunkt, Seitenende geklemmt; die Probe „Zögern und Nachkorrigieren“ auf `/` zeigt 0 statt 8 Wechsel.
  - Einblenden ab dem ersten sichtbaren Pixel (Schwelle 0); Bildvorhang über `scaleY` statt Clip-Pfad; verschachtelte Einblendungen nicht doppelt; Iris wartet wie Titel.
  - Dauerschleifen im Startbild und die Lesefortschrittslinie über CSS (Scroll-Timeline), wo der Browser es kann; sonst wie bisher.
  - Sanfte Sprünge zu Ankern nur bei Bewegung „an“; Seitenwechsel bleiben sofort (`data-scroll-behavior="smooth"`).
  - Bewegungsschalter „ruhig“, Design, Farben, Schriften unverändert.
- Umbau Kauf:
  - Neuer Baustein „Direkt bestellen“ mit Karten für BKS PZ 88 Einzel- und Sperrschließung, BKS mit Not- und Gefahrenfunktion, gleichschließende Zylinder und Schließplan. Preise nur aus dem Bestand („ab“ nur aus Preisen ohne den Haken „Preis nicht bestätigt“, MA-49 bleibt offen; sonst keine Karte), immer mit Preishinweis (R9, G9).
  - Eingebunden auf `/tuer-und-schliesstechnik` und fünf Unterseiten, zwei Seiten Sicherheitstechnik, `/schliessanlagen`, vier Ratgebern, drei Tutorials, `/artikel` und zwei Artikelkategorien (nur solange dort keine Artikel stehen), im Warenkorb als weitere Wege; Startseite und `/shop` zeigen den Ab-Preis der gleichschließenden Zylinder; die Suche findet die Konfiguratoren.
  - Gepflegte Artikel einer passenden Kategorie (bis zu vier) erscheinen auf den Leistungsseiten.
  - Die Schnappschussprüfung der Preise für `/shop` zeigt jetzt 19,90 € und 29,00 €: beides bestehende Ab-Preise, kein neuer Preis.
- Prüfung: Typprüfung, ESLint, Unit 7057, DB 234, Build grün; Browser lokal bei 390 und 1440 px auf sechs Seiten: kein Überlauf, keine Laufzeitfehler, alle Kaufkarten führen in Konfiguratoren.
- Nachbesserung nach unabhängiger Durchsicht (fünf Blickwinkel, jeder Befund von einem Skeptiker gegengeprüft; 16 gemeldet, 7 bestätigt, 9 widerlegt), Livegang 23b:
  - Tutorial „Not- und Gefahrenfunktion“: Die GZ-Karte zeigte den Halbzylinder-Preis (29,00 €); jetzt eigene Karte „Gleichschließende Zylinder mit Gefahrenfunktion“ mit Bauform und Funktionsaufpreis (ab 51,00 €, R9).
  - Karte „Schließplan selbst anlegen“ entfällt, sobald der Katalog Hersteller führt, weil der Planer dann nur ein Angebot macht.
  - Artikel ohne Kategorie zählen im Abschnitt der ersten Artikel-Kategorie mit, wie in deren Liste unter /artikel.
  - Ratgeber: Die Lesezeitleiste misst wieder nur Text und nächsten Schritt, nicht den Kaufblock.
  - Flächen wechseln wieder lückenlos (Dokument 09, Abschnitt 2.2) auf `/tuer-und-schliesstechnik`, deren Unterseiten, `/sicherheitstechnik/[slug]` und `/schliessanlagen`, je nachdem, welche neuen Abschnitte erscheinen (`wechselndeFlaechen`).
  - Querleisten mobil ohne gestaffelten Verzug: Karten erscheinen beim Wischen sofort.
  - `sm24-pop` in SVG blendet nur ein (Grund: SVG-Layout je Bild beim Scrollen); in globals.css, README und KERN vermerkt.
  - Widerlegt unter anderem: Ab-Preis 29,00 € sei unbestätigt (er steht ohne Haken seit jeher auf der GZ-Seite und im Konfigurator, MA-49 unverändert); Inhalte blieben bis zum Hydrieren unsichtbar (Bauweise seit M2, nicht neu).
  - Prüfung: Typprüfung, ESLint, Unit 7062, Build grün; Browser lokal bei 390 und 1440 px auf sieben Seiten ohne Überlauf, Laufzeitfehler oder gleiche Nachbarflächen.
- Offen für den Inhaber (G9): Hinweis von ABUS-Seiten auf BKS; Vorauswahl „Keine Vorgabe“ im GZ-Konfigurator; Versandklasse in der Artikelliste; BKS-Doppelzylinder 39,00 € im GZ-Katalog gegenüber 29,90 € bei PZ 88. Echter Verkauf bleibt bis Datenbank, Stripe und Freigabe aus (A-087, A-093).

## A-119 · Fahrzeugkatalog überall, Direktkauf-Lücken geschlossen, Bildpaket Runde 5 (2026-12-08 18:53, Nutzer und Orchestrator)
- Auftrag des Nutzers: „Erstelle die nächste Ladung an Bildern, die du brauchst, um die bestehenden Platzhalter zu ersetzen … sorge bitte dafür, dass man jeden Artikel, den wir verkaufen wollen, auch direkt kaufen kann … dass man wirklich jedes einzelne Modell immer sieht … überall … per Suche oder auch per Dropdown-Menüs … damit der Chef nicht unnötig raten muss.“ Rapid Prototyping, vier Trupps mit getrennten Dateien, danach Gesamtprüfung durch den Orchestrator.
- Fahrzeugwähler überall (Trupp Wähler):
  - Ein gemeinsamer Baustein `FahrzeugWaehler` (`src/components/fahrzeug-auswahl/fahrzeug-waehler.tsx`) für Pkw und Krafträder mit Suche („Alle N Treffer zeigen“, bis 200), Listen Marke → Modell → Generation (Wikidata) → Motorisierung mit Typschlüssel (nur Pkw) und dem festen Ausweg „Nicht in der Liste, selbst eintragen“ (G-15); reine Funktionen in `src/lib/fahrzeuge/angabe.ts`.
  - Eingebaut in Motorrad- und Rolleranfrage, „Fahrzeug nicht gefunden“, Gehäuse-Anfrage, Einsenden eines mechanischen Autoschlüssels (freiwillig, FZ-08), „Mein Fahrzeug“ in Teile und Customizing (immer sichtbar; ohne passende Teile weiter in die Gehäuse-Anfrage).
  - Vorbelegung `?reihe=<Kennung>` im Assistenten, in Motorrad-, Roller- und „nicht gefunden“-Anfrage (Server, FZ-30) und in der Gehäuse-Anfrage (Client nach dem Katalogabruf); ungültige Kennungen werden übergangen.
  - Nutzlast und Zusammenfassung tragen `fahrzeugreihe` bzw. `nichtInDerListe` und die Zeile „Fahrzeugliste“; damit stehen Reihe, Generation und Motorisierung in Vorgang, PDF, Mail und Admin, und der Betrieb muss nicht raten.
  - Suche: Handelsnamen aus KBA FZ 2.2 als Suchwörter (nur neue Wörter, höchstens 40 je Reihe): „Golf Variant“, „Octavia Combi“, „A4 Avant“ treffen zuerst. Untermarken (Cupra unter SEAT u. a.) zeigen die Reihen der Stammmarke als eigene Gruppe mit Hinweis. Ohne guten Pkw-Treffer verweist die Suche auf passende Krafträder („Vespa“). `KATALOG_QUELLE` nennt FZ 10.
  - Reihen ohne gepflegtes Modell bieten Baujahre vom frühesten Generationsbeginn (sonst ab 1950) bis heute; gepflegte Modelle bekommen für ältere Baujahre keinen Preis, sondern einen Verweis in die Anfrage ohne Online-Preis (G9, FZ-24 b bewusst nicht im Preisweg).
- Fahrzeugübersicht und Suche (Trupp Übersicht):
  - Neuer Baustein `FahrzeugUebersicht` als „Autoschlüssel-Finder“ auf `/autoschluessel/marken` (1.077 Pkw-Reihen, 87 Marken) und „Motorrad oder Roller nachschlagen“ auf `/motorradschluessel` (1.910 Krafträder, 57 Hersteller), Anker `#fahrzeug-finder`; `/roller-und-kleinstfahrzeuge` verweist dorthin. Je Reihe: zugelassener Bestand (KBA FZ 12/FZ 2), Generationen (Wikidata, 206 Reihen), Motorisierungen mit Typschlüssel und Filter (KBA FZ 2.2, 969 Reihen, je Reihe nachgeladen) und eine vorbelegte Übergabe in den passenden Weg.
  - Die 12 Markenseiten zeigen „Alle Modellreihen von …“, Modellseiten die Generationen. Ohne Inhaberfoto entfällt der leere Bildrahmen (E08).
  - Seitensuche mit Bereich „Fahrzeuge“: Marken- und Modellseiten im Index, Katalogreihen erst ab zwei Zeichen nachgeladen (im Feld höchstens 4, auf `/suche` alle); nur genau treffende Wörter, damit „Tür“ keine Fahrzeuge vorschlägt.
  - Informationsgewinn-Probe (R3) bestanden; keine Seite je Reihe (R2), keine Strukturdaten oder Sitemap-Einträge (R8), Filterzustand nur im Browser, Katalog nie mit der Seite (A-047), Listen in Schritten zu 60 Reihen (INP).
- Direktkauf (Trupp Kauf):
  - Neue Kaufabschnitte: `/sicherheitstechnik` (gleichschließende Zylinder mit Ziehschutz), Ratgeber „mechanisch oder elektronisch“ (BKS Sperrschließung und GZ). Schließplan ohne Betrag auf `/warenkorb`, `/shop`, Startseite und in der Abgrenzung von `/gleichschliessende-zylinder`.
  - Menü „Sperrschließungen/Zylinder“ mit zweiter Spalte „Direkt bestellen“ (BKS PZ 88, Schließplan), geladen im Layout über `ladeMenueKaufwege()`; ohne Daten bleibt das Menü wie bisher.
  - Leerer Warenkorb zeigt BKS PZ 88 (nur mit freigegebenen Preisen); Profilzylinder-Leistungsseite zeigt veröffentlichte Zubehörartikel.
  - Schaufenster (A-087): Warenkorb und Kasse sagen vor dem Absenden ehrlich, dass die Website noch keine Bestellungen annimmt, mit Telefon, E-Mail und Kontaktseite; der widersprüchliche Satz „Sie können trotzdem bestellen“ entfällt dort. Zahl- und Absendeverhalten unverändert (G9).
  - Bilder: K19/K20 als Symbolbild für BKS- und ABUS-Positionen und Systemseiten statt leerer E03/E04-Rahmen, K01 für die Code-Karte; ein Foto über die Bildstelle hat Vorrang.
  - Keine neuen Beträge (G9, R9); der Preis-Schnappschuss bleibt unverändert.
- Bildpaket Runde 5 (Trupp Bilder): `_werkstatt/redesign-paket-2026-12/gemini-json/runde5/` mit README, START-CHROME, UEBERSICHT, `reihe.json` und 28 Einzeilern (24 offene Runde-4-Prompts byte-gleich übernommen, neu L55a bis L58a für die Zutritt-Objektseiten, in `auftraege.csv` angehängt); Werkzeug `werkzeuge/runde5_paket.py` (`--katalog`, `--pruefen`, `--selbsttest`). Bewusst nicht beauftragt: H04 bis H10 (A-092-33), E01 bis E08 und alle Inhaberfotos (R4, R7, R12), DE-06 als Ersatz der Messfigur (A-092-41), K20/K21 (MA-73). Codepunkte für DE-02, DE-04, DE-08, B03, K17, L05 und L55 bis L58 folgen nach dem Einlesen.
- QUELLEN.md: Zahlen nachgeführt (15.358 Motorisierungen in 969 Reihen; 592 Generationen in 206 Reihen; Handelsnamen als Suchwörter).
- Prüfung: Typprüfung, ESLint, Unit 7.226 (431 Dateien), DB 234, Produktions-Build grün. Browser lokal bei 390 und 1440 px auf 24 Seiten: kein Überlauf, keine Laufzeitfehler, keine kaputten Bilder; gleiche Nachbarflächen nur dort, wo sie schon live bestehen (`/`, Modellseite Golf, `/shop`). Abläufe: Pkw-Finder (87 Marken, Mercedes-Benz 80 Reihen mit „Weitere zeigen“), Kraftrad-Finder (57 Hersteller, „Yamaha MT-07“), Motorrad-Anfrage mit `?reihe=` vorbelegt, Assistent „Golf Variant“ und „Vespa“, Gehäuse-Anfrage „Gewählt: Volkswagen Golf“, Menü mit BKS PZ 88, Seitensuche „honda cb“ mit Fahrzeugen.
- Offen:
  - Pflichtläufe P-02 und P-06 im Browser mit Datenbank (die Läufe sind verschärft: `?reihe=`, Ausweg, Zeile „Fahrzeugliste“ im Admin); live nimmt die Seite ohnehin keine Anfragen an (A-087).
  - Fünf Kraftrad-Reihen heißen laut KBA „N/A“ oder „N.A.“ (Betamotor, NIU, Piaggio, Sanyang, Taiwan Golden Bee); sie bleiben sichtbar, weil vier davon belegte Handelsnamen für die Suche tragen.
  - Kurzformen ohne Beleg in FZ 2.2 („3er Touring“, „C-Klasse T-Modell“, „ID3“) treffen nicht; nötig wäre eine belegte Aliasquelle (R4). Pick-ups und Leichtfahrzeuge ohne Daten.
  - Für den Inhaber (G9): Codelinien- und Artikelbilder, echte Produktfotos, Preise der ABUS-Zylinder, Bestätigung der GZ-Preise (MA-49), echter Verkauf erst mit Datenbank, Stripe und Freigabe (A-087, A-093).

## A-120 · Shop: alles Bestellbare sichtbar und kaufbar, Artikelliste des Inhabers in einem Schritt (2026-12-08 20:40, Nutzer und Orchestrator)
- Auftrag des Nutzers: „Aber im Shop sind voll wenig Artikel mit drin … wenn ich auf die Artikel gehe, sehe ich nur 3 Artikel, die ich kaufen kann. Alle Artikel, die wir anbieten, sollen auch gekauft werden können.“ Dazu dauerhaft: „bitte immer alles live stellen“ (Fast-Forward auf main nach grüner Prüfung).
- Erhebung: Mit Preis des Inhabers bestellbar sind heute nur die Zylinderwege (BKS PZ 88 Einzel, Sperr und mit Gefahrenfunktion; gleichschließende Zylinder mit und ohne Gefahrenfunktion; Schließplan ohne Betrag). Standardartikel gibt es keine (MA-47, MA-67), die Codelinien sind Vorführdaten (MA-06, MA-34), ABUS Magtec steht auf `preiseBestaetigt: false` (G9). Nichts erfunden (R4, R9); die Produktion bleibt Schaufenster ohne Datenbank (A-087).
- Direktkauf:
  - `/artikel` zeigt alle sechs bestellbaren Wege als Karten mit Ab-Preis und Pflichtzusatz, ABUS Magtec getrennt unter „Bald bestellbar“ mit „Preise in Abstimmung, Bestellung bald möglich.“ (`ProduktKarte` mit `preisErsatz`, nie zusammen mit einem Betrag). Ohne Artikel stehen die Karten oben, der Kasten darunter heißt „Weiteres Zubehör fragen Sie bei uns an.“
  - Eine Zuordnung nach Kennung für alle Stellen: `KAUFWEGE_JE_KATEGORIE` in `zylinder-kauf-abschnitt.tsx` (Schließtechnik und Zubehör: alle Zylinderwege; Sicherheitsbeschläge: Konfigurator mit wählbarem Ziehschutz; Panik, Garnituren und Zutritt: nichts, fachlich begründet). `ladeKategorieKauf` lädt mit Fehlerfang (eine Seite mit echten Artikeln bricht nie an den Zylindern), `zeigtKategorieKauf` entscheidet gleich für `/artikel`, `/shop`, Menü und Kategorieseiten. Menü und `/shop` führen „Schließtechnik und Zubehör“ ohne Artikel einheitlich nach `/artikel#sofort`.
  - `/shop` „Sofort bestellbar“ mit fünf Zylinderkarten; `/schliessanlagen` zusätzlich ABUS Magtec gleichschließend unter „Bald bestellbar“; `/tuer-und-schliesstechnik` mit Gefahrenfunktion (die Seite nennt sie selbst); Leistungsseite Profilzylinder und Spezialzylinder mit allen sechs Wegen; `/gleichschliessende-zylinder` nennt bei ABUS Magtec den Satz „Preise in Abstimmung“ wie Shop und Systemseite.
  - `hinweisOhneArtikel`: Steht im Backend der Standardsatz „Produkte folgen“ als Hinweis, gilt er nicht als eigener Hinweis und widerspricht den Karten nicht; ein eigener Hinweis der Inhaberin geht vor.
  - Preis-Schnappschuss: `/shop` zeigt zusätzlich 19,90 €, 34,90 € und 51,00 € aus den vorhandenen Daten (keine neuen Beträge, G9).
- Artikelliste des Inhabers (MA-67): Vorlage `_werkstatt/ausbau/erhebung/boegen/ARTIKEL-vorlage.csv` und `scripts/artikel-import.mjs` (prüfen, Entwurf nach `_werkstatt/ausbau/daten/`, erst mit `--oeffentlich` nach Freigabe in `content/standard-articles.json`; Varianten mit eigenem Preis). Beispielzeilen nur, wenn Name und Hersteller mit „Beispiel“ beginnen; Reste der Vorlage in einer echten Zeile oder eine gemischte Gruppe brechen ab. Ohne lieferbare Variante steht der Artikel nicht als lieferbar. Ersetzt der Lauf Artikel, sagt er, dass eine bestehende Datenbank das nicht erreicht. `scripts/sortiment-import.mjs` kennt `--oeffentlich` ebenso. Anleitung `docs/betrieb/shop-pflegen.md` Abschnitt 11, Hinweis in `erhebung/boegen/LIESMICH.md`, MA-67 nachgeführt.
- Durchsicht (Workflow, Befunde behoben): Absturzgefahr durch Ladefehler, Bindung an die erste Kategorie statt an ihre Kennung, abweichende Ziele von Menü und `/shop`, Beschreibung gegen Seite (Magtec), Standardhinweis überdeckte den Zylinderhinweis, Leerkasten über den Karten, lockere Beispielerkennung, Verfügbarkeit bei Varianten, fehlender Hinweis zum Seed.
- Prüfung: Typprüfung, ESLint, Unit 7.291 (433 Dateien), DB 234, Produktions-Build grün. Browser lokal bei 390 und 1440 px auf 9 Seiten: kein Überlauf, keine Laufzeitfehler; Kartenzahl `/artikel` 6 + 2 bald, `/shop` 5, Sicherheitsbeschläge 1 vor dem Kasten, Profilzylinder 6, Panikschlösser keine. Gleiche Nachbarflächen nur auf `/shop` (wie live) und `/artikel` (Karten und Kasten auf einer weißen Fläche).
- Für echten Verkauf (nur Nutzer und Inhaber, G3, G4): Datenbank (Supabase Frankfurt oder Neon), Stripe, Resend und die Werte in Vercel (docs/LIVEGANG.md, MA-23, MA-64); danach schaltet der Orchestrator das Schaufenster ab. Vom Inhaber: Artikelliste mit Fotos, eBay-Export der Codelinien (MA-06, MA-34), Freigabe der ABUS-Preise, Bestätigung der GZ-Preise (MA-49), Gehäusepreise.
- Livegang 25 (2026-12-08 20:44): main per Fast-Forward auf cf599b15 (dauerhafte Anweisung „bitte immer alles live stellen“). Öffentlich geprüft auf www.schluesselmacher24.de bei 390 und 1440 px: `/artikel` 6 bestellbare Karten und 2 „Bald bestellbar“, `/shop` 5, Sicherheitsbeschläge 1 vor dem Kasten, Profilzylinder 6, Panikschlösser keine; Menü „Schließtechnik und Zubehör“ nach `/artikel#sofort`; alle Ziele der Kaufkarten antworten mit 200; kein Überlauf, keine Laufzeitfehler, keine kaputten Bilder.

## A-121 · Alle Artikel kaufbar: ABUS Magtec.1500 freigegeben, Vorführartikel bleiben weg, vorhandene Bilder eingebaut (2026-12-09 08:20, Nutzer und Orchestrator)
- Auftrag des Nutzers (09.12.): „Sorge dafür, dass alle Artikel mit implementiert sind und sorge auch dafür, dass diese direkt live gestellt werden. Heißt, dass diese direkt kaufready sind. … Such dir alle Artikel aus dem GitHub-Repo, aus den vorherigen Versionen und auch aus den Dokumenten … Und integriere auch alle Bilder, die noch nicht integriert sind.“ Die Bezahlfunktion darf noch fehlen (Schaufenster, A-087).
- Erhebung (Workflow über Repo, Git-Historie, Dokumente, Chatverläufe und Web): Die früher sichtbaren „Artikel“ waren Vorführdaten, 52 Codelinien und 8 Beispielartikel mit Platzhalterpreisen. FA-SOFORT-04 hat sie auf Weisung des Inhabers entfernt („keine Demo-Daten/Preise“). Sie kommen nicht zurück (R4, R9, G9). Echte Preise des Inhabers gibt es nur für die Zylinderwege (BKS PZ 88, gleichschließende Zylinder, Schließplan) und für ABUS Magtec.1500 (Briefing, `content/abus-magtec.json`). Die eBay-Angebote der Schlüssel Schmiede (MA-34) sind von hier nicht abrufbar (G1); der Export läuft über Claude in Chrome in die Vorlagen SORTIMENT bzw. ARTIKEL (`scripts/sortiment-import.mjs`, `scripts/artikel-import.mjs`).
- ABUS Magtec.1500 bestellbar: `preiseBestaetigt: true` in `content/abus-magtec.json` (Preise und Regeln unverändert, keine neuen Beträge). Einzelschließung und gleichschließende Gruppe gehen jetzt über Warenkorb und Kasse wie BKS PZ 88. Sichtbar auf `/artikel` und `/shop` („Sofort bestellbar“ statt „Bald bestellbar“), Startseite „Direkt bestellen“ mit beiden Wegen, `/schliessanlagen`, `/gleichschliessende-zylinder`, Systemseite und beide Konfiguratoren; dazu Menü „Direkt bestellen“ (`MenueKaufwege.magtec`, nur bestellbar, nie „bald“) und Warenkorb (Leerzustand und „Weiter einkaufen“ über `magtecWeg`). Der Schalter bleibt im Admin (Zylindersysteme) und in der JSON; ohne Haken steht Magtec wieder auf Anfrage. Gegenprüfung durch die Inhaberin offen (MA-75).
- Preis-Schnappschuss: `/shop` zeigt zusätzlich 39,90 € (Ab-Preis Magtec aus den vorhandenen Daten).
- Bilder: Im Register lagen vier Bilder ohne Stelle; eingebaut sind H03 im Kopf von `/shop`, H02 als Ausweichbild im Kopf von `/autoschluessel` (bis DE-H1 eingelesen ist), B02 im Beratungsband der Startseite (ohne Werkstattfoto) und L19 im Grundprinzip von `/gleichschliessende-zylinder`. Die 209 Rohbilder in `bilder/eingang` wurden ein zweites Mal gesichtet (Fünferstapel, Fingerabdruck je Bild, Gremium je Stelle, Gegenprüfung): kein Bild besteht. L32 trägt eingestanzte Pseudozeichen und eine unstimmige Mechanik (Falle, Riegel über dem Zylinder), eine Retusche hilft nicht; K17 zeigt zwei verschiedene Gehäuse mit falschem Scharnier; H01-M, H02-M und H03-M sind quer oder tragen Tastensymbole; A04 ist ein Render statt einer Zeichnung. Nichts eingelesen. Offene Stellen (A04, DE-H1, F01, F02, K17, L05, L32, L36, R03, R05, R10 u. a.) bleiben mit den Aufträgen der Runde 5 (`gemini-json/runde5`, START-CHROME.md).
- Prüfung: Typprüfung, ESLint, Unit 7.299 (433 Dateien), DB 234, Produktions-Build grün. Browser lokal: 15 Seiten bei 390 und 1440 px ohne Laufzeitfehler, ohne Überlauf, ohne kaputte Bilder; Magtec Einzelschließung und gleichschließend je einmal bis in den Warenkorb (30/30 mm, 49,90 €), Kasse mit dem Schaufenster-Hinweis.
- Für echte Testzahlungen (nur Nutzer und Inhaber, G3, G4): Vorschau mit eigener Datenbank, Stripe im Testmodus, Webhook, Resend und die Werte in Vercel nach `docs/LIVEGANG.md`; danach schaltet der Orchestrator das Schaufenster für die Vorschau ab.
- Livegang 26 (2026-12-09 08:24): main per Fast-Forward auf 58b54c3c (dauerhafte Anweisung „bitte immer alles live stellen“), Produktions-Deployment erfolgreich. Öffentlich geprüft auf www.schluesselmacher24.de bei 390 und 1440 px auf 8 Seiten: keine Laufzeitfehler, kein Überlauf, keine kaputten Bilder; H03 im Kopf von `/shop`, H02 im Kopf von `/autoschluessel`, B02 im Beratungsband der Startseite sind live. ABUS Magtec zeigt live weiter „Preise in Abstimmung“: Mit Datenbank liest die Seite den Global „Zylindersysteme“, den der Seed am 28.11. einmal mit „aus“ angelegt hat und danach bewusst nicht überschreibt. Den Haken setzt der Nutzer im Live-Admin (MA-76, G3); ein Code, der den Admin-Wert überschreibt, wäre falsch. Anleitung und LIVEGANG.md sagen das jetzt. (Überholt durch A-122: Der Seed zieht den Haken nur in einem nie gespeicherten, unberührten Block nach.)

## A-122 · ABUS Magtec live bestellbar: Seed zieht den Haken „Preise bestätigt“ nur in einem nie gespeicherten Global nach (2026-12-09 17:17, Nutzer und Orchestrator)
- Auftrag des Nutzers (09.12., nach dem Bericht zu Livegang 26, in dem Magtec live noch „Preise in Abstimmung“ zeigte): „Stell alles online.“ Dazu gilt die dauerhafte Anweisung „bitte immer alles live stellen“.
- Ursache: Mit Datenbank liest die Seite die Zylindersysteme aus dem Global „Zylindersysteme“. Der Seed hat es am 28.11. einmal mit dem damaligen Startwert „aus“ angelegt und übernimmt Globals danach nicht mehr (A-121, MA-76). Die Magtec-Daten im Bestand und der Code, der sie in den Block übersetzt, sind seit der Anlage bis auf den Haken unverändert (geprüft: `content/abus-magtec.json` seit 9fbe4dbe nur `preiseBestaetigt` und `_quelle`; `pflege.ts`, Global und Abbildung seit 04fa29cc unverändert).
- Entscheidung: Der Seed gleicht den Schalter „Preise bestätigt (bestellbar)“ je System ab (`freigabeAbgleichen` in `src/payload/seed.ts`). Er folgt einem neuen Startwert aus `content/*.json` nur, solange niemand das Global gespeichert hat, seit der Seed es zuletzt geschrieben hat (`seitSeedUngespeichert`). Gemessen wird bei der Anlage gegen `createdAt` mit 1 s Spielraum, weil Payload beide Zeitstempel in zwei Schritten setzt; nach einem eigenen Abgleich gilt genau dessen `updatedAt`, vermerkt in `sm24:seed-stand:zylindersysteme`. Jedes Speichern im Admin friert den Schalter dauerhaft ein, ob Haken gesetzt, herausgenommen oder ein Betrag geändert. Beim ersten Abgleich muss der Schalter außerdem auf einem früheren Startwert stehen (`FRUEHERE_FREIGABEN`, Magtec: „aus“) und der übrige Block genau dem Bestand gleichen. Danach muss er noch den Wert tragen, den der Seed zuletzt geschrieben hat. BKS PZ 88 hat keinen Schalter und bleibt unberührt. Ist das Global im Admin geöffnet (Sperre), schreibt der Seed nicht (`overrideLock: false`). Ein Fehler bricht den Produktions-Build nicht ab, der nächste Lauf versucht es erneut. Das Build-Protokoll nennt, was geschah: „Freigabe abgeglichen“ oder „Schalter … bleibt, <Grund>“. Preise und Regeln ändern sich nicht (G9); die Freigabe selbst ist A-121.
- Abgrenzung: Das ersetzt den Satz in A-121 und MA-76, ein Code, der den Admin-Wert überschreibt, wäre falsch. Der Seed überschreibt keinen gepflegten Wert. Er zieht nur einen Startwert nach, den im Admin nie jemand gespeichert hat, nach dem Muster des Startwert-Abgleichs der Texte. Er läuft im bestehenden Build-Schritt; Einstellungen bei Vercel oder Supabase ändern sich nicht (G3).
- Prüfung in zwei Runden mit je drei Opus-Prüfern und Gegenprüfern:
  - Runde 1 (e922fa13): Vor dem ersten Abgleich war ein bewusst herausgenommener Haken nicht von einem unberührten Block zu unterscheiden. Ergänzt wurden der Zeitstempel-Wächter, `overrideLock: false`, die Protokollzeile und ein Stand nur für unberührte Blöcke.
  - Runde 2 (da6c428e, zwei Befunde nicht widerlegt): (a) `createdAt` und `updatedAt` können bei der Anlage um 1 ms auseinanderliegen, daher der Spielraum. (b) Nach dem ersten Abgleich fehlte der Zeitstempel-Wächter; ein späterer Startwert hätte eine bewusste Entscheidung im Admin überschreiben können. Der Wächter gilt jetzt für jedes Schreiben.
  - DB-Tests (Zylindersysteme 20): Anlagepfad ohne Angleichen, 1 ms und 5 s Abstand, geänderter Betrag, abgewählte Ausführung bei gleichem Preisstand, Haken gesetzt und wieder herausgenommen, selbst gesetzter Haken, Sperre im Admin, Haken nach dem Abgleich herausgenommen, Folgepfad mit neuem Startwert, Speichern eines anderen Werts, Wiederholung. Gegenproben: Ohne Zeitstempel-Wächter, ohne Spielraum, mit `overrideLock: true` oder ohne Wächter im Folgepfad schlägt jeweils genau der zugehörige Test fehl.
  - Gesamtprüfung: Typprüfung, ESLint, Unit 7.299 (433 Dateien), DB 248 (40 Dateien), Produktions-Build grün.
- Livegang 27 (2026-12-09 17:36): main per Fast-Forward auf d329fc60 („Stell alles online.“), Produktions-Deployment erfolgreich. Der Seed hat den Haken in der Live-Datenbank gesetzt: Das Global war seit der Anlage nie gespeichert, MA-76 ist damit erledigt. Öffentlich geprüft auf www.schluesselmacher24.de: `/abus-magtec` und beide Konfiguratoren ohne „Preise in Abstimmung“, `/artikel` und `/shop` ohne „Bald bestellbar“, alle 154 Seiten der Sitemap ohne einen solchen Hinweis. Menü „Sperrschließungen › Direkt bestellen“ mit BKS PZ 88, ABUS Magtec.1500 und Schließplan. Leerer Warenkorb nennt Magtec mit Verweis. Magtec-Einzelschließung und gleichschließend je bei 390 und 1440 px bis in den Warenkorb (30/30 mm, 49,90 €), Kasse zeigt Magtec; abgeschickt wurde nichts (G5). 11 Kernseiten bei 390 und 1440 px: Status 200, keine Laufzeitfehler, kein Überlauf, keine kaputten Bilder.

## A-123 · F5f: zehn Bilder der Runde 5 an ihren Stellen, ein Bild ohne Einbauort, eines abgelehnt (2026-12-09 21:40, Nutzer und Orchestrator)
- Anlass: Der Nutzer hat zwölf weitere generierte Bilder nach `_werkstatt/ausbau/bilder/eingang` gepusht (Commit ccca646e, „F5f“) und „Neue bilder pushen“ sowie „Neue bilder integrieren“ geschrieben. Stehende Anweisung „bitte immer alles live stellen“ (A-121): nach grüner Prüfung per Fast-Forward auf main.
- Zuordnung nach Bildinhalt gegen `gemini-json/runde5/reihe.json` (Titel, Format, Prüfpunkte): K17a (`8eaosi`), L05a (`ici59m`), L27a (`jbyhoj`; nicht L32a, denn weiße Tür mit einem Hakenriegel), L55a (`ltuyi1`), L56a (`s83yxt`), L57a (`i9i7hl`), L58a (`9r868b`), DE-06 (`7w5r0v`), DE-02 (`16ubih`), DE-04 (`ct1ltc`), DE-08 (`4n2ycm`). `l50zzd` (Hochhaus-Schnittmodell, 21:9) passt zu keiner Stelle.
- Prüfung: Opus-Jury in drei Gruppen (Zeichnungen, Szenen, Teile) mit je zwei unabhängigen Linsen (Kriterien KL-1 bis KL-10 und Prüfpunkte; Gegenprüfung), am Original in voller Auflösung, an Zuschnitt und Ecken. Ein Bild besteht nur, wenn keine Linse einen Ausschlussgrund findet.
  - Ohne Mangel: DE-02, DE-06 (Teilung über der Schließbartmitte nachgemessen, die Messregel stimmt), DE-08, L56, L57, L58.
  - Mit Mangel ohne Ausschluss: DE-04 (Gewindeloch versetzt, Punktreihen am Zylinder, Klappschlüssel in verbreiteter Konzernform ohne Logo), K17 (Gehäusefuge durch das Tastenfeld, Klappgeometrie nicht ganz schlüssig), L05 (Gehäusehälften ohne Durchbrüche für das Tastengummi), L55 (wirkt eher wie eine Visualisierung, Wandleser klein). Bei einem Neuversuch zuerst L05 und K17.
  - Abgelehnt: `l50zzd`, beide Linsen mit Ausschluss KL-7 (falsches Motiv, Foto statt Zeichnung, keine Schlüssel; vermutlich ein misslungener Versuch für A04a). Bleibt im Eingang.
  - Bestanden ohne Einbauort: L27a. Die Kopfstelle `/tuer-und-schliesstechnik` trägt DE-H5, ein Abschnittsplatz ist nicht entschieden (Runde 5, UEBERSICHT); nicht eingelesen, bleibt im Eingang.
- Einlesen mit `bilder-einlesen.mjs --eingang _werkstatt/ausbau/bilder/arbeit/runde5/eingang-auswahl` (Dateien nach `lieferdatei`, erst `--trocken`, dann mit `--als-root` wegen der Rechte am Register): zehn WebP-Master, Register mit 126 Einträgen, Alt-Texte aus `auftraege.csv` und `fusion/GEMINI-DESIGNELEMENTE.md`. BILDRECHTE.md und BILDPROMPTS.md je ID mit SHA-256 des Originals; die Originale tragen C2PA, die Master nicht.
- Bildstellen (jede zeigt ihr Bild nur, wenn es im Register steht; sonst bleibt die Seite wie bisher):
  - K17 auf `/autoschluessel` (Schlüsselarten) und L05 im Rahmen „Was in Ihrem Autoschlüssel steckt“ standen schon im Code und greifen jetzt. L05 zusätzlich hinter dem Info-Symbol „Woraus ein Funkschlüssel besteht“ auf `/autoschluessel/funkschluessel` (`hinweisMitRegisterbild`, wie L02 auf `/autoschluessel/programmieren`).
  - K17 nicht im Anfrage-Assistenten: Dort hat keine der fünf Auswahlkarten ein Registerbild, eine einzelne stünde schief.
  - L55 bis L58 als Rückfall hinter dem Inhaberfoto an der Bildstelle „Welche Bereiche wir betrachten“ der vier Objektseiten (`bildId` in `objekte.ts`, `mitRegisterbild(mitFoto(…))` wie die Planungsstelle L23).
  - DE-06 als kleine Zeichnung neben der Überschrift der Messhilfe auf `/abus-magtec`, `/bks-pz-88` und `/gleichschliessende-zylinder`; die Messfigur mit Maß A und B bleibt (A-092-41).
  - DE-02 zwischen DE-01 und DE-03 im Einsendeweg auf `/schluessel-einschicken` und unter dem Ablauf auf `/schluessel-nach-vorlage`.
  - DE-04 neben der Überschrift „Rückruf anfragen“ auf `/beratung`. Erst im Arbeitskopf versucht; die Prüfung „Arbeitsansicht weder Bild noch Zeichnung“ schlug an, die Änderung am Seitenkopf ist zurückgenommen (keine Prüfung gelockert, G8).
  - DE-08 im Leerzustand der Suche und der Artikellisten (`ArtikelLeer`).
  - Die kleinen Zeichnungen sind wie bisher erst ab 640 px sichtbar, außer im Einsendeweg.
- Gegenprüfung des Code-Diffs (zwei Haiku-Linsen, je Befund ein Widerlegungsversuch): im Diff kein Fehler. Zwei Befunde zu R7 widerlegt (der Satz im Fuß kennzeichnet die generierten Bilder; das Feld `note` mit „Eigenes Foto …“ wird nirgends ausgegeben). Bestehend, aber älter als der Diff: `alert.tsx` bindet `KleineZeichnung` und damit das Register ein, und `Alert` wird auch aus Client-Bausteinen geladen (etwa `beratung-formular.tsx`, `artikel-kauf.tsx`). Das Register gelangt so über einen Umweg in Client-Bündel; der Test zu A-071 prüft nur direkte Importe. Nicht in diesem Schritt behoben, offen als Folgepunkt.
- Prüfung vor dem Push: Typprüfung, ESLint, Unit 7.349 (433 Dateien, einer bedingt übersprungen), DB 248 (40 Dateien), Produktions-Build mit 208 Seiten grün. Browser lokal am JSON-Build: alle zehn Bilder an ihren 13 Stellen geladen, die kleinen Zeichnungen unter 640 px gewollt ausgeblendet (außer im Einsendeweg); 14 Seiten bei 390 und 1440 px ohne Überlauf, ohne kaputtes Bild, ohne Konsolenfehler.
- Offen: L27a (Einbauort), Neuversuch für L05 und K17, A04a und die übrigen Aufträge der Runde 5 (nicht geliefert), Register über `Alert` in Client-Bündeln, MA-74, bindende Bildwahl des Inhabers.
- Livegang 28 (2026-12-09 21:43): main per Fast-Forward ccca646e..dfc576ff („Neue bilder integrieren“, stehende Anweisung „bitte immer alles live stellen“), Produktions-Deployment erfolgreich. Seit 21:45 liefert www.schluesselmacher24.de die neuen Bilder aus. Öffentliche Prüfung mit denselben Skripten wie lokal: alle zehn Bilder an ihren 13 Stellen geladen (die kleinen Zeichnungen unter 640 px gewollt ausgeblendet), 14 Seiten bei 390 und 1440 px ohne Überlauf, ohne kaputtes Bild, ohne Konsolenfehler.

## A-124 · BKS PZ88 als eigene Produktseite nach Shopvorgabe, Herstellerartikel auf Anfrage (2026-12-10 21:15, Nutzer und Orchestrator)
- Anlass: Der Nutzer hat eine Shopvorgabe (PDF) und eine Preisliste (Tabelle) für den BKS PZ88 Profilzylinder geschickt und verlangt die Umsetzung, dazu die meistgekauften Artikel von BKS, ABUS und BURG-WÄCHTER „auf Anfrage“, eine Gliederung der Kaufoptionen wie bei großen Marktplätzen und am Ende den Livegang ohne weitere Zustimmung. Die Vorlagen sind als vertraulich gekennzeichnet und liegen nicht im Repository (G13); übernommen sind nur die Angaben, die für die Seite bestimmt sind.
- Umsetzung: Festartikel `content/festartikel.json` (zod-geprüft, über `getCollection('standardArticles')` mit gepflegten Artikeln zusammengeführt, gepflegte gehen vor). Der PZ88 hat 29 Größen und 104 Varianten (Schließart, Gefahrenfunktion), Preise brutto aus der Liste, Abgleich 104/104. Seite `/bks-pz-88` nach Vorgabe: Bild, Titel, Unterzeile, Preis je Auswahl, drei Auswahlfelder mit Hilfetexten, Menge, Warenkorb, Reiter Beschreibung, Größen richtig messen, Häufige Fragen. 27-mm-Größen nur ohne Gefahrenfunktion (die Auswahl stellt das um und sagt es). Wahl steht in der Adresse (`?groesse=31-40`). `/artikel/bks-pz88-profilzylinder` leitet dauerhaft dorthin.
- Herstellerartikel: 15 Artikel (BKS 5, ABUS 7, BURG-WÄCHTER 3) als `auf-anfrage` ohne Preis und Kaufknopf, Texte nur mit Merkmalen aus den öffentlichen Herstellerseiten (R4, R11), Marken sachlich, kein Partner-Anschein (R12). Verkaufszahlen sind öffentlich nicht belegt; die Auswahl folgt den Hauptsortimenten. Herstellerbilder nicht übernommen (robots.txt sperrt die Bildordner von bks.de; Nutzungsfreigabe fehlt). Stattdessen ein Bilderpaket mit Prompts für die Bildgenerierung, außerhalb des Repositorys an den Nutzer geliefert.
- Offen für den Inhaber: MA-77 bis MA-79, MA-81.

## A-125 · KI-Berater im Browser: WebGPU, gestuftes Gedächtnis, Quellenprüfung (2026-12-10 21:15, Nutzer und Orchestrator)
- Anlass: Der Nutzer will einen KI-Berater nach dem Vorbild eines eigenen Projekts, ausschließlich mit einem Modell auf dem Gerät (WebGPU), ohne API-Kosten, datenschutzkonform, mit einem Markdown-Gedächtnis in Stufen.
- Denkprotokoll G7 (neue Laufzeitbibliothek `@mlc-ai/web-llm` 0.2.86, exakt gepinnt): Lizenz Apache-2.0, eine Abhängigkeit (loglevel, MIT); Alternativen Transformers.js (größer, langsamer für Chat) und eigener Server (widerspricht „Daten bleiben auf dem Gerät“). Geladen nur auf `/ki-berater`, dynamisch nach Klick, in einem eigenen Worker. Umkehrbar durch Entfernen der Seite.
- Modelle: Qwen 2.5 Instruct 1,5 Mrd. (Standard, etwa 880 MB) und 0,5 Mrd. (Leicht, etwa 290 MB), je 16 oder 32 Bit nach Fähigkeit des Grafikadapters. Alle Dateien mit SHA-256 und Größe in `src/lib/berater/modell-lock.json` (aus einem eigenen Projekt, Stichprobe gegen die echten Dateien am 10.12.: Konfiguration, Tokenizer, Manifest, Bibliothek und Gewichtsgrößen stimmen). Konfiguration, Tokenizer und Bibliothek prüft WebLLM per SRI; die Gewichte prüft `integritaet.ts` nach dem Laden. Abweichung: Datei löschen, Modell verweigern.
- Gedächtnis: Stufe 1 Kern (`content/berater/kern.md` und die Kontaktkarte aus den Einstellungen, Erreichbarkeit im Wortlaut), Stufe 2 Themen (`content/berater/themen/*.md`, je Abschnitt eine Karte, mit Quellenvermerk), Stufe 3 aus den Daten (Versand, PZ88-Preise je Größe, Artikel auf Anfrage). Beträge stehen nur in Stufe 3, damit sie zu Shop und Kasse passen. Ohne Modell beantwortet die Suche (BM25) jede Frage sofort mit den passenden Karten.
- Quellenprüfung ohne zweites Modell: Ein Satz der KI fällt weg, wenn er eine Zahl, einen Betrag oder ein Maß enthält, das nicht in Kern oder Quellen steht, eine Adresse ins Netz, eine fremde E-Mail-Adresse, eine ungedeckte Zusage (garantiert, kostenlos, sofort) oder Öffnungszeiten, Ladenlokal oder Partner-Anschein (FA-23, R9, R12). Die Antwort erscheint erst nach der Prüfung.
- Sicherheit: eigene Richtlinie nur für `/ki-berater` und den Worker-Einstieg (`'wasm-unsafe-eval'`, Verbindungen nur zu huggingface.co, *.huggingface.co, *.hf.co, raw.githubusercontent.com); alle anderen Seiten unverändert. Kein Text der KI geht als HTML in die Seite, Links nur intern. Fragen und Antworten werden weder gesendet noch gespeichert.
- Einwilligung: Vor dem Download nennt die Seite Anbieter, Größe, IP-Sichtbarkeit und Sitz in den USA; ohne Klick wird nichts geladen. Datenschutzerklärung offen (MA-80, G9, R10).
- Unabhängige Sicherheitsprüfung (Opus, nur lesend), Befunde und Entscheidung:
  - Mittel, behoben: Die Quellenprüfung verglich Zahlen ohne Zusammenhang („24“ aus SCHLÜSSELMACHER24 belegte „24 Stunden“, vertauschte Preise zwischen Größen, Beträge in Worten, Domains ohne Schema). Jetzt: Ziffern an Buchstaben sind Namen, alle Zahlen eines Satzes müssen in derselben Karte stehen, Erreichbarkeit nur im Wortlaut des Inhabers, Beträge in Worten und Zahlwörter mit Einheit fallen weg, jede fremde Domain fällt weg.
  - Niedrig, behoben: Der Hinweis vor dem Download entfiel schon, wenn nur der erste Gewichtsteil im Speicher lag; jetzt müssen alle Teile da sein. Die Prüfsummen werden bei jedem Start vollständig neu gerechnet (vorher nur die Größe nach dem ersten Erfolg).
  - Niedrig, bewusst so: Gewichte werden erst nach dem Laden geprüft (WebLLM prüft nur Konfiguration, Tokenizer und Bibliothek vorab); die Prüfung ist fail-closed, ein abweichendes Modell antwortet nie. Die Worker-Regel gilt für jeden Turbopack-Worker; ein Test schlägt an, sobald ein zweiter Worker entsteht. `*.hf.co` bleibt, weil Hugging Face je Region auf wechselnde CDN-Hosts weiterleitet.
  - Interne Kennung eines privaten Projekts aus dem Lock entfernt (G13).

## A-126 · Härtung: Sicherheitsupdates und Kopfzeilen (2026-12-10 21:15, Orchestrator)
- `dompurify` über die Überschreibung von 3.4.17 auf 3.5.1 (Umgehung von SAFE_FOR_TEMPLATES, betrifft den Editor im Admin), `ws` von 8.21.3 auf 8.23.2 (Speicher-DoS über Pong-Antworten). Beide Minor-Updates (G7).
- Neue Kopfzeilen für alle Seiten: `Cross-Origin-Opener-Policy: same-origin`, `X-Permitted-Cross-Domain-Policies: none`, Permissions-Policy zusätzlich `payment=()`, `usb=()`, `browsing-topics=()`. Der Checkout ist eine Weiterleitung und bleibt unberührt.
- Bleibt offen (nur mit Major-Wechsel oder ohne Fix): `@payloadcms/richtext-lexical` über `@lexical/headless` und `happy-dom` (npm schlägt einen Rückschritt auf 3.78 vor, abgelehnt), `drizzle-kit`/`esbuild` (nur Migrationswerkzeug), Testwerkzeuge (vitest 2, nur Entwicklung). Im Schaufensterbetrieb ohne Datenbank läuft der Admin nicht.

## A-127 · Livegang 29 und 30: PZ88, Herstellerartikel, KI-Berater, Härtung (2026-12-10 22:40, Nutzer und Orchestrator)
- Anlass: Auftrag des Nutzers vom 10.12. „stelle am Ende alles live … Du brauchst dafür jetzt erstmal nicht meine Zustimmung“ (A-124 bis A-126).
- Prüfung vor dem Push: Typprüfung, ESLint, Unit 7.417 (442 Dateien, 2 übersprungen), Produktions-Build grün. Browser lokal bei 390 und 1440 px: acht Seiten (/, /shop, /artikel, /bks-pz-88, zwei Herstellerartikel, die Weiterleitung des alten PZ88-Artikels, /ki-berater) mit Status 200, ohne Überlauf, ohne kaputtes Bild, ohne Konsolenfehler; PZ88 im Warenkorb. KI-Berater mit WebGPU (SwiftShader): Modell „Leicht“ geladen, Prüfsummen bestanden, Antwort nach der Quellenprüfung.
- Livegang 29 (22:26): main per Fast-Forward beb5fe6..4e1b14f, neues Deployment ab 22:30. Öffentliche Prüfung mit `livegang/lauf.sh`: 178 Seiten (Sitemap 171 + 7), alle 200, kein Satz fehlt, Fehlerseite 404, robots.txt gleich der Grundlinie, alle Nebendomains leiten per 308 auf www.schluesselmacher24.de. Abweichungen im HTML erwartet (Fußzeile mit KI-Berater, neue Stilblätter, 17 neue Seiten).
- Befund dabei: Vercel liefert die Skripte unter `/_next/static/immutable/chunks/` aus, lokal liegen sie unter `/_next/static/chunks/`. Der Worker-Einstieg des Beraters bekam live deshalb die allgemeine Richtlinie (`connect-src 'self'`, ohne `'wasm-unsafe-eval'`); das Laden des Modells wäre in Produktion gescheitert, die Sofortantworten waren nicht betroffen. Behoben mit einer zweiten Regel für den Vercel-Pfad; der Test prüft beide Regeln jetzt mit dem Pfad-Matcher von Next an den echten Pfaden (a3a7843).
- Livegang 30 (22:36): main per Fast-Forward 4e1b14f..a3a7843, neues Deployment ab 22:40. Live geprüft: Der Worker-Einstieg unter `/_next/static/immutable/chunks/` liefert die Berater-Richtlinie, `/`, `/bks-pz-88` und andere Dateien behalten die allgemeine. `lauf.sh` gegen Livegang 29: 178 Seiten 200, Markup, sichtbarer Text, Skripte und RSC auf allen 179 Seiten gleich, robots.txt gleich, Nebendomains 308. Browser öffentlich bei 390 und 1440 px auf acht Seiten ohne Befund, PZ88 im Warenkorb. Ende zu Ende in Produktion mit WebGPU (SwiftShader): Modell „Leicht“ von Hugging Face geladen, Prüfsummen bestanden, „Die KI ist bereit“, die Antwort entsteht und bleibt bis zur Prüfung verborgen (auf dem Software-Adapter sehr langsam, auf echter Grafik Sekunden).
- Befund dabei: Die Sofortantwort stellte auf „Was bedeutet Gefahrenfunktion beim Zylinder?“ die passende Karte erst auf Platz 4, weil Fragewörter („bedeutet“, „beim“) als seltene Wörter hoch zählten. Das Fragegerüst zählt jetzt als Füllwort; Regressionstests gegen das echte Gedächtnis (f8f3fe5). Bewusst nicht geändert: „Können Sie meine Tür öffnen?“ findet Karten zu elektronischen Zutrittslösungen; eine Karte zur Türöffnung gäbe es nur mit einer Aussage des Inhabers (R4, die Seite sagt dazu bewusst nichts zu).
- Livegang 31 (23:00): main per Fast-Forward a3a7843..f8f3fe5, neues Deployment ab 23:03. `lauf.sh` gegen Livegang 30: 178 Seiten 200, Markup und sichtbarer Text auf allen 179 Seiten gleich, Skripte nur auf einer Seite geändert (/ki-berater, erwartet), robots.txt gleich, Nebendomains 308. Öffentlich: Die Sofortantwort zeigt auf „Was bedeutet Gefahrenfunktion beim Zylinder?“ zuerst „Schließart und Gefahrenfunktion“, acht Seiten bei 390 und 1440 px ohne Befund, Worker-Richtlinie unverändert richtig.

## A-128 · Dependabot-Sammel-PR „entwicklung“: nur Minor übernommen, Hauptversionen der Werkzeuge ausgeschlossen (2026-12-11 07:40, Nutzer und Orchestrator)
- Anlass: Der Nutzer hat die Vercel-Mail „Preview deployment failed“ zur Dependabot-PR (Branch `dependabot/npm_and_yarn/entwicklung-48661ffc3b`, Commit 3867d1d, 10 Updates) geschickt. Die Produktion war nicht betroffen; nur die Vorschau dieser PR scheiterte.
- Ursache, nachgestellt in einer getrennten Prüfkopie (npm ci, Build): Tailwind 3.4 → 4.3 lässt sich nicht mehr direkt als PostCSS-Plugin einbinden („It looks like you're trying to use `tailwindcss` directly as a PostCSS plugin“, 29 Fehler). Die PR enthält außerdem weitere Hauptversionen: TypeScript 5.9 → 7.0, ESLint 9 → 10, Vitest und @vitest/coverage-v8 2 → 5, @types/node 20 → 26 (Laufzeit ist Node 22), embedded-postgres 17 → 18.
- Entscheidung (G7): Übernommen sind nur die drei Minor- und Patch-Updates: autoprefixer 10.7.1, postcss 8.5.34, tailwind-merge 3.7.3 (dazu deren Unterpakete im Lockfile, alle Minor/Patch). Die Hauptversionen bleiben draußen; jede braucht eine eigene Umstellung mit Kriterium. tailwind-merge 3.7.3 verschiebt `truncate` in eine eigene Klassengruppe; im Code gibt es kein `text-ellipsis` oder `text-clip`, das mit `truncate` zusammengeführt würde.
- Dependabot: In `.github/dependabot.yml` sind die Hauptversionen von tailwindcss, typescript, eslint, vitest, @vitest/*, @types/node und embedded-postgres ausgeschlossen, wie schon bei Stripe. Minor- und Patch-Updates, auch Sicherheits-Patches, kommen weiter. Umkehrbar durch Entfernen der Einträge.
- Prüfung: Typprüfung, ESLint (ganzes Projekt), Unit 7.418 (442 Dateien, 2 übersprungen), Build grün; das erzeugte CSS ist nach dem Update inhaltlich gleich (0 abweichende Regeln). Browser lokal bei 390 und 1440 px auf acht Seiten ohne Befund, PZ88 im Warenkorb.
- Livegang 32 (07:33): main per Fast-Forward 1357ae1..6b4855e, neues Deployment ab 07:37. `lauf.sh` gegen Livegang 31: 178 Seiten 200, sichtbarer Text auf allen 179 Seiten gleich, robots.txt gleich, Nebendomains 308. Markup auf 15 Seiten anders, überall dieselbe Stelle: tailwind-merge 3.7.3 lässt `pb-3` an der Tabellenüberschrift der Herstellerartikel weg, weil `sr-only` folgt (die Überschrift ist nur für Screenreader, `sr-only` setzt den Innenabstand ohnehin auf 0); sichtbar ändert sich nichts. Browser öffentlich bei 390 und 1440 px auf acht Seiten ohne Befund, PZ88 im Warenkorb, KI-Berater ohne Konsolenfehler, Sofortantwort unverändert.
- Offen für den Nutzer: Die Dependabot-PR bleibt offen, bis Dependabot sie selbst schließt oder der Nutzer sie schließt; sie wird nicht übernommen.

## A-129 · BKS PZ88 nach der Preisliste vom 11.12.2026, Zusatzschlüssel im Kauf, Bildprompts Runde 6 (2026-12-11 17:55, Nutzer und Orchestrator)
- Anlass: Der Nutzer hat die neue Preisliste des Inhabers geschickt („Stand 11.12.2026 · ersetzt die Liste vom 10.12.2026“, vertraulich, liegt nicht im Repo, G13) mit dem Auftrag, die Website zu finalisieren und neue Gemini-JSON-Prompts für die Platzhalter zu liefern.
- Preise (G9, freigegeben durch die Liste): alle 104 Varianten aus der Liste übernommen, 102 davon geändert; Abschrift Zelle für Zelle gegen den Text der PDF geprüft. Spanne 16,90 € bis 56,90 €. Die Liste folgt einem festen Aufbau (gleichschließend 4,00 € über verschiedenschließend, mit Gefahrenfunktion 2,00 € über ohne, 27er nur ohne); `src/lib/festartikel.test.ts` prüft diesen Aufbau für alle 29 Größen und neun Stichproben auf den Cent. Damit ist MA-77 erledigt (35/35 jetzt ebenfalls +4,00 €).
- Lieferumfang, Zusatzschlüssel, Lieferzeit (MA-78 erledigt): „3 Schlüssel und 1 Zylinderbefestigungsschraube je Zylinder inklusive“, „Jeder Zusatzschlüssel: 7,90 € brutto. Auswahl bei beiden Schließarten anzeigen“, „Lieferzeit: 2 bis 5 Werktage“. Die Lieferzeit steht in der Kaufbox, in den Produktdaten und als Frage; nicht in den Strukturdaten.
- Datenmodell: Standardartikel haben optional `zusatzschluessel {inklusive, priceCents, max}`; eine Warenkorbposition trägt die Anzahl je Stück. Der Aufpreis geht in den Stückpreis ein (auch in jede Staffel), damit alle Summenformeln in Warenkorb, Kasse, Stripe und Bestellung unverändert bleiben. Der Server prüft Anzahl und Preis aus den Artikeldaten (zod: ganze Zahl 0 bis 50; Artikel: höchstens `max`, nur wo gepflegt) und schreibt „+ n Zusatzschlüssel je Stück“ in Bezeichnung und Angaben der Position. Gleiche Variante mit anderer Anzahl ist eine eigene Position; die Höchstmenge zählt die Zylinder einer Variante über alle Anzahlen.
- VS und GS nach der Liste: Feld „4. Zusatzschlüssel“ bei beiden Schließarten. Verschiedenschließend: Anzahl je Zylinder separat (andere Anzahl = neue Position). Gleichschließend: 3 Schlüssel je Zylinder inklusive, alle Schlüssel schließen jeden gleichschließend bestellten Zylinder der Bestellung, auch in verschiedenen Größen (so stand es schon im Kaufbereich und in den Fragen).
- Annahme (MA-83): höchstens 10 Zusatzschlüssel je Zylinder; die Liste nennt keine Grenze.
- Bestand: Die Servicezylinder-Wege Einzel- und Sperrschließung behalten ihre eigene Preisliste vom 28.11. (A-124). Der KI-Berater hat eine Karte der Stufe 3 für Lieferumfang, Zusatzschlüssel und Lieferzeit; die Themenkarte nennt Feld 4 ohne Betrag.
- Bildprompts Runde 6 (BP-JSON-5): 16 Prompts unter `_werkstatt/redesign-paket-2026-12/gemini-json/runde6/`, erzeugt und geprüft mit `werkzeuge/runde6.py` (ASCII, Pflichtfelder, Schriftverbot, Format). Neu K22 bis K28: Symbolbilder der Bauform für die Shop-Artikel ohne Foto (PZ88 mit drei Schlüsseln und Schraube, Wendeschlüssel-Zylinder, elektronischer Zylinder, Fenster-Zusatzschloss, Vorhangschloss, Schlüsseltresor mit geschlossener Abdeckung, Türschlossantrieb), alle markenfrei und ohne Nachbildung eines Herstellerfotos (R7, R11, R12); Katalogzeilen in `auftraege.csv`. Überarbeitet: A04a, L32a, L36b, R05a, R10a, DE-H1 mit Schutzsätzen aus den Ausschüssen; R03a mit neuem Motiv (ausgebauter Zylinder, Zollstock auf der Kante, keine Skala sichtbar), F01a und F02a in reiner Seitenansicht. Eingebaut wird erst nach Lieferung und Prüfung der Bilder.
- Kasse: Die Übersicht nennt „+ n Zusatzschlüssel je Stück“ hinter der Variante, damit zwei Positionen derselben Variante unterscheidbar bleiben.
- Prüfung: tsc und ESLint sauber; Unit voll 7429 grün in 442 Dateien (der erste Lauf fand einen Berater-Fehler durch ein Stichwort in der Themenkarte, behoben); Kasse, Warenkorb und Varianten 60/60; `bilder-einlesen.test.mjs` 49/49; `runde6.py --pruefen` ok; Build grün. Browser lokal 390 und 1440 px: acht Seiten ohne Befund; Kaufweg 31/40 VS mit 2 Zusatzschlüsseln 25,90 € + 15,80 € = 41,70 €, zweite Position ohne Zusatz 25,90 €, Warenkorb 67,60 €, Kasse zwei getrennte Positionen.
- Livegang 33 (4c41c84, dpl_Ch2wXQqotnY6KR71B78Lyh9nz1Gw) öffentlich geprüft: 178 Seiten 200, robots.txt gleich, fünf Nebendomains 308 auf www; sichtbarer Text nur auf 7 Seiten geändert (Produktseite PZ88 mit Feld 4, Preisen und Lieferzeit; sechs Seiten mit der Artikelkarte „· 2 bis 5 Werktage“). Browser öffentlich 390 und 1440 px: acht Seiten ohne Befund; Kaufweg 31/40 VS + 2 Zusatzschlüssel 41,70 €, Warenkorb 67,60 €, Kasse nennt „+ 2 Zusatzschlüssel je Stück“; Stichprobe 27/27 VS 16,90 € mit gesperrter Gefahrenfunktion, 45/60 GS mit Gefahrenfunktion 56,90 €. Die Prompt-Adressen der Runde 6 auf `main` sind damit erreichbar.

## A-130 · Runde 6 eingelesen, Produkt-Symbolbilder K22 bis K28 an den Shop-Artikeln (2026-12-12 16:10, Nutzer und Orchestrator)
- Anlass: Der Nutzer hat am 12.12. die Gemini-Bilder der Runde 6 als ZIP geschickt (12 JPEG; das ZIP bleibt außerhalb des Repos, G13) mit dem Auftrag, sie zuzuordnen, jedes Bild selbst zu prüfen, nur Bestandenes einzulesen und für K22 bis K28 die Bildstelle an den Shop-Artikeln zu bauen (UEBERGABE 3A).
- Zuordnung ohne Chrome-Protokoll (das ZIP enthielt keins): nach Bildinhalt, Seitenverhältnis (1:1 für A04, 4:3 für K, 16:9 für R) und Reihenfolge der Dateizeiten gegen `reihe.json`. Zwölf Bilder für elf Zeilen; nicht geliefert wurden L32a, L36b, F01a, F02a und DE-H1. Ihre Stellen bleiben ruhige Platzhalter.
- Prüfung je Bild gegen die Prüfregeln der Runde 6 (Vorschau und Lupe auf Schrift, Bart, Tasten, Ziffern, Bügel, Bandseite): bestanden K22, K23, K24, K25, K26, K27, K28, R03, R05, R10. Nicht bestanden A04, weil der Schlüsselring aufrecht steht (Ausschlussgrund RING); die Stelle bleibt Platzhalter, der Nachauftrag geht ins nächste Los. K28 kam zweimal; beide bestanden, eingelesen ist die zweite Fassung (Bänder sichtbar, Drücker eindeutig zur Bandseite), die erste bleibt als Reserve außerhalb des Repos.
- Alt-Texte nach Bildinhalt berichtigt in `auftraege.csv` (zeilengenau, CRLF erhalten): R05a „Möbelschlüssel auf der Kante einer offenen Schublade über dem Schubladenschloss“ statt „mit unscharfer Prägung vor dem Schloss“, K24a „mit zwei glatten Knäufen ohne Tasten“ statt „mit glattem Knauf“.
- Eingelesen mit `bilder-einlesen.mjs --eingang` (K 1200×900, R 1600×1000 mittig beschnitten); Register 126 auf 136 Einträge; Kontaktbogen der Ausschnitte ohne Befund. BILDRECHTE.md und BILDPROMPTS.md je Bild nachgetragen (SHA-256 des Originals, C2PA im Original, nicht im Master). R03, R05 und R10 erscheinen über ihre vorhandenen Stellen (Ratgeber-Karten und Leitfäden) von selbst.
- Bildstelle an den Shop-Artikeln: optionales Feld `image.bildId` im zod-Schema der Festartikel, nur Familie K (der Typ `ImageSlot` hatte es schon). Alle 16 Festartikel tragen eine ID nach ihrem Motiv: K22 BKS PZ88; K23 BKS Janus 8000, BKS Helius 4000, ABUS EC550 (Wendeschlüssel); K19, die vorhandene Bauform Doppelzylinder ohne Aussage zur Schlüsselzahl, für BKS Detect 3000, BKS Nuvius, BKS PZ 66 und ABUS EC660 (R4); K25 ABUS FTS96, ABUS FTS88, BURG-WÄCHTER WinSafe WS 22; K26 ABUS 65; K27 ABUS KeyGarage 787, BURG-WÄCHTER Key Safe 30 SB; K24 BURG-WÄCHTER secuENTRY home 5000 Cyl; K28 ABUS HomeTec Pro CFA3100.
- Anzeige: Artikelkarte (alle Listen, /shop, Startseite, Suche), Artikelseite (Hauptbild im Fotorahmen im Verhältnis des Artikels, lädt sofort), Vorschau der Galerie und Warenkorbseite, jeweils mit der Zeile „Symbolbild“ (Kaufweg, R7). Ein Foto geht überall vor, dann ohne die Zeile. Die Schublade zeigt weiter die Fach-Glyphe (56 px, ohne Platz für die Zeile; A-110). In die Strukturdaten kommen nur echte Fotos (R8); ein Test legt das fest. Kein neuer Import des Registers in Client-Dateien; die Bausteine, die es lesen, waren schon im Bündel (A-095).
- Entscheidung K22 auf /bks-pz-88 statt K19: K22 zeigt den Lieferumfang der Preisliste vom 11.12. (Zylinder, drei Schlüssel, eine Schraube) und passt damit zu Lieferumfang und Kaufbox der Seite. K19 bleibt das Bauformbild für Systemkacheln, Konfigurator und die Systemzeile im Warenkorb. Ein Foto des Betriebs geht weiter vor.
- Prüfung: tsc sauber; ESLint der geänderten Dateien sauber; Unit voll 444 Dateien mit 7487 Tests grün (2 übersprungen wie vorher, Skripttests ohne Quelldatei); neue Tests in `festartikel.test.ts` (4), `artikel/[slug]/symbolbild.test.tsx` (3) und `warenkorb/standard-symbolbild.test.tsx` (1); der Test der PZ88-Seite prüft jetzt K22.

## A-131 · Next 16.5.1, Folgepaket A-111, Alt-Texte L03 und L50, Bildtypen für die CI (2026-12-12 16:50, Nutzer und Orchestrator)
- Anlass: Auftrag des Nutzers vom 12.12. (UEBERGABE 3B): das Next-Minor aus Dependabot #974 auf dem Arbeitsbranch nachziehen und die kleinen Code-Punkte erledigen, also die Alt-Texte L03 und L50 (A-112) und das Folgepaket der Bestandsliste (A-111). A-095 (Register aus dem Client-Bündel) ist gemessen und bleibt ein eigenes Paket, siehe unten.
- Next 16.4.6 auf 16.5.1 (Minor, G7): `next` ^16.5.1, `eslint-config-next` 16.5.1 und `@types/react` ^19.3.3 wie in #974. Das Lock zieht sharp 0.35.6 und @swc/helpers 0.5.24 nach. Neu ist @next/safe-image-optimization 0.0.5, eine feste Abhängigkeit von next 16.5.1. Das Projekt selbst bekommt keine neue Laufzeitbibliothek.
- Lint: eslint-config-next 16.5.1 löst bei `@next/next/no-html-link-for-pages` jetzt lokale Konstanten auf und fand drei `<a>` auf eigene Seiten.
  - Der Videohinweis nutzt jetzt `Link`.
  - Die zwei Rückruf-Links der Hilfe bleiben `<a>`, mit je einer Zeilenausnahme samt Grund: Die volle Navigation hält die Rückfrage vor dem Verlassen wirksam (`verlassen-warnung.ts`, FA-QA-02), und `hilfe.test.tsx` legt das fest. Ein Umbau auf `Link` ließ diesen Test scheitern. Die Regel bleibt an (G8); Zeilenausnahmen mit Grund gibt es im Repo schon.
- Missgeschick: Der Herzschlag-Commit f6571557 (16:33) hat die schon vorgemerkten `package.json` und `package-lock.json` mitgenommen. Die Geschichte bleibt, wie sie ist (kein force, G2). Der Inhalt ist genau das geplante Update und durch die Prüfungen unten gedeckt. Herzschläge gehen seitdem nur noch mit Pfadangabe in den Commit.
- Folgepaket A-111 (Bestandsliste aus Livegang 18):
  - Suche: Das Feld der Ergebnisseite zeigt den Suchbegriff und wird bei einem neuen Begriff neu gesetzt. Sieht der Begriff wie ein Schlüsselcode aus, steht der Code-Vorschlag wie im Suchfeld unter den Produkten (zu LG18-S4): `/suche?q=C214` zeigt „Schlüssel nach Code: C214“ mit Link auf `/schluessel-nach-code?code=C214#codelinien`.
  - Gleiche Titel mit gleichem Ziel erscheinen nur einmal; die Shop-Kategorie geht der Leistung vor (A-110 P8). Das betraf „Schlüssel nach Code“ und „Customizing und Modifikation“.
  - Der Platzhalter der Suche endet mobil mit Auslassungspunkten statt abgeschnitten.
  - „Code anfragen“ auf `/schluessel-nach-code` (Kopf, Leerzustand, Ablauf) übernimmt `?code=` aus der Adresse, geprüft wie die Code-Übernahme der Codeseiten. Die Seite bleibt statisch. Ohne Skript und vor der Hydration führt der Knopf zur Anfrage ohne Code.
  - Menü und Warenkorb-Schublade: Die Fokusfalle hört jetzt auf Dokumentebene. Liegt der Fokus auf BODY oder einer freien Stelle, führt Tab zum ersten und Umschalt+Tab zum letzten Element im Panel. Das schließt die Lücke aus A-111 ohne Umbau der Seitenstruktur (A-111 hatte `inert` für den übrigen Inhalt vorgeschlagen).
  - Ursache, warum der Fokus beim Öffnen des Menüs nicht ins Panel ging (A-111, WCAG 2.4.11): Das Panel wurde mit einem Übergang auf `visibility` sichtbar. In den ersten zwei Animationsbildern war es noch verborgen, und `focus()` ging ins Leere; mit reduzierter Bewegung war es sofort sichtbar.
    - Jetzt wird das Panel beim Öffnen sofort sichtbar und gleitet nur noch; beim Schließen wird es erst nach dem Gleiten unsichtbar.
    - Dasselbe gilt für die Ebenen 2 und 3 des schmalen Menüs.
    - Die Schublade hatte diesen Übergang nicht und war nicht betroffen.
  - Bewusst so gelassen: Bei 768 px ist das Suchfeld im Kopf 190 statt 246 px breit, weil der Shop-Knopf den Platz braucht (E1-09).
  - Schon erledigt war der Hinweis auf der Kasse vor dem Ausfüllen (A-119, V-10).
- Alt-Texte nach Bildinhalt (A-112). Beide Bilder habe ich vorher angesehen; in L50 ist der Schlüssel nur von der Kante zu sehen.
  - L03: „Sortierte Rohlinge für Autoschlüssel in einem Fächerregal aus Metall, ohne Beschriftung“.
  - L50: „Lenker und Bedienpult eines Seniorenmobils von der Fahrerseite, im Zündschloss steckt ein Schlüssel“.
  - In `auftraege.csv` stehen die Texte in Anführungszeichen, weil sie Kommas enthalten; der erste Lauf hatte sie am Komma abgeschnitten.
  - Das Register ist neu erzeugt und hat weiter 136 Einträge; geändert sind nur diese zwei Alt-Texte.
- CI: Der Lauf „Typprüfung, Lint, Tests, Build“ ist auf main seit mindestens 08.12. bei jedem Push rot.
  - Ursache: `next-env.d.ts` steht in `.gitignore` und fehlt in der CI vor `tsc`. Dann haben die `.webp`-Importe im Register keinen Typ.
  - Neu ist `src/types/next-bilder.d.ts` mit der Referenz auf `next/image-types/global`. Der Inhalt ist gleich wie in PR #959 des Nutzers.
  - Probe mit eigener tsconfig ohne `next-env.d.ts`: mit der Datei 0 Fehler, ohne 140. #959 ist damit nicht überholt, sondern übernommen.
  - Die CI warnt außerdem, dass actions/checkout@v4 und setup-node@v4 auf dem abgekündigten Node 20 laufen. Über die Hauptversionen #884 und #885 entscheidet der Nutzer.
- A-095 gemessen, nicht umgesetzt:
  - Das Register liegt im gemeinsamen Client-Chunk: 88.102 Byte roh, 28.621 gzip, 137 blurDataURL.
  - Dieser Chunk lädt auf 28 von 30 vorgerenderten Seiten.
  - Das Herausnehmen berührt viele Bausteine. Es wird ein eigenes Paket nach dem Livegang und steht auf der Restliste.
- Prüfungen am 12.12.:
  - tsc 0, ESLint 0 (`eslint .`).
  - Unit: 445 Dateien mit 7497 Tests grün (2 übersprungen wie vorher).
  - DB: 40 Dateien mit 248 Tests grün.
  - Neue Tests:
    - `code-anfrage-knopf.test.tsx` (4);
    - Suche (Index 1, Seite 2);
    - Fokusfalle im Menü (2) und in der Schublade (1).
  - Build (Produktion, JSON): 224 von 224 Seiten. Er ist jünger als die letzte Quelländerung.
  - Browser auf dem Build bei 390 und 1440 px, ohne Befund:
    - /shop: 11 von 11 Symbolbildern.
    - Artikelseite EC550: Bild mit Zeile „Symbolbild“, nicht in JSON-LD.
    - /bks-pz-88 und Warenkorb zeigen K22.
    - Suche „C214“ (Feld, Code-Link, 1 Treffer); doppelte Treffer je einmal.
    - Code-Anfrage mit `&code=C214`; Platzhalter mit Auslassungspunkten.
    - Fokusfalle in Menü und Schublade: von BODY und einer freien Stelle aus, je 25-mal Tab und Umschalt+Tab.
    - Ebenen des schmalen Menüs: Öffnen fokussiert „Menü schließen“, Ebene 2 und 3 „Zurück“, der Rückweg „Leistungen“.
    - Rundgang `seiten.cjs` 16 von 16 sauber.
    - Kaufweg PZ88: 67,60 € bei beiden Breiten, ohne Überlauf.
    - Konsole ohne Fehler.


## A-132 · Gegen-Review vor Livegang 34: K27 zurückgezogen, Fokus im Menü der ruhigen Fassung (2026-12-12 17:20, Orchestrator)

- Gegen-Review des Diffs 91d2b90..886f7b59 als Workflow: vier Prüfer (Haiku) für Suche und Code-Anfrage, Menü und Schublade, Symbolbilder, Next und CI; je eine Jury (Opus), die widerlegt. Kein Befund bestätigt.
  - Suche: Der Code-Vorschlag bei „Golf 4“ oder „Notdienst 24“ ist gewollt (A-131 spiegelt das Kopffeld). Für Wörter mit Ziffer fehlt aber der Leerzustand mit Anruf; das steht als Feinarbeit auf der Restliste.
  - Next und CI: Lock passt, `npm audit` gleich wie in 91d2b90 (8 Meldungen in Payload-Abhängigkeiten), Lint-Ausnahmen in `hilfe.tsx` nötig, `next-bilder.d.ts` behebt die CI (0 statt 140 Fehler).
  - Galerie-Vorschau ohne Zeile „Symbolbild“: heute nicht erreichbar (alle Festartikel ohne Galerie); steht auf der Restliste.
- K27 (Schlüsseltresor) zurückgezogen:
  - Ein Prüfer meldete, das Bild wirke wie eine Außensteckdose. Eigene Sichtprüfung: dunkler Kasten mit oben angeschlagenem Deckel und Lasche, kein Zahlenschloss, keine Tasten; als Schlüsseltresor nicht zu erkennen.
  - Die Jury wertete es nicht als Fehler: Der Prompt verbot sichtbare Ziffern und Tasten, der Alt-Text beschreibt das Gezeigte. Die Rücknahme ist eine Inhaltsentscheidung: Ein Symbolbild, das den Artikel nicht erkennen lässt, hilft weniger als der Platzhalter.
  - Master `src/bilder/kategorien/sm24-k27-schluesseltresor.webp` entfernt, Register neu (135 Einträge), `bildId` an `abus-keygarage-787` und `burg-waechter-key-safe-30-sb` entfernt; beide zeigen wieder den Platzhalter wie vor A-130.
  - Test `festartikel.test.ts` führt die zwei Tresore als Artikel ohne Symbolbild; `register.test.ts` hat 5 Tests weniger (5 je Eintrag).
  - BILDRECHTE und `auftraege.csv` vermerken: durchgefallen, Nachbestellung mit erkennbarem Zahlenschloss.
- Fokus nach „Zurück“ im schmalen Menü in der ruhigen Fassung:
  - Vorbestehender Fehler (WCAG 2.4.3), von der Jury nachgestellt: Der Fokus fiel auf BODY. Ursache: `globals.css` gibt in der ruhigen Fassung allen Elementen 0,01 ms Übergang; Listen ohne eigene Übergangseigenschaft übergeben damit auch die geerbte Sichtbarkeit verzögert, und `focus()` im Effekt trifft einen noch unsichtbaren Knopf.
  - Behebung: Die Ebenen tragen `ruhig:[&_*]:!transition-none`; ihre Nachfahren laufen in der ruhigen Fassung ohne Übergang. Die bewegte Fassung ist unverändert.
  - Browserprobe `a132-menue-ruhig.cjs` (390 px, Klick, Enter, Leertaste): vorher 3 Mängel (BODY), nachher 0 Mängel in beiden Fassungen (Fokus auf „Autoschlüssel“ und „Leistungen“). `menue.test.tsx` prüft die Klasse an Ebene 2.
- Prüfungen am 12.12. (Lauf a132b, Stand mit beiden Änderungen):
  - tsc 0, ESLint 0 (`eslint .`).
  - Unit: 445 Dateien mit 7492 Tests grün (2 übersprungen). Die 5 Tests weniger als in A-131 sind die von K27 in `register.test.ts`.
  - Build (Produktion, JSON): 224 von 224 Seiten; das CSS enthält die Regel für `ruhig:[&_*]:!transition-none`.
  - Browser auf dem Build bei 390 und 1440 px, ohne Befund:
    - Menüprobe `a132-menue-ruhig.cjs`: 0 Mängel.
    - Tresorprobe `a132-tresor.cjs`: beide Tresorseiten, /shop (11 Symbolbilder) und die Suche „Schlüsseltresor“ mit Status 200, ohne K27, ohne kaputtes Bild, ohne Überlauf, ohne Konsolenfehler.
    - Rundgang `seiten.cjs` 16 von 16 sauber.
    - Kaufweg PZ88: 67,60 € bei beiden Breiten, ohne Überlauf.
    - A-131-Probe (Suche, Code-Anfrage, Fokusfallen, Ebenen): 0 Mängel.


## A-133 · Runde 7: 100 Gestaltungselemente als Gemini-Aufträge (BP-GE-1) (2026-12-12 17:29, Orchestrator)

- Anlass: Auftrag des Nutzers vom 12.12.: Gestaltungselemente (Kreise, Spitzen, Linien, Flächen) über die fünf Gemini-Konten erzeugen lassen; dazu ein Startblatt für Claude in Chrome und eine ZIP, in höchster Qualität.
- Formsprache (`KONZEPT.md`):
  - Gemini liefert nur, was Code nicht zeichnen kann: Material, Licht, Tiefe, Strukturen. Einfache Formen bleiben Vektoren im Code.
  - Jedes Element stammt aus der Mechanik des Schlosses (Zylinderkern, Stift, Schließbart, Rohling, Fräser, Profilnut). So entsteht eine eigene Bildsprache statt einer Sammlung loser Formen.
  - Graustufen auf reinem Schwarz: Die Seite macht daraus Masken und färbt sie über ihre Tokens. Die offene Farbentscheidung (MA-61, MA-65) braucht damit keine neuen Bilder.
  - Sechs Teile: Signatur (24 Zeilen, je Desktop und Mobil), Materialformen (24), Lichtlinien (20), Strukturen (18), Kanten und Bänder (10, Format 21:9), Momente (4: 404, Bestätigung, leerer Warenkorb, Suche ohne Treffer).
  - Einbau als eigenes Paket: etwa 30 bis 40 Elemente, der Rest bleibt Vorrat; `aria-hidden`, nicht in den Strukturdaten (R8), höchstens 120 KB je Kopf und 30 KB je Akzent, in der ruhigen Fassung statisch.
- Paket `_werkstatt/redesign-paket-2026-12/gemini-json/runde7/`, erzeugt von `werkzeuge/runde7.py`:
  - 100 Prompts mit 3.377 bis 4.262 Zeichen als `p/GE001.txt` bis `p/GE100.txt`, dazu `LISTE.md`, `UEBERSICHT.md`, `reihe.json`, `alle-prompts.json` und `START-CHROME.md`.
  - Das Startblatt regelt Kontenwechsel, Format (Regler 16:9 für 21:9), Prüfung jedes Bilds, erlaubte Korrekturen, Download nur bei Bestehen und eine Protokollzeile je Bild.
  - Die Prompt-Adressen zeigen auf den Arbeitsbranch.
- Gegenprüfung als Workflow: Prüfer je Teil, dazu eine Jury (Opus), die widerlegen sollte. Von 42 Einwänden nahm sie 10 an und lehnte 32 ab; dazu kamen 5 eigene Korrekturen.
  - Licht: In 40 Zeilen der Teile 1 und 2 (GE003 bis GE048) lag der Körper „in tiefem Graphitschatten“, der Zweck verlangt helle Töne. Neu: Körper in weichem Silber und Mittelgrau. Nur Motive aus Lichtkanten (Bart im Gegenlicht, Bänder) behalten die Kantenbeleuchtung.
  - Widersprüche behoben: GE025 (Stand auf der Spitze gegen Schweben), GE060 (Richtung der Spitze offen), GE088 (feste Stiftzahl gegen eine angeschnittene Reihe).
  - Verbotsrisiken gesenkt: GE080 ohne „Hand-“, GE083 ohne Banknotengravur, GE099 ohne das Wort „key“, GE023 ohne „hypnotisch“, GE044 mit Kerben in klar unterschiedlicher Tiefe.
  - Rettungsweg gegen Schrift auch für GE011, GE012, GE019, GE020 und GE097 bis GE100.
  - Eigene Korrekturen: GE039 als Glaskapsel statt Metall; Kopfmotive ohne „durch das Bild“; GE098 mit Platz für den Lichtring; der Korrektursatz gegen Schrift schont die übrigen Oberflächen; die Formatregel im Startblatt nennt die 14 Zeilen mit 21:9.
- Prüfung: `runde7.py --pruefen` ohne Befund. Durchsicht des Pakets: keine Adressen, keine internen Daten (G13), keine Marken (R12), nichts von fremden Seiten (R11).
- Nächster Schritt: Chrome-Lauf beim Nutzer; danach Zuordnen, Prüfen und Einbau als eigenes Paket.

## A-134 · Längenanzeige an den SEO-Feldern der Modellseiten (FA-25-00) (2026-12-12 17:29, Orchestrator)

- Anlass: FA-25-00 stand auf „teilweise“. Die Längenanzeige unter Seitentitel und Beschreibung (Breite samt Zusatz bis 580 px, Beschreibung 120 bis 160 Zeichen; nur Hinweis, kein Speicherverbot) gab es in allen Sammlungen mit `seoFeld()`, aber nicht bei den Modellen der Fahrzeugmarken. Deren Gruppe `modelle[].seo` hatte eigene Felder ohne Anzeige und ohne Hilfetext.
- Umsetzung:
  - `src/payload/fields/gemeinsam.ts`: Titel und Beschreibung stehen jetzt in `seoTitelFeld()` und `seoBeschreibungFeld()`; `seoFeld()` nutzt beide, sein Ergebnis ist unverändert.
  - `src/payload/collections/Fahrzeugmarken.ts`: `modelle[].seo` nutzt dieselben zwei Felder; `noindex` bleibt.
  - Namen, Typen und Höchstlängen (90 und 320) bleiben. Die Datenbank ändert sich nicht, es braucht keine Migration. Die Anzeige ist dieselbe Client-Komponente; die Import-Map kennt sie schon.
- Test: `seo-laenge.test.ts` prüft, dass die Modellgruppe genau `titel`, `beschreibung` und `noindex` hat und Titel und Beschreibung den Feldern von `seoFeld()` gleichen, samt Anzeige und Höchstlänge.
- Prüfungen am 12.12. (Lauf a134):
  - tsc 0, ESLint 0 (`eslint .`).
  - Unit: 445 Dateien mit 7493 Tests grün (2 übersprungen), einer mehr als in A-132.
  - Build (Produktion, JSON): 224 von 224 Seiten.
  - Admin mit lokaler Datenbank (Prüfkonto mit Zufallspasswort, Marke Volkswagen), 0 Mängel, Konsole ohne Fehler:
    - Seitentitel eines Modells: „Mit Zusatz 55 Zeichen, etwa 575 von höchstens 580 px.“; ein breiterer Titel zeigt die Warnung.
    - Beschreibung eines Modells: bei 80 Zeichen der Hinweis „Etwas kurz“, bei 130 Zeichen „130 Zeichen, gut sind 120 bis 160.“
    - Seitentitel der Marke unverändert.
  - Browser auf dem Build bei 390 und 1440 px ohne Befund: `seiten.cjs` 16 von 16, Kaufweg PZ88 67,60 €, A-131-Probe 0 Mängel, Menüprobe 0 Mängel.

## A-135 · Suche ohne Fund neben dem Code-Vorschlag, Telefonlink unterstrichen, axe nachgemessen (2026-12-12 17:50, Orchestrator)

- Anlass: Block 3 der Restliste (A-132).
  - Auf `/suche` stand bei „Notdienst 24“ oder „24 Stunden“ nur „Schlüssel nach Code: …“; der Weg zu Anruf und Kontakt fehlte. `istSchluesselCode` hält Wörter mit Ziffer für einen möglichen Code, der Vorschlag zählte als Treffer.
  - axe-Lauf vom 12.12.: Telefonlink nur an der Farbe erkennbar (link-in-text-block; 2,3:1 zum Umgebungstext, ohne Unterstreichung), Kontrast auf 7 Ansichten, Zielgröße auf `/kasse` mobil. Der Telefonlink sitzt in der Werkstattzeile der Startseite, nicht in der Kopfzeile, wie ABNAHME und Restliste bisher sagten.
- Suche (`src/app/(site)/suche/page.tsx`):
  - Der Code-Vorschlag zählt nicht als Fund. Steht außer ihm nichts da, folgt der Kasten mit Anrufen und Kontakt: „Außer dem Vorschlag oben haben wir zu „…“ keine Seite gefunden.“
  - Gibt es weitere Treffer (etwa „Golf 4“ mit dem Golf unter Fahrzeuge), bleibt die Seite wie bisher.
  - Das gilt auch für echte Codes wie C214: Der Vorschlag steht zuerst, der Anruf darunter. Ohne Vorschlag gilt der bisherige Satz.
  - Keine Aussage zur Erreichbarkeit (R9); der Anruf-Knopf erscheint nur mit gepflegter Nummer.
- Telefonlink (`src/components/vertrauen/werkstatt-zeile.tsx`): Die Nummer ist unterstrichen (1 px, Abstand 3 px, beim Zeigen 2 px) wie die übrigen Textlinks. Betrifft Startseite, Warenkorb, Kasse, Code-Bestellung, Anfrage-Assistent und Terminbuchung.
- Nachmessung der übrigen axe-Befunde (Probe `a135-axe.cjs` mit axe-core der Abhängigkeiten, 390 und 1440 px, nach dem Einschwingen):
  - Alle 14 Hauptansichten bei 390 und 1440 px, bewegte und ruhige Fassung, auf dem Build mit A-135: 0 Befunde (axe-core, WCAG 2.0 bis 2.2, A und AA).
  - Kontrast: Die Befunde vom 12.12. stammen aus Zwischenständen. `a11y.mjs` misst gleich nach dem Zurückscrollen; mit `scroll-behavior: smooth` laufen Seite und Einblendungen dann noch. Nach dem Einschwingen gibt es keinen Kontrastbefund, auch nicht in der ruhigen Fassung.
  - Zielgröße `/kasse` mobil: nur nachzustellen, wenn ein Fußlink genau am oberen Bildrand steht und der Kopf beim Herunterscrollen nach oben geschoben ist. axe rechnet den verschobenen Kopf als Überdeckung. Auf dem Bildschirm verdeckt nichts den Link, `scroll-padding-top` hält fokussierte Ziele unter dem Kopf frei. Kein Mangel, kein Eingriff.
  - Folge für das Werkzeug: `a11y.mjs` sollte nach dem Zurückscrollen das Einschwingen abwarten; das steht als offener Punkt auf der Restliste.
- Tests:
  - `suche/page.test.tsx`: „Notdienst 24“ und „C214“ zeigen Vorschlag, Satz, Anruf und Kontakt; „Golf 4“ mit Fahrzeugtreffern zeigt den Kasten nicht.
  - `werkstatt-zeile.test.tsx`: Der Telefonlink trägt `underline`, `decoration-1` und `underline-offset-[3px]`.
- Gegenprüfung: Workflow mit zwei Prüfern (Haiku) und Jury (Opus). Am Telefonlink kein Befund. Zur Suche meldete der Prüfer, „1 Treffer“ über dem Satz „Außer dem Vorschlag oben …“ widerspreche sich; die Jury stellte den Fall nach und verwarf ihn: Die Zahl ist genau der sichtbare Vorschlag, der Satz nimmt ihn ausdrücklich aus. Keine Änderung.
- Prüfungen am 12.12. (Lauf a135, Stand 378c58c2):
  - tsc 0, ESLint 0 (`eslint .`).
  - Unit: 445 Dateien mit 7496 Tests grün (2 übersprungen), drei mehr als in A-134.
  - Build (Produktion, JSON): 224 von 224 Seiten.
  - Browser auf dem Build bei 390 und 1440 px, ohne Befund:
    - `/suche?q=Notdienst%2024` zeigt Vorschlag und Kasten mit Anrufen und Kontakt; die Werkstattzeile der Startseite trägt die Unterstreichung.
    - axe auf 14 Hauptansichten, bewegt und ruhig: 0 Befunde.
    - Rundgang `seiten.cjs` 16 von 16 sauber; Kaufweg PZ88 67,60 € bei beiden Breiten, ohne Überlauf.
    - A-131-Probe mit der neuen Erwartung bei „C214“ (Code-Link und Kasten, kein Leersatz ohne Vorschlag): 0 Mängel.
    - Menüprobe der ruhigen Fassung 0 Mängel; Tresorprobe 8 von 8.

## A-136 · Nachmessungen der Abnahme, frühere Einsatzbereich-Adressen leiten weiter, `a11y.mjs` misst nach dem Einschwingen (2026-12-12 20:55, Orchestrator)

- Anlass: Block 3 der Restliste (A-132): Nachmessungen der Abnahme (Onpage, Erstbild, Funktionsliste, Lighthouse, die Frage „181 gegen 178 indexierbare Adressen“) und das Werkzeug `a11y.mjs`. Alle Messungen nur gegen den lokalen Server (Build mit A-136, JSON, `SM24_INDEXIERUNG=an`).
- 181 gegen 178 geklärt:
  - 181 sind die in E0 indexierbaren Adressen (Inventar 02.11.); 178 sind die Seiten der Livegang-Prüfung (Sitemap heute 171 plus 7 Zusatzseiten). Die Zahlen messen Verschiedenes.
  - Abgleich aller 181 E0-Adressen mit dem heutigen Stand: 119 liefern 200. 62 lieferten 404:
    - 52 Beispiel-Codelinien (`/schluessel-nach-code/bk-01` bis `zy-06`): Musterdaten, seit A-046 (FA-10-02, FA-11-02) nie öffentlich; die Livegang-Prüfung verlangt für sie ausdrücklich 404. Bleibt so.
    - 10 Einsatzbereich-Seiten `/schluessel-nach-code/kategorie/…` aus E0: Sie zeigten nur Musterdaten; seit FA-SHOP-01B kommen Kategorieseiten aus den Shop-Kategorien, und dort gibt es heute keine Unterkategorie von „Schlüssel nach Code“.
  - Änderung: Die 10 Adressen führen dauerhaft (308) auf `/schluessel-nach-code`, solange keine sichtbare Kategorie der Daten die Adresse trägt, selbst oder als frühere Adresse (`FRUEHERE_CODE_EINSATZBEREICHE` in `src/lib/codelinie.ts`, geprüft in `codeKategorieAufloesen`). Legt der Inhaber später eine solche Kategorie an, gilt seine Seite; unbekannte Adressen bleiben 404.
  - Bewusst geänderte Erwartung: `beispiele-oeffentlich.test.ts` verlangte für `moebel-und-bueroschloesser` 404 und verlangt jetzt die Weiterleitung auf die Übersicht. Die Absicht des Tests bleibt: keine Detailseite und keine Kategorieseite mit Beispielen, Beispiellinien weder in `getCodeLines` noch in der Sitemap; neu geprüft wird, dass eine unbekannte Adresse 404 bleibt.
- Ergebnisse der Nachmessung (lokal, Build mit A-136, A-137 und M1):
  - Onpage (`onpage.mjs`, 184 Seiten): Median 100 Punkte, keine Seite unter 95, 0 rote und 6 gelbe Befunde (Titellänge). Median 663 Wörter; 68 Seiten haben unter 300 Wörter, das ist der Gegenstand von M2.
  - Erster Bildschirm (Probe `a136-erstbild.cjs`, bewegt und ruhig): Nach dem Kriterium D-HUB (Dokument 08, Abschnitt 23: H1, Hauptknopf, Suchfeld und Menüknopf ohne Scrollen, Oberkante der Kacheln im ersten Bildschirm, kein seitliches Wischen) bei 360 × 780, 390 × 844 und 1440 × 900 erfüllt. Nach der älteren Zählung von Z-04 (alle Kacheln ganz im Bild) am Telefon nicht: Bei 360 und 390 px ist keine der sechs Kacheln ganz zu sehen (Oberkante 590 und 555 px, die Aktionsleiste beginnt bei 722 und 786 px); bei 1440 px sind es 6 von 6. Das bleibt offen (Restliste).
  - Funktionsliste: 9 von 19 Funktionen bestanden. Alle 10 Fehlschläge gehen auf das Werkzeug zurück, nicht auf die Seite (Triage mit Jury, Workflow `wf_a9616a56-880`): Es nutzt noch den Beispielartikel, der seit A-046 nur mit Beispieldaten erscheint, und veraltete Wege zu Menü, Suchfeld und Absendeknopf; im Zutritt-Konfigurator liest es eine Überschrift über den Schritten als Schritttitel. Jeder Nutzerweg wurde von Hand nachgestellt und geht. Mit der von der Jury angepassten Kopie des Werkzeugs bestehen 19 von 19. Die Anpassung ohne Lockerung ist A-138. Die Tastaturprobe (0 von 4) scheitert an denselben Selektoren.
  - Bewegung: 0 unbekannte Keyframes; ruhige Fassung auf 14 Ansichten ohne Befund.
  - Lighthouse mobil (Median aus drei Läufen, 14 Hauptansichten): Barrierefreiheit 100, Best Practices 100 (Schließanlagen-Konfigurator 96), SEO 100 (Kasse 63, weil sie noindex trägt). Leistung 75 bis 87, LCP 2,97 bis 4,33 s, TBT 268 bis 580 ms, CLS höchstens 0,008. Das Budget (Leistung mindestens 90, LCP höchstens 2,5 s) ist nicht erreicht. Die Codeprodukt-Ansicht ließ sich nicht messen, weil es öffentlich kein Codeprodukt gibt (A-046). Neue Seiten: Informationsportal 88, Lexikon 85, Kundenservice 88, sonst wie oben. Gemessen lokal mit Drosselung, ohne CDN.
  - axe (`a11y.mjs`, nach dem Einschwingen): 14 Hauptansichten und die 13 neuen Seiten bei 390 und 1440 px, 0 Befunde.
- Werkzeug `a11y.mjs`: Nach dem Durchscrollen wartet es, bis die Seite oben steht und keine endliche Animation mehr läuft (je höchstens 4 s), und misst dann. Grund: A-135; mit `scroll-behavior: smooth` maß es Zwischenstände. Endlose Animationen zählen nicht als laufend. Die Regeln und Stufen von axe sind unverändert.
- Gegenprüfung (Workflow `wf_60d9912a-389`, zwei Prüfer und Jury): zwei Befunde, beide verworfen. Die Briefkasten-Prüfung der Funktionsliste lief schon vor der Änderung auf eine 404-Seite (es gibt dort keine Kategorie), und Akte nach Code-Commit ist die übliche Reihenfolge. Der Hinweis zur geänderten Testerwartung wurde ebenfalls verworfen: Die neue Erwartung (genau eine Weiterleitung auf die Übersicht, unbekannte Adressen 404) ist strenger als die alte.
- Prüfungen: mit A-141 im Lauf a141, siehe dort.

## A-137 · Reflow bei 320 px und Freisteller bei erzwungenen Farben (2026-12-12 20:55, Orchestrator)

- Anlass: Nachmessung zu Z-14 in A-136 (Probe `a136-reflow.cjs`: 16 Ansichten bei 320 × 568 und bei Zoom 200 % mit 640 × 450, dazu Bildschirmfotos mit erzwungenen Farben, dunkles Thema).
- Reflow (WCAG 1.4.10): Bei 320 px Fensterbreite waren `/` und `/autoschluessel` 329 px breit, die Seite ließ sich seitlich schieben.
  - Ursache: Die Kategorie-Kachel hatte eine feste Mindestbreite von 165 px (Dokument 07, Abschnitt 8). Zwei Kacheln mit Abstand passen bei 320 px nicht in das zweispaltige Raster (Spalte 138 px). Der Shop setzte deshalb schon `min-w-0` an jede Kachel.
  - Änderung (`src/components/ui/kategorie-kachel.tsx`): Mindestbreite `min(165px, 100%)`, also 165 px, aber nie breiter als die Spalte. Ab 390 px bleibt alles wie vorher (Kachel 160 px sichtbar breit); bei 360 px 146 px und bei 320 px 126 px wie im Shop. Kein Titel läuft über.
  - Zoom 200 % (640 × 450) war ohne Befund, die übrigen 14 Ansichten bei 320 px auch.
- Erzwungene Farben: Im dunklen Kontrastthema verschwanden alle Freisteller (Produktbild PZ88, Bilder der Aufgaben- und Kategorie-Kacheln, Bild im Zylinder-Konfigurator).
  - Ursache: `mix-blend-multiply` lässt den weißen Grund der Freisteller in der getönten Fläche aufgehen (Dokument 17, 5.4). Bei erzwungenen Farben wird die Fläche zur Systemfarbe Schwarz, und Multiplizieren mit Schwarz ergibt Schwarz.
  - Änderung: `forced-colors:mix-blend-normal` im Bildrahmen (`src/components/ui/bildrahmen.tsx`) und am Bild im Zylinder-Konfigurator. Dort steht das Bild bei erzwungenen Farben als helles Kästchen; ohne erzwungene Farben ändert sich nichts.
  - Endlose Dekorbilder mit `mix-blend-lighten` auf dunklen Bändern (Startbühne, `band-dunkel-buehne`) bleiben, wie sie sind: Sie sind `aria-hidden`, und auf Schwarz zeigt „lighten“ das Bild.
- Tests:
  - `kategorie-kachel.test.tsx`: `min-w-[min(165px,100%)]` statt fester 165 px; eine feste Mindestbreite ohne Deckel darf nicht zurückkommen; `className="min-w-0"` ersetzt die Mindestbreite, wie der Shop es nutzt.
  - `bildrahmen.test.tsx`: Freisteller tragen `mix-blend-multiply forced-colors:mix-blend-normal`.
  - Bewusst geänderte Erwartung: Der Test der Kachel verlangte `min-w-[165px]`; er verlangt jetzt den Deckel durch die Spaltenbreite. Die Absicht (Kachel nicht kleiner als 165 px, wo der Platz reicht) bleibt.
- Nachmessung: Reflow über alle 184 Seiten der Onpage-Liste bei 320 px (Probe `a137-reflow-sitemap.cjs`): 0 Mängel. Die Probe mit 16 Ansichten bei 320 px, Zoom 200 % und erzwungenen Farben: 0 Mängel, die Freisteller sind im dunklen Kontrastthema sichtbar.
- Prüfungen: mit A-141 im Lauf a141, siehe dort.

## A-139 · Informationsportal und Kundenservice: Ort in Menü, Fuß, Sitemap, Seitensuche und llms.txt (2026-12-12 20:55, Orchestrator)

- Anlass: Mission „Portal und Sortiment“ (Nutzer 12.12. 18:30): Rubriken Informationsportal und Kundenservice mit Unterseiten. Beide Übersichten brauchen Verweise von jeder Seite (Sitemap nimmt nur verlinkte Rubriken auf, Waisentest), und die Inhalte sollen in der Seitensuche zu finden sein.
- Grenzen: `MENUE_GRENZE` (2 Spalten, je 4 Verweise) bleibt fest (G8). G-08 verlangt „Ratgeber und Anleitungen“ unter „Mehr“.
- Entscheidung:
  - Menü „Mehr“, Spalte „Außerdem“: „Kundenservice“ als vierter Verweis neben „Partner werden“, „Ratgeber und Anleitungen“ und „Kontakt“. Mehr Verweise erlaubt die Grenze nicht.
  - Das Informationsportal kommt nicht ins Menü, sondern in den Fuß (Inhalte, vor „Ratgeber“), zusammen mit dem Kundenservice. „Ratgeber und Anleitungen“ im Menü bleibt nach G-08 stehen; ob es „Informationsportal“ heißen und auf die Übersicht führen soll, ist eine Änderung an G-08 und geht als MA-86 an den Inhaber.
  - Sitemap: `/informationsportal` (0,6), die eigenen Bereiche (Lexikon, Normen und Regeln, Selbst gemacht, je 0,5), `/kundenservice` (0,5) und die acht Unterseiten (je 0,4), alle aus den Seitendaten (`PORTAL_BEREICHE`, `KUNDENSERVICE_SEITEN`).
  - Seitensuche: neue Quelle `zusatz` in `baueIndex` (nur auf dem Server, nicht im Rückfallindex des Browsers). Einträge für Portal, Bereiche, jeden Lexikonbegriff (Anker `#begriff-…`, gesucht wird über Begriff und Synonyme, nicht über den ganzen Erklärtext), jede Norm (Anker `#norm-…`), die acht Kundenservice-Seiten und jede häufige Frage (Anker `#frage-…`). Typ „Ratgeber“ mit Herkunft als Hinweis (Lexikon, Regel oder Norm, Kundenservice, Häufige Fragen), damit kein neues Glyph nötig ist.
  - llms.txt: je eine Zeile für Informationsportal und Kundenservice.
- Tests: `navigation.test.ts` (Kundenservice unter „Mehr“, beide im Fuß), `sitemap`- und Waisentest, `route.test.ts` der Indexdaten (Portal, Lexikon- und Normanker, 8 Kundenservice-Seiten, häufige Fragen), `seo-canonical.test.ts` (vier Portalseiten als feste Seiten), `portal.test.ts` (Bereiche, Lexikon, Normen: Schema, Anker, Ziele, Quellen, Stilregeln, kein FAQ- oder DefinedTerm-Markup).
- Umkehrprobe: Entscheidet der Inhaber MA-86 für „Informationsportal“ im Menü, ändert sich nur der Eintrag in `MEHR_LINKS` und die Erwartung in G-08; Sitemap, Suche und Fuß bleiben.

## A-140 · Mission „Portal und Sortiment“, Meilenstein M1: Kundenservice und Informationsportal (2026-12-12 20:55, Nutzer und Orchestrator)

- Anlass: Auftrag des Nutzers vom 12.12. 18:30: nach dem Vorbild großer Fachhändler eine Rubrik Informationsportal und eine Rubrik Kundenservice mit mehreren Unterseiten und Hilfen zum Selbermachen; die Kachel „Zutritt per Chip“ heißt „Elektronische Zutrittslösungen“. Plan und Abnahmekriterien in `.mission/` (Mission Control, Modus autonom).
- Kundenservice (`/kundenservice`, Daten in `src/lib/kundenservice/`):
  - Übersicht und acht Unterseiten: Bestellung und Lieferung, Zahlung und Anzahlung, Widerruf und Rücksendung, Berechtigungsnachweis, Reklamation und Mängel, Unterlagen und Datenschutz, Häufige Fragen, Formulare und Anfragewege.
  - Jede Aussage kommt aus vorhandenen Quellen der Seite (Rubriken, Bezahlwege, Nachweise, Aufbewahrung, Rechtstexte über ihre Schalter). Wo eine Aussage vom Stand einer Entscheidung abhängt (Partnerweg, Rechnungskauf, Widerrufsformular, Abschluss bis zur Freigabe nach A-036), fragt die Seite den Schalter ab und sagt sonst nichts Bestimmtes (R4, R9, R10).
  - Häufige Fragen ohne FAQ-Strukturdaten (R8).
  - Gegenprüfung (Workflow `wf_25cb9466-fbb`, Jury mit Gegenlesern): 28 Befunde, davon 14 widerlegt, 7 bestätigt, 7 teilweise bestätigt; dazu 4 übersehene Punkte. Alle bestätigten, teilweise bestätigten und übersehenen Punkte sind in e275ce2e behoben. Eine Lücke betrifft einen Rechtstext und geht als MA-87 an den Inhaber.
- Informationsportal (`/informationsportal`, Daten in `src/lib/portal/` und `content/lexikon.json`, `content/normen.json`):
  - Übersicht mit fünf Bereichen: Ratgeber, Anleitungen, Lexikon, Normen und Regeln, Selbst gemacht.
  - Lexikon: eine Seite mit Ankern, keine Einzelseiten je Begriff (R3). 57 Begriffe in sieben Bereichen, alphabetisch nach DIN 5007-1. Entwurf durch drei Entwerfer aus dem Bestand, danach Jury (Workflow `wf_c8bd51d9-915`), die jeden Eintrag gegen Fachwissen und die Seiten des Bestands prüfte.
  - Normen und Regeln: 18 Einträge (Normen zu Schließzylindern, Schlössern, Fluchttüren, Beschlägen, Einbruchschutz und die Arbeitsstättenregeln ASR A1.7 und ASR A2.3), jede Quelle beim Herausgeber per Websuche belegt und von der Jury nachgeprüft. Keine Pflicht ohne Rechtsquelle; keine Prüffrist für Panik- und Notausgangsverschlüsse (nicht belegt).
  - Selbst gemacht: Profilzylinder messen und wechseln, Schlüssel fotografieren und einschicken, Schlüsselcode finden, Zylinder pflegen, Batterie im Funkschlüssel wechseln, wann eine Fachkraft nötig ist.
- Widersprüche im Bestand, von der Lexikon-Jury gemeldet:
  - Zylinderlänge: Ratgeber, Anleitung, Berater-Thema und Rückfalldaten sagten „auf die nächsten vollen 5 Millimeter aufrunden“. Das passt nicht zu Systemen mit 27 und 31 Millimetern (BKS PZ88, `content/bks-pz88.json`): Aus 31 würde 35, und der Zylinder stünde zu weit vor. Neu überall: „Liegt ein Wert zwischen zwei lieferbaren Längen, nehmen Sie die nächste längere.“
  - Transponder: „Karte und Transponder sind unabhängig von Strom“ widersprach dem aktiven Transponder von ixalo SE (eigene Batterie, `src/components/zutritt/systeme.ts`). Neu: Karte und Transponder brauchen kein Mobilfunknetz; ein passiver Transponder kommt ohne Batterie aus, ein aktiver hat eine eigene.
  - Sicherungskarte: „Ohne Karte ist später keine Nachbestellung möglich“ (Zylinderkatalog) gegen „Wir prüfen dann, welche Wege es gibt“ (Schließanlagen). Bleibt: Die strenge Aussage deckt sich mit dem Wortlaut des Inhabers in `nachweise.ts`, und die Prüfung der Wege verspricht keinen Nachschlüssel. Das Lexikon sagt „in der Regel nicht möglich“.
- Navigation, Sitemap, Suche und llms.txt: A-139.
- Kachel „Elektronische Zutrittslösungen“: c4405d7c (M1-T01).
- Datenbankbetrieb: Ratgeber und Anleitungen liegen dort in der Datenbank; die Korrektur der Zylinderlänge in `content/guides.json` und `content/tutorials.json` erreicht eine schon befüllte Datenbank nicht (Seed je Sammlung nur einmal). Steht in der Restliste (Block 3).
- Stil: Auf den 13 neuen Seiten meldet `stil.mjs` nur die bekannten Stellen der Hülle und „Fahrzeug-Identifizierungsnummer“. Der Begriff bleibt mit Bindestrich, weil er amtlich so heißt und Pflichtfelder und Tests ihn so führen (`pflicht.ts`, `anfrage-klassen.ts`). Auf der Seite „Zahlung und Anzahlung“ heißt es jetzt „im Ablauf für Autoschlüssel“ statt „Autoschlüssel-Ablauf“.
- Prüfungen am 12.12. (Lauf m1): tsc 0, ESLint 0, Unit 447 Dateien mit 7530 Tests grün (2 übersprungen), Build ohne Fehler, alle 13 neuen Seiten statisch. Browser bei 390 und 1440 px auf den 13 Seiten (26 Ansichten): Status 200, genau eine h1, kein seitliches Scrollen, keine Konsolenfehler, Verweise im Fuß. axe 0 Befunde, Reflow bei 320 px 0 Mängel. Endgültig mit A-141 im Lauf a141.

## A-141 · KI-Berater vollständig: Wissen aller Seiten, eigene Wissensroute, Zugänge aus Suche, Kundenservice und Portal (2026-12-12 23:58, Nutzer und Orchestrator)

- Anlass: Auftrag des Nutzers vom 12.12. 20:25: „Stelle sicher, dass der KI-Chatbot auch komplett vorhanden ist.“
- Bestand vor A-141 (A-125 bis A-129): Der Berater war live, kannte aber nur 13 Themen aus `content/berater/themen/`, Kontakt, Versand, PZ88 und Anfrageartikel (89 Karten). Rubriken, Leistungsseiten, Ratgeber, Anleitungen, Automarken und alles aus M1 (Lexikon, Normen, Kundenservice, häufige Fragen, Portal) fehlten. Erreichbar war er nur über Fuß und Sitemap. Die Karten steckten in der Seite selbst (66 KB von 388 KB). Weil der Fußverweis vorab lädt, holte damit jede Seite das Wissen im Voraus.
- Entscheidung:
  - Stufe 3 aus allen Inhalten (`src/lib/berater/wissen.ts`, rein, ohne Dateizugriff): Rubriken mit Erklärung, verlangtem Nachweis (R13) und Ablauf mit den Werten der Einstellungen, aktive Leistungsseiten, Ratgeber je Abschnitt, Anleitungen mit Kurzantwort und Schritten, Lexikon (57), Normen und Regeln (18, Herausgeber nur mit Namen), Kundenservice mit acht Seiten und jeder häufigen Frage, Informationsportal mit fünf Bereichen, die häufigen Fragen der Wegseiten Autoschlüssel, Gleichschließung und Schließanlagen (22, aus derselben Wahl wie die Seite: gepflegt oder Vorgabe), Automarken mit Modellen und Baujahren im Wortlaut der Markenseite (ohne Beträge). Rubrikkarten tragen zusätzlich den Satz aus dem Nachweiskasten ihrer Wegseite wortgleich (`NACHWEIS_ZITATE`), auch wo die Rubrik beim Bestellen keinen Nachweis verlangt (Gleichschließung: Sicherungskarte für Nachschlüssel; Service vor Ort: Verfügungsberechtigung). Jede Karte kommt aus denselben Daten und Funktionen wie die Seite, auf die sie verweist (R1). Lange Texte werden an Satzgrenzen auf Karten von höchstens 900 Zeichen verteilt („Teil n“). Partnerinhalte bleiben draußen wie bisher.
  - Ergebnis: 520 Karten statt 89.
  - Eigene Route `/ki-berater/wissen` (statisch, JSON, `X-Robots-Tag: noindex`): Die Seite lädt das Wissen einmal je Besuch. Die Seite selbst trägt keine Karten mehr, der Vorabruf über den Fuß bleibt klein. Gezippt 44,7 KB. Die Route wird nach Änderungen im Backend wie der Suchindex mit `revalidatePath('/', 'layout')` neu erzeugt.
  - Berater (`src/components/berater/berater.tsx`): Hinweis „Unser Wissen wird geladen …“. Bei Fehler eine Meldung mit „Erneut laden“, solange sind Fragen gesperrt. Die Frage aus `#frage=` (etwa aus der Suche) wird nach dem Laden gestellt, nur mit der Suche, ohne Modell und ohne Einwilligung; sie steht im Fragment, das der Browser nicht an den Server schickt, und wird danach aus der Adresse entfernt (`history.replaceState(null, …)` wie in der Next-Anleitung). Während eine KI-Antwort läuft, gibt es „Antwort abbrechen“: Der Teil bis dahin ist geprüft wie jede Antwort und als abgebrochen gekennzeichnet. Eine weitere Frage in dieser Zeit bekommt ihre Karten sofort und einen Hinweis, nur keine zweite KI-Antwort; „Gespräch löschen“ beendet eine laufende Antwort. Der Zeichenzähler ist für Vorleser ausgeblendet, angesagt wird nur die Meldung. Sechs Beispiele, darunter DIN EN 1125, Sicherungskarte und Unterlagen für Autoschlüssel.
  - Kernkarte (`content/berater/kern.md`): nennt alle Angebote einschließlich Zweiräder, Sicherheitstechnik, Service vor Ort nach Termin, Kundenservice und Informationsportal (889 von 900 Zeichen).
  - Zugänge: In der Suche ohne Treffer steht neben Anrufen und Kontakt „KI-Berater fragen“, der Suchbegriff wird als Frage übergeben. Unter „Schnell erledigt“ im Kundenservice gibt es einen Verweis, am Ende der häufigen Fragen „Ihre Frage ist nicht dabei“ und im Informationsportal einen Satz zum Berater. Dazu eine Zeile in llms.txt.
  - Quellenprüfung (`pruefung.ts`): Ein Betrag mit Währung („3 Euro“, „39,90 €“) gilt nur als belegt, wenn dieselbe Karte ihn als Betrag nennt. Vorher reichte eine gleiche Ziffer in irgendeinem Zusammenhang derselben Karte („31/40 … 3 Schlüssel“ deckte „kostet 3 Euro“). Das ist eine Verschärfung (G8).
  - Versandkarte verweist auf /kundenservice/bestellung-und-lieferung, die dieselbe Liste aus den Einstellungen zeigt; der leere Warenkorb zeigt sie nicht.
  - Suche im Gedächtnis: „lange“, „kostet“ und „kosten“ zählen zum Fragegerüst (wie „was“ und „bedeutet“ seit Livegang 30). Mit den neuen häufigen Fragen zogen sie sonst eine Frage mit demselben Gerüst im Titel nach oben: „Wie lange ist die Lieferzeit beim PZ88?“ führte zur allgemeinen Lieferfrage statt zur Lieferzeit des PZ88, „Was kostet der Versand?“ zu „Kostet die Anfrage für einen Autoschlüssel etwas?“. „Länge“ ist nicht betroffen (gefaltet zu „laenge“).
- Modelle: Alle 92 Dateien der vier Modellfassungen (Qwen2.5 1,5B und 0,5B, je q4f16_1 und q4f32_1) sind beim Anbieter unverändert erreichbar, geprüft gegen Größe und sha256 in `modell-lock.json` (Probe `a141-modelle-pruefen.py`, höchstens ein Abruf je Sekunde). Ein erster Lauf meldete 12 Abweichungen; Ursache war das Werkzeug: Für Dateien ohne LFS ist das ETag des Anbieters die git-Prüfsumme (sha1), nicht sha256. Nachgerechnet über den ganzen Inhalt stimmten alle.
- Themenvorrang statt gelockerter Erwartungen (G8): Mit allen Seiten im Gedächtnis erklärten Lexikon, Anleitung oder Seitenfrage oft dasselbe wie die Themenkarte mit fast gleicher Punktzahl und standen knapp davor. Ein erster Entwurf weitete dafür vier Erwartungen in `gedaechtnis.test.ts` auf mehrere Karten; die Gegenprüfung wertete das als Lockerung. Stattdessen hat Stufe 2 jetzt einen Vorrang von zehn Prozent (`THEMEN_VORRANG = 1.1` in `suche.ts`, mit eigenem Test): Die vier Erwartungen aus Livegang 30 gelten wieder wortgleich, die zu PZ88-Preis, Zusatzschlüssel (A-129), Lieferzeit und Versand ebenso. Probe mit 18 Fragen bei 1,0 bis 1,5: Erst ab 1,2 überholt die Themenkarte zum PZ88 die Preisliste bei „Zusatzschlüssel“; 1,1 hält alle. Zusätzlich neu: Ratgeber „Zylinder richtig ausmessen“ und Lexikon „Sicherungskarte“ stehen unter den drei Karten ihrer Frage.
- Bewusst geänderte Erwartung: `suche.test.ts` `woerter('Was kostet der Zylinder in 31 / 40?')` enthält „kostet“ nicht mehr (Fragegerüst, siehe oben); geprüft wird dieselbe Zerlegung, nur mit dem neuen Gerüstwort.
- Tests: `wissen.test.ts` (neu, 17 Tests): Jeder Lexikonbegriff, jede Norm, jede häufige Frage, jede Kundenservice-Seite, jeder Portalbereich, jede live geschaltete Rubrik, jede aktive Leistung, jeder Ratgeber, jede Anleitung und jede Marke mit Modellen hat eine Karte. Kennungen eindeutig, Adressen intern, Anker vorhanden, höchstens 900 Zeichen, keine fremden Adressen, keine offenen Platzhalter, Nachweis bei jeder Rubrik mit Nachweis, keine Beträge in Markenkarten, kein Partner-Anschein. Dazu acht Fragen quer durch die Bereiche (auch Nachschlüssel bei Schließanlagen und Versandkosten), jede Seitenfrage mit Anker der Seite, Nachweissätze wortgleich in den Rubrikkarten, die Quellenprüfung auf einer Lexikonkarte und kein Preis aus Zufallsziffern des ganzen Wissens. `pruefung.test.ts`: Beträge mit Währung davor und dahinter, Betrag nur durch Betrag derselben Karte gedeckt. `ki-berater/wissen/route.test.ts` (neu): statisch, noindex, jede Karte besteht `kartenAusJson`, alle Quellen vorhanden, keine internen Felder. `suche/page.test.tsx`: Verweis „KI-Berater fragen“ mit dem Begriff im Fragment, nie in der Abfrage.
- Offen beim Inhaber: Türöffnung (MA-82). „Türöffnung“ findet heute die Lexikonkarte „Elektrischer Türöffner“ (gleicher Wortstamm), weil die Seite zur Türöffnung bewusst nichts sagt. Mit einem Satz des Inhabers wird daraus eine Themenkarte, die vorgeht. Datenschutzerklärung zum Berater (MA-80) unverändert.
- Zweiter Teil nach der Pause (ab 23:34, MISSION CONTROL X/XY, ohne Jury):
  - Wissen aller Seiten: Einleitungen (Unterzeile und Einleitung, nur was die Seite sichtbar zeigt) von 26 Seiten (`src/lib/berater/seiten.ts`, `seiteneinleitungen()` in `seitenfragen.ts`, Karten `daten/seite-…`), die häufigen Fragen von „Service und Termin“ (`service-und-termin/faq.ts`) und eine eigene Karte für ABUS Magtec.1500 mit Ausführungen, Maßen, Schlüsseln und Zylinderpreis aus denselben Funktionen wie die Seite (`src/lib/abus-magtec/fragen.ts`). Partnerseiten bleiben draußen.
  - Themen: 32 Themendateien statt 13. Neu sind Selbst gemacht, Vor Ort und Termin, Standort und Einsatzgebiet, Autoschlüssel-Leistungen, Marken und Modelle, E-Scooter und Seniorenmobile, Fahrradschlüssel, Zweirad und Kleinfahrzeuge, beide Konfiguratoren der Zylinder, Schlüssel einschicken, Sicherheitscheck, Zutritt (Bausteine, Branchen, Behörden, Gewerbe, Konfigurator) sowie Shop und Artikel und ABUS Magtec als zwei getrennte Themen. Jede Aussage trägt ihre Quelle; die Belege der Entwürfe sind einzeln im Repo nachgesehen, der begonnene Jury-Lauf ist nach MISSION CONTROL entfallen.
  - Suche: „dauert“, „funktioniert“ und „läuft“ zählen zum Fragegerüst. Höchstens zwei Abschnitte derselben Quelle gehen in die drei Karten (`JE_QUELLE = 2`, eigener Test). Eine Fragenbatterie mit 150 Fragen aus allen Bereichen und Zielseiten trifft unter den ersten drei Karten 98 Mal (vorher 96). Die Fehlgriffe sind vor allem Tippfehler und freie Umschreibungen; das bleibt eine Idee für später (unscharfe Suche).
  - Bedienung: Nach „Gespräch löschen“, „Erneut laden“ und „Antwort abbrechen“ steht der Fokus wieder im Eingabefeld (WCAG 2.4.3). Beispiele sind gesperrt, bis das Wissen geladen ist.
  - Nachweis in Worten an einer Stelle (`nachweisInWorten` in `src/lib/kundenservice/nachweise.ts`): Formularseite des Kundenservice und Rubrikkarten des Beraters nutzen denselben Satz.
  - Aussagen auf der Website angepasst: Berater-Seite, häufige Fragen, Portal und llms.txt nennen jetzt „die Inhalte unserer Seiten“ statt einer Aufzählung, die nicht mehr vollständig war.
- Prüfungen am 12.12. (Lauf a141, Skill verify): tsc 0, ESLint 0, Unit 449 Dateien mit 7562 Tests grün (2 übersprungen), Build 238 Seiten. Browser bei 390 und 1440 px auf Start, KI-Berater, ABUS Magtec, Service und Termin, Formulare und Anfragen, häufige Fragen und Informationsportal (14 Ansichten): Status 200, kein seitliches Scrollen, keine Konsolenfehler. Funktionsprobe des Beraters (`a141-browser.cjs`: Wissensroute, Frage, Beispiel, `#frage=`, Fehlerfall, Einstiege) ohne Mangel, Wissen 314 KB unkomprimiert.

## A-142 · Runde 7 eingelesen: 94 Gestaltungselemente zugeordnet, Signaturmotiv je Bereich im dunklen Band (2026-12-13 00:15, Orchestrator)

- Anlass: Die 94 Bilder der Runde 7 (89 JPEG, 5 PNG) liegen seit 806dd5d auf main in `_werkstatt/ausbau/bilder/eingang/`. Auftrag des Nutzers: Design maximal aufwerten, die 100 Gestaltungselemente nutzen (12.12. 21:15).
- Zuordnung: Jedes Bild ist nach Motiv und Format einer Kennung GE001–GE100 des Pakets zugeordnet. Abgedeckt sind 77 Kennungen, 17 Bilder sind Doppel (meist Desktop- und Handyfassung einer Signatur). Es fehlen GE001, 007–010, 031, 044, 050, 062, 063, 069, 070, 073–077, 080, 083, 086, 088, 091 und 096. Formate: 37× 1:1, 36× 16:9, 17× 9:16, 4× 4:3. Alle in Graustufen auf Schwarz, sauber freigestellt.
- Entscheidung: Die neun Signaturmotive (GE003–GE006, GE011–GE024) bekommen jeweils eine Bildstelle im dunklen Abschlussband („Beratung und Kontakt“), weil dieses Band auf jeder Bereichsseite gleich aussah. Je Bereich ein Motiv, das zur Sache passt:
  - Schließbart (GE019/GE020): Fahrzeuge und Zweiräder.
  - Profilnuten (GE021/GE022): Schlüssel nach Code.
  - Rohlingsfächer (GE015/GE016): Schlüssel nach Vorlage, Schlüssel einschicken, Shop, Artikel.
  - Stiftsäulen (GE003/GE004): Gleichschließung, BKS PZ88, ABUS Magtec.
  - Kern (GE005/GE006): Schließanlagen.
  - Stiftkreis (GE011/GE012): Zutritt.
  - Rändelband (GE013/GE014): Tür- und Schließtechnik.
  - Guilloche (GE023/GE024): Sicherheitstechnik.
  - Federachse (GE017/GE018): Service, Kundenservice, Portal, Ratgeber, Anleitungen.
  - Startseite, Standorte und Partner bleiben ohne Motiv.
- Umsetzung: `src/lib/visual/band-signatur.ts` (Zuordnung nach erstem Pfadteil), `src/components/layout/band-signatur.tsx` (Art Direction mit `getImageProps`: ab 1024 px 16:9 rechts auf 62 % der Breite, darunter 16:10 unter dem Text, `mix-blend-lighten`, `aria-hidden`, lazy). Bänder mit eigenem Bild oder Dekor bleiben unverändert. Im Band mit Bühne entfällt das Zylinderbild, wenn ein Motiv steht; HUD und Partikel bleiben. Dateien in `src/bilder/signatur/` als WebP in Graustufen (Desktop 1600×900, Handy 960×600 als Ausschnitt um das Motiv der 9:16-Fassung), jede unter 120 KB.
- Prüfungen (Skill verify, 13.12.): tsc 0, Unit 15 Dateien mit 147 Tests grün (Zuordnung, Dateigrößen, Band mit und ohne Motiv), Build ohne Fehler, Browser bei 390 und 1440 px auf acht Bereichsseiten (16 Ansichten) ohne Mangel. Ausschnitte der Bänder angesehen: Motiv rechts neben dem Text bzw. darunter, keine Überdeckung, Text lesbar.

## A-143 · Meide-Liste im Bestand: Überschriften-Maske nur im ersten Abschnittskopf, keine Pillenknöpfe (2026-12-13 00:15, Orchestrator)

- Anlass: DESIGN.md (MISSION CONTROL XY §7) verbietet die gleiche Einblendung auf jedem Abschnitt und Pillenknöpfe. Der Bestand ließ jede Abschnittsüberschrift hinter derselben Maske aufsteigen (M6), auf der Startseite siebenmal.
- Entscheidung:
  - Die Maske bleibt nur im ersten Abschnittskopf einer Seite. Spätere Köpfe stehen ruhig, ihre Abschnitte zeigen die eigene Einblendung (Karten gestaffelt, Bilder mit Iris oder Vorhang, Schritte). Reines CSS über `section:has([data-ein-art='titel']) ~ section`; ohne `:has()` bleibt es beim Bestand.
  - Knopfradius (10 px) statt `rounded-full` für Beispielfragen des Beraters, Schrittfolgen (`SchrittPillen`), Schritte der Formularführung (`FlowShell`) und die Typ- und Merkmalsverweise unter Autoschlüssel-Customizing und Gehäuseteile. Feldradius (8 px) für die Etiketten im Schließungsschema, kleiner Radius für das Etikett „Vorschlag“ in der Fahrzeugsuche. Rund bleiben Zahlkreise, Punkte, Fortschrittsbalken und der Schalter der Cookie-Einstellungen.
  - Beispielfragen des Beraters linksbündig mit Innenabstand, damit zweizeilige Fragen sauber stehen.
  - Toter Code entfernt: `.sm24-glass-pill` und `sm24-puls` (ohne Verwendung seit dem Wegfall des Glas-Chips am 07.12.).
- Bewusst geänderte Erwartung: `schritt-pillen.test.tsx` prüft jetzt `rounded-knopf` und schließt `rounded-full` aus. Das ist eine neue Gestaltungsvorgabe, keine Lockerung (G8).
- Nachtrag zu A-142: Die volle Testreihe fand einen Test, den der gezielte Lauf von A-142 nicht abdeckte. `schliessanlagen/page.test.tsx` zählt die Fotos außerhalb des Kaufabschnitts und sah das Signaturmotiv als viertes Bild. Der Test nimmt jetzt das Motiv „Kern“ heraus, verlangt, dass es da ist, und zählt weiter genau drei Fotos. Die Erwartung ist damit strenger, nicht lockerer. `main` war nicht betroffen.
- Prüfungen (Skill verify, 13.12.): tsc 0, ESLint 0, Unit 450 Dateien mit 7566 Tests grün (2 übersprungen), Build ohne Fehler. Browser bei 390 und 1440 px auf Start, KI-Berater, Customizing, Service und Termin, Kontakt, Gleichschließung und Schließanlagen (14 Ansichten) ohne Mangel. Gemessene Animation der Überschriften: auf Start, Schließanlagen, Kundenservice und Shop nur der erste Kopf mit `sm24-titel-maske`, alle weiteren `none`.

## A-144 · M2-T06: Anfrageseiten erklären Ablauf, Unterlagen, Nachweis und Antwortweg (2026-12-13 00:28, Orchestrator)

- Anlass: Mission „Portal und Sortiment“, Meilenstein M2 (dünne Seiten). Die Erhebung M2-T01 (Onpage-Lauf 13.12.) fand 68 indexierbare Seiten unter 300 Wörtern, darunter neun Anfrage- und Formularseiten mit 129 bis 276 Wörtern.
- Entscheidung:
  - Neuer Baustein „So läuft Ihre Anfrage ab“ (`src/components/kundenservice/anfrage-kontext.tsx`) unter dem Formular. Er zeigt die Schritte der Rubrik mit Text (Platzhalter aus den Einstellungen), die Unterlagen, den Nachweis der Berechtigung (R13, `nachweisInWorten`), den Abschluss des Weges und den Antwortweg (Vorgangsnummer, Stand Ihres Auftrags).
  - Alles kommt aus denselben Daten und Sätzen wie „Formulare und Anfragen“ im Kundenservice. Die Sätze dazu liegen jetzt an einer Stelle (`src/lib/kundenservice/wege.ts`: `ABSCHLUSS_TEXT`, `abschlussHeute`, `UNTERLAGE_TEXT`, `ANTWORTWEG_SATZ`), der Antwortweg im Wortlaut der Bestätigung jedes Anfrage-Weges (R1).
  - Der Baustein erscheint nur, solange die Rubrik live ist. Bei pausierter Rubrik zeigt die Seite schon den Hinweis mit Telefon.
  - Eingebaut in Autoschlüssel, Motorrad, die gemeinsame Fahrzeug-Anfrage (Roller, E-Scooter, Seniorenmobil, Fahrrad, „Fahrzeug nicht gefunden“), Schlüssel nach Vorlage, Einsendung anmelden und Beratung (dort ohne Schritte, die Seite zeigt den Ablauf schon).
  - Für die Formulare ohne Rubrik („Anfrage zu einer Leistung“, Kontakt) gibt es „Antwort und passende Wege“: Antwortweg und die Wege, die einen Nachweis verlangen, gruppiert wie auf „Nachweise und Unterlagen“.
- Ergebnis (Wörter im Hauptinhalt, eigene Zählung wie `onpage.mjs`): Autoschlüssel 489, Motorrad 333, Roller 446, Vorlage 462, Kontakt 321, Beratung 347. Unter 300 bleiben Fahrrad 279, Einsendung 290 und Anfrage zu einer Leistung 231. Sie gelten als Formularseiten mit vollständiger Erklärung; weiterer Text nur mit neuer Quelle.
- Tests: `anfrage-kontext.test.tsx` prüft Schritte, Unterlagen, Nachweis, Abschluss, Antwortweg, keine offenen Platzhalter, „ohne Schritte“, den heutigen Abschluss beim Gehäuse, den Wegfall bei nicht live geschalteter Rubrik und im allgemeinen Baustein nur Wege mit Nachweis.
- Prüfungen (Skill verify): tsc 0, ESLint 0 auf den betroffenen Pfaden, Unit 17 Dateien mit 200 Tests grün, Build ohne Fehler, Browser bei 390 und 1440 px auf den neun Seiten und „Formulare und Anfragen“ (20 Ansichten) ohne Mangel. Ausschnitte angesehen: Schritte links, Liste rechts (1440), untereinander (390).

### Livegang 38 (2026-12-13 00:26)
- main per Fast-Forward 25055082 → d6fcaf09 (A-142, A-143). Ausgeliefert ab 00:21:19. `livegang/lauf.sh`: http, Vergleich und Tiefenvergleich ohne Fehler, robots.txt unverändert, alle fünf Nebendomains leiten mit 308 auf www.schluesselmacher24.de.

## A-145 · M2-T05: Leistungsseiten mit Normen und Fachbegriffen (2026-12-13 00:40, Orchestrator)

- Anlass: M2 (dünne Seiten). 16 der 17 Leistungsseiten unter Tür- und Schließtechnik und Sicherheitstechnik lagen nach der Erhebung M2-T01 unter 300 Wörtern. Ihr Text kommt aus dem Backend (`service-pages`) und ist Inhaberwortlaut.
- Entscheidung:
  - Neuer Abschnitt „Normen und Fachbegriffe“ (`src/components/leistung/leistungs-wissen.tsx`) nach Kaufkarten und Artikeln. Er zeigt je Norm Kennung, Gegenstand und den Satz „Was das für Sie bedeutet“, je Begriff den ersten Absatz des Lexikons. Beides steht im selben Wortlaut wie im Informationsportal und verlinkt auf den Eintrag (R1).
  - Die Zuordnung steht im Code (`src/lib/leistungen/wissen.ts`), weil die Seiten aus dem Backend kommen. Zugeordnet ist nur, was der Text der Leistung selbst nennt: Bauteil, Maß oder Funktion. Beispiele: Türschließer → DIN EN 1154, DIN EN 1155, Türschließer, Feststellanlage. Panik- und Fluchttürtechnik → DIN EN 179, DIN EN 1125, DIN EN 13637, ASR A2.3 und vier Begriffe.
  - Ohne eindeutigen Bezug bleibt der Abschnitt weg: Türzusatzschlösser, technische Beratung, Videoüberwachung, Alarmtechnik, smarte Funktionen, Panik- und Alarmtaster (R3, R4). Smarte Funktionen meinen Licht und Schaltmodule, nicht elektronische Schlösser. Deshalb gibt es dort keine DIN EN 14846 oder 16867.
  - Die Flächenfolge zählt den neuen Abschnitt mit (`wechselndeFlaechen`).
- Ergebnis (Wörter im Hauptinhalt): Profilzylinder 644, Panik 501, Reparatur 450, Einsteckschlösser 427, Schutzbeschläge 411, mechanischer Schutz 407, kombinierte Konzepte 362, Mehrfachverriegelungen 343, Türschließer 335. Unter 300 bleiben acht Seiten: Außenhautsicherung 277, Videoüberwachung 257, Panik- und Alarmtaster 254, Alarmtechnik 247, Montage und Anpassung 244, smarte Funktionen 241, technische Beratung 178, Türzusatzschlösser 172. Mehr Text braucht dort Angaben des Inhabers zu Umfang, Herstellern und Ablauf (MA-88).
- Tests: `wissen.test.ts` prüft, dass jede Zuordnung auf eine vorhandene Leistung, Norm und einen vorhandenen Begriff zeigt, sowie Reihenfolge und Anker. `leistungs-wissen.test.tsx` prüft beide Gruppen, die Variante nur mit Normen und den leeren Fall.
- Prüfungen (Skill verify): tsc 0, ESLint 0 auf den betroffenen Pfaden, Unit 7 Dateien mit 34 Tests grün, Build ohne Fehler, Browser bei 390 und 1440 px auf sechs Leistungsseiten (12 Ansichten) ohne Mangel. Ausschnitte bei 390 und 1440 px angesehen: zwei Spalten (1440), untereinander (390).

### Livegang 39 (2026-12-13 00:46)
- main per Fast-Forward d6fcaf09 → b446afa8 (A-144, A-145). Vorher volle Prüfung: ESLint 0 über alles, Unit 453 Dateien mit 7577 Tests grün. Ausgeliefert ab 00:41:49. `livegang/lauf.sh`: http, Vergleich und Tiefenvergleich ohne Fehler, robots.txt unverändert, alle fünf Nebendomains leiten mit 308 auf www.schluesselmacher24.de. Stichprobe der Produktion: „So läuft Ihre Anfrage ab“ (Autoschlüssel), „Antwort und passende Wege“ (Kontakt), „Normen und Fachbegriffe“ (Türschließer), „Normen zu dieser Leistung“ (Außenhautsicherung) vorhanden, Alarmtechnik ohne Abschnitt.

## A-146 · M2-T04: Anleitungen mit Fachbegriffen, Einleitung des Abschnitts je Inhalt (2026-12-13 00:48, Orchestrator)

- Anlass: M2-T04 (Anleitungen vertiefen). Die acht veröffentlichten Anleitungen lagen bei 128 bis 209 Wörtern. Ihr Text kommt wie die Leistungsseiten aus dem Backend.
- Entscheidung:
  - Die Anleitungen bekommen denselben Abschnitt wie die Leistungsseiten (A-145), mit eigener Zuordnung in `src/lib/tutorials/wissen.ts`. Zugeordnet ist nur, was der Text der Anleitung selbst nennt. Der Begriff, den die Anleitung ohnehin erklärt, fehlt: kein „gleichschließend“ in „Was bedeutet gleichschließend?“, kein Hauptschlüssel in „Was ist HS und GHS?“. „Not- und Gefahrenfunktion“ bleibt deshalb ohne Abschnitt.
  - Die Auflösung in Texte und Anker ist jetzt eine gemeinsame Funktion (`wissenAus`).
  - Korrektur zu A-145: Die Einleitung nannte immer „Normen und Begriffe“, auch wenn nur eines von beiden gezeigt wird (Montage und Anpassung, Außenhautsicherung). Titel und Einleitung folgen jetzt dem Inhalt.
  - Werkzeug, Dauer und typische Fehler je Anleitung (DoD von M2-T04) stehen nicht im Repo. Sie werden nicht erfunden (R4). Die Angaben kommen vom Inhaber (MA-89). M2-T04 bleibt deshalb blockiert.
- Ergebnis (Wörter im Hauptinhalt): Profilzylinder messen 422, Schlüssel fotografieren 347, Schlüssel nach Code 306. Unter 300 bleiben Autoschlüssel fotografieren 263, Schlüssel einschicken 259, gleichschließend 247, Not- und Gefahrenfunktion 228, HS und GHS 222.
- Tests: `src/lib/tutorials/wissen.test.ts` prüft vorhandene Anleitungen, Normen und Begriffe, das Weglassen des Themenbegriffs und die Anker.
- Prüfungen (Skill verify): tsc 0, ESLint 0 auf den betroffenen Pfaden, Unit 19 Dateien mit 185 Tests grün, Build ohne Fehler, Browser bei 390 und 1440 px auf drei Anleitungen und zwei Leistungsseiten (10 Ansichten) ohne Mangel. Ausschnitte angesehen: Profilzylinder messen (Norm und Begriffe), Montage und Anpassung (nur Begriffe, passende Einleitung).

## A-147 · M2-T03: Ratgeber mit belegter Vertiefung (2026-12-13 00:55, Orchestrator)

- Anlass: M2-T03 (Ratgeber vertiefen). Die acht Ratgeber hatten 99 bis 222 Wörter Grundtext aus dem Backend. Ziel der Mission war 800 Wörter, Normen und Zahlen nur mit Quelle.
- Entscheidung:
  - Neue Datei `content/ratgeber-vertiefung.json` mit 41 Abschnitten (rund 2.550 Wörter) für alle acht Ratgeber. Jeder Abschnitt nennt seine Quellen im Repo: Lexikon, Normen, Systemerklärungen, Rubriken, Anleitungen und den Ratgeber selbst. Die Seite hängt die Abschnitte an den Grundtext an (`src/lib/ratgeber/vertiefung.ts`), im selben Lesefluss und Inhaltsverzeichnis. Doppelte Überschriften fallen weg.
  - Der Test `vertiefung.test.ts` verlangt je Abschnitt eine Quelle im Repo. Jede Zahl im Text muss in einer der genannten Quellen stehen, etwa 3 Millimeter Überstand, ES 0 bis ES 3, RC 1 N bis RC 6 und 17 Zeichen der FIN. Überschriften dürfen sich mit dem Grundtext nicht doppeln.
  - Keine Rechtsaussagen über den Bestand hinaus (R10). Mietrecht und Kameraregeln bleiben, wie sie im Grundtext stehen. Keine Fristen, Preise oder Anzahlungsbeträge (G9). Der Ablauf der Autoschlüssel-Anfrage folgt dem Wortlaut der Rubrik, ohne die Platzhalter.
  - Entscheidung: Die Ratgeber enden beim belegten Inhalt und werden nicht bis 800 Wörter aufgefüllt (R3, Informationsgewinn-Probe). M2-T03 gilt damit als erledigt.
- Ergebnis (Wörter im Hauptinhalt): Zylinder ausmessen 714, Schließanlage 645, mechanisch oder elektronisch 640, Einbruchschutz 586, Wohnungsschlüssel verloren 574, Autoschlüssel verloren 562, Kopie oder Programmierung 486, Schlüsselcode 454.
- Prüfungen (Skill verify): tsc 0, ESLint 0 auf den betroffenen Pfaden, Unit 4 Dateien mit 13 Tests grün, Build ohne Fehler, Browser bei 390 und 1440 px auf vier Ratgebern (8 Ansichten) ohne Mangel. Ausschnitt „Zylinder richtig ausmessen“ (1440) angesehen: Abschnitte mit Profillinie wie der Grundtext.


## A-148 · M2-T02, Teil 1: Festartikel zeigen ihre Fachbegriffe (2026-12-13 01:00, Orchestrator)

- Anlass: M2-T02 (Festartikel). Die 15 Herstellerartikel auf Anfrage hatten 150 bis 240 Wörter. Ziel der Mission sind 300 Wörter, jede Angabe mit Herstellerquelle.
- Entscheidung:
  - Neue Zuordnung `src/lib/shop/artikel-wissen.ts`. Jeder Artikel bekommt nur die Fachbegriffe aus dem Lexikon, die sein Name, seine Beschreibung, seine Merkmale oder Schlagworte selbst nennen (etwa Wendeschlüssel, Doppel-, Halb- und Knaufzylinder, Sicherungskarte, Anbohrschutz, elektronischer Zylinder). Die Artikelseite zeigt sie mit dem gemeinsamen Baustein `LeistungsWissen` vor „Weiter im Shop“.
  - Normen stehen auf Artikelseiten bewusst nicht. Eine Norm neben einem Produkt liest sich wie eine Prüfaussage zu diesem Produkt, und die ist für keinen Artikel im Repo belegt (R4).
  - Fenster-, Vorhangschloss- und Schlüsseltresor-Artikel bekommen keine Begriffe. Das Lexikon hat dafür keinen passenden Eintrag. BKS PZ88 hat eine eigene Seite und bleibt unverändert.
  - Die Wortzahl ist danach noch unter 300 (150 bis 275). Die Herstellerangaben je Artikel folgen als eigener Schritt mit Quelle. M2-T02 bleibt offen.
- Tests: `artikel-wissen.test.ts` prüft vorhandene Artikel und Begriffe, leere Normlisten und je ein Beispiel mit und ohne Begriffe.
- Prüfungen (Skill verify): tsc 0, ESLint 0 auf den betroffenen Pfaden, Unit 11 Dateien mit 86 Tests grün, Build ohne Fehler, Browser bei 390 und 1440 px auf drei Artikelseiten (6 Ansichten) ohne Mangel. Ausschnitte BKS PZ66 (390) und ABUS HomeTec Pro (1440) angesehen.

### Livegang 40 (2026-12-13 01:12)

- main per Fast-Forward von b446afa8 auf 0d6be9c9 (A-146 Anleitungen, A-147 Ratgeber, A-148 Festartikel). Vorher volle Prüfung: ESLint 0, Unit 456 Dateien mit 7584 Tests grün (2 übersprungen).
- Deployment READY, ausgeliefert ab 01:06:46. `livegang/lauf.sh` gegen die Grundlinie von Livegang 39: http 0, vergleich 0, vergleich-tief 0, robots.txt gleich, alle fünf Nebendomains 308 auf www.
- Stichprobe in Produktion: BKS PZ 66 „Fachbegriffe kurz erklärt“ 1, ABUS 65 ohne Abschnitt 0, Profilzylinder messen „Normen und Fachbegriffe“ 1, Ratgeber Zylinder neue Überschrift 1, Außenhautsicherung „Normen zu dieser Leistung“ 1, Montage „Fachbegriffe kurz erklärt“ 1.

## A-149 · M2-T02, Teil 2: Festartikel mit Herstellerangaben (2026-12-13 01:16, Orchestrator)

- Anlass: M2-T02 verlangt technische Angaben je Festartikel mit Herstellerquelle.
- Entscheidung:
  - Neue Datei `content/artikel-herstellerangaben.json` mit Quelle (Produktseite des Herstellers), Stand und Angaben je Artikel. Die Artikelseite hängt die Angaben an die Eigenschaften an und nennt darunter Hersteller und Stand. Eigene Worte, Zahlen wie beim Hersteller; keine Preise, Lieferzeiten oder Testurteile (G9, R5). Die Testnote der WinSafe und die Polizei-Empfehlung bleiben deshalb draußen.
  - Aufgenommen ist nur, was am Seitentext geprüft ist. BKS nuvius, BKS PZ 66 und die drei BURG-WÄCHTER-Artikel sind gegen den Rohtext der Seite geprüft. Bei BKS janus8000, helius4000 und detect3000 lehnt bks.de den direkten Abruf ab; dort gilt nur, was zwei unabhängige Auslesen mit gleichem Wortlaut liefern. Was nur eine Auslese nannte, fehlt.
  - Normen erscheinen auf Artikelseiten jetzt dort, wo der Hersteller sie für das Produkt nennt (EN 1303, DIN 18252 bei BKS). Der Test verlangt, dass jede zugeordnete Norm in den Herstellerangaben des Artikels steht; ABUS-Artikel bleiben ohne Norm.
  - abus.com lehnt jeden Abruf ab (403). Keine Umgehung (G1), keine Angaben aus Suchausschnitten (R4). Die sieben ABUS-Artikel bleiben unverändert; MA-90 bittet um die Datenblätter.
  - Entscheidung: kein Auffüllen auf 300 Wörter (R3). M2-T02 ist für BKS und BURG-WÄCHTER erledigt und wartet für ABUS auf MA-90.
- Ergebnis (Wörter im Hauptinhalt): BKS janus8000 377, helius4000 359, detect3000 411, nuvius 448, PZ 66 417; BURG-WÄCHTER Key Safe 30 SB 186, secuENTRY 265, WinSafe 252; ABUS unverändert 150 bis 240.
- Tests: `herstellerangaben.test.ts` prüft vorhandene Artikel, Hersteller und Quelldomain, keine doppelten Eigenschaften, keine Preise, Lieferzeiten oder Testurteile. `artikel-wissen.test.ts` prüft Normen gegen die Herstellerangaben.
- Prüfungen (Skill verify): tsc 0, ESLint 0 auf den betroffenen Pfaden, Unit 13 Dateien mit 109 Tests grün, Build ohne Fehler, Browser bei 390 und 1440 px auf vier Artikelseiten (8 Ansichten) ohne Mangel. Ausschnitte Eigenschaften BKS PZ 66 (1440) und WinSafe WS 22 (390) angesehen.

## A-150 · M2-T07, Teil 1: Faktenprüfung, Slop-Vergleich, Rechtstexte (2026-12-13 01:24, Orchestrator)

- Anlass: M2-T07 (Fakten-Jury, slopscan, Textgleichheit) für die fertigen Teile von M2 (A-144 bis A-149).
- Entscheidung: Ultracode ist an, deshalb läuft die Faktenprüfung als Workflow: fünf Lose (vier Mal zwei Ratgeber-Vertiefungen, dazu die Anfrage-Kontexte), je ein Haiku-Prüfer gegen die Quellen im Repo, dann je Los mit Befund ein Haiku-Gegenprüfer, der den Befund zu widerlegen versucht. Das weicht vom Kern ab („keine Jury“); die Einstellung des Nutzers hat Vorrang.
- Ergebnis: 165 Aussagen geprüft, 8 Befunde, davon 7 haltbar. Sechs sind behoben:
  - Knaufzylinder: Der Knauf sitzt „meist“ innen, nicht immer (Lexikon).
  - Schließanlage: Weitere Zylinder bestellt man mit der Sicherungskarte; die Bedingung „Schließung hinterlegt“ gilt nur für die Gleichschließung.
  - Unterlagen aufbewahren: Statt „niemand kann bestellen“ steht jetzt der Wortlaut des Lexikons, dass die Sicherungskarte der Nachweis ist.
  - Not- und Gefahrenfunktion: Statt „gleich mitbestellen“ steht jetzt „nicht jede Bauform“ und das Beispiel BKS PZ 88 mit Quelle.
  - Rohling: „Jede Kopie beginnt …“ ist durch die Begriffserklärung ersetzt.
  - Gehäuse: Der verallgemeinernde Satz „Nicht jeder Schaden …“ ist gestrichen.
- Der siebte haltbare Befund ist kein Fehler: Auf der Roller-Anfrage nennt die Zeile „Unterlagen“ nur die Pflichtfotos, den Fahrzeugschein oder Ersatznachweis nennt die Zeile „Nachweis der Berechtigung“ direkt darunter. Keine Änderung.
- Slop-Scan: 11 Ansichten von M2 bei 390 und 1440 px, einmal auf dem Stand vor M2 (Livegang 38, eigener Build) und einmal auf dem heutigen Stand. Alle 22 Zeilen sind gleich (Index 4 bis 6 aus Radien, Bewegungsklassen und Einblendungen der ganzen Seite). M2 bringt keinen neuen Befund.
- Textgleichheit: Seit Livegang 38 ist keine Datei der Rechtsseiten geändert (git diff).
- M2-T07 bleibt offen, bis T02 (ABUS, MA-90) und T04 (MA-89) entschieden sind.
- Prüfungen (Skill verify): Unit Ratgeber 3 Dateien mit 9 Tests grün (jede Zahl mit Quelle), Build ohne Fehler, Browser bei 390 und 1440 px auf zwei Ratgebern (4 Ansichten) ohne Mangel, beide neuen Sätze im ausgelieferten HTML.

### Livegang 41 (2026-12-13 01:35)

- main per Fast-Forward von 0d6be9c9 auf 594adf82 (A-149 Herstellerangaben, A-150 Faktenprüfung). Vorher volle Prüfung: ESLint 0, Unit 457 Dateien mit 7587 Tests grün (2 übersprungen).
- Deployment READY, ausgeliefert ab 01:30:07. `livegang/lauf.sh` gegen die Grundlinie von Livegang 40: http 0, vergleich 0, vergleich-tief 0, robots.txt gleich, alle fünf Nebendomains 308 auf www.
- Stichprobe in Produktion: BKS PZ 66 „Produktseite von“ 1 und „Klasse 6 nach EN 1303“ 1, WinSafe WS 22 „Produktseite von“ 1, Ratgeber Schließanlage „Mit ihr bestellen Sie später“ 1, Ratgeber Zylinder ausmessen „Maß B ist dann die Knaufseite“ 1.

## A-152 · M3: Schlüssel nach Code mit Kacheln, Galerie, Sortierung und vollständiger Herstellerseite (2026-12-13 01:55, Orchestrator)

- Anlass: M3-T01 bis T04 (Mission „Portal und Sortiment“).
- Entscheidung:
  - T01: Die Herstellerübersicht steht als Kachelraster über der Trefferliste. Jede Kachel trägt nur Daten: Logo nur mit Freigabe (R12), Name, Zahl der Produkte und Systeme, die ersten drei Systemnamen, „ab“ nur aus lieferbaren Produkten (R9) und darunter den Preis-Pflichtzusatz. Ohne echte Linien bleibt der Leerzustand „Code anfragen“ (A-046); erfunden wird keine Herstellerliste (R4, MA-34). Die Töne der Abschnitte wechseln weiter (K-006): Ablauf jetzt grau, „Passende Bereiche“ weiß.
  - T02: Umschalter Liste/Galerie (zwei Knöpfe mit `aria-pressed`, 44 px). Die Liste mit Kaufzeile bleibt Standard. Die Galerie zeigt je Hersteller ein Raster; die Kachel nennt Hersteller und System, Titel, Codeform, Preis je Stück oder die Verfügbarkeit. Code-Treffer behalten Hinweis und Knopf.
  - T03: Sortieren nach Empfohlen (Gruppierung FA-11-04), Name A–Z (Zahlen als Zahlen), Hersteller A–Z und Neueste zuerst. „Neueste zuerst“ erscheint nur, wenn mindestens zwei Linien ein Anlagedatum tragen; dafür liest die Datenschicht `createdAt` aus dem Backend (additiv, keine Migration). Code-Treffer stehen in jeder Sortierung oben (A-110).
  - T04: Die Herstellerseite nennt vor der Bestellung, wo der Code steht (Ratgebersatz und gepflegte Hinweise der Linien, sonst der Satz der Rubrikdaten), den Berechtigungsnachweis im Wortlaut der Bestell- und Anfragewege (R13) und den Bestellweg wie die Übersicht: Kaufschritte nur mit lieferbarem Produkt, sonst die Schritte der Anfrage.
- Prüfung: Browserblick auf einer lokalen Vorschau mit erfundenen Linien (nicht committet), dazu der heutige Stand ohne Linien.

### Livegang 42 (2026-12-13 02:02)

- main per Fast-Forward von 594adf82 auf 1804384f (A-152, M3). Vorher volle Prüfung: ESLint 0, Unit 461 Dateien mit 7605 Tests grün (2 übersprungen).
- Deployment ausgeliefert ab 01:55:29. `livegang/lauf.sh` gegen die Grundlinie von Livegang 41: http 0, vergleich 0, vergleich-tief 0, robots.txt gleich, alle fünf Nebendomains 308 auf www.
- Stichprobe in Produktion: /schluessel-nach-code „Vom Code zur Anfrage“ 2, „Code anfragen“ 19, „Passende Bereiche“ 2, „Schlüssel nach Hersteller“ 0 (ohne Linien keine Kacheln, wie vorgesehen); /schluessel-nach-code/hersteller/bks 404 (ohne Linien keine Herstellerseite, FA-11-05).

## A-154 · M4: Branchenseiten mit Pflichten, Prüfliste als PDF und vorbelegter Anfrage (2026-12-13 02:50, Orchestrator)

- Anlass: M4-T01 bis T05 (Mission „Portal und Sortiment“, Z-06).
- Entscheidung:
  - Neun Branchen in der Reihenfolge der Objektzahlen (Destatis, Recherche M4-T01): Wohnungswirtschaft, Schulen, Kitas, Hotels und Pensionen, Pflegeheime, Kliniken, Einzelhandel, Praxen und Apotheken, Büros und Verwaltungen. Daten in `content/branchen.json` mit zod-Schema (`src/lib/branchen.ts`); keine Sammlung im Admin, darum `meta` statt `seo` und beide Vorlagen in `OHNE_SAMMLUNGS_SEO` wie Informationsportal und Kundenservice.
  - Jede Pflicht zeigt die Art der Quelle (Gesetz, Verordnung, Technische Regel, Muster der Bauministerkonferenz, Richtlinie, Regel der Unfallversicherung), die Fundstelle und den Herausgeber mit Link. Darunter fest „Keine Rechtsberatung“ mit den Stellen, die verbindlich Auskunft geben (R10). Keine Referenzen, Kunden oder Preise (R4, R9).
  - Übersicht `/branchen` als Zeilenliste mit Kurztext und Anfrageweg, keine Kacheln mit Symbol (Meide-Liste). Branchenseiten statisch (`dynamicParams = false`), unbekannte Branche 404.
  - Prüfliste als PDF je Branche (`/branchen/<slug>/pruefliste.pdf`, beim Build erzeugt, `noindex`, Stand nur mit Datum über das neue Feld `standOhneZeit`).
  - „Kostenlos anfragen“ führt in den passenden Konfigurator mit vorbelegter Objektart; der Schließanlagen-Konfigurator liest dafür `?objekt=` wie der Zutrittskonfigurator (nur bekannte Arten, ohne „Anderes Objekt“; ein Zwischenstand geht vor, bei Abweichung fragt die Seite nach).
  - Der KI-Berater kennt die Branchen (Übersicht, je Branche Einleitung, Pflichten mit Fundstelle ohne Adresse, Prüfliste, Hinweis und jede sichtbare Frage).
- Faktenprüfung (Workflow, Haiku-Prüfer und Gegenprüfer je drei Branchen): 11 Befunde, 10 bestätigt, 1 widerlegt (Sperren verlorener Medien ist auf /elektronische-zutrittsloesungen belegt). Nachgebessert: Geltungsbereich der MBO (notwendiger Treppenraum zum Keller, notwendige Flure), Muster-Beherbergungsstättenverordnung nicht als Landesrecht, kein Geltungsbeginn der BfArM-Richtlinie ohne Beleg, Klemmschutz wie DGUV Regel 102-602, Notöffnungstaster nur an Fluchttüren, Fluchtwege „möglichst“ kurz, keine Zusage „sofort gesperrt“. Gleichlautende Stellen in den übrigen Branchen mit angepasst (15 Stellen). Nachprüfung der 15 Stellen (Prüfer und Gegenprüfer): 13 richtig, 2 bestätigt und nachgebessert (Klemmschutz belegt DGUV Regel 102-602 nur an Eingangstüren, Fluchtwege mit Nachrang und „in angemessener Form“), dabei auch Pflicht, Türen und Prüfliste der Kita und die Pflicht im Einzelhandel angeglichen.
- Informationsgewinn (R3): je Seite 531 bis 685 Wörter, davon 52 bis 85 % nur auf dieser Seite. Gemeinsam sind die Pflichten, die in mehreren Branchen gelten (ASR A2.3, BtM-Richtlinie, MBO), und der Projektablauf; jede Seite hat eigene Türen, Fragen, Prüfliste und Pflichtenauswahl.
- Prüfungen: tsc 0, ESLint 0, Unit 465 Dateien grün nach drei Nachbesserungen (Routenliste, Kanon-Ausnahme, Linkvorlage für den Waisen-Melder), Build mit 9 Branchenseiten und 9 PDFs, Browser bei 390 und 1440 px auf /branchen, /branchen/schulen und /branchen/praxen-und-apotheken ohne Mangel.

### Livegang 43 (2026-12-13 02:41)

- main per Fast-Forward von 1804384f auf 959b5472 (A-154, M4 Branchen). Vorher volle Prüfung: ESLint 0, Unit 465 Dateien mit 7627 Tests grün (2 übersprungen), Build, Browser 12 Ansichten ohne Mangel.
- Deployment ausgeliefert ab 02:34:23. `livegang/lauf.sh` gegen die Grundlinie von Livegang 42: http 0, vergleich 0 (neu nur die Branchenseiten), vergleich-tief 0, robots.txt gleich, alle fünf Nebendomains 308 auf www.
- Stichprobe in Produktion: /branchen 200 („Wählen Sie Ihre Branche“, Anfragewege), /branchen/schulen 200 (Fundstelle Muster-Schulbau-Richtlinie Nr. 6, „Keine Rechtsberatung“, FAQPage nur mit den sichtbaren Fragen, Link mit ?objekt=oeffentlich, Prüfliste), /branchen/praxen-und-apotheken/pruefliste.pdf 200 als PDF mit Live-Adresse, /branchen/unbekannt 404, /schliessanlagen/konfigurator?objekt=oeffentlich 200, Sitemap mit 10 Branchenadressen.
- Nicht erhoben: die interne Liste möglicher Kunden aus dem Plan (M4). Sie ändert nichts an der Seite und hieße, Daten Dritter zu sammeln (DSGVO sparsam); auf Wunsch des Inhabers nachholbar.

## A-155 · M5: Rubrikenbaum der Schließtechnik, Artikelarten auf Anfrage, eBay-Importbeweis, Bildaufträge Runde 8 (2026-12-13 03:10, Orchestrator)

- Anlass: M5-T01 bis T05 (Mission „Portal und Sortiment“, Z-07, Z-08).
- Entscheidung:
  - Unter „Schließtechnik und Zubehör“ neun Unterkategorien (Schließzylinder, Einsteckschlösser und Mehrfachverriegelungen, Zusatzschlösser und Fenstersicherungen, Panikschlösser, Türgarnituren, Sicherheitsbeschläge, Türschließer und Feststellanlagen, Vorhangschlösser, Schlüsseltresore), dazu „Elektronische Zutrittslösungen“ als Artikel-Rubrik; 19 Kategorien. Der Bestand ist einsortiert, jede sichtbare Artikel-Rubrik hat Artikel.
  - 26 Artikelarten als Festartikel „auf Anfrage“ (Preis 0, kein Offer in den Strukturdaten, R9). Die vier BKS-Panikschlossserien 18, 19, 21 und 23 mit Herstellerbezug und indexierbar; die 22 allgemeinen Artikelarten ohne Hersteller wiederholen Lexikon und Normen und tragen darum `seo.noindex` (R3). Die Kategorieliste ist nur indexierbar, wo ein indexierbarer Artikel liegt.
  - Leistungsseiten zeigen die Artikel ihrer Rubrik (Panik, Schutzbeschläge, Einsteckschlösser, Mehrfachverriegelungen, Zusatzschlösser, Türschließer, Zylinder). Der Abschnitt heißt nur dann „… mit Preisen“, wenn jeder Artikel einen Preis zeigt; sonst „… auf Anfrage“ oder nur den Rubriknamen, und der Preishinweis entfällt ohne Preis (R9).
  - Die neuen Artikelarten tragen die Versandklasse „zylinder“ (nur Paket oder Abholung): Die Artikelseite nannte sonst den verfolgbaren Brief „für einzelne Schlüssel“ auch beim Bodentürschließer. Preise der Versandarten unverändert (G9).
  - Die Rubrik Schließzylinder zeigt das freie Kategoriebild K08 (vier Profilzylinder); die übrigen neuen Rubriken zeigen den ruhigen Platzhalter, weil die Kategoriebilder K01 bis K14 vergeben sind (Dokument 10, Abschnitt 4.1).
  - Der Waisen-Melder liest jetzt auch `src/lib/data/shop.ts` (Ziele der Kacheln „Unterkategorien“) und `src/lib/start` (Kategorieraster der Startseite): Dort entstehen Links, die die Seite wirklich rendert. Gelockert ist nichts.
  - eBay-Importbeweis (M5-T04): Testdatei `scripts/testdaten/sortiment-ebay-test.csv` im Format der Vorlage mit drei erfundenen Zeilen, Test über das echte Skript (nur Entwurf), Weg vom Export zur Tabelle in `docs/betrieb/shop-pflegen.md` Abschnitt 8. Ein eigener Leser für den eBay-Export entsteht nicht: Spaltennamen des Exports sind nicht belegt, und Codebereich, Prüfmuster und Hinweis stehen dort ohnehin nicht (R4).
  - Bilder (M5-T05): zehn Artikelarten zeigen vorhandene Symbolbilder (K09 bis K13), für 16 liegen Bildaufträge der Runde 8 bereit (K29a bis K44a, `gemini-json/runde8`, Werkzeug `runde8.py` auf den Bausteinen der Runde 6). Die Panikschloss-Leistungsseite hat ihr Kopfbild (L36), die Schließanlagen-Kachel K08.
- Faktenprüfung (Workflow, zwei Haiku-Prüfer und ein Gegenprüfer, 32 Aussagen gegen Normen, Lexikon, Leistungsseiten, Festartikel und Recherche): 3 Befunde, alle bestätigt und nachgebessert (Zulassung beim Bodentürschließer nur für Flucht- und Rauchschutztüren; Einsatzorte und Bügelpassung der Vorhangschlösser unbelegt, Rubriktext auf Messing, gehärteten Bügel und Breiten beschränkt).
- Kacheltitel trennen lange Komposita jetzt auf jeder Breite (`hyphens: auto`, ab 12 Zeichen): Bei 1440 px brach „Mehrfachverriegelungen“ in der sechsspaltigen Kachelreihe ohne Trennstrich um.
- Prüfungen: tsc 0, ESLint 0, Unit 466 Dateien mit 7633 Tests grün (nach den letzten Datenänderungen die betroffenen 37 Dateien erneut grün), Build, Browser bei 390 und 1440 px auf /artikel, drei Rubriklisten, zwei Artikelarten, drei Leistungsseiten, /shop und / ohne Mangel.

### Livegang 44 (2026-12-13 03:27)

- main per Fast-Forward von 959b5472 auf 40397105 (A-155, M5 Sortiment). Vorher volle Prüfung: ESLint 0, Unit 466 Dateien mit 7633 Tests grün (2 übersprungen), Build, Browser bei 390 und 1440 px ohne Mangel.
- Deployment ausgeliefert ab 03:21:29. `livegang/lauf.sh` gegen die Grundlinie von Livegang 43: http 0, vergleich 0, vergleich-tief 0, robots.txt gleich, alle fünf Nebendomains 308 auf www.
- Stichprobe in Produktion (höchstens ein Abruf je Sekunde): /artikel 200 mit zehn Rubriklinks, /artikel/kategorie/panikschloesser 200 mit den vier BKS-Serien, /artikel/bks-panikschloss-serie-18 200 mit „auf Anfrage“ und ohne Offer, /artikel/bodentuerschliesser 200 mit eigenem noindex, ohne Offer und ohne Briefhinweis, /tuer-und-schliesstechnik/panik-und-fluchttuertechnik 200 mit „Panikschlösser auf Anfrage“, Sitemap 204 Adressen mit sechs Rubriklisten und ohne die allgemeinen Artikelarten, Bildauftrag K29a auf main abrufbar.
- Produktion steht weiter seitenweit auf „noindex, nofollow“ (Schalter `SM24_INDEXIERUNG` beim Inhaber, unverändert).


## A-156 · M6: Portaltiefe mit Lexikon, Dokumenten, Fachbegriffen und 32 neuen Ratgebern (2026-12-13 05:05, Orchestrator)

- Anlass: M6-T01 bis T09 (Mission „Portal und Sortiment“): Lexikon ab 120 Begriffen, Anleitungen als PDF, Fachbegriffe auf den Seiten, 40 Ratgeber, Onpage-Median ab 800 Wörtern.
- Entscheidung:
  - Lexikon mit 126 Begriffen (Workflow mit Haiku-Schreiber, -Prüfer und -Gegenprüfer), jeder mit „Mehr dazu“ und Belegen im Feld `quelle`; der Test erzwingt 120 Einträge, auflösbare Belege und Ziele. Anleitungen je Tutorial als getaggte PDFs (Überschriften, Absätze, Tabellen, Bilder; Schmuck als Artefakt), Seite „Dokumente zum Ausdrucken“ mit 17 PDFs.
  - Fachbegriff-Blöcke auf Modell-, Marken-, Branchen- und Zutrittsseiten aus dem Lexikon. DIN 14677 (Instandhaltung von Feststellanlagen) nicht aufgenommen: im Repo ohne Beleg (R4). Die Autoschlüssel-Leistungsseiten bleiben ohne Block, weil die Vorlage `LeistungsArtikel` keinen Platz dafür hat und die Ratgeber den Median tragen.
  - 32 neue Ratgeber als Repo-Inhalt (`content/ratgeber-beitraege.json`, JSON neben dem Backend, G3/G6), zusammen mit den acht aus dem Backend 40. Je Paar ein Workflow mit Haiku-Schreiber, -Prüfer und -Gegenprüfer; danach ein Redaktions-Workflow (Haiku-Redakteur, Haiku-Gegenprüfer) gegen Wiederholung, Füllsätze, unklare Bezüge und unbelegte Ratschläge, für die ersten zwölf zweimal; zuletzt Handredaktion und Lesen jedes heiklen Satzes (Nachweis, Preise, Fristen) gegen das Repo.
  - Jeder Abschnitt nennt seine Quellen im Repo; der Test löst jede Quelle auf, prüft jede Ziffer gegen die Quellen, jeden Link gegen eine Seite, SEO-Längen und die Stilregeln. Jeder Schlüsselweg nennt den Berechtigungsnachweis (R13).
  - Informationsgewinn (R3): Anteil eigener 8-Wort-Folgen je Beitrag gegen `content/**`, die Seitenquellen und die anderen Beiträge, Schwelle 50 %. Gemessen 52 bis 81 %; „Tür elektrisch öffnen“ lag nach der Redaktion bei 45 % und wurde in neun Sätzen ohne neue Aussage umformuliert (65 %).
  - Ein Redaktions-Agent hat zweimal Sätze direkt in der Arbeitsdatei gestrichen, ohne sie zu melden (Fluchttür acht, Einsteckschloss vier Wiederholungen). Alle Streichungen nachgelesen und übernommen; das Redaktionsskript verbietet seither Dateiänderungen, und jede Datei wird vor dem Lauf gesichert und danach verglichen (danach ohne Abweichung).
  - Die Commit-Nachricht 28ebc491 nennt für Welle 1b einen eigenen Anteil von 63 bis 69 %; gemessen waren 61 bis 68 %. Die Historie bleibt unverändert (§11), richtig steht es hier.
  - Beitragsbilder: Jeder Repo-Ratgeber zeigt ein vorhandenes Foto aus dem Bildregister (`BEITRAG_BILD`, keine R-ID, jede ID einmal; Test). Vorher stand dort der leere Platzhalter. Einige Fotos stehen auch auf Leistungs- oder Kategorieseiten (etwa K08, K10), ein eigener Bildauftrag je Beitrag folgt bei Bedarf.
  - Übersicht /ratgeber bleibt ein Raster mit Bereich als Kicker. Eine Gliederung nach Bereichen mit eigener Überschrift je Bereich ergab sieben Kartenraster und dieselbe Einblendung auf jedem Abschnitt (Slopscan S6 6, S8 1, Meide-Liste); verworfen.
- Fachbegriffe je Ratgeber (M6-T09): Unter einem Repo-Ratgeber erklärt der bestehende Block „Normen und Fachbegriffe“ nur Begriffe und Normen, die der Text nennt, aber nicht selbst erklärt, im Wortlaut des Informationsportals mit Link (wie bei Anleitungen, Leistungen und Zutrittsseiten).
  - Erste Zuordnung (drei bis vier Begriffe je Beitrag, 141 Einträge) per Workflow geprüft: Haiku-Prüfer und -Gegenprüfer verwarfen 82, meist weil der Beitrag den Begriff selbst erklärt, oft fast im Wortlaut des Lexikons, aus dem er belegt ist. Der Block hätte dort wiederholt; er war kurz committet (acb3f979) und ist bereinigt (d05e608b).
  - Zweite Runde: 182 Kandidaten, die der Text nennt und deren Erklärung höchstens 30 % ihrer Viererfolgen mit dem Beitrag teilt; übernommen nur, was Prüfer und Gegenprüfer beide bestätigen (39), dazu von Hand gestrichen: „Fahrzeugschein“ im Fahrradbeitrag (nur verneint) und „Schlüssel einschicken“ beim Gehäusetausch (Lexikon meint Kopien).
  - Ergebnis: 29 Ratgeber mit ein bis vier Begriffen, drei ohne Block (Schließanlagenschlüssel verloren, Wohnungstür nachrüsten, Mehrfachverriegelung erklärt). Der Test verlangt: Begriff oder Norm stehen im Text, die Erklärung teilt höchstens 30 % ihrer Viererfolgen mit dem Beitrag, kein Kernbegriff des Beitrags. Die acht Backend-Ratgeber bleiben ohne Block und ohne Auffüllen (A-147).
- Zwei Tests, die der erste A-156-Commit (9852a21a) rot hinterlassen hatte, weil vor ihm keine volle Testrunde lief: Der Kanonik-Test führt die Seite „Dokumente“ jetzt bei den Seiten mit festen Texten, der KI-Berater-Test zählt 126 Lexikonbegriffe (jeder hat seine Karte). Vor jedem Commit mit Inhaltsdaten läuft seither die volle Testrunde.
- Slopscan: Die 32 neuen Seiten liegen mit und ohne Fachbegriff-Block bei 4 wie die bestehenden Ratgeber (S5 aus Radius 0 und den globalen Hover-Regeln der Vorlage), die Übersicht bei 5 (dazu S8, weil sie nur einen Abschnitt hat). Keine Befunde aus den neuen Inhalten.
- Onpage (M6-T09): 237 Seiten, Median 822 Wörter (Ausgang 740), 125 Seiten ab 800. Ein erster Block mit drei bis vier Begriffen je Ratgeber hatte 869 ergeben; nach dem Streichen der Wiederholungen bleiben 822. Unter 800 bleiben 14 Ratgeber: die acht aus dem Backend (389 bis 643, A-147) und sechs aus dem Repo zwischen 735 und 798, für die es keinen weiteren Begriff ohne Wiederholung gibt.
- Prüfungen: tsc 0, ESLint 0, Unit 469 Dateien mit 7653 Tests grün (2 übersprungen), Build 0, Browser bei 390 und 1440 px auf /ratgeber (40 Karten, 40 Bilder) und fünf Ratgebern mit und ohne Block ohne Überlauf; Slopscan /ratgeber 5 und Ratgeberseiten 4 wie die Vorlage.

### Livegang 45 (2026-12-13 05:00)

- main per Fast-Forward von 40397105 auf 65821eee (A-156, M6 Portaltiefe). Vorher volle Prüfung: tsc 0, ESLint 0, Unit 469 Dateien mit 7653 Tests grün (2 übersprungen), Build, Browser bei 390 und 1440 px ohne Mangel.
- Deployment ausgeliefert ab 04:53:39. `livegang/lauf.sh` gegen die Grundlinie von Livegang 44: http 0, vergleich 0, vergleich-tief 0, robots.txt gleich, alle fünf Nebendomains 308 auf www. Sitemap 204 → 237 Adressen (32 Ratgeber und die Seite Dokumente), keine Adresse entfallen.
- Stichprobe in Produktion (höchstens ein Abruf je Sekunde): /ratgeber 200 mit 40 Beitragslinks und 40 Bildern; /ratgeber/tuer-elektrisch-oeffnen 200 mit „Normen und Fachbegriffe“ und ASR A2.3; /ratgeber/mehrfachverriegelung-erklaert 200 ohne Block; /ratgeber/zweitschluessel-auto mit Anlernen, Fahrzeugschein, Steuergerät, Transponder; /informationsportal/dokumente 200 mit 17 PDFs, ein PDF 200 als application/pdf; Lexikon 200 mit 126 Einträgen; Sitemap mit 40 Ratgebern und den Dokumenten.
- Produktion steht weiter seitenweit auf „noindex, nofollow“ (Schalter `SM24_INDEXIERUNG` beim Inhaber, unverändert). Tor M6 bestanden.

## A-138 · Funktionsliste an die heutige Seite angepasst, ohne Lockerung (2026-12-13 05:30, Orchestrator)

- Anlass: Ziel Z7. In A-136 bestanden 9 von 19 Funktionen, und alle Fehlschläge lagen am Werkzeug. Die Ausgangsmessung heute gegen den Stand von Livegang 45 (65821eee) ergab wieder 9 von 19. Nicht bestanden waren F-01, F-02, F-04, F-07, F-11, F-14, F-15, F-17, F-18 und F-19.
- Grundlage war die Jury-Kopie aus A-136 (`wf_a9616a56-880`), die ihre Anpassungen hinter Schaltern führte. Übernommen wurden die Anpassungen fest, ohne Schalter und ohne die Diagnosezeilen.
- Warenkorb und Kasse (F-01, F-02):
  - Der Festartikel BKS PZ88 ersetzt die Beispiel-Codelinie `ms-01`, die seit A-046 nie öffentlich ist.
  - Größe und Preis liest das Werkzeug aus `content/festartikel.json`: die erste Größe mit den voreingestellten Merkmalen. Geprüft wird gegen Menge × Preis, nicht gegen einen festen Betrag.
  - Die frühere Staffelprüfung (3 × 7,20 €) entfällt, weil der Festartikel keine Staffel hat. „Menge 3 = 3 × Preis“ bleibt.
  - „Summe = Zwischensumme + Versand“ verlangt jetzt einen gelesenen Versandbetrag. Vorher zählte ein fehlender Versand als 0.
  - F-02 legt eine Sonderanfertigung (`/bks-pz-88/einzelschliessung`) in den Warenkorb, damit die Kasse beide Bestätigungen zeigt.
- Abläufe (F-04, F-07, F-15 und die Helfer):
  - Der Schritttitel kommt aus der Ablauf-Hülle (`data-schritt-titel`). Vorher las das Werkzeug im Zutritt-Konfigurator eine Überschrift über den Schritten und lief ins Zeitlimit.
  - Den Absendeknopf sucht das Werkzeug zuerst in der Ablaufleiste, etwa „Kostenlos und unverbindlich anfragen“.
  - Das Honigtopf-Feld bleibt leer. Vorher füllte das Werkzeug das Feld „website“, und die Partnerbewerbung galt als Spam.
  - Zahlenfelder (`inputmode="numeric"`) bekommen eine Zahl.
  - Bei Uploads wartet das Werkzeug, bis „Wird hochgeladen“ verschwunden ist.
  - Nach einer Auswahl erfasst es die Felder neu und füllt nur, was sichtbar ist, wie ein Mensch. Bei „Mein Modell ist nicht aufgeführt“ blendet eine spätere Wahl aus der Modellliste das Pflichtfeld wieder aus.
  - F-07 besteht nur noch, wenn das Absenden als schreibende Anfrage abgefangen wird. Vorher genügte irgendeine Anfrage. Das ist strenger.
  - Die Service-Anfrage startet mit `?thema=tuer-und-schliesstechnik`, dem häufigsten Einstieg der Seite (24 Verweise). Ohne Thema wählt das Werkzeug „Autoschlüssel“ und „anfertigen lassen“. Dafür sperrt die Anfrage gewollt und verweist auf den geführten Weg.
- Navigation (F-11): Auf dem Desktop öffnet die Prüfung „Menü öffnen“ im Kopf. Neu geprüft werden der Bereichswechsel mit Enter und das Schließen mit Escape samt Fokusrückgabe.
- Codelinien (F-14, F-17):
  - Weil es keine öffentliche Codelinie gibt (A-046), prüfen beide den Leerzustand:
    - „Code anfragen“ und der Weg in die Code-Anfrage;
    - kein Filter ohne Linien;
    - `ms-01` liefert 404;
    - die Website-Suche führt mit „C214“ auf die Übersicht mit Code;
    - die frühere Kategorie-Adresse antwortet mit 308.
  - Sobald die Daten öffentliche Linien führen, schlagen F-14 und F-17 mit Hinweis fehl, statt den Leerzustand weiter als Erfolg zu zählen.
- Heutige Linknamen: F-18 „Termin anfragen“, F-19 „Schlüssel prüfen lassen“.
- Tastaturmodus:
  - Die Größe wählt das Werkzeug über den Index, also mit Pfeiltasten.
  - Die Tab-Suche bricht sofort ab, wenn ihr Ziel nicht mehr auf der Seite steht.
  - Die Überschrift des Protokolls trägt nicht mehr die alte Kennung E0-PRUEFER-04.
- Ergebnis (lokal, Build 65821eee, JSON):
  - 19 von 19 bestanden.
  - Tastatur: F-01, F-02, F-04 und F-11 bestehen 4 von 4. Jede Bedienung hat einen sichtbaren Fokus; die Tab-Schritte sind 36, 56, 229 und 139.
  - In A-136 stand die Tastaturprobe bei 0 von 4.
- Gegenprüfung (`wf_80e6af3e-254`, Haiku-Prüfer und -Gegenprüfer): Im Werkzeug fand sie keine Lockerung und keinen Fehler. Die Sichtbarkeitsregel und der Abbruch der Tab-Suche kamen danach hinzu. Belegt sind beide durch den vollen Lauf mit 19 von 19 und die Tastaturprobe mit 4 von 4.

## A-157 · Z5: Ladebewegung im ersten Bildschirm, das Schlüsselprofil zeichnet sich, dann folgen die Kacheln (2026-12-13 05:30, Orchestrator)

- Anlass: Ziel Z5 (DESIGN.md, Bewegung): Im ersten Bildschirm der Startseite zeichnet sich das Schlüsselprofil als Linie nach, danach erscheinen die Aufgaben-Kacheln. Prüfung: läuft flüssig, keine Layoutverschiebung, entfällt bei reduzierter Bewegung.
- Umsetzung:
  - `StartHero` setzt unter die H1 die vorhandene `Profillinie`: Profil aus der Frage, groß, sechs Einschnitte, mit Haarlinie bis 38rem, in `text-accent`. Auf der dunklen Fläche ist das das helle Blau.
  - Neu ist nur der Takt `LADEBEWEGUNG`: Das Profil beginnt nach 0,1 s, die erste Kachel nach 0,55 s. Dafür hat `AufgabenKacheln` die Eigenschaft `verzoegerung` (Standard wie bisher 0,08 s).
  - Alles ist CSS (`.sm24-draw`, `.sm24-kachel-ein`) und nimmt seinen Platz von Anfang an ein. Ohne JavaScript und bei „ruhig“ steht alles sofort da.
- Erster Bildschirm: Die Linie braucht ab lg 36 px. Damit endeten die Kacheln bei 1440 × 900 erst bei 920 px und standen nicht mehr ganz im Bild (Nutzerwunsch A-107).
  - Entscheidung: Der obere Abstand des Heros geht ab lg von 96 auf 60 px zurück.
  - Ergebnis: Kacheln wieder 6 von 6 ganz im Bild, Oberkante 582 px wie vorher.
  - Mobil liegt die Kachel-Oberkante 24 px tiefer (390 × 844: 579 px, 360 × 780: 614 px). Das Kriterium D-HUB bleibt erfüllt: H1, Hauptknopf, Suchfeld, Menüknopf und die Oberkante der Kacheln im ersten Bildschirm, kein seitliches Wischen.
- Fehler behoben, der vorher nicht auffiel: Die Haarlinie von `Profillinie voll` zerfiel in breiten Behältern (608 px) in Stücke. Ursache war `vector-effect="non-scaling-stroke"` zusammen mit `pathLength`; damit rechnet der Browser das Strichmuster in Bildschirmpunkten. Das Attribut ist entfernt. Weil die Höhe der viewBox entspricht, bleibt der Strich 1,5 px dick. Der Test verlangt jetzt genau das (Höhe gleich viewBox-Höhe, Strich 1,5, kein `vector-effect`). `voll` nutzt nur der Hero.
- Bewusst geänderte Testerwartung: Der Test der Ausweichform ohne Bild verlangte „kein svg“ im ganzen Hero. Jetzt verlangt er:
  - eine leere Bildfläche;
  - kein svg außerhalb der Profillinie;
  - eine Profillinie, die mit und ohne Bild gleich ist.
  - Die Absicht bleibt: keine Zeichnung als Bildersatz. Die Gegenprüfung urteilt: keine Lockerung.
- Messung (Probe `z5.cjs`, lokaler Build, 390 × 844 und 1440 × 900, je bewegt und ruhig):
  - CLS 0 in allen vier Fassungen.
  - Bewegt nach 0,45 s: Das Profil zeichnet noch, die Kacheln stehen bei Deckkraft 0. Nach 3 s ist alles fertig gezeichnet, Deckkraft 1.
  - Ruhig: keine Animation, alles sofort sichtbar.
  - In den ersten 2,2 s gab es 121 bis 124 Bilder und höchstens eine Lücke über 50 ms, und zwar beim Laden.
  - `a136-erstbild.cjs`: 0 Mängel in sechs Fassungen. `verify`: 2 Ansichten, 0 Mängel.
- Gegenprüfung (`wf_80e6af3e-254`): zwei haltbare Befunde, beides veraltete Kommentare (Ausweichform im Kopf von `start-hero.tsx`, Auslöser in `profillinie.tsx`). Beide sind berichtigt. Den Befund „Lockerung“ hat der Gegenprüfer verworfen.
- Volle Prüfung vor dem Commit: tsc 0, ESLint 0, Unit 469 Dateien mit 7655 Tests grün (2 übersprungen), Build, Browser bei 390 und 1440 px ohne Mangel.
- Offen in Z5: die vier Momente GE097 bis GE100 (404, Bestätigung, leerer Warenkorb, Suche ohne Treffer). Die Fehlerseite zeigt bisher B05.

### Livegang 46 (2026-12-13 05:40)

- main per Fast-Forward von 65821eee auf ad733560 (A-157 Ladebewegung, A-138 Funktionsliste). Vorher volle Prüfung: tsc 0, ESLint 0, Unit 469 Dateien mit 7655 Tests grün (2 übersprungen), Build, Browser bei 390 und 1440 px ohne Mangel.
- Deployment ausgeliefert ab 05:34:30. `livegang/lauf.sh` gegen die Grundlinie von Livegang 45: http 0, vergleich 0, vergleich-tief 0, robots.txt gleich, alle fünf Nebendomains 308 auf www. Sitemap 237 → 237 Adressen, 244 Seiten.
- Stichprobe der Ladebewegung in Produktion (Probe `z5.cjs`, 390 × 844 und 1440 × 900, je bewegt und ruhig):
  - Bewegt: Im frühen Messpunkt zeichnet das Profil noch und die Kacheln stehen bei Deckkraft 0. Im Endstand Versatz 0 und Deckkraft 1.
  - Ruhig: keine Animation, alles sofort sichtbar.
  - Kachel-Oberkante 579 px (390) und 582 px (1440) wie im lokalen Build.
  - CLS 0 bei 390 px. Bei 1440 px 0,0012 in beiden Fassungen. Die Verschiebung liegt im Seitenkopf (Text der Kopfzeile und Suchzeile), nicht im Hero, und weit unter der Schwelle von 0,1.
- Produktion steht weiter seitenweit auf „noindex, nofollow“ (Schalter `SM24_INDEXIERUNG` beim Inhaber, unverändert).

## A-158 · Z5: Momente GE097 bis GE100 an 404, Bestätigung, leerem Warenkorb und Suche ohne Treffer (2026-12-13 05:45, Orchestrator)

- Anlass: Ziel Z5, Teil 6 der Runde 7 (A-133). Die vier Momente sind für genau diese Stellen erzeugt und lagen seit A-142 zugeordnet, aber ungenutzt im Eingang.
  - GE097 „verlorener Schlüssel“: Fehler 404 und technische Fehler (`FehlerAnsicht`).
  - GE098 „Ring schließt sich“: Bestätigung am Ende jedes Anfrage-Weges (`WegBestaetigung`), ab 640 px am Ende der Zeile mit dem Haken.
  - GE099 „leerer Ring“: leerer Warenkorb auf der Seite und in der Schublade.
  - GE100 „Rohling wartet“: Suche ohne Treffer, ab 640 px wie zuvor die Zeichnung.
- Entscheidung: Graustufen auf schwarzer Bühne statt Helligkeit als Deckkraft. Die Maske auf Weiß ergab ein Negativ: Der Schatten des Schlüssels wurde zur hellen Kontur. Die Bühne folgt den Signaturmotiven aus A-142.
- Umsetzung:
  - Ein Baustein `MomentBild` (`src/components/visual/moment-bild.tsx`) mit fester Zuordnung Moment → Kennung, quadratisch, Kartenradius, `aria-hidden` und leerer Alternativtext. Die Meldung daneben trägt die Aussage. Keine Bewegung, also bei reduzierter Bewegung gleich.
  - Bilder als WebP in `src/bilder/momente/`, 11 bis 19 KB. GE097 voll im Bild (800 px, groß auf der Fehlerseite); GE098 bis GE100 enger um das Teil geschnitten (480 px), weil sie mit 96 bis 160 px stehen.
  - `Leerzustand` nimmt ein eigenes Bild (`bild`) neben der Register-ID.
  - Die Zeichnungen DE-07, DE-08 und DE-09 (Runde 4) bleiben im Register, sind aber an diesen Stellen ersetzt.
- Bewusst geänderte Testerwartung: `fehler-ansicht.test.tsx` prüfte die Wahl zwischen DE-09 und B05 samt Alternativtext. Jetzt prüft er GE097 als schmückendes Bild ohne leeren Rahmen. Neu: `moment-bild.test.tsx` (Zuordnung, Dateigröße, aria-hidden, keine Bewegung, Leerzustand).
- Blick (lokaler Build, 390 und 1440 px): 404, `/warenkorb` leer, `/suche` ohne Treffer und die Schublade ohne Überlauf. Die Bestätigung ist als gerenderte Ansicht in einer echten Seite angesehen, ohne etwas abzuschicken (G5). Ein erster Zuschnitt war bei 96 px zu klein (Ring als Punkt) und ist berichtigt.

- Volle Prüfung vor dem Commit: tsc 0, ESLint 0, Unit 470 Dateien mit 7658 Tests grün (2 übersprungen), Build 0, Browser bei 390 und 1440 px ohne Mangel (404 meldet seinen eigenen Status 404).

### Livegang 47 (2026-12-13 05:50)

- main per Fast-Forward von ad733560 auf de6ad8db (A-158 Momente). Vorher volle Prüfung wie oben.
- Deployment ausgeliefert ab 05:47:25. `livegang/lauf.sh` gegen die Grundlinie von Livegang 46: http 0, vergleich 0, vergleich-tief 0, robots.txt gleich, alle fünf Nebendomains 308 auf www; Sitemap 237 Adressen.
- Produktion, höchstens ein Abruf je Sekunde: 17 PDFs (8 Anleitungen, 9 Prüflisten) mit 200 als PDF, getaggt, Sprache de-DE, mit Titel; 56 Lexikonziele je 200.
- Momente im Browser bei 390 und 1440 px: 404 mit GE097 (Bild geladen, 280 und 420 px), leerer Warenkorb mit GE099 (160 px, nach dem Laden auf dem Gerät gezeichnet, darum nicht im Server-HTML), /suche ohne Treffer mit GE100; kein seitliches Scrollen.

## A-159 · Abnahme der Mission „Portal und Sortiment“ mit Belegen (2026-12-13 06:05, Orchestrator)

- Anlass: Ende der Mission nach Kern XY; ABNAHME.md hatte noch keinen Haken.
- Entscheidung: Abgehakt wird nur mit eigenem, frischem Beleg. Ein Haiku-Prüfer hatte Z-05, Z-06 und Z-08 als offen gemeldet; nachgeprüft sind Z-06 (Reihung mit Quelle und Datum, 9 Branchenseiten, R4/R12 ohne Befund) und Z-08 (20 Inhaltsseiten mit passendem Bild, 0 kaputte Bilder, keine Herstellerzeichen) erfüllt. Z-05 bleibt offen, weil eine Herstellerliste ohne Codelinien erfunden wäre (R4, MA-34).
- Z-08: Die Bestellschritte der Konfiguratoren tragen nach DESIGN.md den Arbeitskopf ohne Bild; sie zählen als Bestellschritte, nicht als Inhaltsseiten. Das steht offen im Beleg.
- Z-09: LCP mobil der Startseite 3,27 s (Lighthouse-Simulation, Median aus zwei gültigen Läufen, der dritte brach mit NO_NAVSTART ab). Ursache: Das Kopfbild ist der größte Inhalt und erscheint schon im ersten Zeichnen (beobachtet 0,23 bis 0,26 s). Die Simulation rechnet aber jedes Skript ein, das bis dahin geladen ist: lokal sind das alle 27 Skripte mit 380 KB. Das ergibt 2,0 s Darstellungsverzug. Der Hebel ist weniger JavaScript auf der Startseite, ein eigener Umbau; das Budget wird nicht gelockert (G8).

## A-160 · Quellen des Kundenservice (Z-03) und Bildregister aus dem Startseiten-Bündel (2026-12-13 06:35, Orchestrator)

- Anlass: Abnahme Z-03 verlangt für jede Kundenservice-Aussage eine Quelle; Z-09 scheitert am LCP der Startseite (Simulation 3,27 s), weil die Simulation jedes vor dem ersten Zeichnen geladene Skript einrechnet.
- Z-03: 227 Aussagen der neun Seiten in `.mission/RECHERCHE-Z03.md`, je mit Quelle, Prüfer und Gegenprüfer (Haiku; Kern XY ersetzt die Opus-Jury). Berichtigt: Widerrufsausschluss in den häufigen Fragen mit „eigens für Sie erzeugter Schließung“ wie die Belehrung (texte.ts), „Wir antworten persönlich“ an allen sieben Stellen gestrichen (keine Quelle), Nachweis im Shop mit der Ausnahme geschützter Profile (AGB § 11 Abs. 1). Keine neue Rechtsaussage.
- Entscheidung: Das Bildregister (alle Bilddaten, 87 KB Skript) bleibt auf dem Server. Bauteile, die auch in Client-Dateien stehen, bekommen ihr Bild als Knoten vom Aufrufer statt einer Register-Kennung: `Leerzustand` (Warenkorb-Schublade auf jeder Seite) und `Alert` (Formulare, Berater). Die Artikelkachel zieht aus der Client-Datei der Liste in `artikel/artikel-kachel.tsx` ohne `'use client'`; Startseite, /shop, Suche und Kategorieseiten setzen sie auf dem Server.
- Wirkung Startseite: 18 statt 21 Skripte, roh 841 statt 975 KB, das Register-Skript fehlt. LCP mobil in der Simulation 2,90 s (vorher 3,27 s, Leistung 90), mit echter Drosselung unverändert 1,82 s. Das Budget von 2,5 s ist noch nicht erreicht; Z-09 bleibt offen, das Budget bleibt (G8).
- Sicherung: `src/bilder/register-grenze.test.ts` läuft den Importgraphen ab Layout und Startseite bis zu jeder Client-Grenze ab und schlägt an, sobald ein Client-Modul das Register erreicht (mit dem alten Import nachweislich rot). /warenkorb lädt das Register weiter, weil die Ansicht dort Produktbilder zeigt.

### Livegang 48 (2026-12-13 06:38)

- main per Fast-Forward auf 76d05142 (A-160), ausgeliefert ab 06:32:17. lauf.sh gegen die Grundlinie von Livegang 47: http.mjs, vergleich.mjs und vergleich-tief.mjs mit Exit 0, 244 Seiten mit Status 200, Sitemap 237, robots.txt gleich, fünf Nebendomains mit 308 auf www.
- Sichtbarer Text nur auf den 14 erwarteten Seiten geändert (neun Kundenservice-, fünf Portalseiten): der Satz „Wir antworten persönlich.“ entfällt, die Widerrufsfrage trägt die Einschränkung der Belehrung, der Shop-Nachweis die Sicherungskarte. Startseite, /shop, /schluessel-einschicken und /autoschluessel mit gleichem Markup.
- Produktion bei 390 und 1440 px: kein seitliches Scrollen, Zeichnungen DE-10 und DE-05 an ihrem Platz. Das Register-Skript steht nur im HTML von /warenkorb; auf den anderen Seiten holt es erst der Spätlader nach 2,5 s im Leerlauf (Vorladen des Warenkorbs, D-044), also nach dem ersten Bildschirm.

## A-161 · Abschluss auf Auftrag „Alles finalisieren und live schalten“ (2026-12-13 09:50, Orchestrator)

- Anlass: Auftrag des Nutzers vom 13.12. 09:37.
- Entscheidung: Die Mission endet im Zustand „wartet“, nicht „abgeschlossen“. `mc.py state done` lehnt ab, solange
  Kriterien der Stufen 1 und 2 offen sind (Z-04, Z-05, Z-09, Z-12). Keines davon wird zur Ausnahme umgedeutet, weil
  jedes eine Angabe des Inhabers (MA-34, MA-88 bis MA-91) oder die Bereit-Meldung der Sitzung „Lokal“ braucht.
- Entscheidung: Der Anker `.claude/rules/mission.md` entfällt (Kern XY, Missionsende). `mc.py uninstall` läuft nicht:
  Es gibt keine `.mission/.installiert.json`, keinen Block in `CLAUDE.md` und keine Hooks in `.claude/settings.json`;
  ein Lauf schriebe die Einstellungen nur neu (G10).
- Entscheidung: „Live schalten“ heißt Livegang 49 mit dem Schaufenster-Schalter an. Der volle Betrieb (Schalter aus)
  nähme echte Bestellungen, Zahlungen und Mails an und braucht vorher die Punkte aus `docs/LIVEGANG.md` „Was nicht
  technisch ist“. Das entscheidet der Inhaber (MA-23, G5, G9, R10).
- `docs/BERICHT.md` hat den Endstand mit „Was „live“ heute heißt“, `.mission/UEBERGABE.md` die Übergabe.
- Code unverändert seit A-160 (volle Prüfung dort grün); dieser Commit ändert nur Akten, Bericht und den Anker.
- Belege für den Bericht (13.12., nur lesend): Vercel Production führt die Variablen für Datenbank, Dateiablage,
  Zahlung und Mail (nur Namen gelesen, keine Werte; MA-23 und `docs/LIVEGANG.md` beschreiben noch den Stand ohne
  Datenbank). Startseite in Produktion (Livegang 48): 18 Skripte mit 841 944 Byte roh, davon React 234 188 und der
  Router von Next 161 543 Byte.
- Gegenprüfung des Berichts: Haiku-Prüfer mit 100 geprüften Aussagen, Haiku-Gegenprüfer bestätigte 3 von 5 Befunden
  (fehlender Beleg für die Vercel-Variablen, unbelegte 386 KB, Livegang 35 bis 37 stehen in `STATUS.md`); alle
  behoben, die zwei unscharfen Sätze zum Abschluss und zur Regel von `mc.py` umformuliert.

### Livegang 49 (2026-12-13 10:05)

- main per Fast-Forward von 76d05142 auf 8a262bc1 (A-161, nur Akten, Bericht und Anker; Code gleich A-160).
- Deployment ausgeliefert ab 09:54:24. `livegang/lauf.sh` gegen die Grundlinie von Livegang 48: http, vergleich und
  vergleich-tief mit Exit 0; 244 Seiten (Sitemap 237 + 7) mit nicht200 0 und ohneNoindex 0. Von 245 verglichenen Seiten
  sind 226 bytegleich, bei allen 245 sind sichtbarer Text, Markup ohne Skripte und die Menge der Skriptdateien gleich;
  die Abweichungen sind nur die Reihenfolge der Skript-Tags. robots.txt gleich, fünf Nebendomains 308 auf www.
- Browser in Produktion bei 390 und 1440 px auf /, /kundenservice, /informationsportal, /shop, /schluessel-nach-code,
  /ki-berater und /gibt-es-nicht: Status 200 (404 auf der Fehlerseite), kein seitliches Scrollen, 0 Konsolenfehler
  außer dem 404 der Fehlerseite, überall `noindex, nofollow`.
- Befund beim Ansehen, nicht neu: Die Hub-Kachel „Schließanlage“ zeigt den Platzhalter, weil A04 nicht im Register
  steht; ebenso die Kachel „Motorradschlüssel“ (F02). Aufträge liegen in `gemini-json/prompts/14-A04-*` und
  `14-F02-*`; im Bericht unter „Bekannte Grenzen“ und für den Nutzer unter „Für dich“ eingetragen.

## A-162 · Runde 9: jeder Platzhalter bekommt ein Bild, Gemini mit Vorlage aus dem Netz (2026-12-13 11:03, Orchestrator)

Auftrag des Nutzers (13.12., 10:10): alle Platzhalter mit passenden Bildern füllen; die KI sucht dazu Bilder im Netz,
kopiert sie und lässt Gemini daraus eine eigene Variation erzeugen.

- Bestand der Lücken in Produktion (Livegang 49, 66 Platzhalter-Glyphen auf allen Seiten): A04, F01, F02, L32, L36, die
  16 Artikelarten K29 bis K44, die fünf Rubriken ohne Kategoriebild (Einsteckschlösser, Zusatzschlösser, Türschließer,
  Vorhangschlösser, Schlüsseltresore), die zwei Schlüsseltresore im Shop, sechs Beispielfotos der Foto-Anleitungen
  und zwei Stellen auf /kontakt.
- Paket `_werkstatt/redesign-paket-2026-12/gemini-json/runde9/` (Generator `werkzeuge/runde9.py`, neue Motive in
  `runde9_neu.py`): 33 Zeilen, je Prompt mit Vorlage (`p/<ID>.txt`, beginnt „Attached is a reference photo“) und
  ohne (`p/<ID>-ohne.txt`), Startblatt `START-CHROME.md` für Claude in Chrome mit den fünf Gemini-Konten.
- Entscheidung: Vorlagen nur ohne jede Nutzungsbeschränkung, also CC0 oder gemeinfrei, gesucht über Wikimedia Commons
  (Filter „Keine Einschränkungen“) und Openverse (Filter CC0 und Public Domain Mark); maßgeblich ist die Lizenz auf
  der Bildseite der Quelle. Pexels, Unsplash und Pixabay fallen weg: Pixabay untersagt nach eigener Auskunft, Inhalte
  in KI-Bildwerkzeuge einzuspeisen, Unsplash beschränkt in seinen Bedingungen die Nutzung für maschinelles Lernen und
  KI, bei Pexels ist die Lage offen. Ein Bildschirmfoto der Vorlage geht in Gemini, nicht die Datei (R11, G11).
- Entscheidung: Die Vorlage zeigt nur Bauform, Aufbau und Proportionen. Gemini erzeugt ein eigenes Bild mit eigenem
  Blickwinkel, Licht, Grund und Oberflächen, ohne Marke, Schrift oder Aufkleber der Vorlage (Prüfpunkt 8). Adresse,
  Lizenz und Urheber jeder Vorlage stehen im Protokoll und kommen beim Einlesen in `BILDRECHTE.md`.
- Entscheidung: Ausgenommen bleiben `kontakt-eingang` (ein erzeugtes Bild der Fassade wäre erfunden, R4, R7) und
  `kontakt-anfahrt` (Anfahrtskarte braucht Genauigkeit und klare Nutzungsrechte); beides liefert der Inhaber.
  Die Markenartikel ABUS KeyGarage 787 und BURG-WÄCHTER Key Safe 30 SB bekommen das Symbolbild K27b einer
  Bauform, kein nachgemachtes Produktfoto (wie A-130 und A-132, R12).
- Entscheidung: K27b ersetzt das zurückgezogene K27a (A-132) nach Weg (a) aus MA-84: geschlossener Schlüsseltresor
  als Packshot auf Weiß (Familie K wird im Bildrahmen freigestellt eingepasst), vier gerändelte Zahlenräder ohne
  lesbare Ziffer, davor ein Schlüssel. Beim Einlesen bekommen beide Festartikel `bildId` K27, und
  `OHNE_SYMBOLBILD` in `src/lib/festartikel.test.ts` wird leer. MA-84 gilt damit als (a) entschieden, solange der
  Inhaber nichts anderes sagt.
- Entscheidung: Die fünf Rubriken ohne Kategoriebild bekommen eigene Packshots K45a bis K49a auf Weiß im Format 1:1
  wie K01 bis K14 (960 × 960); Ziel `KATEGORIE_BILD` in `src/lib/shop/kategorie-bild.ts`. Die Artikelarten K29a bis
  K44a und K27b bleiben 4:3 wie K15 bis K28.
- Entscheidung: Die Anleitungen „Schlüssel richtig fotografieren“ und „Autoschlüssel richtig fotografieren“ bekommen
  Zeichnungen (E01a bis E06a, Tusche, Bleistift und Aquarell wie A04a), keine erzeugten Fotos. G-45 verlangt bis zu
  den Fotos des Inhabers eine gezeichnete Anleitung, „ohne Fotos vorzutäuschen“ (MA-05, E07 in der Lückenanalyse).
  Ziffern sind nur auf E02a und E05a erlaubt (eingeprägte Nummer, Prüfpunkt 9).
- Entscheidung: Runde 9 ersetzt Runde 8 (gleiche 16 IDs K29a bis K44a, gleiche Zieldateien); `runde8/README.md` und
  `runde8/START-CHROME.md` tragen den Hinweis „Abgelöst“. DE-H1 ist nicht dabei: kein Platzhalter, der Kopf von
  /autoschluessel zeigt bis dahin H02; der Auftrag bleibt in Runde 6.
- Reihenfolge: Teil 1 (Startseite und Leistungsseiten) zuerst, dann Shop, Rubriken, Anleitungen. Die Prompt-Adressen
  zeigen auf `main`, darum zieht main per Fast-Forward nach (nur Werkstatt-Dateien, Code unverändert).
- Gegenprüfung (Workflow, zwei Haiku-Prüfer mit je einem Haiku-Gegenprüfer): 20 Befunde, alle bestätigt; 19 behoben:
  Zeichnungen statt Fotos (G-45), Zahlenräder ohne lesbare Ziffern (MA-84), K27b auf Weiß, Rubrikbilder 1:1, Runde 8
  abgelöst, Ziele nach dem Code (A04 `aufgaben.ts`, F01 nur Startseite, F02 Startseite und /autoschluessel, L32 und L36
  über KOPFBILD und KACHELBILD, K27 mit Testausnahme, Tutorials mit `steps[n].image`), WEISS bei A04a, Ausweichregel
  für K3, DE-H1- und LAGE-Reste aus dem Startblatt entfernt, Qualitätsfeld der Zeichnung A04a ohne Fotobegriffe, E05a
  einheitlich „eingeprägt“. `runde9.py --pruefen` prüft jetzt W gegen WEISS, die Kürzel, die Ziffern-Ausnahme und
  dass Teil 4 gezeichnet ist.
- Nicht übernommen: „Reide“ im Alt-Text von E02a sei falsch. Die Reide ist der Griff des Schlüssels (englisch bow),
  passt also zum Prompt. Die gekürzte Klassenspalte und die zwei gleichen Kontaktzeilen betreffen nur die
  Erhebungsliste im Arbeitsordner, nicht das Paket.
- Nachprüfung (Workflow, Haiku-Nachprüfer und Haiku-Gegenprüfer): die zehn Sollpunkte der ersten Runde erfüllt bis auf
  das verneinte „photographic“ im Qualitätsfeld der Zeichnungen (jetzt „matt paper look“); acht neue Befunde, sieben
  bestätigt und behoben: Kontaktschatten bleibt beim WEISS-Satz für alle W-Zeilen, K29a bis K44a nennen das Entfernen
  aus `BILD_FOLGT_RUNDE_8`, K27b-Prüfwort mit Schieber, E04a und E05a „von oben“ wie der Anleitungstext, E05a ohne
  BART, E05a „debossed“ passend zu „eingeprägt“, E03a angelehnt ohne Hand wie Schritt 4 („aufstellen oder anlehnen“),
  Schlüssel füllt das Bild fast ganz wie Schritt 2. Nicht übernommen: Hinweis „Abgelöst“ nach der Überschrift statt
  in Zeile 1 (gewollt) und erneut „Reide“ (Griff, nicht Schaft).

### Livegang 50 (2026-12-13 11:32)

- main per Fast-Forward von 8a262bc1 auf bf68559b (A-162, nur Werkstatt und Doku: Bildpaket Runde 9, Akten; Code gleich
  A-160). Die Prompt-Adressen auf `main` liefern 200 (Startblatt, `p/A04a.txt`, `p/E06a-ohne.txt`).
- Deployment ausgeliefert ab 11:26:08. `livegang/lauf.sh` gegen die Grundlinie von Livegang 49: http, vergleich und
  vergleich-tief mit Exit 0; 244 Seiten (Sitemap 237 + 7) mit nicht200 0 und ohneNoindex 0; von 245 Seiten 226
  bytegleich, bei allen 245 sichtbarer Text, Markup ohne Skripte und Skriptdateien gleich. robots.txt gleich, fünf
  Nebendomains 308 auf www.
- Browser in Produktion bei 390 und 1440 px auf /, /kundenservice, /informationsportal, /shop, /schluessel-nach-code,
  /ki-berater und /gibt-es-nicht: Status 200 (404 auf der Fehlerseite), kein seitliches Scrollen, 0 Konsolenfehler
  außer dem 404 der Fehlerseite, `noindex, nofollow` (Fehlerseite per Kopfzeile `x-robots-tag` und Meta).


## A-163 · Runde 9 eingelesen: 30 Bilder gebunden, drei offen, Logo-Entwürfe nicht übernommen (2026-12-13 16:20, Orchestrator)

Lieferung des Nutzers über eine lokale Sitzung: 46 JPEG aus „Neuer Ordner mit Objekten 8“ direkt auf `main` unter
`_werkstatt/ausbau/bilder/eingang/` (Commit 9565bb2d, Eingang danach 490 Dateien). Ein Chrome-Protokoll kam nicht mit.

- Entscheidung: Zuordnung nach Bildinhalt und Format gegen `runde9/reihe.json`; 30 Dateien gehören zu 30 der 33
  Aufträge (A04a, F02a, L32a, L36b, K27b, K29a, K30a, K32a bis K35a, K37a bis K49a, E01a bis E06a). Es fehlen F01a
  (Kleinwagen), K31a (Querriegelschloss) und K36a (Feststellanlage); deren Platzhalter bleiben, die Aufträge bleiben in
  Runde 9 offen.
- Entscheidung: Die übrigen 16 Dateien sind Logo-Entwürfe „Der Schlüsselmacher“ (Figur mit Schiebermütze und Schlüssel,
  Hand mit Schlüssel als Zeichen). Sie werden nicht eingelesen und nirgends gebunden: ein neues Logo gibt es nur nach
  Wahl des Inhabers (MA-12, G9), wie bei den Logo-Paketen in A-107.
- Prüfung per Workflow (vier Lose, je ein Haiku-Prüfer und ein Haiku-Gegenprüfer, Prüfregeln der Runde 9: Marke,
  Schrift, Ziffern, Hände, Weißgrund, Format, Zeichnung statt Foto bei E): 26 einstimmig bestanden, vier strittig.
  Entscheidung nach eigener Zoomprüfung: F02a bestanden (Schweißnähte, Schrauben und Kette fotografisch, der Fleck am
  Tank ist die Spiegelung des Hebels; der Inhaber kann widersprechen), L36b bestanden (Stange endet beidseits auf dem
  Flügel, bauüblich), K43a bestanden (Bürstspuren, nichts lesbar), K44a bestanden (Gussring ohne Zeichen). Weißgrund
  der W-Zeilen am Rand gemessen ≥ 99,7 % rein weiß, alle Formate wie bestellt (7 × 1:1, 21 × 4:3, 2 × 16:9).
- Entscheidung: Das Eingangswerkzeug liest `runde9/reihe.json` als dritte Quelle (Vorrang vor älteren Zeilen
  derselben ID, Alt-Text ohne Klammerzusatz), kennt die Familie E (lange Seite 1920 px nach Seitenverhältnis) und gibt
  K-Bildern im Format 1:1 960 × 960 px. Kein bestehender Master hat dadurch seinen Katalogeintrag geändert. Register
  135 → 165 Einträge, nur Zugänge.
- Entscheidung: Bindung ohne neue Bildstelle, wo das Register reicht (A04 in `aufgaben.ts`, F02 auf Startseite und
  /autoschluessel, L32 und L36 über KOPFBILD und KACHELBILD). Neu gebunden: `bildId` an 16 Festartikeln (K27 an beiden
  Schlüsseltresoren, K29 bis K44 je Artikelart; Querriegelschloss und Feststellanlage bleiben ohne), K45 bis K49 in
  `KATEGORIE_BILD`, die Zeichnungen E01 bis E06 über `BEISPIEL_ZEICHNUNG` in `src/components/tutorial/schritt-bild.ts`.
  Die Anleitungsschritte kommen in Produktion aus Payload, deren Bildgruppe kein Feld für eine Bild-ID hat; die
  Zuordnung läuft deshalb über den Motivtext, ein Foto des Inhabers an derselben Stelle geht weiter vor (G-45).
- Tests: `festartikel.test.ts` führt nur noch Querriegelschloss und Feststellanlage als offen, `kategorie-bild.test.ts`
  prüft, dass jedes Kategoriebild quadratisch im Register steht, `tutorial-inhalt.test.tsx` prüft Zeichnung statt
  Platzhalter und den Vorrang des Fotos.
- Akten: `BILDRECHTE.md` und `BILDPROMPTS.md` je ID mit SHA-256 des Originals; Vorlage (Adresse, Lizenz, Urheber)
  „nicht protokolliert“, bis das Chrome-Protokoll nachkommt. Alle 30 Originale tragen C2PA-Daten, die Master nicht.
- MA-74: Mit der Lieferung liegen 46 weitere Rohbilder im öffentlichen Repo (Eingang ist in `.gitignore`, die Dateien
  wurden erzwungen hinzugefügt), darunter die 16 Logo-Entwürfe. Nichts gelöscht (Leitplanke Löschen); Entscheidung
  beim Inhaber.

### Livegang 51 (2026-12-13 16:45)

- main per Fast-Forward von 9565bb2d auf 30e43452 (A-163). Deployment ausgeliefert ab 16:32:20. `livegang/lauf.sh`
  gegen die Grundlinie von Livegang 50: http, vergleich und vergleich-tief mit Exit 0; 244 Seiten (Sitemap 237 + 7) mit
  Status 200 und noindex; sichtbarer Text auf 230 von 245 Seiten gleich, die 15 übrigen bekommen nur die neuen Bilder
  mit der Zeile „Symbolbild“ (Artikel, Rubriken, Leistungsseiten der Tür- und Sicherheitstechnik, Suche). robots.txt
  gleich, fünf Nebendomains 308 auf www.
- Platzhalter in Produktion auf 14 Seiten: nur noch F01 auf der Startseite; A04, F02, L32, L36, K27, K29 bis K49 und die
  Zeichnungen E01 bis E06 laden, auch in den Anleitungen aus Payload (Bindung über den Motivtext greift dort).
- Browser in Produktion bei 390 und 1440 px auf /, /kundenservice, /informationsportal, /shop, /schluessel-nach-code,
  /ki-berater und /gibt-es-nicht: Status 200 (404 auf der Fehlerseite), kein seitliches Scrollen, 0 Konsolenfehler
  außer dem 404 der Fehlerseite; die Fehlerseite trägt `x-robots-tag: noindex, nofollow` und Meta noindex.

## A-164 · Auftrag „10/10“: Bilder, LCP, Kaufweg, Thin Content, Live-Reife (2026-12-13 17:20, Orchestrator)

Auftrag des Nutzers vom 13.12. (16:42): F01a, K31a, K36a neu erzeugen; dann fünf Hebel (Bilder, LCP ≤ 2,5 s auf `/`,
Kaufweg, Thin Content, End-to-End-Härtung mit Go-Live-Liste).

**H1 Bilder.** Entscheidung: Die drei Bilder entstehen wie Runde 9 in Chrome (`gemini-json/runde9/START-CHROME-REST.md`).
Die Bildmodelle der Vercel AI Gateway (openai/gpt-image-2, bfl/flux-3.1-image, meta/muse-image-1.0) antworten im
Free Tier mit 403; Guthaben zu kaufen ist ein Kauf und braucht das OK des Nutzers (§11). Bis dahin bleiben F01 auf
der Startseite und die Artikel Querriegelschloss und Feststellanlage ohne Bild (BILD_FOLGT).

**H2 LCP.** Ursache belegt mit Lantern-Debugspuren und Szenarien auf denselben Artefakten (Lighthouse 12.6.1, `-A`):
- Lokal läuft `next start` über HTTP/1.1 mit sechs Verbindungen. Alle 16 Skripte laden lokal vor dem ersten Zeichnen
  fertig. Ihr Auswertungsschritt ist kürzer als 10 ms und fällt aus dem Graphen. Deshalb zählt Lantern jedes Skript
  als renderblockierend.
- Szenarien vom Ausgangsstand (simuliertes LCP 3.043 ms): ohne framer-motion 2.968, ohne Schrift 2.967, nur React
  und Router 2.818, ganz ohne JS 2.483, ohne JS und Schrift 1.850, Dokument halb so groß 2.893.
- Dieselbe Seite über HTTP/2 mit einer Verbindung, wie Vercel ausliefert: 2.479 ms; dazu ohne framer-motion 2.329 ms.

Entscheidung: Die schmückenden Bühnen (Hero-Parallax, Band mit Lichtpunkten, Oszilloskop und HUD, Feder-Rückfall
der Scroll-Linie) laden per `next/dynamic` erst, wenn sie erscheinen (`src/components/visual/motion/spaet-buehnen.tsx`,
`scroll-hud-linie.tsx`). Mobil und bei „ruhig“ lädt ihr Code gar nicht. Das spart 6 KB gzip auf jeder Seite; sichtbar
ändert sich nichts.

Nicht umgesetzt, mit Grund:
- `content-visibility` brachte im Proxy-Versuch nur 50 bis 100 ms. Es birgt Risiken für Karussellmaße und
  Sprungmarken.
- Kein Abschalten von `inlineCss` (A-071): Die Lantern-Rechnung bestätigt den Vorteil.
- Kein Umbau der Federn in Kacheln und Magnet-Knöpfen.

Messung nachher, lokaler Produktions-Build:
- Simulation (A-032, A-069): Median 3.069 ms aus 4 von 5 Läufen, Rauschen 2.901 bis 3.622; vorher 2.912.
- Echte Drosselung: LCP 1.817 ms, CLS 0,001.
- Bei 390 und 1440 px nach Scrollen CLS 0; mobil keine Anfrage nach Motion-Bildern.

Z-09 bleibt bei MA-91: Mit HTTP/1.1 und React plus Router im ersten Paket ist ≤ 2,5 s in der lokalen Simulation
nicht erreichbar. Über das Protokoll der Produktion rechnet dieselbe Simulation 2,48 s. Das Budget lockert der
Lauf nicht (G8).

### H3 · Kaufweg und Conversion (17:40)
Entscheidung: Nur Befunde umsetzen, die drei Haiku-Prüfer gefunden und drei Gegenprüfer gehalten haben (12 von 16).
Umgesetzt:
- AK-01: Im Zylinder-Konfigurator führt „Wie messe ich?“ in Schritt 1 direkt zur Messanleitung. Der Zwischenstand
  bleibt gespeichert.
- AK-06: „Anfertigung nach Ihren Maßen“ steht vor der Summe statt darunter.
- WK-1/WK-2: Der Warenkorb nennt den Grund, wenn „Zur Kasse“ gesperrt ist (Position nicht bestellbar, keine
  gemeinsame Versandart, keine Versandart gewählt), auch in der Leiste am unteren Rand. Unter dem Knopf stehen die
  Werkstatt (außer bei Abholung) und die Zahlarten, die die Kasse anbietet.
- SS-01/02/04: Der Schließplan trägt auf `/` und `/shop` die Bedingung „Eine Anlage mit Ebenen wird eine Anfrage.“
  statt einer leeren Preiszeile. Die Startseite markiert Kategorien, deren Shop-Weg eine Anfrage ist, mit
  „Auf Anfrage“.

Nicht umgesetzt:
- AK-02/03: Die InfoTips bleiben 24 px groß, weil 44 px die ganze Seite verändern würden. 24 px erfüllen WCAG 2.5.8 AA.
- AK-04: Eine Lieferzeit im Konfigurator braucht die Angabe des Inhabers (G9) und steht unter „Für dich“.
- SS-03: Die Kacheltexte bleiben, weil der Inhaber sie freigegeben hat.
- SS-07: Kein Link in einer verlinkten Kachel, weil er verschachtelte Links oder eine tote Zone ergäbe.

### H4 · Thin Content (18:00)
Entscheidung: Dünne Seiten bekommen nur den vorhandenen Baustein „Normen und Fachbegriffe“ mit Sätzen aus Lexikon und
Normenübersicht (eine Fassung, R1). Zugeordnet wird nur, was Gegenstand, Artikel oder Text der Seite selbst nennen
(R3, R4). Keine neuen Behauptungen, keine Füllsätze.
- Kategorien (`KATEGORIE_WISSEN`): Schließzylinder, Panikschlösser, Zusatzschlösser, Elektronische Zutrittslösungen.
  Vorhängeschlösser und Schlüsseltresore bleiben ohne Block, weil Lexikon und Normen dazu nichts führen. DIN EN 12209
  steht nicht bei den Zusatzschlössern, weil ihr Text für Kunden vom Einsteckschloss spricht.
- Artikel (`ARTIKEL_WISSEN`): BKS-Panikschlösser Serie 18, 19, 21, 23 und ABUS FTS88/FTS96 nur mit Begriffen. Die
  Normen der Panikschlösser stehen schon als Merkmal „laut Hersteller“ auf der Seite. Der Test verlangt für Normen eine
  Herstellerangabe je Produkt, und dabei bleibt es (G8).
- Leistung Türzusatzschlösser sowie die Einstiegsseiten Schlüssel nach Code und Fahrradschlüssel (`SEITEN_WISSEN`):
  Begriffe, die der Seitentext nennt, immer mit dem Berechtigungsnachweis (R13).
- Gegenprüfung (Haiku-Prüfer und -Gegenprüfer): 0 unpassende Zuordnungen und 17 Lücken, die alle gehalten haben.
  Übernommen sind höchstens neun Begriffe je Block. Nicht übernommen: Notausgang (deckt Fluchttür ab), Schlüsselanhänger
  (deckt Zutrittsmedium ab), Online-/Offlinesystem (der Wandleser nennt es nur als Möglichkeit), DIN EN 12209/18251 bei
  den Panikschlössern (allgemeine Schlossnormen, schon als Merkmal genannt).
- Wirkung (Onpage-Lauf 13.12. abends, Ausnahmen wie in RECHERCHE.md M2-T01 und die Formularseiten): indexierbare
  Seiten unter 300 Wörtern von 36 auf 27, alle Seiten unter 300 Wörtern von 51 auf 42. Median der indexierbaren Seiten
  860 → 857: 17 Seiten sind gewachsen, 11 längere Seiten im Kundenservice und Informationsportal (darunter die Seite
  auf dem Median) haben je 3 Wörter verloren; zwischen beiden Läufen liegen auch die Commits der Sitzung „Lokal“.
  Von den 27 Seiten decken MA-88 acht, MA-89 vier und MA-90 sieben ab. Ohne eigene Rückfrage bleiben acht: die
  Kategorien Vorhängeschlösser, Schlüsseltresore und Zusatzschlösser, drei BURG-WÄCHTER-Artikel, die Anleitung „So
  funktioniert Schlüssel nach Code“ und `/branchen` (Gegenprüfung der Go-Live-Liste, H5).
- DB-Test `shop-grundlage.db.test.ts` erwartete noch 13 Kategorien. A-155 hat sechs Unterkategorien ergänzt, deshalb
  stehen dort jetzt 19 und die neun Unterkategorien ausdrücklich. Die Prüfung ist so streng wie vorher.

### H5 · Go-Live-Liste, Livegang 52 (18:18)
- `docs/abnahme/GO-LIVE-10-10.md`: Haiku-Prüfer 12 Befunde, Haiku-Gegenprüfer 10 bestätigt, 2 verworfen. Berichtigt
  sind fehlende Pflichtvariablen (`MAIL_PROVIDER`, `MAIL_FROM_ADDRESS`, `MAIL_REPLY_TO`, `MAIL_TEAM_ADDRESS`,
  `PAYMENT_PROVIDER`, `NEXT_PUBLIC_SERVER_URL`, `DATABASE_CA_CERT` im Supabase-Weg Pflicht), die 52 Codelinien als
  Beispieldaten (A-046), die Zuordnung der dünnen Seiten, die Median-Erklärung und zwei Belege.
- main war zweimal von der Sitzung „Lokal“ weitergeschoben (L-062 Großstädte, dann ihr Bericht). Zusammengeführt ohne
  Konflikt, danach volle Prüfkette (tsc 0, ESLint 0, Unit 477 Dateien 8.302, Build 392/392, Browser 20 Ansichten
  0 Mängel), dann Fast-Forward von main auf 06af5ec3 um 18:07.
- Vercel: Jeder Push baut in zwei Projekten gleichen Namens. Das Projekt im Team aus `docs/LIVEGANG.md` lehnt seit
  dem Nachmittag mit „Deployment rate limited — retry in 24 hours“ ab (Build-Limit des Hobby-Tarifs); das Projekt im
  zweiten Konto baut. Die Domain liefert das zweite Projekt aus: Die Kennung auf der Startseite ist die seines
  Production-Deployments von 06af5ec3 (Commit-Status bei GitHub). Der Vercel-Zugang dieser Sitzung reicht für das Team
  aus `docs/LIVEGANG.md` nicht mehr (403); gelesen wurde deshalb über den Commit-Status und die Startseite. Nichts an
  Vercel geändert (G3).
- Livegang 52 (`lauf.sh`, 18:11–18:17): 244 Seiten 200, 60 Beispieladressen 404, Index noindex, fünf Nebendomains 308
  auf www. Sichtbarer Text gleich auf 230 von 245 Seiten; anders genau die 14 Seiten aus H4 und die Startseite (H3:
  „Ohne Termin direkt bestellen“, „Auf Anfrage“ an den Anfragewegen). Die Grundlinie enthielt schon den Stand der
  Sitzung „Lokal“.

### H4b · Thin Content, zweite Runde (18:18)
- Vier Zuordnungen nach den Regeln der Dateien: Anleitung „So funktioniert Schlüssel nach Code“ + Berechtigungsnachweis
  und Schlüssel nach Vorlage (der Text nennt beides); secuENTRY home 5000 + Smartphone als Schlüssel und
  Zutrittsmedium (Herstellerangaben: App, PIN-Tastatur, Funkschlüssel); WinSafe WS 22 + Zusatzschloss (Fenster-
  Zusatzsicherung, der Lexikoneintrag nennt Fenster).
- Gegenprüfung (zwei Haiku): 5 von 6 Paarungen bestätigt. Verworfen von beiden: Codetastatur beim secuENTRY, weil der
  Lexikoneintrag 999 Nutzercodes eines Funksystems nennt und dieser Zylinder mit Tastatur einen Nutzercode hat.
- Wirkung (Onpage-Lauf 18:18): indexierbare Seiten unter 300 Wörtern 27 → 25 (Anleitung 309, secuENTRY 303),
  Median 857. Der WinSafe bleibt bei 261. Für Vorhängeschlösser, Schlüsseltresore, Key Safe 30 SB und `/branchen`
  führt das Repo nichts, was passt.
- Livegang 53 (18:21 Fast-Forward von main auf 6cc413c6, `lauf.sh` 18:24–18:30 gegen den Stand von Livegang 52):
  227 von 245 Seiten bytegleich, sichtbarer Text nur auf den drei Seiten aus H4b anders, Skriptdateien gleich,
  robots.txt gleich, Beispiele 404, Nebendomains 308.

## A-165 · Lokales Modell per WebGPU nach Einwilligung, Chat mit KI-Kasten rechts daneben (2026-12-13 19:15, Orchestrator)
- Anlass: Der Nutzer schrieb: „Nutze Stapi, um ein lokales Modell laufen zu lassen per Web-GPU bei Einwilligung bei einem
  Chatbot, der rechts direkt daneben ist.“
- „Stapi“: Eine Bibliothek dieses Namens gibt es weder im Repo noch bei npm (`stapi`, `stapi.js`, `@stapi/core`,
  `stapijs`, `web-stapi`: 404) noch in drei Websuchen. Gefunden wurden nur WebLLM, Transformers.js, wllama, ONNX Runtime Web
  und LiteRT.js. Entscheidung: keine neue Laufzeitbibliothek (G7). Der Wunsch ist mit dem Bestand erfüllt: `/ki-berater`
  (A-125, A-141) lädt nach ausdrücklicher Einwilligung WebLLM 0.2.86 mit Qwen 2.5 (1,5 Mrd. oder 0,5 Mrd. Parameter) in
  einen eigenen Worker. Das Modell rechnet per WebGPU auf dem Gerät. Der Kasten „KI auf Ihrem Gerät“ steht ab 1024 px
  rechts neben Frage und Antworten (Spalten 9–12), am Telefon direkt unter dem Eingabefeld.
- Belege in Produktion (13.12., Chromium mit WebGPU über SwiftShader):
  - Bis zum Klick auf „Einverstanden, Modell laden“ ruft die Seite keinen fremden Host ab, bei 1440 und 390 px. Die
    Sofortantwort aus dem eigenen Wissen kommt ohne Modell. Kein seitlicher Überlauf, keine Konsolenfehler.
  - Nach der Einwilligung („Leicht“): Modell geladen, Prüfsummen bestanden, „Die KI ist bereit“ nach 17 bis 18 Sekunden,
    12 fremde Abrufe, gedrosselt auf höchstens einen je Sekunde.
  - Die erste Antwort: Nach der Frage „Was ist eine Sicherungskarte?“ steht „Die Antwort entsteht …“; auf dem
    Software-Adapter ohne Grafik blieb sie in zwei Läufen (20 und 10 Minuten) in der Vorbefüllung (0 Zeichen), wie schon
    in Livegang 30. Auf echter Grafik dauert das Sekunden. Eine fertige Antwort ist in dieser Umgebung nicht belegbar;
    das bleibt ein Blick am Gerät mit Grafikkarte (Chrome oder Edge).
  - Die Modelldateien sind beim Anbieter erreichbar (Stichprobe: Gewicht, Bibliothek, Konfiguration: 206). Die CSP der Seite
    erlaubt genau huggingface.co, *.huggingface.co, *.hf.co und raw.githubusercontent.com.
- Gegenprüfung (Workflow, zwei Haiku): Alle Kernanforderungen sind erfüllt (lokal, WebGPU, erst nach Einwilligung,
  Chat, Kasten rechts, Rückfall ohne WebGPU, Löschen, Prüfsummen). Bestätigte Lücken:
  - behoben: Nach einer Frage scrollte der Berater fest „smooth“ und überging den Bewegungsschalter und die
    Systemeinstellung. Jetzt gilt `scrollVerhalten()` aus `src/lib/bewegung.ts`. Ein Wächtertest in `bewegung.test.ts`
    findet jedes fest eingebaute sanfte Scrollen in `src` (gegen den alten Stand geprüft: schlägt an).
  - Inhaber (MA-80, ergänzt): Die Datenschutzerklärung nennt Hugging Face und GitHub nicht, und der Browser-Eintrag
    nennt nur den localStorage, nicht den Modellspeicher. Der Satz „Beide Anbieter sitzen in den USA“ ist ungenau:
    GitHub, Inc. sitzt in San Francisco; Hugging Face, Inc. hat laut eigener Datenschutzerklärung die Hauptniederlassung
    in der EU in Paris. Rechtstexte und Einwilligungstexte ändert nur der Inhaber (G9, R10).
  - Nicht geändert: Die Größenangabe rechnet aus den f16-Dateien; die f32-Dateien sind gleich groß (Lock-Datei,
    A-141 alle 92 Dateien beim Anbieter nachgerechnet).
- Prüfungen (zusammengeführt mit „Lokal“ L-063): tsc 0, ESLint 0, Unit 479 Dateien mit 8.368 Tests grün (2 übersprungen),
  Build 392 Seiten, Browser bei 390 und 1440 px auf `/`, `/ki-berater`, `/standorte`, `/shop`, `/kundenservice` ohne Mangel.
  Scrollen geprüft: „ruhig“ und Systemeinstellung „Bewegung reduzieren“ springen, „an“ scrollt sanft.
- Livegang 54 (19:24 Fast-Forward von main auf 27c600df, Domain ab 19:29 auf dem neuen Stand, `lauf.sh` 19:29–19:35
  gegen die Grundlinie von 19:19): 245 Seiten, Markup und sichtbarer Text überall gleich, Skriptdateien gleich auf 244;
  anders nur das Berater-Bündel auf `/ki-berater`. Messwerte ohne Abweichung, robots.txt gleich, Beispiele 404,
  Nebendomains 308. In Produktion nachgeprüft: Scrollen folgt dem Schalter, vor der Einwilligung kein fremder Abruf.
  Das Projekt im Team aus LIVEGANG.md meldete wieder „rate limited“; ausgeliefert hat das zweite Projekt (A-164).

## A-166 · KI-Berater auf jeder Seite rechts, WhatsApp-Knopf der Schlüssel Schmiede (2026-12-13 22:10, Orchestrator)
- Anlass: Der Nutzer schrieb: „Mach den Chatbot auf jeder Seite rechts verfügbar sowie baue den whatsapp button aus der
  schlüsselschmeiden seite mit ein. stelle am ende alles live und stelle sicher das du sämtliche MCP Tools komplett nutzt
  um die seite so deploy ready zu machen wie nur möglich“.
- Entscheidung: Der Berater läuft als eigene Seite `/berater-fenster` (Routengruppe `(fenster)` mit eigenem Root-Layout,
  noindex, Berater-CSP wie `/ki-berater`) in einem iframe. Eine Schublade rechts (`berater-schublade.tsx`) lädt ihn erst
  beim ersten Öffnen. Grund: Das Modell (WebLLM im Worker) und das Gespräch überstehen so jeden Seitenwechsel; die
  Seite selbst bekommt weder `wasm-unsafe-eval` noch fremde Quellen in ihrer CSP. Ab 1024 px dockt die Leiste als Karte
  rechts unten an (kein Schleier, Seite bleibt bedienbar), darunter ist sie ein modaler Dialog mit Fokusfalle.
- Links im Fenster öffnen die Seite im Elternfenster (`postMessage`, nur gleiche Herkunft, nur die eigene iframe-Quelle,
  nur Pfade wie `/…`, keine `//`, kein Backslash, keine Steuerzeichen). Escape im Fenster schließt die Leiste.
- WhatsApp: `FloatingWhatsAppWidget` der Schmiede übernommen (Wurf-Physik `lib/wurf.ts`, Einrasten am Rand, ruhig ohne
  Wurf), ohne gtag. Nummer als neues Feld `firma.whatsapp` (Einstellungen, JSON-Rückfall `content/settings.json`,
  Migration `20261213_195951_firma_whatsapp` nur additiv). Begrüßungssatz je Thema der Seite, ohne Versprechen.
  Nummer und Datenschutz: MA-92.
- Lage: Beide Knöpfe 52 px, rechts unten übereinander; ab 1024 px im Rand neben der Inhaltsspalte; am Telefon über der
  unteren Leiste (gemessen als `--untere-leiste`), im ersten Bildschirm langer Seiten und in Abläufen verborgen, damit
  sie keinen Hauptknopf und kein Eingabefeld verdecken. Der Berater-Knopf ist dunkel, nicht Orange (ein Hauptknopf je
  Seite). Muster in DESIGN.md (Schwebeknöpfe, Berater-Leiste, Meide-Liste).
- Prüfungen: tsc 0, ESLint 0, Unit 482 Dateien mit 8.380 Tests grün, DB 248/248 mit der neuen Migration, Build 393 Seiten,
  Browser bei 390 und 1440 px auf `/`, `/autoschluessel`, `/artikel/bks-janus8000`, `/schluessel-nach-code`,
  `/autoschluessel/anfrage`, `/ki-berater`, `/warenkorb` ohne Mangel: Fokus beim Öffnen auf „Schließen“, Escape
  zurück auf den Knopf, „Zur Seite“ navigiert die Elternseite, das Gespräch bleibt, vor der Einwilligung kein fremder Abruf.
- MCP, nur lesend: Vercel ohne Laufzeitfehler in 7 Tagen, Variablen ohne Sicherheitsbefund; Supabase gesund, Hinweise
  nur INFO (RLS ohne Richtlinie ist gewollt); Resend-Domain geprüft; Stripe nimmt noch keine Zahlungen an (MA-93).
- Gegenprüfung (Haiku, zwei Blickwinkel mit je einem Widerleger): 12 Befunde, 10 bestätigt und behoben: Messschleife
  des ResizeObservers (nur neue Leisten beobachten), WhatsApp bei offenem Berater verborgen, Starter bei offenem Berater
  `inert` mit Fokusrückgabe nach dem Rendern, Fokuswächter ohne `aria-hidden`, Pflegeregel der Nummer = Anzeigeregel
  (`whatsappNummer`, nur Ziffern und Trennzeichen), Tippen am Telefon erst ab 12 px als Ziehen, Tastatur-Klick nie von
  der Wurfsperre geschluckt, Zurücksetzen springt statt zu gleiten, Testnummern erfunden (G4). Widerlegt: Fokus nach
  Seitenwechsel (Next lässt ihn absichtlich stehen) und „Nummer ohne Beleg“ (Herkunft in MA-92, Bestätigung offen).

## A-167 · KI-Berater antwortet frei im Gespräch, jeder Satz geprüft (2026-12-13 23:14, Orchestrator)
- Anlass: Der Nutzer schrieb: „Aber die KI soll ja auch auf alles antworten … fluide, individuell antworten“ und
  „Markdown-Gedächtnis … strukturiert die Informationen ohne Bindestriche und mit einem Humanizer sozusagen wieder
  ausgeben“.
- Entscheidung Modell: Qwen 3.5 (2 Mrd. Parameter, Rückfall 0,8 Mrd.) statt Qwen 2.5, weiter lokal per WebGPU nach
  Einwilligung; Prüfsummen aller 100 Dateien neu (`modell-lock.mjs`), Denkblock aus, `presence_penalty: 1` gegen
  Schleifen. Größere Modelle passen nicht in den Speicher üblicher Telefone; Hugging Face bleibt die Bezugsquelle.
- Entscheidung Gedächtnis: Das „Markdown-Gedächtnis“ sind die Themenkarten `content/berater/themen/*.md` und die
  Karten aller Seiten; die Suche zerlegt jetzt zusammengesetzte Wörter (Haustürschlüssel) und nimmt bei kurzen Nachfragen
  die vorige Frage mit. Der Verlauf der letzten drei Wechsel geht ins Gespräch.
- Entscheidung Humanizer (`antwort.ts`): Listen werden zu Sätzen, Gedankenstriche zu Kommas, Markdown, Floskeln,
  Wiederholungen und Echos der Quellenliste fallen weg, ebenso Sätze, in denen die Quelle Subjekt ist („[2] betont,
  dass …“). Die Prüfung läuft je Absatz; während des Schreibens erscheinen nur fertige, geprüfte Sätze.
- Prüfung nur verschärft (G8), nach drei Läufen des Prüfstands (20 Fragen, Qwen 3.5 2B auf der CPU): keine
  Zeitzusagen, Rückrufe oder Handlungen des Modells („ich buche“, „kann ich prüfen“, „ich werde Ihnen nennen“), keine
  Öffnungsanleitung, kein Werkzeug am Schloss, keine Gesetze ohne Beleg, kein Reden über „die Quellen“. Allgemeines
  Fachwissen darf das Modell frei erklären; Betriebsangaben (Preise, Fristen, Erreichbarkeit) nur aus den Karten. Die
  Seite /ki-berater sagt das ehrlich, auch dass Fachwissen irren kann (R7).
- Gegenprüfung (Haiku-Prüfer und -Widerleger): 8 Lücken bestätigt und mit Tests geschlossen: Zeilenumbruch mitten im
  Satz, Gedankenstrich zwischen „Ich“ und Verb, `\b` vor Umlauten (JavaScript kennt sie nicht), Zahl mit falscher
  Einheit („2 Stunden“ bei „2 Werktage“), Prozent, fremde Währungen und „Euros“, nur die erste Zusage geprüft, Du-Form
  und „lässt sich öffnen“, Listenpunkte mit Zahlen aus verschiedenen Karten, Fehlalarm „Auswahl an Schließanlagen“.
- Grenze, offen benannt: Ein 2B-Modell schreibt gelegentlich ungelenk oder irrt im Fachwissen; die Prüfung fängt
  Zahlen, Zusagen und Gefährliches, nicht jeden sachlichen Irrtum. Die Seite weist darauf hin.

## A-168 · Einwilligung vollständig: Fassung, zwölf Monate, Löschen ohne Reste, keine Messung privater Adressen (2026-12-13 23:05, Orchestrator)
- Anlass: Der Nutzer schrieb: „Stelle sicher, dass der Cookie-Consent-Banner vollständig integriert ist, alles
  rechtssicher ist …“. Prüfung per Workflow (sechs Haiku-Prüfer mit Widerlegern), dann Umsetzung im Code.
- Entscheidung: Die gespeicherte Einwilligung trägt eine Fassung (`EINWILLIGUNG_FASSUNG = 1`) und gilt zwölf Monate.
  Danach, bei neuer Fassung oder ohne lesbares Datum gilt sie als nicht getroffen; der Hinweis fragt erneut und
  Google Analytics bleibt bis dahin aus. Bestehende Auswahlen ohne Fassung zählen als Fassung 1. Das ist strenger als
  bisher (nie neu fragen), also kein Lockern von Einwilligungsverhalten (G9); die Dauer steht für den Inhaber in MA-94.
- Google Analytics misst keine Adressen mit Zugangsschlüssel: `PRIVATE_PFADE` um `/auftrag-bestaetigen`,
  `/autoschluessel/termin-buchen` und `/rechtliches/widerruf/erklaeren` ergänzt; ein Test findet jede `[id]`-Route
  unter `src/app/(site)` und verlangt, dass sie privat ist.
- „Gespeicherte Daten löschen“ entfernt zusätzlich `sm24…`-Einträge im Sitzungsspeicher und die Cache Storage
  `webllm/…` des KI-Beraters. Nur Verhalten, kein Text: Die Seite ist per Vergleichstest gesperrt (Rechtstext, G8);
  Liste, Speicherdauer und Schalter-Beschreibung als Entwurf in MA-94.
- Bestand bestätigt: Hinweis nur mit Mess-ID, „Ablehnen“ und „Erlauben“ gleich gewichtet, vor der Wahl kein Skript von
  Google, Widerruf auf der Seite löscht die Analytics-Cookies. WhatsApp und der Modell-Download stehen als Entwürfe in
  MA-92 und MA-80.

## A-169 · Sicherheit: Passwortregel, Grenze je E-Mail-Adresse, kein Referer von Schlüsselseiten (2026-12-13 23:05, Orchestrator)
- Anlass: „… im Bereich Cybersecurity die Seite so sicher ist, wie es theoretisch nur möglich ist.“ Befunde aus dem
  Prüf-Workflow (Haiku, je Befund ein Widerleger), hier nur die bestätigten.
- Umgesetzt: (1) Backend-Passwörter mindestens 12 Zeichen beim Anlegen, Ändern und Zurücksetzen (`passwortRegel`,
  `beforeOperation`; Payload selbst verlangt 3). (2) Statusabfrage zusätzlich höchstens 10 Versuche je E-Mail-Adresse und
  Stunde, gleich von welchem Anschluss (`allowRequestJe`, Kennung nur als HMAC). (3) `Referrer-Policy: no-referrer` für
  Bestellung, Auftragsbestätigung, Terminbuchung und Widerruf (Adressen mit Zugangsschlüssel). Tests für alle drei.
- Nicht umgesetzt, mit Grund: happy-dom ≤ 21.0.3 (hoch) kommt nur über `@lexical/headless/dom`, das Payload zur
  Laufzeit nicht lädt (geprüft: kein Import dieses Einstiegs); ein Override auf 21 wäre ein Major-Sprung unter Vitest
  (G7). Globales Upload-Kontingent: würde Kundenfotos für alle sperrbar machen; die Grenze je Anschluss bleibt.
  Beträge in Vorgängen und Empfängergrenze für Widerrufsbestätigungen: Inhaberfragen MA-95.
- Widerlegt: gefälschtes `x-forwarded-for` (Vercel setzt den Kopf), fester Schlüssel als Rückfall (Produktion bricht
  ohne Geheimnis ab), `javascript:`-Links in Leistungsseiten (React blockt), private Ablage (nur Platzhalter).
- CSP behält `'unsafe-inline'` für Skripte (Entscheidung Zeile 46: Nonces erzwängen dynamisches Rendern aller Seiten).
- Gegenprüfung des Diffs (Haiku-Prüfer und -Widerleger, 23:00): drei weitere Befunde bestätigt und behoben. (a) Die
  Grenze je Adresse kann ein Fremder, der die Adresse kennt, für eine Stunde auslösen. Entscheidung: Vertraulichkeit vor
  Bequemlichkeit, weil die Nummern fortlaufend sind (`SM24-…-0042`) und sich sonst über viele Anschlüsse durchprobieren
  ließen; die Meldung sagt jetzt ehrlich „in einer Stunde“. (b) Der Seed lief bei jedem Deploy und hätte eine bewusst
  geleerte WhatsApp-Nummer wieder eingetragen; jetzt ergänzt er sie nur ein einziges Mal (Vermerk
  `sm24:seed-einmal:einstellungen.firma.whatsapp`). (c) „Gespeicherte Daten löschen“ widerruft die Einwilligung jetzt vor
  dem Leeren der Cache Storage, damit ein Fehler dort die Messung nicht weiterlaufen lässt.

## Livegang 56 und Prüfung der Deploy-Bereitschaft (2026-12-13 23:31, Orchestrator, A-170)
- Livegang 56: main per Fast-Forward auf a0223348 (A-167, A-168, A-169 mit Gegenprüfung, Go-Live-Nachtrag). Grundlinie
  23:14, Auslieferung 23:24. `lauf.sh`: 244 Seiten 200, Messwerte ohne Abweichung (Beträge, Register-IDs, noindex,
  Beispiele 404), sichtbarer Text auf 244 von 245 Seiten gleich, anders nur /ki-berater (neuer Erklärtext, gewollt);
  sonst nur Skriptdateien des Beraters und die WhatsApp-Nummer in der Nutzlast. robots.txt gleich, fünf Nebendomains 308.
  Browser in der Produktion (14 Ansichten, 390 und 1440 px): Berater rechts und WhatsApp-Knopf auf jeder Seite, 0 Mängel;
  der Seed hat die Nummer beim Deploy einmal ergänzt. Vercel lesend: Deployment READY, keine Laufzeitfehler in 24 h.
- Prüfung der Deploy-Bereitschaft (drei Haiku-Prüfer, je ein Widerleger; 11 bestätigt, 2 widerlegt):
  - Produktion: alle acht Sicherheitskopfzeilen aus `next.config.ts` kommen wortgleich an (CSP, HSTS mit preload,
    nosniff, Referrer-Policy, Permissions-Policy, COOP, X-Frame-Options, X-Permitted-Cross-Domain-Policies), kein
    X-Powered-By, keine Quellkarten (403), no-referrer auf Schlüsselseiten, keine Cookies.
  - `Access-Control-Allow-Origin: *` auf HTML kommt von der Plattform, nicht aus dem Code; ohne Cookies und
    Anmeldedaten liest eine fremde Seite damit nur, was ohnehin öffentlich ist. Entscheidung: so lassen.
  - `Cross-Origin-Resource-Policy` fehlt. Entscheidung: nicht setzen; es schützt nur Ressourcen, die per no-cors
    eingebunden werden, und brächte für öffentliche Bilder und Skripte nichts.
  - `security.txt` fehlt: Meldeadresse und Gültigkeit sind Firmenangaben, daher Frage MA-95 (c) mit fertigem Vorschlag.
  - Akten: Stand-Köpfe auf Livegang 56, Tabelle der Go-Live-Liste als Stand 17:52 gekennzeichnet, Standardannahmen zu
    MA-95 ergänzt, ungenauer USA-Satz der Modell-Einwilligung (MA-80) und die zwei fehlenden Speicher der Cookie-Seite
    (MA-94) in „Für dich“ genannt.
  - Variablen: `PARTNERMODELL_B` und `SM24_VIDEOS` mit Freigabebedingung in `.env.example`; Mess-ID, Search-Console-Tag,
    Partner- und Videoschalter als optionale Variablen in der Go-Live-Liste.

## Livegang 57 und Einwilligungsablauf mit Test-ID (2026-12-13 23:42, Orchestrator, A-170)

- Livegang 57: main per Fast-Forward auf bd3e4e44 (nur Akten und `.env.example`), Auslieferung 23:36. `lauf.sh`
  gegen Livegang 56: 244 Seiten 200, Messwerte ohne Abweichung; auf allen 245 Seiten Markup, sichtbarer Text,
  Skriptdateien und RSC-Zeilen als Menge gleich (15 Seiten nur in der Reihenfolge der Nutzlast anders). robots.txt
  gleich, fünf Nebendomains 308. Vercel lesend: READY, keine Laufzeitfehler in 2 h.
- Einwilligung mit erfundener Mess-ID `G-TEST1234` im lokalen Build, Google-Abrufe abgefangen und abgebrochen:
  46 von 46 Prüfpunkten bei 390 und 1440 px. Vor der Einwilligung kein Abruf und kein config/event, Consent Mode
  „denied“ als erster Befehl. Ablehnen bleibt nach Neuladen, ohne Cookies. Erlauben lädt gtag.js ohne CSP-Verletzung,
  ein Seitenaufruf ohne Query. Private Pfade messen nicht, kein Link-Schlüssel geht an Google. „Gespeicherte Daten
  löschen“ entfernt Einwilligung und `_ga`-Cookies, danach fragt der Hinweis neu. Die Datenschutzerklärung nennt
  Google Analytics. Beide Knöpfe des Hinweises liegen frei; er steht über Berater und WhatsApp, bis entschieden ist.
- Entscheidung: Das Prüfskript liegt als `werkzeuge/livegang/einwilligung.cjs` bereit und läuft nach dem Setzen der
  echten Mess-ID gegen die Produktion (`BASIS`, `MESS_ID`). Kein weiterer Livegang nur für diese Akte: Die Seite ist
  unverändert, main folgt mit dem nächsten Code-Stand.
- Korrektur: Die Zeitangaben 23:20, 23:25, 23:40, 23:50 und 23:52 der Einträge zu A-167 bis Livegang 56 waren im
  Voraus geschätzt. Sie stehen jetzt auf den Commit-Zeiten 23:14 und 23:31.

## A-171 bis A-173: Freiraum mobil, Cookie-Hinweis final, Livegang am Wochenende (2026-12-14 21:05 MEZ)

- Auftrag des Nutzers vom 14.12.: Roadmap-Dokument für den Inhaber, Cookie-Hinweis live und gestalterisch final,
  mobil mehr Freiraum nach dem Vorbild einer Vergleichsseite, Livegang für Kunden am Wochenende 19./20.12.
- Messung bei 390 px (nur lesend, 2 s Abstand): Vergleichsseite etwa 36 px Seitenrand, 25 px zwischen Kacheln und
  rund 165 px zwischen Abschnitten; unsere Seite 24 px, 12 px und rund 103 px. Drei Varianten per eingespieltem CSS
  auf der Produktion verglichen: 24/16 px, 28/18 px und 32/20 px Rand/Kachelabstand.
- Entscheidung: Variante 28/18 px. Seitenrand als Token `--rand-seite` (1,75 rem, Tailwind `px-rand`/`-mx-rand`) auf
  allen Breiten, Abschnitte oben 72→80 px und unten 48→56 px (1440 px unverändert), Kacheln am Telefon `gap-kachel`
  (18 px). 32 px bricht Kacheltitel wie „Schließanlage“ und „Zutrittslösungen“ um und fällt weg.
- Entscheidung: Alle Randläufer (Wischleisten, Klebeleisten, Planflächen, Tabellen) laufen über dasselbe Token statt
  `-mx-5 … sm:-mx-6`; so reichen sie wieder genau bis an den Bildschirmrand (vorher 4 px zu kurz).
- Entscheidung: Die Beispielkarten auf /schliessanlagen reichen am Telefon bis an den Bildschirmrand. In der
  Inhaltsbreite (304 px bei 360 px) fiele die Planschrift auf 13,4 px unter die 14 px aus FA-QA-04D. Der Test prüft
  das jetzt an den Klassen statt mit der veralteten Breite 318 px.
- Gegenprüfung (Haiku, Prüfer und Gegenprüfer): 1 Befund bestätigt und behoben (Überschrift „Rechtliches“ blieb bei
  `px-5`), 2 als bloß veraltete Kommentare eingestuft und mitkorrigiert.
- Entscheidung: Cookie-Hinweis als helle Karte mit Rand und Schatten (`shadow-overlay`), Auftritt über `.sm24-reveal`,
  bei wenig Höhe eigenes Scrollen. Texte, Reihenfolge und gleiche Gewichtung der Knöpfe unverändert (G9). Mit
  erfundener Mess-ID erneut 46 von 46 Prüfpunkten. Er bleibt ohne Mess-ID unsichtbar: ohne einwilligungspflichtigen
  Dienst kein Hinweis. Die Mess-ID setzt der Inhaber oder der Lauf mit ausdrücklichem OK.
- Konten nur lesend geprüft: Vercel mit allen Pflichtvariablen und allen sechs Adressen, Resend-Domain bestätigt,
  Stripe-Konto nicht aktiviert (Pflichtangaben offen, Zahlungen gesperrt). Stripe ist damit der kritische Pfad.
- Entscheidung: Ablauf für den Livegang mit stillem Start am Freitagabend (Schalter aus, Stripe im Testmodus,
  Durchklicken nach `docs/LIVEGANG.md` Abschnitt 6) und Wechsel auf echte Zahlungen am Samstag (Abschnitt 7), weil
  Testbestellungen erst ohne Schaufenster-Schalter laufen. Festgehalten im Roadmap-Dokument für den Inhaber.

## Livegang 58: Freiraum mobil und Cookie-Hinweis in der Produktion (2026-12-14 21:32 MEZ, Orchestrator, A-173)

- main per Fast-Forward auf faef301a (A-171, A-172 und Akten), Auslieferung 21:18. `lauf.sh` gegen die Grundlinie
  von 21:09: 244 Seiten 200, Messwerte ohne Abweichung (noindex, KI-Satz, Register-IDs, Beträge, Beispiele 404);
  sichtbarer Text auf allen 245 Seiten gleich, Markup und Stile wie erwartet anders (Klassen `px-rand`, `gap-kachel`,
  neue CSS-Datei mit `--rand-seite: 1.75rem`). robots.txt gleich, fünf Nebendomains 308. Vercel lesend: READY, keine
  Laufzeitfehler in der letzten Stunde.
- Produktion im Browser: Rundgang über acht Kernseiten und Browserblick über elf geänderte Seiten bei 390 und 1440 px,
  zusammen 38 Ansichten ohne Fehler, Überlauf oder kaputtes Bild.
- Gegenprüfung (Haiku, Prüfer und Gegenprüfer) an 24 Telefonausschnitten: ein Befund bestätigt (umbrechende Links im
  Fuß ohne Luft, schon vorher so), einer widerlegt, aber berechtigt als Hinweis (Karten in Wischleisten noch 12 px).
  Beides behebt A-174.
- Der Cookie-Hinweis ist ausgeliefert und bleibt ohne Mess-ID unsichtbar, solange kein einwilligungspflichtiger Dienst
  läuft. Die Mess-ID setzt der Inhaber oder der Lauf mit ausdrücklichem OK; danach `einwilligung.cjs` gegen die
  Produktion.

## A-174: Feinschliff nach der Gegenprüfung von Livegang 58 (2026-12-14 21:38 MEZ, Orchestrator)

- Entscheidung: Links im Fuß tragen ein Polster von 10 px am Telefon und 4 px ab md (`py-2.5`, `md:py-1`). Es bleibt
  innerhalb der Mindesthöhe, einzeilige Links bleiben also gleich hoch (44 bzw. 32 px); ein umbrechender Link wie
  „Sperrschließungen und gleichschließende Zylinder“ bekommt fast dieselbe Luft wie eine einzeilige Zeile, statt ohne
  Abstand an die Nachbarn zu stoßen.
- Entscheidung: Karten in Wischleisten stehen am Telefon wie die Kachelraster 18 px auseinander (`gap-kachel`):
  /service-und-termin, /tuer-und-schliesstechnik, Systemvergleich auf /schliessanlagen und die Schlüsselarten der
  Modellseiten. Auf den Modellseiten gilt ab md weiter `md:gap-6` an der Einsatzstelle; Tablet und Desktop bleiben
  unverändert.
  Leisten aus Auswahlknöpfen (Termine, Schlüssel und Türen im Schließplan, Navigation der Rechtstexte) bleiben bei
  8 px, weil sie zusammengehören.
- Prüfung: tsc 0, ESLint 0, Unit 8.404 (484 Dateien), Build 393 Seiten, Browser 12 Ansichten bei 390 und 1440 px ohne
  Mangel. Gemessen: Fuß-Links einzeilig 44 bzw. 32 px wie vorher, umbrechend 65 bzw. 53 px; Kartenabstand in allen
  vier Leisten 18 px bei 28 px Rand; Modellseite ab md weiter 24 px. Haiku-Prüfung des Diffs ohne Befund.

## Livegang 59: Feinschliff A-174 in der Produktion (2026-12-14 21:49 MEZ, Orchestrator)

- main per Fast-Forward auf 6406fe7f, Auslieferung 21:42. `lauf.sh` gegen den Stand nach Livegang 58: 244 Seiten 200,
  Messwerte ohne Abweichung, sichtbarer Text und Skriptdateien auf allen 245 Seiten gleich, Markup wie erwartet anders
  (Klassen im Fuß und an vier Wischleisten). robots.txt gleich, fünf Nebendomains 308. Vercel lesend: keine
  Laufzeitfehler in der letzten Stunde.
- Produktion gemessen: Kartenabstand 18 px bei 28 px Rand auf /service-und-termin, /tuer-und-schliesstechnik und im
  Systemvergleich; Fuß-Links 44 px, umbrechend 65 px. Browserblick über sechs Seiten bei 390 und 1440 px ohne Mangel.

## A-175: Roadmap als PDF für den Inhaber (2026-12-14 22:33 MEZ, Orchestrator)

- Entscheidung: Die Roadmap zum Livegang gibt es zusätzlich als PDF im Design der Seite (A4, 9 Seiten: Titel in
  Tinte mit Aufnahmen der Live-Seite, Kurzfassung mit Kennzahlen, Wochenplan als Grafik mit Tor „Startfreigabe“,
  technischer Stand, Konten mit Stripe-Abhakliste, Entscheidungen, Cookie-Hinweis, Ablauf am Livegang-Tag, Schluss).
  Quelle ist das Roadmap-Dokument (Rev. 15) ohne inhaltliche Änderung; „Claude/ich“ heißt dort „wir“, Orange nur für
  den kritischen Pfad. Kein Name des Nutzers im PDF.
- Ablage: PDF, HTML-Quelle, Aufnahmen und Renderskript nur unter `_werkstatt/ausbau/daten/roadmap/` (ignoriert), nicht
  im Repo, weil das Repo öffentlich ist.
- Prüfung: jede Seite ohne Überlauf in den Fuß gemessen, Vorschau aller Seiten angesehen. Haiku-Prüfung Inhalt gegen
  Dokument und Optik: 2 Befunde, beide in der Gegenprüfung widerlegt; die Kennzahl der Tests heißt trotzdem genauer
  „keiner fehlgeschlagen“ (2 übersprungen).

## A-178: Roadmap mit MCP lesend durchgegangen (2026-12-14 22:48 MEZ, Orchestrator)

- Anlass: Der Nutzer schrieb: „Alles, was in der Roadmap ist, möchte ich, dass du heute Abend auch noch mal durchnimmst
  mit MCP und alles, was du machen kannst.“ Gelesen, nichts geändert (G3); Schreibendes nur mit OK.
- Ergebnis: Livegang-Vorprüfung im Produktions-Build von 6406fe7f grün (keine Platzhalter, 26.782 Inhaltstexte ohne
  Test- oder fremde Kontaktdaten), lokal ebenso. In Vercel keine Variablen `SM24_SCHAUFENSTER` oder `SM24_INDEXIERUNG`:
  Am Freitag steuert allein `scripts/schaufenster.json`, und die Produktion wird danach ohne weiteren Schalter
  indexierbar (`indexierungErlaubt`). Keine Laufzeitfehler in 24 h. Supabase: Frankfurt, nur Info-Hinweise, Bucket privat,
  keine Zugriffsregel auf `storage.objects`. Resend bestätigt, keine Webhooks nötig.
- Neu für den Inhaber (Roadmap-Dokument und PDF nachgeführt): (1) Vercel-Tarif Pro sicherstellen; per MCP nicht lesbar,
  laut `docs/LIVEGANG.md` und M-29 steht das Team auf Hobby. (2) Das zweite, gleichnamige Projekt in einem fremden
  Vercel-Team baut jeden Push mit; von GitHub lösen. (3) Stripe zusätzlich: Kontoauszugstext und Support-E-Mail fehlen,
  Kartenzahlung erst nach Aktivierung; Testmodus und Webhooks im Testmodus sind über den MCP-Zugang nicht lesbar.
- Gegenprüfung (Haiku-Prüfer und -Widerleger): 9 Lücken behauptet, 5 als echt bestätigt (Schalter-Variablen, Stripe-
  Testmodus, Stripe-Einstellungen, Vercel-Tarif, Bucket), alle geschlossen oder als Inhaber-Punkt vermerkt; 4 widerlegt.

## A-176: Hero am Telefon bildschirmfüllend, Eingangsvorhang, weicher Seitenwechsel (2026-12-14 23:15 MEZ, Orchestrator)
- Auftrag des Nutzers (14.12., Nacht): am Telefon ein klares erstes Bild, die blaue Fläche füllt den Bildschirm, beim
  ersten Aufruf eine weiche Eingangsanimation, Seitenwechsel mit weichem Übergang.
- Entscheidung: Der Hero füllt am Telefon den Bildschirm unter Topbar und Kopf (`100svh` minus Kopfhöhe), die Knöpfe
  stehen unten in der Daumenzone, darunter ein Hinweis „Alle Anliegen ansehen“ mit Sprung zu den Kacheln. Die Kacheln
  überlappen den Hero erst ab `md`; am Telefon beginnen sie im zweiten Bildschirm.
- Entscheidung: Eingangsvorhang nur beim ersten Aufruf der Startseite (Navigationsart `navigate`, Herkunft nicht die
  eigene Domain, Bewegung `an`), gesteuert über ein eigenes kleines Inline-Skript (`INTROSKRIPT`) ohne Speicher im
  Gerät. Damit bleibt das Einwilligungs- und Speicherverhalten unverändert (G9). Der Vorhang endet nach 4 s oder bei
  der ersten Eingabe; ohne JavaScript und bei ruhiger Darstellung erscheint er nicht. Gemessen: LCP-Zeitpunkt der
  Überschrift bleibt vor dem Heben (Pixel 7, CPU ×4: Überschrift 280 ms, Bild 464 ms).
- Entscheidung: Seitenwechsel über React `ViewTransition` mit einer leeren, nach Pfad geschlüsselten Grenze; der Browser
  blendet die Seite über (alt 0,2 s aus, neu 0,4 s ein mit 14 px Hub). Topbar, Kopf, Aktionsleiste und die
  Schwebeknöpfe stehen dabei still. Kein `template.tsx`, damit verschachtelte Layouts ihren Zustand behalten. Zurück und
  Vor im Browser bleiben ohne Übergang (Verhalten von React).
- Prüfung: tsc 0, ESLint 0, volle Testreihe grün nach Anpassung der zwei Markup-Tests der Topbar (`data-topbar`),
  Build grün, Browser 390 und 1440 px ohne Überlauf und Konsolenfehler, Ablauf als Bildfolge angesehen.
- Gegenprüfung (Haiku-Prüfer und -Widerleger, 2 Blickwinkel): 9 Punkte, 4 als echt bestätigt, alle nur Beschreibung:
  „erster Aufruf“ heißt richtig „jeder Einstieg von außen“; Seiten mit Zugangsschlüssel senden keine Herkunft, ein
  harter Sprung von dort zeigt den Vorhang; Zeitangabe im Kommentar; Kauf- und Ablaufleiste blenden mit der Seite über
  (gewollt, sie gehören zur Seite). Kommentare und DESIGN.md berichtigt. Messläufe ohne Bewegungsschalter (Lighthouse)
  sehen den Vorhang; gemessen bleibt die Überschrift das frühe LCP-Element. Widerlegt: Seitenwechsel bei „ruhig“ (die
  Ruhig-Regel schaltet alle View-Transition-Animationen ab).

## Livegang 60: Hero, Eingangsvorhang und Seitenwechsel (A-176) in der Produktion (2026-12-14 23:30 MEZ, Orchestrator)

- main per Fast-Forward von 6406fe7f auf f38db286, Auslieferung 23:20. `lauf.sh` gegen den Stand nach Livegang 59:
  237 Sitemap-Pfade und 244 Seiten 200, sichtbarer Text auf 244 von 245 Seiten gleich, anders nur die Startseite
  (neuer Hero mit „Alle Anliegen ansehen“); Skriptdateien wie erwartet neu. robots.txt gleich, fünf Nebendomains 308.
  Vercel lesend: keine Laufzeitfehler in der letzten Stunde.
- Produktion bei 390 und 1440 px auf /, /schluessel-nach-code und /ki-berater: Status 200, kein seitliches Scrollen,
  Konsole leer; am Telefon füllt der blaue Hero den ersten Bildschirm, die Kacheln folgen darunter.

## A-179: KI-Berater mit kleinstem modernem Modell und Persönlichkeit (2026-12-14 23:40 MEZ, Orchestrator)

- Anlass: Der Nutzer schrieb: „Nimm das modernste KI-Modell das kleinste und modernste KI-Modell, sodass es direkt
  lädt, und sorge dafür, dass es wirklich frei antworten kann … egal auf was geschrieben wird, er antwortet immer …
  Ohne da irgendwas zu referenzieren, sondern einfach komplett wie ein normaler Mensch antworten würde.“
- Entscheidung Modell: LFM2.5 Instruct mit 1,2 Mrd. Parametern (Liquid AI) über WebLLM, q4f16 mit Rückfall q4f32,
  statt Qwen 3.5 2B/0,8B mit Größenwahl. Download etwa 670 MB, Grafikspeicher etwa 1 GB. Prüfstand auf der CPU
  (GGUF, 14 Nachrichten, neun Läufe): LFM2.5 350M und Qwen 3.5 0,8B schwächer im Deutschen, LFM2.5 1,2B klar am
  besten. Prüfsummen aller 62 Dateien beider Varianten neu und vollständig nachgerechnet (`modell-lock.mjs`).
- Entscheidung Bibliothek (G7): `@mlc-ai/web-llm` 0.2.86 auf 0.2.89 (Patch, kennt LFM2.5), exakt gepinnt. Neu als
  Abhängigkeiten: web-runtime, web-tokenizers, web-xgrammar (Apache-2.0), @types/chrome (MIT), @webgpu/types
  (BSD-3-Clause). Der Teil mit WebLLM (6,1 MB, gzip 2,1 MB) lädt weiter erst nach der Einwilligung.
- Lizenz: LFM Open License v1.0 (Modellkarte und LICENSE abgerufen am 14.12.): gewerbliche Nutzung nur unter
  10 Mio. US-Dollar Jahresumsatz. Der Betrieb lädt das Modell nicht selbst aus, der Browser holt es nach Einwilligung
  von Hugging Face. Frage an den Inhaber unter „Für dich“; Rückweg: das frühere Modell (Apache-2.0).
- Entscheidung Smalltalk (`smalltalk.ts`): Gruß, Befinden, Dank, Abschied und „Bist du ein Mensch?“ beantwortet der
  Berater fest und ohne Modell, mit und ohne KI; die Antwort auf die Mensch-Frage sagt offen, was antwortet (R7).
  Das kleine Modell verlor sich dort im Wissen über den Betrieb. Wer eine fremde Tür öffnen will, bekommt fest eine
  freundliche Absage mit dem Hinweis auf den Nachweis (R13); Fachfragen wie „Schutz vor Einbrechern“ gehen durch.
- Entscheidung Gespräch (`prompt.ts`): neue Grundanweisung mit Art und Humor, Kern im System, die passenden Karten
  ohne Nummern direkt vor der Nachricht, am Ende die kurze Erinnerung „(Bitte antworte mit „Sie“.)“; ohne sie duzte
  das Modell in mehreren Antworten zurück (Läufe d und e). Eine längere Erinnerung tauchte in den Antworten wieder auf und fiel weg.
- Entscheidung Darstellung: Antworten in `antworten.tsx` ausgelagert; KI-Antworten ohne Nummern, darunter „Mehr dazu
  auf unseren Seiten“ mit internen Links; Kennzeichnung „KI-Antwort, auf Ihrem Gerät berechnet“ bleibt. Der
  Humanizer streicht Sätze über das Wissen selbst und leere Einleitungen („Sie haben recht, …“), der Inhalt bleibt.
  Die Prüfung (`pruefung.ts`) ist unverändert (G8). Die KI startet ohne neuen Dialog nur, wenn genau das Modell für
  dieses Gerät vollständig im Browser liegt.
- Grenze: Fachantworten des 1,2-Mrd.-Modells bleiben oft allgemein, Preise aus dem Wissen nennt es selten; erfundene
  Zahlen entfernt die Prüfung. Die Links unter der Antwort führen zu den genauen Angaben.
- Gegenprüfung (Haiku, Prüfer und Gegenprüfer): 6 Funde, 5 echt, alle behoben. Abbrechen während des KI-Starts ließ
  den Platzhalter der wartenden Frage stehen; „[2] betont, dass …“ rutschte ohne Nummern durch den Humanizer, weil die
  Marke schon vorher fiel (jetzt erst erkennen, dann Verweise entfernen); „Wie geht’s“ mit typografischem Apostroph
  ging an das Modell; Fragen während des KI-Starts bekommen jetzt den Hinweis „nur Angaben aus unserem Wissen“; der
  Statustext stand als zweite Live-Region in der Liste. Widerlegt: G7 ohne Akte (dieser Eintrag nennt die Pakete).


## Livegang 61: KI-Berater mit LFM2.5 (A-179) in der Produktion (2026-12-14 23:59 MEZ, Orchestrator)

- main per Fast-Forward von f38db286 auf 70847962, Auslieferung 23:48. `lauf.sh` gegen den Stand nach Livegang 60:
  237 Sitemap-Pfade und 244 Seiten 200, sichtbarer Text auf allen 245 Seiten gleich, Skriptdateien auf 244 gleich
  (neu nur der Berater), Stilblatt neu. robots.txt gleich, fünf Nebendomains 308. Vercel lesend: keine Laufzeitfehler.
- Produktion bei 390 und 1440 px: /ki-berater und die Schublade auf / antworten auf Smalltalk, sagen bei fremden
  Türen ab und beantworten Fachfragen ohne Quellennummern; keine Abrufe zu fremden Adressen vor dem Klick, Konsole
  leer; `ansehen.cjs` auf / und /ki-berater ohne Mängel. Das Prüfskript wartet jetzt auf die Hydrierung im Rahmen
  (in der Produktion blieb „Fragen“ sonst gesperrt) und zählt die eigene Domain nicht als fremd.

## A-177: Mobile Aufräumrunde, erste Welle (2026-12-15 00:10 MEZ, Orchestrator)

- Anlass: Der Nutzer schrieb: „… dass man nicht zu viel auf einmal auf dem Bild hat, vor allem bei Mobil … erst mal
  ein klares Bild hat, klaren Hintergrund …“ Sichtung: 16 Hauptseiten bei 390 px, je vier Bildschirme, dazu eine
  Prüfung, ob Schwebeknöpfe Links oder Knöpfe verdecken; Haiku-Sichter mit Haiku-Gegenprüfer (13 Funde, 9 bestätigt).
- Entscheidung Schwebeknöpfe: Am Telefon treten WhatsApp- und Berater-Knopf beim Lesen mit dem Kopf zurück
  (`body:has([data-kopf='weg'])`) und kehren mit dem kompakten Kopf zurück. Vorher lagen sie beim Lesen über Text,
  Pfeil-Links und auf /tuer-und-schliesstechnik über „Anfrage stellen“. Im Wurf und mit sichtbarem Fokus bleiben sie;
  die Aktionsleiste (Anrufen, Termin) bleibt immer stehen. Ab 768 px unverändert.
- Entscheidung Ablauf: Am Telefon keine Schrittpillen, wenn die Erklärung je Schritt folgt; die Liste trägt den
  Zahlkreis, Titel über der Erklärung. Die Pillen brachen treppenartig um (1–1–2) und doppelten die Titel. Gilt über
  `RubrikAblauf` für alle Rubrikseiten; /service-und-termin blendet seine Pillen am Telefon aus, weil die fünf Schritte
  darunter ausführlich folgen. Der Doppelpunkt nach dem Titel ist dort nur unsichtbar (Screenreader lesen ihn).
- Entscheidung Trennung: Kacheltitel (Start, Shop) trennen an der Wortfuge (`hyphenate-limit-chars: 12 5 7`) auf allen
  Breiten, weil „Zutritts-lösungen“ und „Sperr-schließungen“ überall richtig sind; Messung: 148 Kacheltitel bei 1024
  und 1440 px mit gleicher Zeilenzahl wie in der Produktion. Safari nutzt sein eigenes Wörterbuch (keine Verschlechterung).
  Preishinweis „19&nbsp;% USt.“ mit geschütztem Leerzeichen, Wortlaut unverändert (G9).
- /ki-berater: „So arbeitet der Berater“ in vier Absätze geteilt, Wortlaut unverändert; gilt auch am Desktop.
- Gegenprüfung des Codes (Haiku, zwei Blickwinkel): 4 Funde bestätigt. Behoben: Doppelpunkt fiel mit `display:none`
  aus dem Zugänglichkeitsbaum. Bewusst so gelassen: Trennung und Absätze wirken auch am Desktop (s. o., gemessen).
- Nicht übernommen (Gegenprüfer widerlegt oder Geschmack): Umbruch „ABUS / Magtec.1500“ in schmaler Spalte, kurze
  Schlusszeile im Einleitungstext, drei Links „Kostenlos anfragen“ unter dem Karussell, „E-/Mail“ am Zeilenende.

## Livegang 62: Mobile Aufräumrunde, erste Welle (A-177) in der Produktion (2026-12-15 00:30 MEZ, Orchestrator)

- main per Fast-Forward von 70847962 auf 5bf7ac13, Auslieferung 00:16. `lauf.sh` gegen den Stand nach Livegang 61:
  237 Sitemap-Pfade und 244 Seiten 200; sichtbarer Text auf 225 von 245 Seiten gleich, die 20 übrigen sind die
  Rubrik- und Ablaufseiten mit den neuen Zahlkreisen (Ziffern 1 bis 5 und „Schritt n:“ für Screenreader), sonst kein
  Wortlaut geändert. Stilblatt und ein Skript neu. robots.txt gleich, fünf Nebendomains 308. Vercel lesend: keine
  Laufzeitfehler.
- Produktion bei 390 und 1440 px: /, /schliessanlagen, /shop, /ki-berater ohne Mängel; Schwebeknöpfe treten am
  Telefon beim Runterscrollen mit dem Kopf zurück und kehren beim Hochscrollen zurück, ab 1440 px unverändert.

## A-177: Mobile Aufräumrunde, zweite Welle (2026-12-15 00:35 MEZ, Orchestrator)

- Anlass: wie die erste Welle. Sichtung: 20 Unterseiten bei 390 px (Shop, Artikel, Kategorien, Suche, Kontakt,
  Warenkorb, Konfiguratoren, Ratgeber, Lexikon, Kundenservice, 404); Haiku-Sichter mit Haiku-Gegenprüfer
  (23 Funde, 11 bestätigt), dazu zwei eigene Funde.
- Entscheidung Brotkrumen: Am Telefon eine Zeile zum Wischen, die am Ende beginnt (`direction: rtl` am Rahmen, die
  Liste bleibt linksläufig, Lesereihenfolge unverändert). Vorher stapelten sich bis zu vier 44-px-Zeilen über der
  Überschrift. Ein langer Name der aktuellen Seite endet mit Auslassungspunkten (höchstens 60 % der Breite), sonst
  verdrängte er die übergeordnete Seite (Fund der Code-Gegenprüfung, Artikel mit 56 Zeichen). Ab 768 px unverändert.
- Entscheidung Suche: Auf /suche entfällt die Suchzeile unter dem Kopf; am Telefon standen zwei Suchfelder
  übereinander. Das Feld der Seite bleibt auf allen Breiten, ein Test sichert das.
- Entscheidung Kontakt: Die Bildstellen Eingang und Anfahrt zeigen nur ein Foto des Inhabers; ohne Foto entfällt
  die Spalte ganz statt zweier leerer Rahmen. Der Anfahrtshinweis erscheint erst, wenn er gepflegt ist (R4).
- 404: Das Bild steht am Telefon an der Textkante statt mittig. Werkzeugleiste im Sortiment: Trefferzahl und
  Sortierung teilen sich am Telefon eine Zeile, der Filter „Nur sofort lieferbar“ folgt darunter.
- Absätze und Listenpunkte mit `text-wrap: pretty`: kein Einzelwort allein in der letzten Zeile („Zylinder“).
- Nicht übernommen: Umbruch „Mercedes-/Benz“ in der Markenkachel (ein geschützter Bindestrich liefe über, die
  Kacheln sind gleich hoch), leerer Warenkorb mit vier Knöpfen und „Passend dazu“ (64 px Abstand und eigene
  Überschrift trennen), Preiszeile 8 px unter dem Summenkasten (gleiches Muster in allen Konfiguratoren).
- Code-Gegenprüfung (Haiku, zwei Blickwinkel, Gegenprüfer): 2 von 5 Funden bestätigt und behoben (lange aktuelle
  Krume, Test für das Suchfeld der Seite). Widerlegt: Kopf-Festhalten auf /suche (vorher wie nachher gleich),
  Klassentests (prüfen, was sie sagen), Strukturdaten der Krumen (alle gerendert und erreichbar, R8 gewahrt).
- F01 in der Fahrzeugklassen-Reihe der Startseite bleibt Platzhalter, wie in A-164 entschieden (Bild folgt aus H1).

## Livegang 63: Mobile Aufräumrunde, zweite Welle (A-177) in der Produktion (2026-12-15 00:50 MEZ, Orchestrator)

- main per Fast-Forward von 5bf7ac13 auf 097c7ed6, Auslieferung 00:42. `lauf.sh` gegen den Stand nach Livegang 62:
  237 Sitemap-Pfade und 244 Seiten 200; sichtbarer Text auf 241 von 245 Seiten gleich, die vier übrigen sind
  /suche mit und ohne Begriff: Es fehlt nur die Beschriftung „Website durchsuchen“ der entfallenen zweiten
  Suchzeile. /service-und-termin/kontakt textgleich (die leeren Rahmen trugen keinen Text). Stilblatt neu.
  robots.txt gleich, fünf Nebendomains 308. Vercel lesend: keine Laufzeitfehler.
- Produktion bei 390 und 1440 px: /artikel/mehrfachverriegelung, /suche?q=zylinder, /service-und-termin/kontakt,
  /artikel/kategorie/schliesszylinder ohne Mängel; die lange Krume endet am Telefon mit Auslassungspunkten, ab
  1440 px ungekürzt.

## A-177: Mobile Aufräumrunde, dritte Welle (2026-12-15 01:10 MEZ, Orchestrator)

- Anlass: wie die ersten Wellen. Sichtung: 20 weitere Seiten bei 390 px (BKS PZ88, ABUS Magtec, Einschicken,
  Motorrad, Roller, Fahrrad, Beratung, Partner, Informationsportal, Kundenservice, Ratgeber, Branchen,
  Sicherheitstechnik mit Check, Montage, Gehäuse- und Fahrrad-Anfrage, Impressum); Haiku-Sichter mit
  Haiku-Gegenprüfer (25 Funde, 17 bestätigt).
- Entscheidung Brotkrumen: Die Wischzeile beginnt wie jede Wischleiste an der Seitenkante mit „Startseite“ und ist
  rechts angeschnitten. Am Ende begonnen (zweite Welle) stand auf neun Seiten links ein halbes Wort („rtseite“)
  neben dem Rand; das las sich als Fehler. Am Telefon nur 4 px Innenabstand, die 44-px-Trefferfläche genügt als Luft.
- Entscheidung Kopfbild: Am Telefon steht das Kopfbild 2:1, im dunklen Themenkopf rückt der Abstand unter den
  Brotkrumen enger. Gemessen über alle 123 Seiten mit Hauptknopf im Kopf: bei 390 × 844 px vorher 90 frei,
  17 halb unter der Aktionsleiste, 16 darunter; nachher 116 frei, 7 halb, 0 darunter. Bei 360 × 800 px vorher
  83/13/27, nachher 100/18/5. Ein Rest bleibt, weil Textlängen den Knopf auf jede Höhe legen können; die
  Aktionsleiste bleibt stehen (erste Welle).
- Entscheidung Abläufe: Die 160 px für die feste „Weiter“-Leiste standen unter dem Formular und rissen eine Lücke
  vor „So läuft Ihre Anfrage ab“ und „Passende Seiten“. Jetzt hält das Seitenende den Platz frei, gemessen als
  `--untere-leiste` plus 1,5 rem. Der Sperrhinweis wiederholt keine Längengrenzen mehr (die Felder begrenzen
  selbst und nennen ihre Grenze): in der Gehäuse-Anfrage drei statt vier Zeilen.
- Hilfekasten der Formulare: Telefon und „Rückruf erbitten“ behalten 46,5 px Trefferfläche als Polster mit
  Gegenrand; vorher dehnte `inline-flex min-h-touch` die Zeile um 20 px. Der Test prüft jetzt dieses Maß.
- Widerlegt oder bewusst so gelassen: Trennung „gleichschlie-ßende“ (richtige Silbe), fünfzeilige Überschrift
  ABUS Magtec (lesbar, Knopf jetzt frei), „MT-/07“ im Beispieltext, Preisleiste auf BKS PZ88, Kontrast des Knopfs
  auf Sicherheitstechnik (dunkle Schrift auf hellem Orange, kein Mangel).
- Code-Gegenprüfung (Haiku aus zwei Blickwinkeln mit Gegenprüfern, 5 Funde, 4 bestätigt): Die Verweise im
  Hinweis nach einem Fehler beim Absenden bekommen dieselbe 46,5-px-Trefferfläche wie im Hilfekasten (vorher
  etwa 24 px). Der Test rechnet das Maß jetzt nach: Polster, Gegenrand, `text-small` und keine verengte
  Zeilenhöhe im Baustein. Bewusst so gelassen: die Kontaktspalte ohne Foto entfällt auch am Desktop (zwei leere
  Rahmen trugen dort ebenso wenig; Kopf und Inhalt stehen links wie auf jeder Seite) und der Sperrhinweis ohne
  Längengrenzen (Hinweistext, kein Inhalt des Inhabers; die Felder nennen ihre Grenze weiter). Widerlegt: das
  404-Bild an der Textkante unter 1024 px ist die gewollte Änderung der zweiten Welle.


## Livegang 64: Mobile Aufräumrunde, dritte Welle (A-177) in der Produktion (2026-12-15 01:35 MEZ, Orchestrator)

- main per Fast-Forward von 097c7ed6 auf ebee650e, Auslieferung 01:24. `lauf.sh` gegen den Stand nach Livegang 63:
  244 Seiten 200, Messwerte ohne Abweichung; sichtbarer Text gleich außer auf den Anfragen für Gehäuse, Motorrad
  und Roller: Dort nennt der Sperrhinweis keine Längengrenzen mehr (wie entschieden). robots.txt gleich, fünf
  Nebendomains 308. Vercel lesend: keine Laufzeitfehler.
- Produktion bei 390 und 1440 px: /fahrradschluessel, /abus-magtec, /autoschluessel/gehaeuse/anfrage,
  /informationsportal/normen, /autoschluessel/nachmachen ohne Mängel (10 Ansichten).
- Dabei gefunden: Der Sperrhinweis der Fahrzeuganfragen zählte ohne „und“ auf („Hersteller, Modell oder Typ, ein
  Baujahr … ein“) und ließ beim Roller „ob Ihr Fahrzeug einen Fahrzeugschein hat ein“ stehen; behoben in der
  vierten Welle.

## A-177: Mobile Aufräumrunde, vierte Welle (2026-12-15 01:40 MEZ, Orchestrator)

- Anlass: wie die ersten Wellen. Sichtung: 20 weitere Seiten bei 390 px (Markenübersicht, Marke, Modell, Anfrage
  nach Vorlage, Einschicken, zwei Seiten Tür- und Schließtechnik, Alarmtechnik, Zutritt Hotels, Anfrage, Service
  vor Ort, Tutorials und ein Tutorial, Kfz-Partner, Häufige Fragen, Berechtigungsnachweis, Versand und Zahlung,
  Branche Schulen, Dokumente, Kasse); Haiku-Sichter mit Haiku-Gegenprüfer (22 Funde, 13 bestätigt).
- Entscheidung Brotkrumen: Am Telefon steht nur noch „Startseite › Ebene darüber“, die aktuelle Seite nur dort, wo
  es keine Ebene darüber gibt (Muster „collapse on mobile“ von GOV.UK). Zehn der 13 Funde waren dasselbe: Die
  Wischzeile endete am rechten Rand mitten im Wort („Profilzylind“, „Berechtigungsnachw“), weil die Kürzung auf
  60 % hinter dem Rand lag. Gemessen über alle 237 Seiten bei 360 px: Auch wenn die aktuelle Krume den Rest der
  Zeile füllt, liefen 104 Seiten über (Marke › Modell, „Elektronische Zutrittslösungen“). Die Überschrift direkt
  darunter nennt die aktuelle Seite ohnehin; die Zeile hat jetzt nie mehr als zwei Glieder, nichts wird gewischt.
  Nachher bei 360 px: 0 von 237 Seiten laufen über, drei lange Namen enden mit Auslassungspunkten.
  Zwischenebenen und aktuelle Seite bleiben im HTML, ab 768 px sichtbar und für Hilfstechnik markiert; die
  Strukturdaten folgen dem HTML (eine Fassung, R1/R8).
- Produktname „BKS | hotel“ mit geschützten Leerzeichen: Am Telefon brach er vor dem Strich um, eine Zeile begann
  mit „| hotel.“. Der Test vergleicht leerzeichen-normalisiert wie bei den Aussagen der Systeme.
- Sperrhinweis der Fahrzeuganfragen als ein Satz mit „und“ vor dem letzten Glied; der Fahrzeugschein beim Roller
  bekommt ein eigenes Verb („… und sagen Sie uns, ob Ihr Fahrzeug einen Fahrzeugschein hat“). Eine geprüfte
  Funktion bildet den Satz.
- Bewusst so gelassen: Platzhalter der Suchzeile am Telefon mit Auslassungspunkten (das Feld nennt die Suche, die
  Punkte sind gewollt), erste Auswahlkarte der Einsendung unter der „Weiter“-Leiste (sichtbar nach kurzem Wischen;
  Frage und Fortschritt stehen im ersten Bildschirm). Widerlegt: Knopf „Foto aufnehmen“ und Absatz am Rand der
  Leiste beim Scrollen (Augenblick, am Seitenende frei), Kasten „Unsicher bei den Fotos?“, Produktkarten mit
  „Symbolbild“, Umbrüche in Zwischenüberschriften der Anfrage.
- Code-Gegenprüfung (5 von 7 Funden bestätigt): Produktnamen mit Strich (ixalo | SE, ixalo | RFID, BKS | hotel)
  halten jetzt überall zusammen, auch in den Systemdaten, im Büro-Beispiel und in den Fragen der Übersicht; die
  Beschreibung im Kopf der Suchtreffer bleibt mit normalem Leerzeichen. Der Brotkrumen-Test prüft die ganze Kette,
  an der das Kürzen hängt. Bewusst so gelassen: der neue Wortlaut des Sperrhinweises (behebt einen Grammatikfehler,
  Hinweistext, kein Inhalt des Inhabers) und die Kontaktspalte (wie in der dritten Welle festgehalten).

## Livegang 65: Mobile Aufräumrunde, vierte Welle (A-177) in der Produktion (2026-12-15 02:10 MEZ, Orchestrator)

- main per Fast-Forward von ebee650e auf 44662082 um 01:52, Auslieferung 01:56. `lauf.sh` gegen den Stand nach
  Livegang 64: 244 Seiten 200, Messwerte ohne Abweichung; sichtbarer Text gleich außer dem Sperrhinweis auf den
  Anfragen für Motorrad und Roller (neuer Satz mit „und“, wie entschieden). Die geschützten Leerzeichen in
  „BKS | hotel“ und „ixalo | …“ ändern den normalisierten Text nicht. robots.txt gleich, fünf Nebendomains 308.
  Vercel lesend: keine Laufzeitfehler.
- Produktion bei 390 und 1440 px: /autoschluessel/marken/volkswagen/golf, /elektronische-zutrittsloesungen/hotels,
  /motorradschluessel/anfrage, /tuer-und-schliesstechnik/profilzylinder-und-spezialzylinder, /tutorials ohne
  Mängel (10 Ansichten).

## A-177: Mobile Aufräumrunde, fünfte Welle (2026-12-15 02:20 MEZ, Orchestrator)

- Anlass: wie die ersten Wellen. Sichtung: 20 weitere Seiten bei 390 px (Magtec gleichschließend, Artikel und zwei
  Artikel, Customizing, Fahrzeugöffnung, Funkschlüssel, PZ 88 Einzelschließung, Branche Hotels, Gleichschließende
  Zylinder, Selbst gemacht, Formulare, Zahlung, Partnernetz Deutschland, zwei Ratgeber, Schließanlagen-Konfigurator
  und Schließplan, Smarte Funktionen, Technische Beratung); Haiku-Sichter mit Haiku-Gegenprüfer (18 Funde,
  9 bestätigt, davon 2 von mir am Foto widerlegt: Kontrast des Kopfknopfs, Knopf über der Leiste).
- Entscheidung Abstand unter dem Sektionskopf: Steht `SectionHeading` als Rasterzelle oder als Letztes in einer
  (Kopf links, Inhalt rechts ab 1024 px), entfällt sein `mb-8`; am Telefon trennt dann nur der Rasterabstand.
  Vorher kamen beide zusammen (72 px, auf der Partnerseite unter einer Überschrift ohne Einleitung wie ein Loch).
  Gemessen über alle 237 Seiten bei 390 px ohne Bewegung: 192 Köpfe mit 56 bis 89 px behoben, keiner neu zu eng.
  Bewusst gelassen: Listen mit Trennlinie 48 px unter dem Kopf (Informationsportal, Kundenservice), Karten mit
  Innenabstand, die 16 px kurzen Köpfe der Artikelseiten (schon vorher so).
- Trennung: Überschriften am Telefon trennen erst Wörter ab 14 Zeichen („mechanischer“ bricht ganz um statt
  „mecha-nischer“); Fließtext erst ab 10 Zeichen mit je 4 Buchstaben (kein „Zy-linders“, „Rat-geber“). Kacheltitel
  bekommen weiche Trennstriche an der Wortfuge (`mitWortfugen`, „Mehrfach-verriegelungen“, „Fenster-sicherungen“
  statt „Mehrfachverrie-gelungen“, „Fenstersi-cherungen“); der sichtbare Text bleibt gleich, Tests vergleichen
  ohne den Trennstrich.
- Kennzahlen-Tafel der Gleichschließung: Werte stehen unten bündig, auch wenn ein Begriff zweizeilig ist.
  Absatz nach einer Liste in Fließtext mit 16 px Abstand. Messhilfe-Liste 48 px unter dem Kopf wie die übrigen
  Listen mit Linie.
- Bewusst so gelassen: „5-/mm-Schritten“ bei janus8000 (Herstellerangabe, Umbruch am Bindestrich ist zulässig).
- Code-Gegenprüfung (zwei Haiku-Prüfer: Technik und Wirkung auf andere Seiten, mit Haiku-Gegenprüfer): kein Fund.
  Der Shop-Test zur Magtec-Verlinkung vergleicht den Kacheltitel ohne weichen Trennstrich (sichtbarer Text).

## Livegang 66: Mobile Aufräumrunde, fünfte Welle (A-177) in der Produktion (2026-12-15 02:40 MEZ, Orchestrator)

- main per Fast-Forward von 44662082 auf 82dd8913 um 02:23, Auslieferung 02:27. `lauf.sh` gegen den Stand nach
  Livegang 65: 244 Seiten 200, Messwerte ohne Abweichung; sichtbarer Text gleich bis auf die weichen Trennstriche
  in den Kacheltiteln (Startseite, Shop, Artikel), die nur die Trennstelle festlegen. robots.txt gleich, fünf
  Nebendomains 308. Vercel lesend: keine Laufzeitfehler.
- Produktion bei 390 und 1440 px: /gleichschliessende-zylinder, /artikel, /partner-werden/netzwerk-deutschland,
  /informationsportal/selbst-gemacht, / ohne Mängel (10 Ansichten); Kennzahlen am Desktop unten bündig.

## A-177: Mobile Aufräumrunde, sechste Welle (2026-12-15 02:55 MEZ, Orchestrator)

- Anlass: wie die ersten Wellen. Sichtung: 20 weitere Seiten bei 390 px (Smart-Key, Schlüsselverlust, Gehäuse,
  PZ 88 Sperrschließung, Magtec Einzelschließung, Zutritt Klinik und Pflege, Kooperation, Branche Kitas, Widerruf,
  Reklamation, Marke BMW, Mehrfachverriegelungen, Reparatur und Austausch, Außenhautsicherung, Panik- und
  Alarmtaster, Tutorial Schlüssel nach Code, zwei Ratgeber, Kategorie Schlüsseltresore, BKS Detect 3000);
  Haiku-Sichter mit Haiku-Gegenprüfer (10 Funde, 5 bestätigt, davon 2 von mir am Foto widerlegt: „Schließ-technik“
  trennt an der Wortfuge, „Wo / fängt man …“ ist Geschmack). Dazu ein eigener Fund: Verweise im Fließtext trennten
  mitten im Wort („Kontaktfor-mular“, „wider-rufen“).
- Entscheidung Seitentitel: Wörter ab 16 Zeichen bekommen am Telefon weiche Trennstriche an der Wortfuge
  (`mitWortfugen(title, 16)`, „Mehrfach-verriegelungen“ statt „Mehrfachver-riegelungen“). Kürzere Wörter bleiben
  unberührt, damit Titel wie „Schließtechnik“ ganz bleiben. Ab 768 px schaltet `hyphens: none` die Fugen ab; dort
  rutscht ein langes Wort wie bisher ganz in die nächste Zeile (Fund der Code-Gegenprüfung, behoben).
- Einleitung im Seitenkopf trennt am Telefon wie Fließtext (ab 10 Zeichen, je 4): Bei
  „Wohnungseingangstüren“ blieb vorher eine halbe Zeile leer. Verweise in `.prose-sm24` trennen nie.
- Entscheidung Kopfbild: Bei langem Kopf (Titel und Einleitung zusammen ab 175 Zeichen, auch nach Pflege im Admin)
  steht das Kopfbild am Telefon 3:1 statt 2:1, 56 px flacher. Gemessen über die 44 Seiten mit Kopfbild und
  Hauptknopf bei 390 × 844 px: vorher lag der Knopf auf 6 Seiten halb unter der Aktionsleiste (alle ab 179 Zeichen;
  bis 167 Zeichen mindestens 27 px Luft), nachher auf allen 123 Seiten mit Hauptknopf frei. Bei 360 × 800 px
  103 frei, 19 halb, 1 darunter (dritte Welle 100/18/5). Bewusst gelassen: Auf kleinen Telefonen und mit
  Browserleisten schwankt die sichtbare Höhe um rund 100 px; das kann kein Bild ausgleichen. Bezug bleibt
  390 × 844 px (DESIGN.md).
- Code-Gegenprüfung (zwei Haiku-Prüfer: Technik und Wirkung auf andere Seiten, mit Haiku-Gegenprüfer): ein Fund
  (Wortfugen auch am Desktop wirksam), behoben mit `md:hyphens-none` und Test.

## Livegang 67: Mobile Aufräumrunde, sechste Welle (A-177) in der Produktion (2026-12-15 03:15 MEZ, Orchestrator)

- main per Fast-Forward von 82dd8913 auf f2e008bf um 02:57, Auslieferung 03:01. `lauf.sh` lief versehentlich gegen
  einen leeren Grundlinienordner; Vergleich, Tiefenvergleich und robots.txt danach von Hand gegen den Stand nach
  Livegang 66 nachgeholt: 244 Seiten 200, Messwerte ohne Abweichung; sichtbarer Text auf 221 Seiten gleich, auf
  24 Seiten nur weiche Trennstriche im Seitentitel (Wörter ab 16 Zeichen, z. B. „Mehrfach·verriegelungen“,
  „Zutritts·lösungen“). robots.txt gleich, fünf Nebendomains 308. Vercel lesend: keine Laufzeitfehler.
- Produktion bei 390 und 1440 px: /tuer-und-schliesstechnik/mehrfachverriegelungen,
  /elektronische-zutrittsloesungen/hotels, /kundenservice/widerruf-und-ruecksendung,
  /sicherheitstechnik/smarte-funktionen, /tuer-und-schliesstechnik/reparatur-und-austausch ohne Mängel
  (10 Ansichten); flaches Kopfbild bei langem Kopf, Hauptknopf frei über der Aktionsleiste.

## A-177: Mobile Aufräumrunde, siebte Welle (2026-12-15 03:15 MEZ, Orchestrator)

- Anlass: wie die ersten Wellen. Sichtung: 20 weitere Seiten bei 390 px (Autoschlüssel kopieren, Schlüsselbart
  fräsen, Zutritt Behörden und Verwaltung, Aufträge für Partner, Branchen Wohnungswirtschaft sowie Praxen und
  Apotheken, Bestellung und Lieferung, Unterlagen und Datenschutz, Marke Mercedes-Benz, Kategorie Panikschlösser,
  zwei Artikel, Schutzbeschläge, Türschließer, Mechanischer Schutz, drei Ratgeber, Tutorial Not- und
  Gefahrenfunktion, BMW 3er); Haiku-Sichter mit Haiku-Gegenprüfer (8 Funde, 3 bestätigt, alle behoben; widerlegt
  u. a. Umbrüche, die an der Wortfuge oder vor einem Wort liegen).
- Entscheidung Produktkarte: Ohne Foto und Registerbild hat die Karte am Telefon kein Bildfeld mehr (Feststellanlage
  auf /tuer-und-schliesstechnik/tuerschliesser zeigte eine fast bildschirmbreite leere Fläche). Ab 768 px und in der
  Wischleiste bleibt der Platzhalter, damit Karten nebeneinander bündige Titel haben (Merkmal `data-wischleiste`).
  Über alle 237 Seiten zeigt am Telefon nur noch die Startseite einen Platzhalter (F01 in der Kachel „Auto“,
  bewusst, bis H1 liefert; A-164); vorher waren es fünf Seiten.
- Entscheidung Markenname: Markennamen mit Bindestrich halten in sichtbaren Überschriften mit Wortverbinder
  (U+2060) zusammen („Alle erfassten / Mercedes-Benz-Modelle“ statt „Mercedes- / Benz-Modelle“); Metadaten und
  Strukturdaten behalten den Namen ohne Zeichen.
- Liste „Welche Unterlagen die Wege verlangen“: Bezeichnung fett als eigene Zeile, Verweise in normaler Stärke statt
  einer fetten Linkwand.
- Code-Gegenprüfung (zwei Haiku-Prüfer: Produktkarte, Markentitel und Liste, mit Haiku-Gegenprüfer): ein Fund
  (verrutschter Kommentar über `istFreisteller`), behoben; dazu der widerlegte, aber berechtigte Hinweis auf
  Wischleisten, in denen eine bildlose Karte die Titel versetzt hätte, vorsorglich behoben und belegt.

## Livegang 68: Mobile Aufräumrunde, siebte Welle (A-177) in der Produktion (2026-12-15 03:30 MEZ, Orchestrator)

- main per Fast-Forward von f2e008bf auf 3dc5d3dd um 03:16, Auslieferung 03:20. `lauf.sh` gegen den Stand nach
  Livegang 67: 244 Seiten 200, Messwerte ohne Abweichung; sichtbarer Text auf 244 Seiten gleich, auf
  /autoschluessel/marken/mercedes-benz nur der Wortverbinder in den vier Überschriften. robots.txt gleich, fünf
  Nebendomains 308. Vercel lesend: keine Laufzeitfehler.
- Produktion bei 390 und 1440 px: /tuer-und-schliesstechnik/tuerschliesser, /autoschluessel/marken/mercedes-benz,
  /kundenservice/unterlagen-und-datenschutz, /artikel, /shop ohne Mängel (10 Ansichten); die Karte
  „Feststellanlage“ zeigt am Telefon kein Bildfeld, ab 768 px den Platzhalter.

## A-177: Mobile Aufräumrunde, achte Welle (2026-12-15 03:30 MEZ, Orchestrator)

- Anlass: wie die ersten Wellen. Sichtung: 20 weitere Seiten bei 390 px (Motorrad- und Roller-Anfrage, Zutritt
  Gewerbe und Betriebe, Branchen Pflegeheime und Einzelhandel, Marken Audi und Škoda, Kategorie Vorhangschlösser,
  drei Artikel, Türzusatzschlösser, Kombinierte Konzepte, vier Ratgeber, zwei Tutorials); Haiku-Sichter mit
  Haiku-Gegenprüfer (14 Funde, 6 bestätigt, davon 2 von mir widerlegt, siehe unten).
- Entscheidung Szenenfotos: Zehn Registerbilder der Familie K (K25, K28, K30, K32 bis K35, K37 bis K39) sind
  Szenenfotos, keine Freisteller; ihr Rand ist zu höchstens 16 % weiß, bei allen übrigen 48 Bildern der Familien
  A, K, F und DE zu 100 %. Eingepasst standen sie mit rund 40 px weißen Bändern im Quadrat der Produktkarte (Telefon
  und Desktop). Sie füllen den Rahmen jetzt (`SZENENFOTOS`); ein Wächtertest misst den Rand jedes Familienbildes
  mit sharp nach, damit neue Lieferungen richtig eingeordnet werden.
- Entscheidung Normen: Normbezeichnungen halten mit geschützten Leerzeichen zusammen („nach DIN EN 13637“ statt
  „nach DIN / EN 13637“); im Ratgeber für Inhaltsverzeichnis, Abschnittstitel und Abschnittstext. Sprungmarken
  bilden sich weiter aus dem Rohtext.
- Fahrzeuganfrage (Roller, Motorrad): Der Satz zum freiwilligen Baujahr im Sperrhinweis über „Weiter“ erscheint
  erst, wenn ein Baujahr eingetragen ist. Die feste Leiste am Telefon wird damit eine Zeile niedriger; Wortlaut
  unverändert.
- Widerlegt: der abgeschnittene Platzhalter im Suchfeld („Produkt, Schlüsselcode oder L…“): Wortlaut aus dem
  Auftrag (Test „Platzhalter aus dem Auftrag“), Auslassungszeichen am Telefon bewusst (A-111). Der unruhige rechte
  Rand eines Tutorial-Absatzes folgt aus `text-wrap: pretty` (kein Einzelwort in der letzten Zeile, fünfte Welle);
  ohne die Regel stünde „ausgeklappt.“ allein.
- Code-Gegenprüfung (Haiku-Prüfer aus zwei Blickwinkeln, Haiku-Gegenprüfer): zwei bestätigte Funde. (1) Das Kopfbild
  des Ratgebers „Tür elektrisch öffnen“ (K28) füllt jetzt auch den flachen 3:1-Kopf am Telefon und verliert dabei
  den unteren Rand des Antriebs. Entscheidung: so lassen. Vorher stand das Foto als schmaler Streifen zwischen zwei
  grauen Bändern (Produktion fotografiert, 390 und 1440 px); Drücker und Antrieb bleiben sichtbar, am Desktop zeigt
  der 4:3-Kopf das ganze Motiv. (2) Normen mit „ISO/IEC“ hielt die neue Regel nicht zusammen; sie kennt jetzt auch
  „ISO/IEC“ und „IEC“ (Testfall dazu, im heutigen Bestand ohne Vorkommen). Der Hinweis auf einen falschen Testpfad im
  Kommentar zu `SZENENFOTOS` war vor der Prüfung berichtigt.

## Livegang 69: Mobile Aufräumrunde, achte Welle (A-177) in der Produktion (2026-12-15 04:00 MEZ, Orchestrator)

- main per Fast-Forward von 3dc5d3dd auf 61d38310 um 03:41, Auslieferung 03:44. `lauf.sh` gegen den Stand nach
  Livegang 68: 244 Seiten 200, Sitemap 237 Pfade, Messwerte ohne Abweichung; sichtbarer Text auf 243 Seiten gleich
  (geschützte Leerzeichen in Normen zählen als Leerzeichen), auf /roller-und-kleinstfahrzeuge/anfrage fehlt im
  Sperrhinweis wie gewollt der Baujahr-Satz, solange kein Baujahr eingetragen ist. robots.txt gleich, fünf
  Nebendomains 308. Vercel lesend: keine Laufzeitfehler.
- Produktion bei 390 und 1440 px: Türzusatzschlösser, Türschließer, Ratgeber „Fluchttür richtig ausstatten“ und „Tür
  elektrisch öffnen“, Roller-Anfrage ohne Mängel (10 Ansichten).

## A-177: Mobile Aufräumrunde, neunte Welle (2026-12-15 04:00 MEZ, Orchestrator)

- Sichtung: 20 weitere Seiten bei 390 px in der Produktion (Branchen Kliniken und Büros, Marken Opel, Toyota und
  Hyundai, zwei Kategorien, fünf Artikel, acht Ratgeber); Haiku-Sichter mit Haiku-Gegenprüfer: 12 Funde, 7 bestätigt
  (drei davon derselbe Kasten auf drei Markenseiten). Nicht bestätigt: Silbentrennungen im Fließtext („Rauchab-
  schnitte“, „Wandmon-tage“, „Vorhang-schloss“), ausgeglichene Überschriften und eine kurze Schlusszeile.
- Entscheidung Kasten „Fahrzeug nicht gefunden?“: Auf grauer Fläche (Modellliste der Markenseite, Herstellerfläche
  der Markenübersicht) war der graue Kasten unsichtbar, sein Innenabstand sah wie ein verrutschter Rand aus. Dort
  steht er jetzt weiß auf grau.
- Markenseite: Das Info-Zeichen zu den Schlüsselarten stand am Telefon allein unter den Chips; die Zeile bricht nicht
  mehr um, die Chips brechen in ihrer Liste, das Zeichen bleibt rechts daneben.
- Eigenschaften-Tabelle: Lange Bezeichnungen („Verschlusssicherheit“) dehnten die Kopfspalte am Telefon über 2/5 und
  ließen den Werten rund 140 px; die Bezeichnungen trennen jetzt an der Wortfuge („Verschluss-/sicherheit“,
  `mitWortfugen()` mit den neuen Grundwörtern „sicherheit“, „widerstand“, „funktion“), die Werte haben rund 170 px
  und enden ohne einzelnes Wort in der letzten Zeile (`text-pretty`). Am Desktop unverändert.
- Entscheidung Typnummern: `typenZusammen()` hält in Produkttiteln (Artikelseite, Produktkarte) die Nummer an ihrem
  Kürzel („WinSafe WS 22“ statt „WinSafe WS“ / „22 Fenstersicherung“) und Normen ganz zusammen. Daten, Suche,
  Strukturdaten und Metadaten behalten den Rohnamen; der Wortlaut bleibt gleich. Der Test der Schließanlagen-Seite
  vergleicht den Kartentitel deshalb leerzeichen-normalisiert, wie bei Beträgen.
- Code-Gegenprüfung (zwei Haiku-Prüfer, Haiku-Gegenprüfer): keine bestätigten Fehler. Übernommen als Verbesserung: die
  Typenregel zählt Umlaute als Buchstaben (kein Treffer „CHTER 22“ in „WÄCHTER 22“) und hält auch „DIN EN 1125“ in
  Produkttiteln ganz zusammen.

## Livegang 70: Mobile Aufräumrunde, neunte Welle (A-177) in der Produktion (2026-12-15 04:30 MEZ, Orchestrator)

- main per Fast-Forward von 61d38310 auf 8b175c0d um 04:01, Auslieferung 04:05. `lauf.sh` gegen den Stand nach
  Livegang 69: 244 Seiten 200, Sitemap 237 Pfade, Messwerte ohne Abweichung; sichtbarer Text auf 233 Seiten gleich,
  auf 11 Seiten nur um weiche Trennstriche verschieden (Tabellenköpfe der Eigenschaften und zwei Titel mit
  „…funktion“), ohne sie gleich. robots.txt gleich, fünf Nebendomains 308. Vercel lesend: keine Laufzeitfehler.
- Produktion bei 390 und 1440 px: Markenseite Hyundai, Markenübersicht, BKS Nuvius, WinSafe, Schließanlagen ohne
  Mängel (10 Ansichten).

## A-177: Mobile Aufräumrunde, zehnte Welle (2026-12-15 04:45 MEZ, Orchestrator)

- Sichtung: 40 weitere Seiten bei 390 px in der Produktion in zwei Läufen (Marken Ford, Renault, SEAT, Fiat, zehn
  Modellseiten, fünf Artikel, neunzehn Ratgeber, Suche, unbekannter Code); Haiku-Sichter mit Haiku-Gegenprüfer:
  25 Funde, 7 bestätigt. Nicht bestätigt: Silbentrennungen an Wortfugen, Chips mit einem Chip in der zweiten Zeile,
  kurze Schlusszeilen in Metazeilen.
- Entscheidung Pfeil-Link: Bei zweizeiligen Textlinks („Mehr aus Zusatzschlösser und Fenstersicherungen“) stand der
  Pfeil als Flex-Kind abgesetzt am rechten Rand. Er steht jetzt im Textfluss hinter dem letzten Wort. Ein
  Wortverbinder allein hält ihn dort nicht (Browser brechen vor einem eingebetteten SVG immer um; bei 390 px stand
  „→“ unter „konfigurieren“); Wortverbinder und Pfeil stehen deshalb gemeinsam in einem nicht umbrechenden Span, in
  Chromium für 200 bis 400 px Breite nachgemessen, mit Zählerspan und Vorlesetext. Die Bildkarte verlor dabei drei
  wirkungslose Klassen für den Pfeil, der seine Bewegung selbst trägt.
- Normen in den Eigenschaften der Artikel („DIN EN 1125“) bleiben zusammen (`normenZusammen` auch für Werte).
- Modellseiten: „Mercedes-Benz“ brach im Titel und in den Abschnittsköpfen am Bindestrich („für Mercedes-“ /
  „Benz A-Klasse“). `namenZusammen()` hält Marken- und Modellnamen dort zusammen (auch „A-Klasse“, „T-Roc“); die
  Markenseite nutzt dieselbe Funktion. Strukturdaten, Metadaten und Fließtext behalten den Rohnamen.
- Seitenkopf ohne Brotkrumen: Der Titel stand 8 px unter der Kopfzeile, auf /suche (ohne Suchzeile) wirkte er
  angeklebt. Ohne Krumen hält der Kopf oben selbst 32 px, ab 1024 px 48 px.
- Rechtsseiten: „Vertrag widerrufen“ und die Fassung für eigene Rechtstexte aus dem Backend steckten einen
  Seitenkopf in das Rechts-Layout und rückten den Titel um einen zweiten Rand ein; beide setzen den Titel jetzt wie
  die übrigen Rechtsseiten. Wortlaut unverändert.
- Widerlegt: Brotkrume mit Auslassungspunkten (DESIGN.md sieht das am Telefon so vor); Bild der 404-Seite schmaler
  als die Spalte (steht wie Knopf und Textlink an der linken Kante; volle Breite hieße ein 334-px-Quadrat in Schwarz
  vor der Liste „Alle Bereiche“).
- Code-Gegenprüfung des ersten Teils (zwei Haiku-Prüfer, Haiku-Gegenprüfer): keine Funde.
- Code-Gegenprüfung des zweiten Teils (Blicke „pfeil-recht“ und „namen-kopf“): 2 Funde bestätigt und behoben. Der Eigentext der Rechtsseiten bekommt unter dem schlichten Titel denselben Abstand wie der eingebaute Entwurf (`mt-3`). Die Längenschwelle des Seitenkopfs zählt nur sichtbare Zeichen, Wortverbinder und weiche Trennstriche nicht (`sichtbareLaenge`), damit lange Modellnamen nicht früher ins flache Kopfbild kippen.
- Wortverbinder stehen im Quelltext nur als Escape `⁠`, nie als rohes Zeichen, damit sie in Prüfungen und Diffs sichtbar bleiben.

## Livegang 71: Mobile Aufräumrunde, zehnte Welle (A-177) in der Produktion (2026-12-15 05:10 MEZ, Orchestrator)

- main per Fast-Forward von 8b175c0d auf ec0727d4 um 04:52 (zehnte Welle samt Nachbesserung der Gegenprüfung),
  Auslieferung 04:56. `lauf.sh` gegen den Stand nach Livegang 70: 244 Seiten 200, Sitemap 237 Pfade, Messwerte ohne
  Abweichung. Sichtbarer Text auf 70 Seiten gleich. Auf 175 Seiten unterscheidet er sich nur um Wortverbinder (Pfeil
  am letzten Wort, Namen mit Bindestrich in Überschriften) und geschützte Leerzeichen (Normen in den Eigenschaften);
  ohne sie ist der Text auf allen Seiten gleich. robots.txt gleich, fünf Nebendomains 308. Vercel lesend: keine
  Laufzeitfehler.
- Produktion bei 390 und 1440 px: Schließanlagen, Mercedes-Benz A-Klasse, Suche „zylinder“, Widerruf erklären,
  ABUS FTS96 ohne Mängel (10 Ansichten).

## A-177: Mobile Aufräumrunde, elfte Welle (2026-12-15 05:20 MEZ, Orchestrator)

- Zwei Sichtungen mit Haiku-Prüfer und Haiku-Gegenprüfer:
  - Interaktive Zustände bei 390 px: Menü, Suchvorschläge, Berater, Anfrage- und Terminformular, Warenkorb und
    Kasse mit Inhalt (BKS PZ 88, erfundene Auswahl, keine Sendung). 4 Funde bestätigt.
  - 20 Hauptseiten bei 360 × 780 px (häufigste Android-Breite). 10 Funde bestätigt.
- Entscheidung: Der Platzhalter der Suchzeile heißt am Telefon und im Menü „Produkt, Code oder Leistung“. Die lange
  Fassung endete in „oder L…“ bzw. „od…“. Gemessen passt die kurze ab 360 px ganz ins Feld. Der Desktop-Kopf behält
  „Produkt, Schlüsselcode oder Leistung suchen“. Beide sind eigene Entwürfe (R10), keine Vorgabe des Inhabers.
- Entscheidung: Schwebeknöpfe treten am Telefon zurück, solange ein Feld im Inhalt den Fokus hat. Sie lagen nach
  „In den Warenkorb“ ohne Größe auf dem rechten Rand des nächsten Auswahlfelds.
- Entscheidung: Kacheltitel der Startseite laufen durch `mitWortfugen()`. Bei 360 px brachen „Autoschlüss|el“,
  „Schließanla|ge“ und „Elektronisch|e“ ohne Strich um: Die Wörter sind 116 bis 122 px breit, die Kachel hat 101 px,
  und `hyphenate-limit-chars: 12 5 7` ließ keine Trennstelle zu. Neue Grundwörter: „anlage“, „schließung“,
  „schließend“, die Endung „nische“; feste Fuge „ein·schicken“ (Vorderglied unter vier Buchstaben, sonst bei 320 px
  „einschick|en“). Damit trennt auch der Seitentitel „Gleich-schließende Zylinder“ an der Fuge statt
  „Gleichschlie-ßende“.
- Entscheidung: Die Zusatzschlüssel-Option „Keine (3 Schlüssel inkl.)“ statt „inklusive“, weil das geschlossene
  Feld bei 360 px abschnitt. Anzahl und Preise unverändert.
- Widerlegt bzw. bewusst so:
  - Orange Hero-Knöpfe „Kontrast 2,6:1“: Die Schrift ist dunkel, nicht weiß; gemessen etwa 6:1.
  - Shop-Karten am rechten Rand: Wischleiste.
  - „Mercedes-/Benz“ in der Markenkachel des Terminformulars: Umbruch am Bindestrich ist dort richtig, zusammengehalten
    liefe der Name über.
  - Karte unter der festen Weiter-Leiste: normales Scrollen.
  - Platzhalter-Funde auf Fotos vom Stand davor.
- Bewusst offen: Bei 360 × 780 px liegt der Hauptknopf von „Schlüssel nach Vorlage“ an der Falz unter der unteren
  Leiste. Auf echten Telefonen ist der erste Bildschirm mit Browserleisten noch kürzer. Die Hauptwege trägt dort
  die Aktionsleiste. Ein flacheres Kopfbild bei geringer Höhe wäre die Abhilfe, ist aber eine Gestaltungsfrage über
  alle Unterseiten und wird nicht nachts entschieden.
- Code-Gegenprüfung (zwei Haiku-Prüfer, Blicke „wortfugen“ und „css-suche“): keine Funde.

## Livegang 72: Mobile Aufräumrunde, elfte Welle (A-177) in der Produktion (2026-12-15 05:31 MEZ, Orchestrator)

- main per Fast-Forward von ec0727d4 auf 1ab73313 um 05:19 (elfte Welle), Auslieferung 05:23. `lauf.sh` gegen den
  Stand nach Livegang 71: 244 Seiten 200, Sitemap 237 Pfade, Messwerte ohne Abweichung. Sichtbarer Text auf 234
  Seiten gleich. Auf 11 Seiten unterscheidet er sich nur um weiche Trennstriche an der Wortfuge (Kacheltitel der
  Startseite, „Gleichschließende“ in Titeln) und auf /bks-pz-88 um die gekürzte Option „Keine (3 Schlüssel inkl.)“;
  ohne weiche Trennstriche ist der Text sonst überall gleich. robots.txt gleich, fünf Nebendomains 308. Vercel
  lesend: keine Laufzeitfehler.
- Produktion bei 390 und 1440 px: Startseite, Gleichschließende Zylinder, BKS PZ 88, Schließanlagen, Kundenservice
  ohne Mängel (10 Ansichten).

## A-177: Mobile Aufräumrunde, zwölfte Welle (2026-12-15 05:50 MEZ, Orchestrator)

Sichtungen: Querformat 844 × 390 (8 Seiten, wf_1e69a6d6) und Tablet 768 × 1024 (12 Seiten, wf_b38fe9c9), je mit
Haiku-Prüfer und Haiku-Gegenprüfer; jeder bestätigte Fund am Foto und am Code nachgeprüft.

- Entscheidung: Die Telefonregeln der Schwebeknöpfe (warten im ersten Bildschirm, zurück beim Lesen mit dem Kopf, in
  Abläufen, bei Fokus) gelten unter 1024 px statt unter 768 px. Erst ab 1024 px stehen die Knöpfe im Rand neben der
  Inhaltsspalte; dazwischen lagen sie quer und auf dem Tablet auf Hero-Text, Fließtext, Preiszeilen, FAQ-Antworten
  und Pfeilen (13 bestätigte Funde). Nachmessung im neuen Stand: 15 Seiten in beiden Formaten, keine Überdeckung.
- Entscheidung: Folgt je Schritt eine Erklärung, trägt eine Schrittliste (`ui/schritt-liste.tsx`: Zahlkreis, Titel,
  Erklärung) den Ablauf auf jeder Breite allein; die Schrittpillen darüber entfallen in Rubrik-Ablauf,
  Leistungsvorlage und Branchenseiten. Grund: Sie doppelten die fett gesetzten Titel direkt darunter und brachen bei
  vier Schritten bei 768, 1024, 1280 und 1440 px 3 + 1 um (gemessen), am Telefon treppenartig. Pillen bleiben für
  Abläufe ohne Erklärung. Die Zeilen fahren gestaffelt ein wie vorher die Pillen.
- Entscheidung: Telefon quer (640 bis 1023 px breit, höchstens 500 px hoch) stellt das Kopfbild rechts neben den
  Text (`sm24-kopf-raster`, Bildspalte 36 %). Vorher füllte es bei 844 × 390 den ersten Bildschirm, der Titel lag
  darunter. Tablet hochkant bleibt unverändert (Bild über dem Text, Titel und Knopf im ersten Bildschirm).
- Fuß: Copyright, Bewegungsschalter und Steuerhinweis stehen erst ab 1024 px nebeneinander; bei 768 px brachen alle
  drei zweizeilig um („Bewegung: / an“).
- „Türen und Schließtechnik“: Die letzte Zeile der Schutzpunkte trägt keine Unterlinie mehr; mit der Oberlinie des
  Schriftfelds standen zwei Linien mit leerem Streifen dazwischen.
- „Schlüssel nach Vorlage“: Die kleine Zeichnung DE-02 steht nur noch ab 1024 px in der Spalte neben dem Ablauf;
  gestapelt stand sie allein mit leerer Fläche daneben.
- Widerlegt oder bewusst so: vier Kacheln je Reihe auf dem Tablet (Titel trennen an der Wortfuge), Kartenhöhen mit
  verschieden langen Beschreibungen, Witwen am Absatzende, Brotkrumen-Umbruch, Kennzahlenkasten mit Maximalbreite,
  Suchfeld mit begrenzter Breite.
- Bewusst offen: Startseite quer zeigt im ersten Bildschirm Titel und Einleitung, aber noch keinen Weg; der Hero füllt
  den Bildschirm, wie für das Telefon gewünscht (A-176). BKS PZ 88 quer zeigt das Produktbild nur als Streifen über
  der Kaufleiste. Der lange Platzhalter im Kopf endet zwischen 768 und 1023 px mit Auslassungspunkten. Eine
  verwaiste fünfte Zelle in der Linkliste von „Schlüssel nach Code“ (Tablet) und die Ausrichtung zweier Links in
  „Weiter im Shop“ sind gering.
- Code-Gegenprüfung (zwei Haiku-Prüfer, Blicke „css-raster“ und „schrittliste“, Haiku-Gegenprüfer): ein bestätigter
  Kleinfund, die ungenutzte Prop `className` der Schrittliste (toter Code), entfernt; sonst keine Funde.

## Livegang 73: Mobile Aufräumrunde, zwölfte Welle (A-177) in der Produktion (2026-12-15 05:59 MEZ, Orchestrator)

- main per Fast-Forward von 1ab73313 auf 42e59c7a um 05:49 (zwölfte Welle samt Nachbesserung), Auslieferung 05:52.
  `lauf.sh` gegen den Stand nach Livegang 72: 244 Seiten 200, Sitemap 237 Pfade, Messwerte ohne Abweichung. Sichtbarer
  Text auf 208 Seiten gleich. Auf 37 Seiten mit Ablauf weicht er wie erwartet ab: Die Schrittpillen über der
  Erklärliste sind weg (ihre Titel standen doppelt), die Schrittliste trägt für Screenreader „Schritt n:“. Titel und
  Erklärungen stehen weiter im Text (gezählt auf /shop, /beratung, /autoschluessel/kopieren). robots.txt gleich, fünf
  Nebendomains 308. Vercel lesend: keine Laufzeitfehler.
- Produktion bei 390 und 1440 px: Schlüssel nach Vorlage, Schließanlagen, Tür- und Schließtechnik, Branche Schulen,
  Schlüssel nach Code ohne Mängel (10 Ansichten).

## A-177: Mobile Aufräumrunde, dreizehnte Welle (2026-12-15 06:46 MEZ, Orchestrator)

Eingangsvorhang und Seitenwechsel auf einem gedrosselten Telefon (390 px, CPU vierfach gedrosselt) gemessen:
Bildabstände, lange Aufgaben, Layoutsprünge, Zeiten des View Transition, Bildfolgen per Screencast und ein Trace der
Animationen, die nicht auf dem Compositor laufen. Haiku-Sichter mit Gegenprüfer haben die Bildfolgen gesichtet;
eigene Proben protokollieren Kopf, Scrollhöhe und Knöpfe je Bild bei Wechsel, Zurück und Vor.
Prüfungen: tsc 0, ESLint 0, volle Testreihe (491 Dateien, 8.564 bestanden, 2 übersprungen), Build, Browser bei 390
und 1440 px (Start, Autoschlüssel, Schließanlagen, Impressum) ohne Mängel.

- Entscheidung: Nach einem Seitenwechsel steht der Kopf schon im Layout-Effekt voll da, bevor die neue Seite gemalt
  oder für den Übergang aufgenommen wird. Vorher blieb er auf „weg“ (65 px über dem Rand), verdeckte die Topbar und
  glitt nach gut 200 ms herunter.
- Entscheidung: Nach dem Laden und nach jedem Wechsel zählt Scrollen wie ein Einstieg (oben voll, mitten auf der Seite
  kompakt), bis man selbst scrollt (Finger bewegt, Mausrad, Taste; ein bloßer Tipp zählt nicht). Nach Zurück stand
  der Kopf sonst auf „weg“, weil der Browser die Scrollhöhe erst danach und in Schritten wiederherstellt.
- Entscheidung: Zurück und Vor springen sofort an die alte Stelle. Bei Bewegung „an“ gilt `scroll-behavior: smooth`,
  Next schaltet es nur für eigene Sprünge ab; die Seite glitt nach Zurück sichtbar 1,5 s über ihre ganze Länge
  (gemessen von 1.250 bis 10.415 px). Nach `popstate` gilt 1,5 s lang `auto` am Element; danach springt sie in einem
  Bild.
- Entscheidung: Der Vorhang hebt sich nur per `transform`; das Verbergen am Ende ist eine eigene Stufe. Mit
  `visibility` in denselben Keyframes lief das Heben auf dem Hauptthread (Trace: compositeFailed) und stockte
  gedrosselt bis zu 200 ms, während die Seite hydrierte.
- Entscheidung: Die dunkle Fläche deckt ab dem ersten Bild (`body::before` mit denselben Zeiten). Das Vorhang-Element
  steht im HTML erst nach Topbar und Kopf; gedrosselt malte das Telefon diese vorher kurz auf Weiß.
- Entscheidung: Die Schwebeknöpfe (WhatsApp, Berater) kennen ihren Wartezustand im ersten Bildschirm vor dem ersten
  Bild. Beim Laden entscheidet ein Skript direkt vor ihnen im HTML (`schwebe-start.ts`, dieselbe Regel samt
  Seitenhöhe, eigener Scroll-Hörer für den Fall, dass das JavaScript der Seite nicht lädt), beim Seitenwechsel ein
  Layout-Effekt. Vorher blinkten sie nach dem Eingang und nach jedem Wechsel kurz auf und blendeten wieder aus. Das
  Skript liest die Seitenhöhe nur unter 1024 px; der erste Bildaufbau ändert sich dadurch nicht messbar (/autoschluessel,
  14 Läufe je Fassung: im Mittel 485 zu 469 ms bei über 100 ms Streuung; Startseite mit Skript 320, ohne 368 ms).
- DESIGN.md: neue Regeln „Compositor zuerst“ und „Vor dem ersten Bild entscheiden“, je ein Punkt in der Meide-Liste.
- Widerlegt: Auf Formularseiten fehlt die Aktionsleiste nicht, sie ist durch die Ablaufleiste der Seite ersetzt
  (DESIGN.md: Ablaufleisten gehören zur Seite).
- Bewusst offen: Die Zeichenlinie (`stroke-dashoffset`) läuft auf dem Hauptthread; sie ist ein Signaturmoment mit 35
  Verwendungen. Vom Tippen bis zum Start des Übergangs vergehen gedrosselt 220 bis 510 ms, ungedrosselt gut 100 ms;
  das ist Render- und Commit-Zeit der neuen Seite, kein Laden (alle Seiten sind vorgeladen). Das Menü schließt beim
  Tippen sofort, gedrosselt steht danach kurz die alte Seite. Scrollt ein Screenreader ohne Taste oder Berührung,
  bleibt der Kopf kompakt statt wegzugleiten; er bleibt bedienbar.
- Code-Gegenprüfung (zwei Läufe, je zwei Haiku-Prüfer und Haiku-Gegenprüfer): Im ersten Lauf drei bestätigte Funde
  (Test belegte die Layout-Ebene nicht, Kopf nach Zurück, DESIGN-Regel zu breit), behoben. Im zweiten Lauf bestätigt:
  ein Tipp beendete den Einstieg, Testlücken bei Mausrad, Taste und Abbau, Knöpfe ohne das JavaScript der Seite
  dauerhaft verborgen, kurze Seiten zeigten die Knöpfe erst nach dem Hydrieren; alle behoben. Unklar blieb der Kopf
  nach Neuladen mitten auf der Seite; vorsorglich behoben (Einstieg auch beim Laden). Widerlegt: Die Deckfläche
  würde bei spät gestreamtem Vorhang sichtbar; Layout und Startseite gehen in einem Zug hinaus.

## Livegang 74: Mobile Aufräumrunde, dreizehnte Welle (A-177) in der Produktion (2026-12-15 06:57 MEZ, Orchestrator)

- main per Fast-Forward von 42e59c7a auf 92e3f83f um 06:46, Auslieferung 06:49. `lauf.sh` gegen den Stand nach
  Livegang 73: 244 Seiten 200, Sitemap 237 Pfade, sichtbarer Text auf allen 245 Seiten gleich (geändert haben sich nur
  Stil- und Skriptdateien sowie das Knopf-Skript vor den Schwebeknöpfen). robots.txt gleich, fünf Nebendomains 308.
  Vercel lesend: keine Laufzeitfehler.
- Produktion bei 390 und 1440 px: Start, Autoschlüssel, Schließanlagen, Impressum, Schlüssel nach Vorlage ohne
  Mängel (10 Ansichten). Proben in der Produktion: Nach Zurück springt die Seite in einem Bild an die alte Stelle
  (10.418 px), der Kopf steht kompakt; nach Vor ebenso. Die Schwebeknöpfe bleiben beim Laden oben durchgehend
  verborgen und stehen auf der neuen Seite ab dem ersten Bild im Wartezustand.

## A-180: Firmendaten nach Vorgabe des Inhabers auf allen Seiten (2026-12-15 08:45 MEZ, Orchestrator)

- Anlass: Nachricht des Inhabers vom 15.12.2026: neuer Geschäftssitz Langgasse 61, 35576 Wetzlar; die alte Anschrift
  überall entfernen; Schlüssel Schmiede: Laden Langgasse 70, Hauptsitz Langgasse 61; eine E-Mail-Adresse für die
  normalen Seiten (info@schluesseldienst-wetzlar.de), bei Schlüsselmacher24 info@schluesselmacher24.de; USt-IdNr.
  DE282140471 und Steuernummer 039/863/00160 in allen Impressen; heute ändern und danach kontrollieren. Die
  Nachricht gilt als Vorgabe des Inhabers zu Firmendaten (G9) und als Freigabe für den Livegang dieser Änderung.
- Entscheidung Steuernummer: Sie steht auf Wunsch des Inhabers im Impressum, in Schlüsselmacher24 nur dort (nicht in
  Mails, nicht im JSON-LD). Bisher galt sie hier als intern. Hinweis an den Inhaber: Nach § 5 DDG ist sie keine
  Pflichtangabe, wenn eine USt-IdNr. vorhanden ist.
- Entscheidung Datenbank: Die Produktion liest die Firmendaten aus Payload. Dort standen noch die Startwerte vom
  ersten Livegang („DE 282140471“, Steuernummer ohne Schrägstriche; nur gelesen, nichts an Supabase geändert). Der
  Seed bekommt einen Startwert-Abgleich für einzelne Global-Felder (`GLOBAL_ABGLEICH`): Steht noch ein früherer
  Startwert darin, folgt das Feld beim nächsten Deploy dem Wert aus `content/settings.json`. Gepflegte Werte bleiben.
  Datenbanktest in `src/payload/seed.db.test.ts`.
- Entscheidung Limburg: Impressum und Datenschutz nennen den Geschäftssitz Langgasse 61. Die Anschrift
  Dr.-Wolff-Straße 2 bleibt als „Standort Limburg“, Aussagen zu einem Firmensitz oder einer Zentrale in Limburg sind
  berichtigt. Offen beim Inhaber: Gibt es diesen Standort noch?
- Entscheidung Ehringshausen und Herborn: Die dortige Prüfung verbietet jede Nennung der Betreiber-Domains (Kein
  Link-Netzwerk, Owner 20.10.2026). Einzige Ausnahme ist jetzt genau die vorgegebene Kontaktadresse; Links und andere
  Nennungen bleiben verboten. Fahrzeiten ab Langgasse 61 neu berechnet (Ehringshausen: Hohenahr 20–30 statt 15–30
  Min.; Herborn: Eschenburg 35–55 statt 40–55 Min.).
- Nicht geändert: Kontaktformular-Empfänger in den Umgebungsvariablen der Seiten (G3), Spiegel-Repo der Schmiede
  ohne eigene Website, Weilburg (noch nicht online), historische Akten und Schnappschüsse
  (`content/startwerte/2026-10-25`). Nicht belegte Werbeaussagen der Limburger Seite und die Berufsbezeichnung der
  Schmiede nur gemeldet.

## A-181: Stack-Stand aller Seiten, Ranking Herborn und Ehringshausen, Weilburg (2026-12-15 22:25 MEZ, Orchestrator)

- Anlass: Nachrichten des Inhabers vom 15.12.2026 (21:15 und 22:00): Next.js und den übrigen Stack auf allen Seiten
  auf den neuesten Stand bringen, Herborn und Ehringshausen sollen wie Limburg ranken (Limburg und Schmiede nicht
  beschädigen), die selbst gesetzten Einschränkungen dieser beiden Seiten entfallen, Weilburg wird unter
  MS Schlüsseldienst deploybar und rechtssicher; am Ende alles live. Das gilt als Freigabe des Livegangs.
- Entscheidung Schlüsselmacher24: Next 16.5.1 → 16.5.2, eslint-config-next 16.5.2, Payload und alle
  `@payloadcms/*` 3.94.2 → 3.96.0 (Patch und Minor nach G7). Der Lockfile-Abgleich löst nur die Einträge von
  Payload und Next neu; alle übrigen Pakete bleiben auf ihrem Stand. Keine Major-Sprünge (Tailwind 4, TypeScript 7)
  in diesem Auftrag.
- Entscheidung Herborn und Ehringshausen: Die bisherigen Prüfregeln, die dort Titel, Ortsteilseiten und Hinweise
  einschränkten, sind auf Wunsch des Inhabers entfernt; Titel und Aufbau folgen dem Muster der Limburger Seite. Eigene
  Ortsteil- bzw. Stadtteilseiten mit ortseigenen Angaben statt Austauschtext (R2, R3 bleiben).
- Entscheidung Weilburg: Betreiber MS Schlüsseldienst mit den Firmendaten aus A-180; Ortsseiten nur für Orte, die
  keine andere Seite des Inhabers abdeckt (keine Gemeinden der Limburger Seite, kein Lahn-Dill-Kreis). Die
  Limburger Seite /weilburg und die Ortsseite Weilburg der Schmiede bleiben bestehen und sind dem Inhaber gemeldet.
- Nachtrag 22:55: Live-Abnahme der fünf Seiten des Inhabers (lesend). Herborn und Ehringshausen: alle Seiten 200,
  indexierbar, Canonicals und Firmendaten stimmen. Startseiten-Titel und -Beschreibung jetzt kurz nach Limburger
  Muster. Strukturdaten bleiben Organization mit Einsatzgebiet ohne Adresse: Ein Locksmith-Eintrag mit der Wetzlarer
  Anschrift würde Wetzlar stärken, nicht Herborn oder Ehringshausen (R8, R4). Die zweistufigen Weiterleitungen der
  Hauptdomain liegen in der Domain-Konfiguration (G3) und sind nur gemeldet. Limburg (geteilte Textblöcke der
  Ortsseiten, Lücken der KI-Sitemap) und Schmiede (Sitemap mit Unicode-Host, Canonical mit Punycode-Host) sind nur
  gemeldet, nicht geändert. Weilburg: Sitz Wetzlar auf allen Seiten, Widerruf nach § 356 Abs. 5 BGB mit Quelle,
  Widerspruchsrecht als eigener Abschnitt, keine leeren Preistabellen. main wartet auf die Freigabe des Inhabers.

## A-182: Stack der Schlüsselmacher24 auf Tailwind 4, TypeScript 7, Vitest 5, ESLint 10, framer-motion 15 und Node 26 (2026-12-16 01:15 MEZ, Orchestrator)

- Anlass: Nachricht des Inhabers vom 15.12.2026 (23:05): alle Seiten auf den modernsten möglichen Stack, ohne
  Einbußen im Ranking. Das gilt als Freigabe der Major-Sprünge, die A-181 noch ausnahm; dieses Denkprotokoll ersetzt
  die Einzelprüfung nach G7. Sichtbar ändert sich nichts.
- Denkprotokoll (G7): Nutzen: gepflegte Hauptversionen (Sicherheitskorrekturen kommen nur noch dort), schnellere
  Typprüfung mit TypeScript 7, Node 26 wie auf den übrigen Seiten des Inhabers. Risiko: sichtbare Änderungen durch
  Tailwind 4 (Kaskadenebenen, Preflight, `space-y`/`divide`), Brüche in Tests und Werkzeugen. Umkehrprobe: alles
  steht in einem Commit, `git revert` stellt den alten Stand her.
- Tailwind 4.3.5: `tailwind.config.ts` entfällt; die Tokens stehen als `@theme inline reference` in
  `src/app/(site)/tailwind-theme.css` (Klassen tragen `oklch(var(--x))` direkt, damit Bereichsfarben je `[data-area]`
  wirken), Varianten als `@custom-variant`, die Bereichsfarben als Plugin `src/lib/visual/bereichsfarben-plugin.ts`.
  Kaskade wie unter Tailwind 3: alles in einer Ebene in der alten Reihenfolge (Preflight, Grundstil, Bausteine,
  erzeugte Klassen, eigene Klassen), sonst verlöre der Grundstil immer gegen Klassen. Grundwerte von Preflight 3
  (Rahmen- und Platzhalterfarbe, Zeigerhand, Suchfeld, 1 px Zellabstand in Tabellen, Abstand in Auswahloptionen,
  Hintergrund und Rundung von Eingabefeldern) und `space-y`/`divide` mit der Wirkung von Tailwind 3 (Test
  `tailwind3-abstaende.test.ts`). `outline-none` heißt jetzt `outline-hidden` (33 Dateien). Überschriften behalten
  den Zeichenabstand der Schriftstufen. PostCSS nur noch mit `@tailwindcss/postcss` (autoprefixer entfällt).
- Übrige Pakete: TypeScript 7.0.2 als `tsc` (Alias `@typescript/native`), TypeScript 6.0.2 unter dem Namen
  `typescript` für eslint-config-next (verlangt < 6.1); Vitest 5.1.2, ESLint 10.17, framer-motion 15.0.3,
  @types/node 26, Node 26.x (engines, CI). Minor: postcss, react-hook-form, zustand, sharp, @types/react,
  @fontsource/ibm-plex-sans, @hookform/resolvers 7 (im Code nicht genutzt). npm 11 führt Installationsskripte nur
  nach Freigabe aus: `allowScripts` gibt esbuild und das eingebettete Postgres frei. Die Werkzeuge laufen weiter auch
  unter Node 22.23 (Angaben der Pakete), die Datenweiche bleibt unverändert.
- Bewusst nicht gehoben: stripe 23 (Zahlverhalten, G9), graphql 17 (Payload verlangt 16), embedded-postgres 19 (nur
  Testdatenbank, Vorabversion), pdfkit (fest 0.20.2 nach Entscheidung zum Vorgangsblatt).
- Belege: tsc mit TypeScript 7 und 6 je 0 Fehler, ESLint 0, 8584 Tests grün (2 übersprungen), 251 Datenbanktests
  grün, Bau 393 Seiten, alles unter Node 26. Berechnete Stile aller Elemente von 36 Seiten bei 390 und 1440 px gegen
  die Produktion (Tailwind 3): Es bleiben nur gleichwertige Schreibweisen (Transform als `translate`/`scale`, Radius
  `calc(infinity)`, Nullschicht im Schatten) und Unterschiede der Umgebung (Hinweis „noch nicht freigeschaltet“ und
  Prüfhinweise der Datenschutzerklärung nur im Sichtprüfungsmodus der Produktion, Zahlungstexte mit Stripe).
  Ganzseitige Fotos derselben 36 Seiten gegen den lokalen Stand mit Tailwind 3: 70 von 72 pixelgleich, die zwei
  übrigen (0,44 % und 0,09 %) sind das bekannte Rauschen derselben Stellen aus früheren Läufen.
- Fremde Bereiche (`src/components/lokal`, `src/lib/lokal`, `standorte`) unverändert; ihre Tabellen sehen aus wie
  vorher, weil die Ursache global lag (Zellabstand).
- Livegang 77 (16.12. 01:15): main 075be651 → f2ecceca per Fast-Forward nach grünen Prüfungen (Live-Regel des
  Inhabers). CI auf main grün, keine Laufzeitfehler. 244 Seiten 200, sichtbarer Text auf allen Seiten gleich; das
  Markup ist ohne Inline-CSS und Skriptverweise gleich, einzige Klassenänderung `outline-none` → `outline-hidden`.
  Messwerte (noindex, Register-IDs, Beträge, 404-Beispiele), robots.txt und Nebendomains wie vorher. Die berechneten
  Stile der Produktion gleichen dem geprüften Bau (16 Seiten, 390 und 1440 px).
- Live-Abnahme aller Seiten (16.12. 01:30 bis 03:20, Auftrag „Stell am Ende alles live“): Sitemaps aller fünf
  Nebenseiten einzeln abgerufen (Herborn 30, Limburg 31, Ehringshausen 25, Weilburg 183, Schmiede 185), alle 200.
  Weilburg 82ca6da live geprüft: Karte von Google Maps lädt erst nach Zustimmung.
- Neue Prüfung neben dem seitlichen Scrollen: abgeschnittener Text, also sichtbarer Text rechts außerhalb des
  Bildschirms, auch wenn ein Elternelement mit `overflow: hidden` ihn abschneidet und die Seite deshalb nicht seitlich
  scrollt. Ausgenommen sind Scrollbereiche, bewusste Kürzung mit Auslassungspunkten, Laufbänder, fixierte Elemente und
  versteckter Text. Häufigste Ursache: eine implizite Gitterspalte (`auto`) wächst über `min-width: auto` auf die
  Mindestbreite des Inhalts; Abhilfe `grid-cols-1` bzw. `min-width: 0` unter der Desktop-Breite.
- Behoben (alt, je mit Vorher-Beleg aus der Produktion), live und gemessen: Ehringshausen 29c8db3 (Ortszeile,
  Notfallkarte, Anrufleiste, Preiskarten), Schmiede 87557a1 (Basisadresse über `new URL(…).origin` in Punycode für
  Sitemap, Canonical und JSON-LD; /anfrage) und 5f181bf (Karte und Fahrstrecken der Startseite), Limburg f90dd2e
  (Kontakt, Rechtsseiten, Einbruchschutz, Ortsseiten, Schließanlagen; Desktop auf allen 31 Seiten pixelgleich),
  Herborn d8d4de4 (Wertzellen der schmalen Vergleichstabellen trennen wie der Fließtext). Danach bei 320 px auf keiner
  Seite seitliches Scrollen; Herborn, Limburg, Ehringshausen und Weilburg ohne abgeschnittenen Text.
- Bewusst nicht geändert: Bei der Schmiede ragen die H1 von /bewertungen und der beiden Standortseiten zum
  Universitätsklinikum bei 320 px 3 bis 6 px über den Rand. Die Schmiede trennt Überschriften auf Anweisung des
  Inhabers vom 04.11.2026 nie; abhelfen ließe sich nur mit einer kleineren H1 unter 360 px auf allen Leistungsseiten.
  Das entscheidet der Inhaber.
- Gemeldet, ohne Änderung (Inhaber): Die Karte der Schmiede lädt Google Maps ohne Zustimmung (MENSCHEN M-20, M-70;
  Einwilligungsverhalten nur nach Inhaber), Limburg `/noise.png` 404 und 18 ESLint-Altfehler, Erreichbarkeitsangaben auf
  Herborn, Ehringshausen, Schmiede und Limburg nicht im Wortlaut der FA-23, Schmiede-Beschreibung mit Betrag und
  `/api/health` ohne Mailschlüssel.
- Livegang 78 (16.12. 03:24): main 944b2063 → 20840c22 per Fast-Forward, nur Akten der Live-Abnahme, damit main und
  Arbeitsbranch gleich sind. Grundlinie vorher, Prüflauf nachher (`livegang/lauf.sh`): 244 Seiten, sichtbarer Text,
  Markup ohne Skripte, Skriptdateien und RSC-Zeilen auf allen 245 Abrufen gleich, 225 bytegleich; Messwerte (Register-IDs,
  1075 Beträge, noindex, 404-Beispiele) ohne Abweichung, robots.txt gleich, Nebendomains 308, keine Laufzeitfehler bei
  sm24, Schmiede, Limburg und Weilburg.
- Sichtung älterer `claude/`-Branches (Workflow, je Repo ein Prüfer und ein Gegenprüfer): Die Logo-Entwürfe vom 06.12.
  (sm24) bleiben zurückgehalten, bis der Inhaber ein Logo wählt (A-107, A-163, G9). Die Schmiede-Branches tragen alte
  Stände (Gloelstraße statt Langgasse 61, ohne Punycode-Basis und Reflow-Korrekturen) oder nur Werkstatt-Material
  (Aktionsplan, Dominanz-Akten) und gehen nicht live; das Kontaktformular-Format steht schon auf main. Der
  Ehringshausen-Branch mit der Domain ohne www ist durch die www-Fassung überholt, die Doku-Branches sind auf main.
  Nicht inhaltlich geprüft: fünf sm24-Branches vom 20.10. bis 10.11. (416 bis 787 Commits, Stand vor der FA).

## A-183: Ranking Herborn und Ehringshausen belegt, Startseiten verlinken die Ortsseiten, Weilburg deploybar (2026-12-16 11:25 MEZ, Orchestrator)

- Anlass: Der Inhaber meldet am 16.12., dass Limburg und Wetzlar gut ranken, Herborn und Ehringshausen nicht, und will
  Weilburg heute deployen können. Analyse per Workflow in vier Bereichen (Sichtbarkeit, Netz der fünf Domains, Technik,
  Weilburg), je ein Messer und ein unabhängiger Gegenprüfer, nur lesend.
- Technik ohne Rückstand: alle Sitemap-URLs 200 (Herborn 30, Ehringshausen 25), Canonical gleich URL, index/follow, keine
  Waisen, JSON-LD gültig, Host-Weiterleitungen 308, echtes 404, Hauptinhalt im rohen HTML.
- Belegte Ursachen außerhalb der Technik: (1) Konkurrenz im eigenen Netz: Die Schmiede-Domain führt Ortsseiten für Herborn
  (von 184 Seiten verlinkt), Ehringshausen und Weilburg und steht in der Websuche für „Schlüsseldienst Ehringshausen“ auf
  Platz 1 und 2; die ältere Seite schluesseldienst-wetzlar.de (Gloelstraße 11, andere Rufnummer, Mail-Domain des Betriebs)
  steht für Herborn auf Platz 3; Limburg hat /weilburg. Vier Domains tragen dieselbe Rufnummer. (2) Alter: Nameserver von
  Herborn, Ehringshausen und Weilburg am 15.11.2026 gemeinsam geändert; Limburg und Schmiede haben Zertifikate seit
  Frühjahr 2026; ein Registrierungsdatum ist nicht messbar. (3) Ortssignale: Limburg zeigt eine Anschrift im Ort und eine
  eigene Nummer, Herborn und Ehringshausen nur den Betriebssitz Wetzlar; die Anschrift ist im Netz uneinheitlich
  (Langgasse 61, Langgasse 70 im Schmiede-Schema, Dr.-Wolff-Straße 2, Gloelstraße 11). (4) Search Console: Für Herborn
  und Ehringshausen gab es Properties (Sitemap-Fehler vom 17.10.), die Ehringshausen-Property steht auf der Apex-Domain,
  die Seite auf www. Die Websuche ist nicht Google; Ränge sind nur Hinweise.
- Umgesetzt, weil ohne neue Angaben möglich: Die Startseiten nannten den Ort drei- bis viermal und verlinkten keine
  Ortsseite (Limburg verlinkt seine Ortsseiten direkt). Herborn 15caf39 und Ehringshausen 3d23641 zeigen jetzt einen
  Abschnitt mit der Ortsteilliste der Gebietsseite und Links auf alle Ortsseiten. `check:ci` beider Repos grün; Produktion:
  55 Sitemap-URLs 200, Canonical gleich URL, Startseiten ohne Querscrollen und ohne abgeschnittenen Text bei 320 und 390 px.
- Beim Inhaber: Entscheidung über die Ortsseiten der Schmiede und die alte Seite schluesseldienst-wetzlar.de (Mail hängt an
  der Domain), Unternehmensprofil und Verzeichnisse je Ort, Search Console (Domain-Property, Sitemap neu einreichen),
  Hausnummer im Schmiede-Schema, sichtbare Platzhalter „[Angabe folgt]“, Wortlaut der Erreichbarkeit.
- Weilburg: Produktion READY auf 82ca6da, keine Laufzeitfehler, 183 Sitemap-URLs 200, Einwilligung ohne fremde Anfragen vor
  der Wahl, Prüfung und Release-Bau mit dem Vercel-Befehl grün. Die leere Karte im Test liegt an der Sandbox (Kacheln 403,
  auch für Berlin). Offen beim Inhaber: Vercel-Projekt steht auf Node 24.x, das Repo auf 26.x (baut mit beiden); 119
  Ortsseiten mit Vorlagenanteil im Median 0,56 (Schmiede 0,26, Limburg 0,32).

## A-184: Social-Media-Paket Schlüssel Schmiede Wetzlar, 270 Posts für Q1 2027 mit Gemini-Prompts und Chrome-Startprompt (2026-12-17 15:13 MEZ, Orchestrator)

- Anlass: Der Inhaber will mit mehreren Gemini-Pro-Konten hochwertige Posts für Instagram, Facebook, LinkedIn und Google
  erzeugen lassen; geplant sind drei Posts am Tag, zunächst vom 01.01. bis 31.03.2027.
- Umsetzung: Kalender mit 270 Plätzen, Texte nur aus belegtem Bestand (sm24 content/, Schmiede-Seiten), Belege je Post,
  Gemini-Prompts als JSON (300 bis 750 Zeilen, nur ASCII, ohne Kennung), Lose L01 bis L09, Chrome-Hauptprompt
  START-CHROME.md, Annahme- und Kompositionswerkzeug. Bilder kommen später in den Branch claude/social-posts.
- Prüfungen: drei Prüfrunden mit Korrektoren und Gegenlesern, dazu 54 Stichproben bei zwei Jurys. Die Jury-Noten lagen
  vorher bei 4 bis 7 und nach der Nachbesserung bei 7 bis 9. Jedes systematische Jury-Muster ist eine Regel des Prüfwerkzeugs.
  Runde 3 wurde auf Wunsch des Nutzers vorzeitig beendet. Stand: 253 von 270 Posts ohne Befund; 17 stehen in den Losen als
  „offen“ und werden übersprungen.
- Entscheidungen: Die ruhige Zone ist überall eine Bildhälfte, weil der Textblock im Baukasten etwa die halbe Fläche belegt.
  Festpreis-Satz nur für Türöffnung, Autoöffnung, Sicherheitstechnik und Einbruchschutz. Nachweis je Thema aus den FAKTEN
  (Öffnung allgemein nach AGB 2.4 der Schmiede). Der Nachweis richtet sich nach dem Thema und nicht mehr nach Wörtern im
  Quelltext; Wortgrenzen bei „gestern“ und „nachts“. Das kleine Gemini-Zeichen bleibt als bewusste Ausnahme im Bild, die
  Posts tragen den KI-Hinweis.
  Kein Posten ohne ausdrückliches OK.
- Beim Inhaber: Erreichbarkeit, Hausnummer, Google-Profil, Gründungsjahr, Logo, LinkedIn-Takt, Tresor-Nachweis,
  Nachweis für Zutrittsmedien, Roller und E-Scooter, Rechtsaussagen (MBO, ASR, Denkmalschutz) vor Veröffentlichung
  prüfen (Spalte vorab_pruefen).

## A-185: F5i, 128 Social-Bilder ohne Chrome-Protokoll angenommen, 119 Posts fertig gesetzt (2026-12-19 16:30 MEZ, Orchestrator)

- Anlass: Der Nutzer hat 128 Gemini-Bilder („Neuer Ordner mit Objekten 9“) auf main gelegt (06078ba8), ohne Protokoll.
  Alle sind 3:4 und gehören zum Social-Paket A-184, nicht zur Website.
- Zuordnung nach Bildinhalt gegen alle 270 Motive; 19 unsichere Fälle mit Kandidaten. Annahme ohne Protokoll über den
  neuen Modus `annahme.py --zuordnung` (Bild, ID, Notiz je Zeile).
- Prüfung in drei Stufen: Runde 1 mit vier Prüfern auf das Rohbild, Runde 2 mit acht Prüfern auf Rohbild, fertigen Feed und
  Story, danach eine Jury mit vier Prüfern für 66 Fälle (alle ohne zweifaches „bestanden“ und alle unsicheren Zuordnungen).
  Ergebnis: 119 angenommen, 9 abgelehnt (doppelte oder zerlaufene Schlüssel, unmögliche Zylinder- und Schließermechanik,
  falsche Anzahl), zwei Bilder getauscht (058 und 066 zwischen SW-270131-1 und SW-270201-1).
- Werkzeuge: `komponieren.mjs` setzt den Feed-Text bei ruhiger Seite „unten“ jetzt unten (vorher ungültiges CSS), die Story
  folgt der ruhigen Seite statt immer unten, Titel werden eingepasst (bis 44 px) und lange Fachwörter an Wortfugen weich
  getrennt. Neu `rest.py`: schreibt die Restlose R01 bis R05 mit allen Zeilen ohne angenommenes Bild und dem
  Ablehnungsgrund („Beim letzten Mal: …“) und bilder/BEREIT.csv mit den fertigen Posts. START-CHROME.md Abschnitt 9
  nennt die Restlose.
- Gegenprüfung der Werkzeuge (zwei Prüfer, Befunde widerlegt oder bestätigt): sechs echte Befunde behoben. annahme.py
  kopiert im Modus --zuordnung erst alle Quellen in eine Zwischenablage (Tausch und Zuordnung auf vorhandene Master
  bleiben richtig), prüft Bild und Endung vorab, legt alte Master jeder Endung unter freiem Namen beiseite; Storys mit
  ruhiger Seite oben oder unten haben eine weiche Bildkante statt einer harten Linie im Titel; keine Trennstelle näher
  als vier Buchstaben hinter der letzten („Mehrfach·verriegelung“ statt „Mehrfachver·riegelung“).
- Stand: 119 von 253 Posts mit Bild (Januar 57/92, Februar 29/77, März 33/84), 134 im nächsten Chrome-Lauf, 17 offen.
- Ablage: Master und gesetzte Bilder bleiben außerhalb des Arbeitsbranchs (gitignored); die fertigen Bilder liegen im Branch
  claude/social-posts (A-184), damit das Website-Repo schlank bleibt. Kein Posten ohne ausdrückliches OK.

## A-186: 102 Motivbilder auf ihren Seiten, Bild-SEO (2026-12-19 17:15 MEZ, Orchestrator)

- Anlass: Der Nutzer will die 119 Social-Motive auch auf der Website, maschinenlesbar und für die Bildsuche
  aufbereitet. Eingebunden werden die Motivfotos ohne Schrift, je auf der Seite, aus der ihr Post-Text stammt.
- Quelle: Alle 119 Social-Master sind bytegleich (SHA-256) mit versionierten Originalen in
  `_werkstatt/ausbau/bilder/eingang/` (06078ba8). Der Katalog `_werkstatt/social/motive-katalog.json` nennt diese Datei
  als `quelle`; die Pipeline läuft damit aus jedem Klon.
- Auswahl: Vision-Workflow (24 Agenten) für Seite, 4:3-Fenster, Alt-Text und Unterschrift, Jury verwirft 6
  (fachlich schief oder irreführend); dazu 11 früher ausgelassene (8 Ortsbilder, je eins wegen R7, Tresor,
  Türöffnung). Ergebnis: 102 Motive auf 61 Seiten, davon 40 an einem Eintrag (Lexikon, Normen, Schließsystem,
  Zutrittsbaustein, gleichschließend).
- Pipeline `_werkstatt/ausbau/werkzeuge/motive-einlesen.mjs` (Selbsttest mit node:test): WebP-Master bis 1600 px,
  4:3, XMP mit IPTC `DigitalSourceType trainedAlgorithmicMedia`, Titel, Beschreibung und Alt-Text; schreibt das
  Register `src/bilder/motive.ts` und `_werkstatt/social/motive-rechte.json` (Herkunft, Quelle, SHA-256).
- Darstellung `src/components/ui/motivbild.tsx` (DESIGN.md, Bildsprache): Unterschrift immer mit „· Symbolbild“
  (R7), Größen `breit`, `seitlich`, `kachel`; das Motiv steht hinter Formular, Werkzeug und Kaufweg.
- Maschinenlesbar, eine Fassung für Mensch und Bot (R1, R8): je Motiv ein ImageObject direkt am Bild
  (`digitalSourceType` TrainedAlgorithmicMediaDigitalSource, creator, creditText, caption, Maße); Ratgeber-Artikel
  nennen genau ihre sichtbaren Bilder in `image`; die Sitemap trägt je Seite genau die gezeigten Motive; Robots
  `max-image-preview:large`. Keine Lizenzangaben (R10). Next entfernt Metadaten beim Optimieren, Sitemap und
  JSON-LD nennen deshalb die Master-Adresse mit XMP.
- Belegt: Alle 102 Motive genau einmal sichtbar mit genau einem ImageObject, Sitemap je Seite deckungsgleich
  (Skript gegen den gebauten Stand); drei Seiten sind absichtlich noindex und fehlen daher in der Sitemap.
- Gegenprüfung (sechs Dimensionen, haiku findet, opus widerlegt): 14 Befunde, 3 bestätigt und behoben (Maße nach
  EXIF-Drehung in der Pipeline, sizes der Kacheln, leere vierte Spalte der Motivreihe). Dazu: `breit` höchstens
  32 rem, „· Symbolbild“ mit geschütztem Leerzeichen statt nowrap (A-068).
- Wirkung auf die Suche erst nach Freigabe der Indexierung (MA-23 beim Inhaber).

## Livegang 79: A-186 auf main (2026-12-19 17:30 MEZ, Orchestrator)

- main 06078ba8 → a31fb265 per Fast-Forward nach grünen Prüfungen (tsc, ESLint, 8597 Tests, Build, Browser 390/1440);
  Deployment ausgeliefert ab 17:21.
- Abgleich gegen die Grundlinie (244 Seiten + Beispiele): Messwerte gleich (noindex, KI-Satz, Register-IDs, 1075
  Beträge, 404), robots.txt gleich, fünf Nebendomains 308. Neues Stylesheet auf allen Seiten (neue Klassen);
  sichtbarer Text ändert sich nur auf den Motivseiten (58 indexierbare und `/schluessel-nach-code?code=C214`, dieselbe
  Seite) um die Motive mit Unterschrift.
- Produktion: alle 102 Motive genau einmal sichtbar mit genau einem ImageObject, Sitemap je Seite deckungsgleich;
  ausgelieferter Master mit IPTC trainedAlgorithmicMedia und Alt-Text; keine Laufzeitfehler bei Vercel.

## A-187: Pixelfiguren-Spiel, Eingang und Übergangsblende je Rubrik (2026-12-19 19:30 MEZ, Orchestrator)

- Auftrag des Nutzers: neun Pixelbilder ausschneiden und als Spiel im Designsystem einbauen; Eingangsanimation und
  Seitenwechsel je Rubrik aufwerten; danach live. Nachtrag: keine weiteren Prüfrunden, kreativ neu bauen, weil die
  ersten Wischer billig wirkten.
- Figuren: `pixel-figuren.mjs` liest das Raster der Vorlagen (Magenta = leer), rastet auf eine gemeinsame Palette ein
  und schreibt `src/components/pixel/figuren.ts` (SVG-Pfade je Farbrolle); die Farben kommen aus Tokens (`pixel.css`).
  Keine Bilddatei der Vorlagen wird ausgeliefert.
- Spiel „Schlüsselbrett“ unter `/informationsportal/schluesselarten-erkennen`: fünf Runden, jede Antwort erklärt das
  Erkennungsmerkmal; darunter dieselben Merkmale als Text für Mensch und Bot (R1). Verweise aus Portal, Lexikon, 404
  und Berater-Wissen.
- Seitenwechsel: statt View-Transition-Wischern eine Übergangsblende. Ein Klick auf einen eigenen Link hält die
  Navigation an, die Blende schließt in der Form der Zielrubrik (Tür, Riegel, Schließplan, Scan, Kalender, Buch …),
  zeigt deren Handwerk als Strichzeichnung mit Passermarken, den Rubriknamen in Maskentypografie und die orange
  Schlüsselprofil-Kante, dann `router.push`, dann öffnet sie über der neuen Seite. Eigene Klick-Handler (Warenkorb,
  Seitenzahlen) behalten den Klick; Zurück, Vor, neue Tabs und Bewegung „aus“ bleiben ohne Blende. Meide-Liste in
  DESIGN.md ergänzt.
- Prüfungen: tsc 0, ESLint 0 (ein setState im Effekt des Spiels behoben), volle Testreihe grün (vier Befunde behoben:
  Fragezeichen im Kacheltext, Canonical als Literal, `text-primary` im Eingang nach CSS), Build, Fotos und echter
  Klickdurchlauf bei 390 und 1440 px.

## Livegang 80: A-187 auf main (2026-12-19 19:40 MEZ, Orchestrator)

- main d0bda68f → c89d12e8 per Fast-Forward nach grünen Prüfungen (tsc, ESLint, 8631 Tests, Build 394 Seiten,
  Browser 390/1440); Deployment ausgeliefert ab 19:33.
- Abgleich gegen die Grundlinie (244 Seiten + Beispiele): Messwerte gleich bis auf die neue Seite
  `/informationsportal/schluesselarten-erkennen` (Sitemap 237 → 238, Suchindex), robots.txt gleich, fünf
  Nebendomains 308. Sichtbarer Text gleich auf 239 von 245 Seiten; anders nur Portal, Dokumente, Lexikon, Normen,
  Selbst gemacht (Verweis auf die neue Seite) und die Suche nach „Schlüssel“ (neuer Treffer).
- Produktion: neue Seite 200 mit Canonical und noindex wie alle Seiten; echter Klick mit Blende auf Tür- und
  Schließtechnik und Elektronische Zutrittslösungen bei 1440 px: Blende schließt, Zeichnung und Name, öffnet über der
  neuen Seite, danach entfernt, 0 Seitenfehler. Keine Laufzeitfehler bei Vercel.

## A-188: Arbeitsplan für den Start für Kunden (2026-12-19 20:25 MEZ, Orchestrator)

- Auftrag des Nutzers: Was fehlt bis zum Start, Arbeitsplan für Kollegen, „universell für alle“. Erhebung per
  Workflow (fünf Leser haiku: Go-Live-Akten, Inhaberfragen, Code-Schalter, Dienste lesend, Entscheidungen; Synthese
  und Gegenprüfung opus), Ergebnis als Dokument außerhalb des Repos (kein Internes im öffentlichen Repo).
- Ergebnis: Technik fertig, elf Startblocker, davon neun beim Inhaber oder mit ihm (Rechtsfreigabe, Stripe-Pflicht-
  angaben, Mail-Empfang, Hosting-Tarif, AV-Verträge und LUCID, Entscheidungsliste, Abnahmelauf, Stripe live, Go);
  bei der Entwicklung: Bildquellen der 30 KI-Bilder nach Webvorlage belegen oder tauschen, Einpflegen.
  Ziel Di 22.12. nachmittags, spätestens Mi 23.12. 11 Uhr, sonst ab Mo 28.12.
- Neu belegt am 19.12. (nur lesend): einziger MX-Eintrag der Domain zeigt auf den Empfang von Resend, nicht auf das
  Postfach laut `docs/LIVEGANG.md`; die Webhook-Adresse ohne www antwortet mit 308, darum in `docs/LIVEGANG.md`
  auf www korrigiert. Supabase-Organisation steht auf Pro. Beim Umschalten verschwindet der Entwurfshinweis der
  Rechtsseiten von selbst (`pruefhinweiseZeigen`); Go daher nur mit freigegebener Fassung in der Verwaltung.
- Abnahme- und Zahlungsbedingung für die Agentur steht in keiner Akte; erste Frage an den Inhaber, nicht im Repo.


## A-189: Pixel-Hintergrund im Werkstattregal und in der Kopffläche (2026-12-20 14:29 MEZ, Orchestrator)

- Paket des Nutzers vom 20.12. (Engine, Atlas 512×217, Sprites, Demo), beschriftet für die Schmiede; Zielseite auf
  Nachfrage schluesselmacher24.de. Übernommen nur der Atlas (`_werkstatt/ausbau/bilder/pixel-wand/`); README und
  Manifest nicht (fremder Markenname). Der Atlas trägt genau die zehn Farben der A-187-Palette: `pixel-wand.mjs`
  ordnet jede Farbe ihrer Rolle zu und schreibt 55 Figuren als Lauflängen-Daten (`src/lib/pixel-wand/`,
  11 KB gzip); im Browser werden die Rollen aus den Tokens `--px-*` aufgelöst, Signal ist also das Orange der Seite.
- Ausgelassen: die Uhr (Paketname „24/7“, R9). Das große Vorhängeschloss weicht der animierten Schlossfolge, weil
  die Vorlage zwischen geschlossen und offen die Größe springen ließ.
- Orte statt Vollflächen-Leinwand (die Bänder der Seite sind deckend): das Werkstattregal oben im Fuß jeder Seite
  (Figuren stehen auf der Kante, Zeigernähe hebt sie an) und die freie Fläche neben dem Kopftext auf Übersichtsseiten
  ohne Bild ab 1024 px (Portal, Kundenservice, Kontakt, Branchen, KI-Berater, Ratgeber, Tutorials). Text,
  Brotkrumen und Knöpfe bleiben frei; keine Figuren in Abläufen, Kasse, Rechtstexten. Auf der Fehlerseite verworfen
  (kein Platz). Ohne `pixelwand` rendert der Seitenkopf unverändert.
- Leistung und Ruhe: Laden im Leerlauf nach dem ersten Bild, Pause außer Sicht und im verborgenen Tab, „ruhig“ zeigt
  ein stilles Bild ohne Schleife, Zeiger-Effekte nur bei feinem Zeiger, gedruckt entfällt es.
- Gegenprüfung: drei Prüfer (Engine, Einbau, Regeln) und eine Jury; bestätigt und behoben: Lebenszeit lief in
  absoluter Zeit (nach Pause oder ruhig→an verblassten alle Figuren gemeinsam), Box und gezeichnete Zellen wichen bei
  krummem Zoom ab, Einblenden legte je Pixel ein neues Objekt an, die 1024-px-Grenze galt nur beim Laden, das Regal
  stand auch auf Kasse, Warenkorb, Bestätigungen, Rechtstexten und unter Abläufen (jetzt ausgenommen), toter Datensatz
  des großen Schlosses; außerdem folgt „ruhig“ ohne gespeicherte Wahl jetzt der Systemeinstellung auch nach dem Laden
  (vorbestehend, `src/lib/bewegung.ts`). Widerlegt: Kontakt sei ein Ablauf, Freiflächen würden nicht neu gemessen.
- Prüfungen: tsc 0, ESLint 0, volle Testreihe 8646 grün, Build, Browser 390/1440 (Kopf, Regal, Kasse und Impressum
  ohne Regal, Wechsel ruhig/an, Breitenwechsel, Zoom 125 %).

## Livegang 81: A-189 auf main (2026-12-20 14:40 MEZ, Orchestrator)

- main c89d12e8 → d9110d01 per Fast-Forward nach grünen Prüfungen (tsc, ESLint, 8646 Tests, Build, Browser
  390/1440); Deployment ausgeliefert ab 14:34.
- Abgleich gegen die Grundlinie aus Livegang 80 (245 Seiten + Beispiele): Messwerte ohne Abweichung, Sitemap 238
  Pfade wie vorher, sichtbarer Text gleich auf 246 von 246 Seiten (die Leinwand trägt keinen Text, `aria-hidden`);
  anders sind nur Skript- und Stildateien. robots.txt gleich, fünf Nebendomains 308.
- Produktion im Browser: Kopf malt auf Portal und Kundenservice bei 1440 px, Regal im Fuß bei 1440 und 390 px;
  Kasse, Warenkorb und Impressum ohne Regal, unter dem Anfrage-Ablauf ausgeblendet; Wechsel ruhig→an ohne
  Ausblenden, Breitenwechsel 900→1440→900 startet und beendet die Wand, Zoom 125 % ohne angeschnittene Figuren;
  0 Seitenfehler. Keine Laufzeitfehler bei Vercel.

## A-190: Werkstatt-Spiel statt Pixel-Hintergrund (2026-12-20 18:20 MEZ, Orchestrator)

- Rückmeldung des Nutzers zu A-189: Die Figuren wirkten fehl am Platz und schwebend; gewünscht sind Spielelemente,
  eingebunden mit Symmetrie und goldenem Schnitt. Die Leinwand-Engine (`src/lib/pixel-wand`, `pixel-wand.tsx`,
  `pixel-regal.tsx`) ist entfernt; `pixel-werkstatt.mjs` schreibt aus demselben Atlas neun Figuren als `PixelFigur`
  (`src/components/pixel/werkstatt-figuren.ts`).
- Spiel: Rätselbrett im Kopf von Portal, Ratgeber, Tutorials, Kundenservice, Branchen und KI-Berater (Kontakt ohne,
  dort ist es ein Ablauf-Einstieg). Ein Teil steht auf einem Brett, drei Namen zur Wahl; falsch zeigt den Lexikonsatz
  ohne Namen als Tipp, richtig den Satz mit Link ins Lexikon und legt ein Fundstück ins Werkstattregal im Fuß.
  Sechs Fundstücke öffnen das Werkstattschloss und führen zum Spiel am Schlüsselbrett (A-187). Jede Aussage wörtlich
  aus `content/lexikon.json` (Test). Stand nur im Arbeitsspeicher: Ein Eintrag im Browser müsste in die
  Datenschutztexte, und die ändert nur der Inhaber (G9).
- Maße: Kopfraster 1,618 : 1, Brett ein goldenes Rechteck, Bühne zu Antworten 1,618 : 1, Bord 61,8 % breit,
  Konsolen bei 23,6 %; Regal mit sechs Fächern spiegelbildlich um ein Mittelfach von 32 · φ Zellen. Teil, Bord und
  Konsolen teilen eine ganzzahlige Zellgröße (CSS `round()` mit Container-Einheiten), damit ein Pixelraster bleibt.
- Gegenprüfung: fünf Prüfer (React, CSS, Barrierefreiheit, Inhalt, Reste) und eine Jury. Bestätigt und behoben: Das
  Regalschloss stand beim Finale ein Bild lang offen und sprang dann zurück (Start jetzt im Render), ein zweiter
  Fehlversuch wurde nicht angesagt (die Meldung nennt jetzt die gewählte Antwort), bei 320 px ragten die Knöpfe aus
  dem Brett (Antwortzeile mindestens 44 px plus Abstand), Tests für `PageHeader raetsel` fehlten. Widerlegt: elf
  weitere Befunde, darunter Rückfall ohne Container-Einheiten, Regalbrett zu breit, fehlende Überschrift.
- Versehen: Der Herzschlag-Commit 272e400a hat den vorgemerkten Abbau von A-189 mitgenommen; der Branch baute bis zu
  diesem Commit nicht (main nie betroffen). Herzschlag-Commits laufen seitdem nur mit Pfadangabe.
- Prüfungen: tsc 0, ESLint 0, volle Testreihe, Build, Browser 390/1440 (sechs Köpfe, falsch, richtig, Durchspielen
  6/6 über die Regal-Links, Kasse ohne Regal, kein seitliches Scrollen, 0 Fehler).

## Livegang 82: A-190 auf main (2026-12-20 18:35 MEZ, Orchestrator)

- main d9110d01 → e5a4cf00 per Fast-Forward nach grünen Prüfungen (tsc, ESLint, volle Testreihe, Build, Browser
  390/1440); Deployment ausgeliefert ab 18:24.
- Abgleich gegen die Grundlinie aus Livegang 81 (245 Seiten + Beispiele): Messwerte ohne Abweichung, Sitemap 238
  Pfade wie vorher, robots.txt gleich, fünf Nebendomains 308. Sichtbarer Text anders auf 242 Seiten, Stichprobe
  belegt: nur die Beschriftung der Regalfächer (bisher Leinwand ohne Text) und auf den sechs Übersichtsseiten das
  Rätselbrett; Warenkorb unverändert.
- Produktion im Browser bei 390 und 1440 px: sechs Köpfe mit ganzzahliger Zellgröße, kein seitliches Scrollen,
  Durchspielen 6/6 über die Regal-Links, Werkstattschloss offen, Kasse ohne Regal, 0 Seitenfehler. Keine
  Laufzeitfehler bei Vercel.

## A-191: Werkstatt-Ansicht mit Schlagzahlen (2026-12-20 18:45 MEZ, Orchestrator)

- Wunsch des Nutzers: ein Easter Egg zum Eintauchen, bei dem Codes von oben kommen und danach Gestaltungselemente
  dazukommen, als Premium-Merkmal. Ausdrücklich ohne Nennung und ohne direkte Anlehnung an ein Filmwerk; eine
  eigene Umdeutung, die nicht kritisch ist.
- Entscheidung: kein Zeichenregen (R12, G-13, B-33 „nie Zeichenregen“), sondern ein Motiv aus der Werkstatt.
  Schlagzahlen (Stahlstempel) fallen von oben auf einen Wendeschlüssel-Rohling, jeder Schlag setzt eine Mulde mit
  Funken und schreibt eine Ziffer in den Schließcode, der Schlüssel wendet sich, die Blende schließt sich. Danach
  liegt eine Werkstattzeichnung über der Seite: Zeichenraster, Maßlinie, Lineal mit Fräsfortschritt, Stahlnieten,
  Passmarken, Pixelzeiger. Der erste Entwurf mit fallenden Zeichenspalten wurde von der Jury als R12-Verstoß
  bestätigt und vor dem Commit ersetzt.
- Eingang: offenes Werkstattschloss nach 6/6 oder „sm24“ mit dem Fokus im Regal (kein seitenweites Kürzel, WCAG
  2.1.4). Ausgang: derselbe Schlossknopf oder der Textknopf im Regal; keine schwebende Plakette (Meide-Liste,
  WCAG 2.4.11). Stand nur im Besuch, nichts im Gerät (G9).
- Gegenprüfung: drei Haiku-Prüfer (Code, Gestaltung, Regeln), Opus-Jury je Dimension; 19 Befunde, 10 bestätigt und
  behoben (Zeichenregen, Messing außerhalb der Pixelfiguren, Tests für Ein- und Auftauchen, Layout-Effekt beim
  Seitenwechsel, Kommentar, Größenänderung bricht ab, Fokus nach dem Ausschalten, Raster auf Dialogen und
  Schubladen, Plakette verdeckt Fokus, Kürzel auf der ganzen Seite), 9 widerlegt.
- Der Inhaber kann das Easter Egg ablehnen; es hängt an einem Knopf im Regal und am Attribut `data-werkstatt` und
  lässt sich mit wenigen Zeilen abschalten.
- Prüfungen: tsc 0, ESLint 0, volle Testreihe 8662 grün (die Schriftstufen-Prüfung fand den Überspring-Hinweis
  mit fester Größe; er nutzt jetzt `text-small`), Build, Browser 390/1440 (Kürzel außerhalb des Regals ohne
  Wirkung, Eintauchen, Ausstieg mit Fokus im Regal, keine Blende übrig, kein Querscrollen, 0 Fehler).

## Livegang 83: A-191 auf main (2026-12-20 19:10 MEZ, Orchestrator)

- main e5a4cf00 → e17a2105 per Fast-Forward nach grünen Prüfungen (tsc, ESLint, 8662 Tests, Build, Browser
  390/1440); Deployment ausgeliefert ab 19:03.
- Abgleich gegen die Grundlinie aus Livegang 82 (246 Seiten): sichtbarer Text auf allen 246 Seiten gleich (die
  Werkstatt-Ansicht erscheint erst nach dem Eintauchen), anders sind nur Stil- und Skriptdateien; Messwerte ohne
  Abweichung, robots.txt gleich, fünf Nebendomains 308.
- Produktion im Browser bei 390 und 1440 px: „sm24“ außerhalb des Regals ohne Wirkung, im Regal Eintauchen mit
  Schlagzahlen bis zur Werkstatt-Ansicht, Ausstieg mit Fokus im Regal, keine Blende übrig, kein seitliches Scrollen;
  Durchspielen 6/6 weiter grün, Kasse ohne Regal, 0 Seitenfehler. Keine Laufzeitfehler bei Vercel.

## A-192: Voller Betrieb, Schaufenster aus (2026-12-20 22:15 MEZ, Orchestrator)

- Anweisung des Nutzers: „schalte alles live“. Auf Rückfrage mit den Folgen (Bestellungen, Zahlungen, Mails,
  Suchmaschinen, Rechtstexte ohne Entwurfs-Hinweis vor der anwaltlichen Prüfung, fehlende Stripe-Pflichtangaben MA-93,
  bisher Sache des Inhabers nach MA-23) hat er „Voller Betrieb jetzt“ gewählt. Das ist die ausdrückliche Freigabe für
  G9 und R10 an dieser Stelle.
- Umsetzung: nur `scripts/schaufenster.json` auf `"aktiv": false`. An Vercel, Supabase, Stripe, Resend, Domain und DNS
  ändert sich nichts (G3): Die Variablen für Datenbank, Ablage, Backend, Mail, Zahlung, Adresse und Cron stehen in
  Production (Namen gelesen, keine Werte). `SM24_INDEXIERUNG` ist nicht gesetzt, die Produktion schaltet die
  Aufnahme unter schluesselmacher24.de damit selbst frei.
- Nicht prüfbar aus der Sitzung: ob Stripe mit Test- oder Live-Schlüssel läuft und ob das Konto Zahlungen annimmt (die
  Stripe-Anbindung der Sitzung braucht eine neue Anmeldung). Keine Testbestellung, keine Formularsendung (G5); die
  Abnahme mit Testkarte nach `docs/LIVEGANG.md` Abschnitt 6 bleibt beim Nutzer oder Inhaber.
- Rückweg: `"aktiv": true` und neu bauen (oder `SM24_SCHAUFENSTER=1` in Vercel); `SM24_INDEXIERUNG=aus` ist die
  Notbremse nur für Suchmaschinen.

## Livegang 84: Akten auf main (2026-12-20 21:50 MEZ, Orchestrator)

- main e17a2105 → dfbeb0a8 per Fast-Forward (nur Akten und Herzschlag, kein Code).
- Abgleich gegen Livegang 83 (246 Seiten): HTTP, Vergleich und Tiefenvergleich ohne Fehler, 226 Seiten bytegleich,
  sichtbarer Text auf allen 246 gleich, Messwerte ohne Abweichung, robots.txt gleich, fünf Nebendomains 308. Keine
  Laufzeitfehler bei Vercel.

## Livegang 85: A-192 voller Betrieb auf main (2026-12-20 22:22 MEZ, Orchestrator)

- main dfea22b4 → ffa3590c per Fast-Forward nach grünen Prüfungen (tsc 0, ESLint 0, 501 Testdateien mit 8662
  bestandenen Tests, Build). Der Produktions-Build lief ohne Schaufenster durch die volle Pflichtprüfung mit
  Migrationen und Seed; Deployment ausgeliefert ab 22:16.
- Abgleich gegen Livegang 84 (246 Seiten, Sitemap 238 Pfade): sichtbarer Text auf 243 Seiten gleich. Anders sind
  genau die erwarteten drei: `/kasse` und `/warenkorb` ohne den Hinweis „noch nicht freigeschaltet“,
  `/rechtliches/versand-und-zahlung` ohne den Entwurfs-Hinweis für die Redaktion. Die Messwerte weichen nur bei
  den Robots-Angaben ab: Meta-Robots auf 240 Seiten von „noindex, nofollow“ auf „index, follow, …“, X-Robots-Tag auf
  246 Seiten entfallen. robots.txt nennt jetzt die Sitemap, die Sperren für /admin, /api/, /kasse, /warenkorb und
  /bestellung bleiben. Nebendomains 308.
- Gewollt weiter auf noindex: Kasse, Warenkorb, Suche, Rechtsseiten („noindex, follow“ im Code), 404-Seiten. Bei
  404 steht neben dem noindex von Next auch die Angabe des Root-Layouts; maßgeblich ist der Status 404, daher keine
  Änderung.
- Produktion im Browser bei 390 und 1440 px (Start, Warenkorb, Kasse, Autoschlüssel-Anfrage, Service-Anfrage,
  Schlüssel nach Code, Datenschutz): 14 Ansichten, Status 200, kein seitliches Scrollen, 0 Konsolenfehler. Keine
  Laufzeitfehler bei Vercel. Nichts abgesendet, nichts bezahlt (G5).

## A-193: Updates nach Wahl des Nutzers (2026-12-20 22:25 MEZ, Orchestrator)

- Auswahl des Nutzers auf Rückfrage: pdfkit 0.21 (nur bei gleichem PDF-Ergebnis) und GitHub Actions v7.
- **pdfkit 0.21.0: nicht übernommen.** Vergleich vorher/nachher über alle 53 PDFs der Testreihe (Vorgangsblätter,
  Schließplan, Begleitschein, Partnervertrag, Anleitungen, Prüflisten), Text per pdftotext und Bild per pdftoppm:
  19 weichen ab. Überschriften brechen früher um (etwa vor dem letzten Wort, obwohl Platz ist), Tabellenzellen in
  den Prüflisten brechen anders. Vermutlich Folge von fontkit 3 oder des neuen Zeilenumbruchs; nicht weiter
  untersucht. pdfkit bleibt 0.20.2, der Zweig von Dependabot bleibt offen.
- **actions/checkout und actions/setup-node v4 → v7 (nur `.github/workflows/ci.yml`).** Denkprotokoll nach G7, da
  Sprung über drei Hauptversionen:
  - Wirkung nur auf die automatische Prüfung bei GitHub, nicht auf Website, Build bei Vercel oder Laufzeit.
  - Versionshinweise v5 bis v7 gelesen: Laufzeit der Aktionen Node 24 (ab Runner v2.327.1, bei `ubuntu-latest`
    gegeben); setup-node cacht npm seit v5 von selbst, `cache: npm` bleibt gültig; checkout v7 sperrt nur
    Fork-Checkouts bei `pull_request_target` und `workflow_run`, die dieser Ablauf nicht nutzt.
  - Eingaben unverändert (`node-version: 26`, `cache: npm`). Rückweg: die zwei Zeilen auf @v4.
  - Die Zweige von Dependabot werden nicht gemergt (keine gemeinsame Basis mit main); die Zeilen sind auf main neu
    gesetzt.
- Belegt wird der Wechsel mit dem CI-Lauf auf main nach dem Fast-Forward.

## Livegang 86: A-193 auf main (2026-12-20 22:39 MEZ, Orchestrator)

- main ffa3590c → b57b6e06 per Fast-Forward (CI-Datei und Akten, kein Code der Website).
- CI-Lauf auf main mit actions/checkout@v7 und setup-node@v7: „Typprüfung, Lint, Tests, Build“ erfolgreich
  (21:23–21:30 UTC), keine Warnungen. Damit ist der Wechsel aus A-193 belegt.
- Abgleich gegen Livegang 85: 223 Seiten bytegleich, sichtbarer Text auf allen 246 gleich, Messwerte ohne
  Abweichung, robots.txt gleich, Nebendomains 308. Keine Laufzeitfehler bei Vercel.

## Stripe-Schlüssel nach A-192 geprüft, soweit ohne Stripe möglich (2026-12-20 22:43 MEZ, Orchestrator)

- Auftrag des Nutzers: Schlüssel prüfen. Die Stripe-Anbindung der Sitzung wurde erneut abgewiesen; Test- oder
  Live-Schlüssel ist deshalb nicht feststellbar. Werte habe ich nicht gelesen (G4).
- Vercel (nur Metadaten): `PAYMENT_API_KEY` und `PAYMENT_WEBHOOK_SECRET` sind als „sensitive“ gespeichert (über
  die Schnittstelle nicht entschlüsselbar), nur für Production, zuletzt geändert am 05.12.2026 um 18:29 und 18:23.
  Seitdem wurde nichts mehr geändert, auch nicht nach MA-93.
- Seite: Der Webhook-Eingang unter www antwortet auf eine unsignierte leere Anfrage mit 400. Die Zahlung ist also
  eingerichtet, denn ohne Einrichtung käme 503. Ohne www kommt 308. Der Endpunkt in Stripe muss darum auf www
  zeigen, sonst kommen die Ereignisse nicht an.
- Offen für die Prüfung in Stripe, sobald eine Verbindung besteht oder der Inhaber nachsieht: Modus des Schlüssels,
  Kontostatus (MA-93), Webhook-Endpunkt im passenden Modus mit www-Adresse, den sechs Ereignissen und
  derselben API-Version.

## Stripe-Prüfung mit Verbindung (2026-12-21 06:00 MEZ, Orchestrator, nur lesend)

- Erreichbar ist ein Konto, nur im Live-Modus („MS Schluesseldienst“, Deutschland, EUR). Den Testmodus gibt die
  Verbindung nicht frei.
- Live-Konto nicht freigeschaltet: Zahlungen und Auszahlungen aus, Angaben nicht eingereicht, Grund
  „requirements.past_due“. 18 Angaben überfällig: Branche, Produktbeschreibung, Support-Telefon, Website, Rechtsform,
  Bankkonto, Name, Anschrift, Geburtsdatum, Mail und Telefon der vertretenden Person, Annahme der Nutzungsbedingungen.
  Alle Zahlarten inaktiv. Stand wie MA-93 am 13.12.
- Live-Modus ohne Webhook-Endpunkt, ohne Checkout-Sitzungen und ohne Ereignisse.
- Folgerung: Das Webhook-Geheimnis in Vercel (05.12.) gehört nicht zu einem Live-Endpunkt dieses Kontos. Es stammt
  aus dem Testmodus oder aus einem anderen Konto, ebenso nach `docs/LIVEGANG.md` §7 wahrscheinlich der API-Schlüssel.
  Beweisen lässt sich das nur im Dashboard oder mit einer Kasse bis Stripe, die ich nicht auslöse (G5).
- Folge im vollen Betrieb: Mit Testschlüssel zeigt die Kasse eine Stripe-Testseite. Echte Karten werden abgelehnt;
  mit Testkarten entstehen Vorgänge, die „bezahlt“ heißen, ohne dass Geld fließt. Mit einem Live-Schlüssel dieses
  Kontos scheitert die Zahlung, solange MA-93 offen ist.
- Entscheidung des Nutzers am 21.12. um 06:06: „Voller Betrieb bleibt, der Inhaber richtet Stripe ein.“ Das Schaufenster
  bleibt aus. Bis zur Freischaltung in Stripe, zum Live-Webhook mit www-Adresse, zu den Live-Schlüsseln in Vercel und
  zur Probezahlung (LIVEGANG §7) ist die Online-Zahlung nicht nutzbar. Anfragen, Termine, Widerruf und Uploads laufen
  ohne Stripe.

## Livegang 87: Akten auf main (2026-12-21 06:16 MEZ, Orchestrator)

- Auf Anweisung des Nutzers („stell einfach alles was du hast live“) main b57b6e06 → ab2d4be5 per Fast-Forward. Nur
  Akten (Stripe-Befunde, Entscheidung voller Betrieb, Herzschlag), kein Code; CI auf main grün.
- Abgleich gegen Livegang 86: 222 Seiten bytegleich, sichtbarer Text auf allen 246 gleich, Messwerte ohne
  Abweichung, Sitemap 238 Pfade, robots.txt gleich, Nebendomains 308. Keine Laufzeitfehler bei Vercel (12 h).
- Nicht auf main und ohne Freigabe des Inhabers nicht vorgesehen: Supabase-Sicherung, Social-Bilder, Logo-Entwurf.
  Verworfen: pdfkit 0.21 (A-193), graphql 17 (Payload verlangt 16).

## A-194: Übernahme aus ceoswoods und K-Aqua, Welle Ü1 (2026-12-21, Orchestrator)

- Auftrag des Nutzers vom 21.12., 05:23 („sämtliche Designelemente übernehmen und uminterpretieren …“) bezieht sich
  auf Schlüsselmacher24; die Sitzung hatte ihn zuerst auf ceoswoods bezogen und das am 21.12. richtiggestellt.
- Bestand: 479 Elemente aus beiden Projekten, gelesen und bewertet; nur lokal in `daten/a194` (beschreibt fremde
  Projekte). Übernommen werden Muster, nie Texte, Bilder oder Identität (R11).
- Ü1 umgesetzt: Fräs-Szene, Fuß-Wortmarke, Maßleiste, Kachel-Dämpfung, Hinweispunkte, Detail-Lupe (B-37 bis B-42).
- Abwägungen: Die Maßleiste steht nur über der ersten Überschrift, weil die Profillinie (B-02) zwischen den
  Abschnitten bleibt; zwei Trenner übereinander und dieselbe Einblendung auf jedem Abschnitt wären laut Meide-Liste
  falsch. Die Kachel-Dämpfung senkt nur Bilder (Text sonst unter AA). Die Hinweispunkte sitzen auf der bestehenden
  Figur K-01 statt auf einer zweiten Zeichnung. Die Fräs-Szene ist eine bewusste Ausnahme zur Referenz-Regel „keine
  ganzen Bildschirmhöhen“: 40vh je Schritt.
- Die Wächterprüfung „Ablauf aus den Rubrikdaten“ (`src/lib/wege/ablauf.test.tsx`) kennt jetzt auch die Fräs-Szene.
  Ein neuer Fall belegt, dass sie jeden Schritt der Daten in Reihenfolge und mit `data-ablauf` zeigt; gelockert ist
  nichts.
- Nicht übernommen (Gründe im Bericht): Uhr mit Ort (R9), Glas, Scroll-Kapern, Plaketten und Kennzahlen (R4/R5),
  Preis-Stufen (G9), zweiter Eingang, Zähler 01/02/03.


## Livegang 88: A-194 Welle Ü1 auf main (2026-12-21 18:56 MEZ, Orchestrator)

- Nach grünen Prüfungen (tsc 0, ESLint ohne Warnung, 8764 Tests in 511 Dateien, Build, Browser 14 Ansichten bei 390
  und 1440 px ohne Mangel, Bedienproben) main 2aa2c4de → a1d34cb0 per Fast-Forward; Deployment ab 18:58 ausgeliefert.
- Produktion: 245 Seiten (Sitemap 238 + 7) mit Status 200, Startskript und Satz zu KI-Symbolbildern auf allen,
  Beispiele 404, robots.txt mit Sitemap, fünf Nebendomains 308 auf www. Browser auf zehn Pfaden bei 390 und 1440 px
  ohne Überlauf und ohne Konsolenfehler. Bedienproben: Kacheln dämpfen die Nachbarbilder (0,55), Hinweispunkte öffnen
  beim ersten Klick, schließen mit Escape und beim zweiten Klick, Tab öffnet den nächsten Punkt; Fräs-Szene da;
  Maßleiste 16 px über der Überschrift; Fuß-Wortmarke auf 245 Seiten, Maßleiste auf 40. Keine Laufzeitfehler bei
  Vercel (1 h).
- Ohne Grundlinie vor dem Push: Ein Bytevergleich gegen Livegang 87 fehlt deshalb; bei Codeänderungen wäre er ohnehin
  verschieden. Künftig die Grundlinie vor dem Fast-Forward ziehen (LIESMICH Schritt 1).
- Die Detail-Lupe (B-42) erscheint in der Produktion noch nirgends: kein Artikel hat ein hochgeladenes Produktfoto.


## A-194 Welle Ü2: Bühnen in Ruhe laden, Dauerschleifen mit Pause, Registertest (2026-12-21, Orchestrator)

- Bestandsaufnahme: Die Bandbühne lud schon beim Aufbau der Seite; Ring, Schweben, Lichtpunkte und Oszilloskop liefen
  endlos ohne Pause, entgegen der eigenen Regel in K-007; vier Fremdkennungen, zwölf Registerzeilen ohne Fundstelle,
  und das genannte Prüfwerkzeug enthielt den Abgleich nicht.
- Entscheidung: Ein Ruhe-Helfer (`useRuheBereit`) lädt beide Bühnen erst nahe am Bild und im Leerlauf, bei „Daten
  sparen“ nie. Jede Dauerschleife hängt an `useDauerschleife` und hat ihren Pause-Knopf (dunkle Variante nur mit
  Tokens). Ein Vitest-Abgleich hält Register und Code künftig gleich; KERN 2.10 mit B-43 bis B-49.
- Gegenprüfung (opus): Bühnen ohne Muss-Befund. Eingearbeitet: Zeiger-Parallaxe und Fadenkreuz hören an der section
  (vorher wirkungslos über dem Text), Iris-Blende als B-49, alte Kennungen in Kommentaren, toter Export.
- content-visibility verworfen: Im Lexikon verschob es die Sprungziele (Direktaufruf mit weichem Scrollen,
  Buchstabenleiste) um Hunderte bis Tausende Pixel, auch mit korrigierten Höhen; bei den Marken brachte es rund 3 % und
  schnitt den Fokusring ab. Beides steht jetzt auf der Meide-Liste. Das Lexikon kommt in Ü3 nur mit Ankerkorrektur
  wieder auf den Tisch.
- Offen für Ü3: Vollabgleich aller Keyframes mit dem Register; Titelmaske, Bildkarten-Auftritt und Trennlinien-Blitz
  haben noch keine eigene Zeile.


## Livegang 89: A-194 Welle Ü2 auf main (2026-12-21 20:04 MEZ, Orchestrator)

- Nach grünen Prüfungen (tsc 0, ESLint ohne Warnung, 8798 Tests in 518 Dateien, Build, Browser 14 Ansichten bei 390
  und 1440 px ohne Mangel, Pause-Probe) main a1d34cb0 → 2db8b5a4 per Fast-Forward; Deployment ab 20:08 ausgeliefert.
  Grundlinie diesmal vor dem Push gezogen.
- Produktion gegen die Grundlinie: 245 Seiten Status 200, Text auf allen Seiten gleich, Messwerte ohne Abweichung,
  nur Chunk- und CSS-Namen neu; robots.txt gleich, Beispiele 404, fünf Nebendomains 308 auf www.
- Browser gegen die Produktion auf sieben Pfaden bei 390 und 1440 px ohne Überlauf und Konsolenfehler. Pause-Probe:
  Kopfbild B-48 und Band B-44 schalten an → aus, Animation pausiert; Fadenkreuz folgt; Parallaxe über dem Text
  wie lokal (−3,5 px, rechts +10,3 px). CI für 2db8b5a4 grün; keine Laufzeitfehler bei Vercel (1 h).


## A-194 Welle Ü3: Prüftore aus ceoswoods und K-Aqua (2026-12-21, Orchestrator)

- Gebaut: JS-Budget je Route und Vorab-Kollision (beide auch in CI), Sichtprüfung, Rundgang über alle Seitenvorlagen,
  Onpage streng, Bewegungswächter zu K-007, Vollabgleich der Keyframes mit dem Register (KERN 2.11, B-50 bis B-76),
  gebündelt in `werkzeuge/tore.sh a|b`. Übersicht: `berichte/A-194-UEBERNAHME.md`.
- Vier Runden mit Gegenprüfung. Die dritte fand noch drei Muss-Befunde, die vierte keinen mehr: Das Budget-Tor hätte
  CI wegen der zlib-Versionsnummer dauerhaft rot gemacht (jetzt zählt das Ergebnis der Kompression, nicht die Nummer),
  die Sichtprüfung übersah nach einer Ausnahme abgeschnittenen Text, der Wächter erkannte den alten Fehler der
  Mengenwalze nicht (jetzt Erlaubnisliste, und jeder nicht lesbare Aufruf braucht einen begründeten Eintrag).
- 404-Seiten: Next 16 liefert nach `notFound()` eine leere Hülle und baut die Seite erst im Browser. Geprüft und
  verworfen: `global-not-found`, Serverkomponente allein, `loading`, `dynamicParams=false`, Proxy mit Routenliste (Soft-404,
  Betreiberseiten oder Pflegelast). Umgesetzt ist die Folge: `html, body { transition-property: none; }` (CLS gedrosselt
  0,189 → 0,002) und eigene Metadaten (Titel, noindex) in `not-found.tsx` und `[...unbekannt]`.
- Ladeweg-Ratsche misst blockierende Bytes statt Zeiten: Zeiten schwankten am unveränderten Build um das Vierfache.
- Bildrate ist hier und in CI nicht bewertbar (Software-Zeichnung); das Werkzeug sagt das und wertet nicht.
- Der Eingangsvorhang (B-54) dauert 2,05 s statt höchstens 1,6 s: bewusste Ausnahme aus A-187c, jederzeit abbrechbar.
- `/auftrag-bestaetigen/[id]` antwortet für unbekannte Vorgänge absichtlich mit 200 und noindex (Vorgangsnummern
  sollen sich nicht durchprobieren lassen); einziger Einzeleintrag im Rundgang.
- Pflege: Steigt das JavaScript einer Route begründet, dann `gate:budget -- --anstieg-erlauben "<Grund>"`. `--neu-messen`
  geht nur, wenn sich die Kompression selbst geändert hat. Schreiben mit `sicher.sh --als-root`, die Datei gehört root.
- Folgepakete: Schwebeknöpfe überdecken bei 1024 px Verweise der Seitenspalte auf 16 von 92 geprüften Seiten; ungenutzter
  Code hinter B-31, B-32 und `NumberRoll`; Name `sm24-vorhang` doppelt vergeben; 48 Seitentitel über der
  Anzeigebreite; Strukturdaten-Name auf /abus-magtec ohne sichtbares Gegenstück.
- Prüfungen vor dem Commit (`tore.sh b --db`, frischer Bau): tsc 0, ESLint ohne Warnung, 8908 Unit- und 251
  Datenbanktests, Build, JS-Budget 114 Routen, Kollision 378 Adressen, 26 Ansichten bei 390 und 1440 px ohne Mangel,
  Rundgang 224 Seiten ohne Befund (größter CLS 0,008), Onpage 238 Seiten ohne strengen Befund. Probebau unter Node 26
  wie in CI: Build und beide Tore grün.


## Livegang 90: A-194 Welle Ü3 auf main (2026-12-21 23:53 MEZ, Orchestrator)

- Nach grüner Stufe B (`tore.sh b --db`) und Probebau wie in CI main 2db8b5a4 → d1d3c386 per Fast-Forward; ausgeliefert
  ab 23:57. Grundlinie vor dem Push gezogen.
- Produktion gegen die Grundlinie: lauf.sh ohne Abweichung außer der gewollten (404-Seite: robots jetzt „noindex, follow“
  statt „index, follow“); robots.txt gleich, fünf Nebendomains 308 auf www.
- Browser gegen die Produktion: 14 Ansichten bei 390 und 1440 px ohne Mangel. Vier 404-Adressen: Status 404, eigener
  Titel, CLS gedrosselt 0,0016. Mengenfeld: nur die Ziffer rollt, Fokus auch im Kontrastmodus sichtbar.
- CI für d1d3c386 grün, erstmals mit JS-Budget und Vorab-Kollision; keine Laufzeitfehler bei Vercel (1 h). Ein
  Dependabot-Lauf brach beim Klonen ab (Dienst von GitHub, nicht unser Stand).
- Neu als Folgepaket gemessen: Von 1024 bis 1366 px Breite liegen die Schwebeknöpfe zeitweise auf Links, beim BKS PZ 88
  bis 1280 px auch auf „In den Warenkorb“; ab 1440 px ist alles frei.
- Seit 23:56 läuft das Meeting-Paket des Nutzers (M-2112) auf `claude/meeting-paket-2026-12-21`, ohne Livegang.


## Livegang 91: Meeting-Paket M-2112 auf main (2026-12-22 06:34 MEZ, Orchestrator)

- Auftrag des Nutzers vom 22.12., 06:15: „Stell alles live.“ Damit ist auch die Stoppliste aus dem Meeting-Ordner freigegeben;
  was der Nutzer dazu offenließ, entscheidet `_werkstatt/meeting-2026-12-21/ENTSCHEIDUNGEN-UMSETZUNG.md` (E-01 bis E-20).
- Vor dem Push: Datenbank-Update vom Live-Stand auf den neuen Stand an einer lokalen Datenbank geprobt (Migration und Seed ohne
  Fehler), tsc 0, 9.872 Tests grün; ein Bildtest lief unter paralleler Last in die Zeitgrenze und ist einzeln dreimal grün.
  Die große Prüfung lief in der Nacht auf demselben Code.
- main d1d3c386 → 7803c0c6 per Fast-Forward, ausgeliefert ab 06:39. Produktionsdatenbank danach: 40 Migrationen,
  Zusatzschlüssel BKS PZ 88 7,90 €, Schlüsselprofil auf Werksprofil, beide Vorgänge unverändert.
- Produktion gegen die Grundlinie: 241 Seiten Status 200, Sitemap 234 statt 238 Adressen (gewollt: Fluchttür-Elektrik und
  Panikserien zusammengelegt), robots.txt gleich, fünf Nebendomains 308 auf www, alte Adressen 308 auf die neuen.
- Browser gegen die Produktion: neun Seiten bei 390 und 1440 px ohne Konsolenfehler und ohne seitliches Scrollen. CI grün,
  keine Laufzeitfehler.
- Danach beginnt M-2112b: die offenen Punkte so weit wie möglich umsetzen (E-01 bis E-20), dann Livegang 92.

## Livegang 92: offene Punkte aus dem Meeting (M-2112b) auf main (2026-12-22 09:58 MEZ, Orchestrator)

- Auftrag des Nutzers vom 22.12., 06:15: alle offenen Punkte so weit wie möglich umsetzen und live stellen. Umgesetzt sind E-01
  bis E-20 aus `_werkstatt/meeting-2026-12-21/ENTSCHEIDUNGEN-UMSETZUNG.md`; was nur der Inhaber liefern kann, steht in
  `OFFEN-FUER-INHABER.md` dort.
- Vor dem Push: Prüftor Stufe b auf c23612ee grün bis auf zwei Befunde. (1) JS-Budget: Der Nachweis-Upload der Bestellansicht lädt
  jetzt nur bei Bedarf (30 KB weniger); der Rest sind neue Bilder und gewollte Funktionen, Grundlinie mit Begründung angehoben.
  (2) Rundgang: `/konto/vorgang/[nummer]` antwortet ohne Anmeldung absichtlich gleich, Ausnahme mit Beleg. Danach auf 7bafb83a
  Build mit Datenbank, Budget, Rundgang (230 Seiten, 0 Fehler), ESLint und die betroffenen Tests grün.
- main 7803c0c6 → 7bafb83a per Fast-Forward, ausgeliefert ab 10:02. Bauprotokoll: beide neuen Migrationen angewandt, Seed ohne
  Fehler (Versandarten mit DHL, Höchstzahl 30 auf 20, 1 Kategorie, 5 Rubriken, 1 Seite). Die Produktionsdatenbank selbst ist
  diesmal nicht abgefragt.
- Produktion gegen die Grundlinie: 241 Seiten Status 200, Sitemap unverändert 234 Adressen, robots.txt zusätzlich mit
  „Disallow: /konto“, fünf Nebendomains 308 auf www. Der sichtbare Text unterscheidet sich nur wie im Paket vorgesehen.
- Browser gegen die Produktion: 22 Seiten bei 390 und 1440 px ohne Konsolenfehler und ohne seitliches Scrollen, `/konto` mit
  noindex, no-store und Referrer `strict-origin`. CI grün, keine Laufzeitfehler.
- Folge aus E-08: Solange in Vercel nur ein Stripe-Testschlüssel steht, bietet die Seite keine Online-Zahlung an; Bestellungen
  laufen über Rechnung oder Zahlung vor Ort. Mit dem Live-Schlüssel erscheint sie von selbst.
- Am Commit steht bei GitHub ein roter Vercel-Eintrag: Er gehört zum zweiten Vercel-Projekt am selben Repository, wie schon bei
  Livegang 91, und betrifft die Domain nicht. Lösen kann das nur der Inhaber (steht in `docs/FORTSCHRITT.md`).
- Folgepunkt: Bildverzeichnis `src/bilder/register.ts` aus dem Browserpaket der Artikel- und Codeseiten holen (erledigt mit Livegang 93).

## Livegang 93: Bildverzeichnis bleibt auf dem Server (M-2112c) auf main (2026-12-22 11:46 MEZ, Orchestrator)

- Folgepunkt aus Livegang 92. Das Verzeichnis aller Bilder lief bisher in Shop, Artikelseiten, Schlüssel nach Code und Warenkorb
  mit in den Browser. Jetzt schlägt der Server die Bilder nach und reicht nur die benötigten Angaben weiter
  (`src/components/ui/bild-ansicht.tsx`). Das spart je Seite 34 bis 41 KB Skript (gzip, netto nach dem Zuwachs im HTML).
- Eine unabhängige Gegenprüfung fand keinen sichtbaren Fehler, aber vier Lücken in der Absicherung; alle vier sind geschlossen
  (Bild-ID im Platzhalter, Test der echten Warenkorbseite mit Gegenprobe, Grenztest folgt Weiterexporten, toter Code entfernt).
- Vor dem Push: Typen, ESLint und Tests grün, Datenbanktests 299 grün, Bau mit und ohne Datenbank, Rundgang 230 Seiten ohne
  Fehler, Onpage streng ohne Befund, Bildstellen auf 8 Seiten bei 390 und 1440 px gleich wie vorher.
- main 7bafb83a → c70268ee per Fast-Forward, ausgeliefert ab 11:50. Produktion: 241 Seiten Status 200, sichtbarer Text auf allen
  Seiten unverändert, Sitemap und robots.txt gleich, fünf Nebendomains 308 auf www, 28 Browseransichten ohne Mangel, CI grün,
  keine Laufzeitfehler.
- `funktionsliste.mjs` (F-01 bis F-19) nach dem Meeting-Paket nachgeholt: zuerst 16 von 19. Die drei Abweichungen waren veraltete
  Erwartungen des Werkzeugs (Maß ist jetzt Pflicht ohne Vorgabe, Knopf „Fertig, weiter …“, Satz „Ihr Warenkorb ist leer“ zusätzlich
  als Ansage). Werkzeug nachgezogen, ohne eine Prüfung zu lockern; danach 19 von 19, auch nur mit der Tastatur.

## A-195 Filmpaket: 20 Reels und Launch-Trailer (2026-12-26, Orchestrator)
- Auftrag des Nutzers: 20 Reels und ein großer Trailer mit Sprecherstimme, fertig zum Hochladen durch den Inhaber.
- Geliefert: 20 Reels (1080 × 1920, 20 bis 25 s), Trailer hochkant und quer (53 s), Teaser (14 s), 23 Titelbilder, Beitragstexte.
  Die Dateien gingen direkt an den Nutzer; im Repo liegen nur die Quelltexte unter `_werkstatt/film/`.
- Stimme: sechs Katalogstimmen aus dem Repo `sprache-und-wort`, dort nur gelesen. Jeder der 126 Sätze automatisch gegen das Drehbuch
  geprüft, drei neu aufgenommen.
- Inhalt: nur belegte Aussagen der Website, keine Preise, keine Kundenstimmen. Kennzeichnung „Stimme, Bilder und 3D
  computergeneriert“ im Schlussbild und in den Dateiangaben (R7).
- Nicht veröffentlicht: Hochladen und KI-Hinweis der Plattformen liegen beim Inhaber. Ton nur gemessen, nicht von einem Menschen
  gegengehört.
- Beim Push übernommen: Commit 4a56588b, der die Vercel-Deploys sperrt (`vercel.json`).

## A-196 Benachrichtigungen des Betriebs zusätzlich an ein zweites Postfach (2026-12-27 17:03 MEZ, Orchestrator)
- Anlass: Prüfung der Live-Seite vor dem Kundentermin. Mails an info@schluesselmacher24.de landen im Empfang von Resend (MX-Eintrag),
  dort liest sie niemand. Benachrichtigungen über neue Anfragen kamen beim Betrieb deshalb nicht an; die Vorgänge selbst sind gespeichert.
- Mit Freigabe des Nutzers: `MAIL_TEAM_ADDRESS` in Vercel (nur Produktion) um ein zweites Postfach des Betriebs ergänzt, die bisherige
  Adresse bleibt. Es liegt außerhalb der eigenen Domain; die Livegang-Prüfung meldet das als Hinweis (FA-24). Überbrückung, bis das
  Postfach info@ eingerichtet ist (MA-32), danach zurückstellen.
- Derselbe Stand c70268ee neu gebaut (dpl_F7wvMe8muyAQiH4YaX71HzjC96PW), ausgeliefert ab 17:03. Vorher 19 von 19 Kundenwegen live
  bestanden (F-08 von Hand, weil das Werkzeug die Abfrage gegen die Produktion abfängt), 16 Browseransichten ohne Mangel. Danach:
  234 Seiten und 353 weitere interne Links Status 200, F-01, F-02, F-04, F-06 und F-08 bestanden, keine Laufzeitfehler.
- Nicht geprüft: Zustellung an das zweite Postfach; der Beleg ist die nächste echte Anfrage oder eine Testanfrage des Nutzers.

## A-197 Schau: Startseite und Rubrikseiten mit eigenen Studioaufnahmen (2026-12-27, Orchestrator)
- Auftrag des Nutzers: Gestaltung deutlich aufwerten, zügig und ohne Vergleichsentwürfe; Goldener Schnitt, Symmetrie, nichts
  verdeckt, genug Abstand, fotorealistisch statt nach KI aussehend, Punkte aus der Besprechung vom 21.12. unangetastet.
- Richtung: „das eine Ding“. Jeder Bildschirm trägt ein Plakat und ein echtes Stück aus der Werkstatt, das man bewegen kann.
  Startseite: Schlüsselbrett (sechs Wege an Haken), Schloss im Schnitt, zerlegter Autoschlüssel, Türen, Fräs-Werkbank; die
  Leistungen als großes Verzeichnis. Rubrikseiten: je eine Bühne dazu, der Bestand bleibt (REQ-65).
- Bilder: eigene 3D-Modelle, Licht aus einer gemeinfreien Studioaufnahme, Werkstoffe aus gemeinfreien Scans (CC0), gerechnet mit
  Blender in der Werkstatt `_werkstatt/film/szenen3d`. Kein Bildgenerator, keine fremden Fotos, keine Herstellerzeichen (R11, R12).
  Kennzeichnung „Symbolbild“ unter jeder Bühne (E-19).
- Technik: vorgerechnete Einzelbilder auf einer Leinwand statt 3D-Bibliothek im Browser. Grund: keine neue Laufzeitbibliothek (G7),
  gleiche Bildqualität auf jedem Gerät, Laden erst kurz vor dem Abschnitt, Standbild ohne Bewegung und ohne JavaScript.
- Memo gewahrt: „Leistungen und Produkte“ vor „Direkt bestellen“ (REQ-01), Schließanlagen-Seite weiter mit einem Hauptknopf und dem
  Musterplan zuerst (REQ-36, REQ-38), Bild zur Fundstelle und Briefkasten-Hinweis unverändert (REQ-20, REQ-21).
- Dunkle Seitenköpfe: Ab 768 px liegt das Bild hinter dem Text und lässt die linke Hälfte frei. Am Telefon lief der Text über das
  Motiv; dort steht das Bild jetzt als eigener Streifen darunter. `/sicherheitstechnik` und `/service-und-termin` hatten leere
  Köpfe und bekommen eigene Studiobilder (DE-H6 Querriegelschloss, DE-H7 Tischglocke), am Bild steht „Symbolbild“.
- Schwebeknöpfe treten unter 1024 px zurück, solange eine Bühne den Bildschirm füllt (E-18) und solange einer von ihnen auf
  einem Knopf der Seite läge (`data-schwebe-weicht`); vorher lagen sie beim Hochscrollen auf „Zusammenstellen“ und „Anfragen“.
- „Direkt bestellen“: Auch „Gleichschließende Zylinder“ hat einen zweiten Weg („Bauformen ansehen“). So stehen Preise und Knöpfe
  aller drei Karten auf einer Höhe.
- JS-Budget: Filmspieler und Teilenamen laden getrennt.
- Entfernt: Auftakt mit Foto und Aufgaben-Kacheln samt Neigung, drei Dauerbewegungen dazu. Kennungen neu vergeben: B-48, B-65, B-73.
- Stand der Bilder: Alle Endfassungen liegen im Repo (250 Bilder, zusammen 3,9 MB AVIF). Ein Besuch lädt nur
  das Format des Geräts, und die Filmbilder erst, wenn die Bühne in die Nähe rückt.
- Livegang 94 (2026-12-28, 06:05): Freigabe des Nutzers im Chat mit dem vorgeschriebenen Satz, genau ein Deployment von main
  1f4497b7. Vorher Stufe B komplett grün (12 Schritte). Produktion: 241 Seiten Status 200, Beträge und robots.txt unverändert,
  Abweichungen nur auf den umgebauten Seiten, CI grün, keine Laufzeitfehler. Kundenwege 19 von 19; F-08 meldet das Werkzeug live
  als Fehler, weil es die Abfrage selbst abfängt, der direkte Test im Browser besteht (Anleitung: `livegang/LIESMICH.md`).

## A-198 Eingang der Startseite: gerechneter Film statt Strichzeichnung allein (2026-12-28, Orchestrator)
- Auftrag des Nutzers: „Passe die Eingangsanimation so maximal an wie nur theoretisch möglich.“
- Bild: Vor dem Schlüsselbrett steht der nachtblaue Schlüsselschrank. Seine Front zeichnet sich in Linien, vom Schloss aus läuft
  eine glühende Kante darüber und macht daraus Metall; Schlüssel, Kurvenring, acht Riegel, warmes Licht in der Fuge, beide Türen
  schwingen auf die echte Seite auf. Eigenes 3D-Modell (`_werkstatt/film/szenen3d/eingang.py`), kein Herstellerzeichen (R11, R12).
- Zeichnung und Film haben dieselben Maße in Zentimetern; das Metall liegt deckungsgleich auf den Linien (gemessen, höchstens
  2 Bildpunkte Abweichung bei 1440 px).
- Technik: eigener Rechenfaden mit WebCodecs (AV1, sonst H.264) und WebGL auf einer durchsichtigen Leinwand. Grund: Ein Video mit
  Durchsicht spielt nicht jeder Browser, und im eigenen Faden ruckelt der Film nicht, während die Seite startet. Keine neue
  Laufzeitbibliothek (G7), keine Änderung an der Sicherheitsrichtlinie, kein Speicher im Gerät (G9).
- Tempo vor Schau: Der Film lädt mit niedrigem Vorrang und nur, wenn weder „Daten sparen“ noch eine langsame Leitung gemeldet
  ist. Steht er nach 1,6 s nicht bereit, bricht das Laden ab und die Zeichnung öffnet selbst. Berührung, Taste oder
  Scrollen beenden beides; bei „ruhig“ und ohne JavaScript gibt es keinen Eingang.
- Zeitlimit der Startklasse 4 s → 6,5 s, weil Zeichnung und Film zusammen bis zu 5,5 s dauern.
- Geändert gegenüber A-187: Türen links und rechts statt Hälften oben und unten; der Profilzylinder im Schnitt entfällt hier (er
  steht weiter unten auf der Startseite als eigene Bühne).
- Film in Endfassung (108 Bilder je Format, 30 Bilder je Sekunde): quer 1520 × 800, hoch 720 × 1560; AV1 je rund 1,2 MB, H.264 je
  rund 1,8 MB, geladen wird nur eine Datei. Gemessen (gedrosselt, 390 × 844): halbe Rechenleistung mit 10 Mbit zeigt den Film
  (bereit nach 1,5 s); bei einem Viertel der Leistung öffnet die Zeichnung, der erste Bildschirm steht dabei vollständig da.
- Zweiter Worker (Sicherheitsprüfung in `src/app/kopfzeilen.test.ts`): Der Film läuft aus einer eigenen Datei und bekommt die strenge
  allgemeine Richtlinie, nicht die erweiterte des KI-Beraters (am Server gemessen). Der Test nennt jetzt genau diese zwei Worker und
  prüft zusätzlich Adresse, Richtlinie und dass die Datei weder Code nachlädt noch fremde Adressen kennt.
- Ruhiger Einstieg (Nachtrag 28.12., Wunsch des Nutzers: „wir wollen nicht, dass er sich erschreckt, dass sich auf einmal die
  Hero-Sektion geändert hat, vor allem an Mobilen“). Drei Funde am gedrosselten Telefon, alle behoben:
  1. Wer die Animation antippte, landete auf dem Verweis, der unsichtbar darunter lag. Der Klick dieser Berührung verfällt jetzt
     (auch bei langem Druck), der Vorhang blendet in 320 ms aus; das nächste Antippen wirkt wie immer.
  2. Die Türen gingen auf, bevor der Hero fertig war: Dinge, Knöpfe und Aktionsleiste kamen einzeln nach. Jetzt warten die Türen
     auf Bilder und Schriften (höchstens 3,2 s), und der Hero steht vom ersten Spalt an vollständig da.
  3. Die ersten Zehntelsekunden waren leer und dunkel. Jetzt steht die Wortmarke im ersten Bild.
- Der Hero selbst ist unverändert: Bildvergleich gegen die Live-Seite bei 390 × 844 und 1440 × 900 ohne einen abweichenden Bildpunkt.
- Die Dinge am Brett beginnen ihr Pendeln überall aus der Ruhe (vorher sprangen sie beim Start des JavaScripts auf 9 Grad); beim
  Einstieg schwingen sie im Luftzug der Türen spiegelbildlich nach außen.
- Livegang 95 (2026-12-28, 11:06): Freigabe des Nutzers im Chat mit dem vorgeschriebenen Satz, genau ein Deployment von main f9340cf8.
  Produktion: Sitemap 234 Pfade, 241 Seiten und 1.083 Beträge unverändert, robots.txt gleich, CI grün, keine Laufzeitfehler,
  Kundenwege bestanden (F-08 wie bei Livegang 94 im direkten Test). Der Eingangsfilm startet ab 30 Mbit in 9 von 9 Läufen.

## A-199 Erster Bildschirm am Telefon: alles auf einen Blick (2026-12-28, Orchestrator)
- Anlass: Foto des Nutzers vom iPhone (Safari, 402 Punkte breit): Die zweite Reihe am Schlüsselbrett lag unter der Aktionsleiste, die
  Namen fehlten, „man weiß gar nicht, was man hier soll“. Ursache: Größen aus der Breite gerechnet und nur bei 390 × 844 geprüft; mit
  den Leisten des Browsers bleiben am selben Telefon rund 730 Punkte Höhe.
- Lösung: Die Dinge richten sich nach der freien Höhe (`--stueck` in `schau.css`). Alle sechs Wege mit Namen stehen über der
  Aktionsleiste. Der Name ist am Telefon ein helles Schild von 44 px Höhe, darüber steht „Tippen Sie auf das, was Sie brauchen.“
- Gemessen in zwölf Größen von 320 × 568 bis 1440 × 900: letztes Schild 11 bis 14 px über der Aktionsleiste, nichts abgeschnitten,
  Überschrift einzeilig, kein seitliches Scrollen. Am Tablet hochkant stehen jetzt ebenfalls alle sechs Namen im ersten Bildschirm.
  Am Rechner unverändert.
- Künftig gilt für den ersten Bildschirm: immer bei echten Browserhöhen prüfen (402 × 730, 390 × 664, 375 × 553), nicht nur bei der
  Höhe des Geräts.

## A-200 Bühnen beim Blättern: eigener Rechenfaden, echte Filme (2026-12-28, Orchestrator)
- Auftrag des Nutzers: „optimiere maximal die Performance der Scroll-Animation der 3D-Objekte … auf einem Toaster laufen können, aber
  noch mit besserer Qualität“ und „keine Ruckler“.
- Ursachen, gemessen bei sechsfach gebremstem Prozessor: (1) Die Schwebeknöpfe suchten in jedem Bild mit `elementsFromPoint` nach
  Knöpfen darunter, am Telefon über ein Drittel der Zeit. (2) Einzelbilder wurden auf dem Hauptfaden entpackt und gemalt. (3) Eine
  CSS-Maske über der bewegten Leinwand musste in jedem Bild neu gerechnet werden.
- Lösung: Die Bühnen sind jetzt Filme mit einem Vollbild je fünf Bilder. Ein gemeinsamer Rechenfaden (`public/schau/spule-1/spule.js`)
  lädt, dekodiert über den Videobaustein des Geräts und malt; er hält höchstens acht fertige Bilder und läuft dem Finger weich nach. Der
  Hauptfaden schickt nur noch die Stelle. Die Schwebeknöpfe vergleichen Rechtecke, zehnmal je Sekunde, und treten jetzt auch vor den
  Türen zurück. Verläufe statt Masken. Die Dinge am Schlüsselbrett pendeln nur, solange man sie sieht.
- Ohne WebCodecs oder bei einem Fehler laufen die bisherigen Einzelbilder weiter (`film.ts`), ohne JavaScript steht das Standbild.
- Gemessen am gebauten Stand, 390 × 664, sechsfach gebremst: Schloss 24–26 → 58 Bilder je Sekunde, Autoschlüssel 21–23 → 60, Ruckler
  beim Autoschlüssel 34–42 → 0. Am Rechner (1440 × 900) 25–41 → 55–59. Bei zwölffacher Bremse Schloss 33–36, Autoschlüssel 48–50. Vor-
  und rückwärts wird jedes Filmbild gemalt.
- Feinere Folgen: `verdoppeln.py` setzt zwischen je zwei gerechnete Bilder eines aus dem Bewegungsfluss und lässt die Stellen frei, an
  denen der Fluss reißt; nur diese rechnet `web.py` nach. Bei schnellem Wischen holt der Spieler nur noch Vollbilder. Probe mit 151
  statt 28 Bildern am Schloss, 390 × 664, sechsfach gebremst: alle 20 ms ein neues Filmbild statt alle 130 ms, Seite 55–56 Bilder je
  Sekunde. Die Filme liegen dafür in einem neuen Ordner (`spule-2`), weil der alte unbegrenzt zwischengespeichert wird.
- JS-Budget: Der Startcode der Filme (`buehne.ts`) lädt erst nach dem Start der Seite; keine Route liegt über der erlaubten Grenze.
- Dritter Worker (`src/app/kopfzeilen.test.ts`): eigene Datei, dieselbe strenge Richtlinie wie der Eingangsfilm, kein nachgeladener
  Code, keine fremde Adresse. Der Test nennt jetzt genau diese drei und prüft beide Dateien.
- Keine neue Laufzeitbibliothek (G7), kein Speicher im Gerät (G9), Sicherheitsrichtlinie unverändert.
- Livegang 96 (2026-12-28, 17:03): Freigabe des Nutzers im Chat mit dem vorgeschriebenen Satz, genau ein Deployment von main 8d2ae647
  (A-199 und A-200 mit den bisherigen Bildfolgen). Produktion: Sitemap 234 Pfade, 241 Seiten und 1.083 Beträge unverändert, robots.txt
  gleich, fünf Nebendomains leiten mit 308 weiter, CI grün, keine Laufzeitfehler, Kundenwege 18 von 18, F-08 im direkten Test bestanden.
  Erster Bildschirm bei 402 × 730, 390 × 664 und 375 × 553 mit allen sechs Wegen. Bühnen an der Produktion gemessen (390 × 664,
  sechsfach gebremst): Schloss und Autoschlüssel je 59,8 Bilder je Sekunde, kein Bild über 50 ms.
- Feinere Bildfolgen: Die Rechnung lief nur im Container und ging bei dessen Neustart am 28.12. verloren, ebenso Rechenumgebung und
  Szenen-Zutaten. Im Repo gesichert sind Spieler, `verdoppeln.py` und `web.py`. Bei einer neuen Rechnung Zwischenstände laufend sichern.
- Neue Rechnung (2026-12-28, 19:13, Auftrag des Nutzers): Umgebung mit den Fassungen des Film-Repos und `quellen.sh` neu eingerichtet,
  Probebild gleicht dem Bild der Produktion. `folgen.sh` hält Liste und Ablauf jetzt im Repo fest, darf jederzeit abbrechen und setzt
  beim nächsten Start fort. Jede fertige Folge wird sofort verpackt und auf dem Arbeitsbranch gesichert.
- `Permissions-Policy` ohne `interest-cohort` und `browsing-topics`: Beide Funktionen sind aus Chromium entfernt; Fassung 159 meldet
  sie bei jedem Aufruf als unbekannt in der Konsole. Alle übrigen Sperren bleiben.
- Beim Ansehen gefunden und behoben: Auf niedrigen Telefonen (bis etwa 700 px) lag „Symbolbild“ auf dem Link „Zylinder nach Maß“, weil
  das Textfeld der Schloss-Bühne mitschrumpfte. Es behält jetzt seine Höhe, den Rest bekommt der Film. Auf niedrigen Laptop-Fenstern (bis
  760 px) steht die Überschrift über dem Autoschlüssel in einer Zeile; der Film ist dort rund 300 statt 197 px hoch, und „Transponder“ und
  „Platine mit Sender“ überdecken sich nicht mehr. Geprüft in acht Bildschirmgrößen an je zehn Stellen: nichts überdeckt.
- Erste fertige Folge: Schloss am Telefon mit 151 statt 28 Bildern in 1080 statt 800 px Breite (AV1 1.089 KB, H.264 1.690 KB).
- Zweite fertige Folge: Autoschlüssel am Telefon mit 119 Bildern in 1024 statt 800 px Breite (AV1 647 KB, H.264 1.027 KB). Dazu am Telefon
  „Gehäuse und Tasten“ mit Abstand zum Rahmen und auf niedrigen Laptop-Fenstern kleinere Namen und ein breiterer Satz über dem Film.
- Ruckler im Bildinhalt: Jede fertige Folge wird Schritt für Schritt vermessen (Bewegungsfluss je Bildpaar), offene Szenen vorab an ihren
  Bewegungsdaten. Gefunden, auch in der Fassung von Livegang 96, und an der Quelle in `web.py` und `tueren.py` behoben: (1) Fräse: Die
  Scheibe sprang beim Aufsetzen, und die Sechskantmutter stand auf jedem Bild anders; die Scheibe senkt sich jetzt weich, und die
  Belichtung umfasst genau eine Seite der Mutter. (2) Schloss: Die Trennlinie ging schlagartig aus, die vordere Hälfte schoss an der
  Kamera vorbei, der Schlüsselkopf blitzte beim Drehen weiß auf; die Linie verglimmt, die Hälfte gleitet von rechts auf, der Schlüssel hat
  eigene, gedämpfte Leuchten und wird vor der Drehung matter. (3) Türen: Die Klinke lief in fünf Bildern durch (10,6 % der Bildbreite in
  einem Schritt, jetzt höchstens 5,7 %), der Schlüssel war schlagartig da und erscheint nun über drei Bilder. Die betroffenen Bilder
  werden neu gerechnet; die Schloss-Folge am Telefon wird deshalb ab der Mitte noch einmal ersetzt.
- Dritte fertige Folge: Haustür mit 37 statt 10 Bildern in 720 px Breite (AV1 63 KB, H.264 103 KB). Beim Drehen des Schlüssels waren drei
  Zwischenbilder leicht doppelt; sie sind echt gerechnet, und `verdoppeln.py` rechnet kleine, schnelle Teile jetzt früher nach (Schwelle
  30 statt 45).
- Folge Bürotür: 37 statt 10 Bilder in 450 px Breite (AV1 187 KB, H.264 195 KB), gemessen und angesehen, keine Sprünge.
- Folge Werkstatttür: 37 Bilder, AV1 46 KB, H.264 99 KB; Bilder 25 und 33 sowie Bild 33 der Bürotür echt nachgerechnet, weil die
  Zwischenbilder dort Fransen hatten.
- Folge Autoschlüssel am Telefon, Nachtrag: Bilder 11, 13, 15, 35 bis 43 (ungerade), 83 und 85 echt gerechnet, AV1 651 KB, H.264 1.035 KB,
  keine Doppelkanten mehr.
- Folge Lagertür: 37 Bilder, AV1 44 KB, H.264 77 KB, keine Sprünge, keine Doppelkanten.
- Folge Kellertür: 37 Bilder, AV1 62 KB, H.264 99 KB. Im Schloss-Modell flimmerten vier kleine Kerben am Mittelring (Schnittflächen genau
  aufeinander); web.py trennt sie, der Telefon-Film bekommt dort neu gerechnete Ausschnitte und einen weichen Übergang zwischen alter und
  neuer Lichtfassung (Bilder 77 bis 93).
- Folge Fräsen hoch: 77 Bilder neu gerechnet, AV1 310 KB, H.264 449 KB, keine Sprünge, keine Doppelkanten.
- Folge Schloss hoch: 151 Bilder, AV1 1089 KB, H.264 1700 KB, weicher Lichtübergang (Bilder 77 bis 93), Kerben am Mittelring ruhig.
- Folge Autoschlüssel quer: 157 Bilder, AV1 757 KB, H.264 1240 KB. Der Bart war beim Aufklappen oben angeschnitten; Szene geändert
  (waagerechter Anfang, ruhiger Schwenk, Kamera fährt heran), Bilder 0 bis 46 folgen neu.
- Folge Autoschlüssel quer, neuer Anfang: Bilder 0 bis 46 neu gerechnet, AV1 745 KB, H.264 1222 KB; Bart immer ganz im Bild, schnellster
  Schritt 4,7 statt 7,7 Prozent. Ersatzbilder in v1/auto-quer-2.
- Folge Fräsen quer: 117 statt 30 Bilder, AV1 449 KB, H.264 726 KB; schnellster Schritt 0,7 Prozent, keine Ausreißer.
- Folge Schloss quer: 189 statt 48 Bilder in 1920 px Breite, AV1 1057 KB, H.264 1711 KB; schnellster Schritt 3,9 Prozent. Die vordere
  Gehäusehälfte stand vorher angeschnitten am rechten Rand und wartet jetzt außerhalb. Alle elf Folgen sind erneuert.
- Livegang 97 (2026-12-29, 06:43): Freigabe des Nutzers im Chat mit dem vorgeschriebenen Satz, genau ein Deployment von main 7db4199b.
  Alle 241 Seiten Status 200, 1.083 Beträge, robots.txt und Sitemap unverändert, Kundenwege 18 von 18 und F-08 direkt, Bühnen live 60
  Bilder je Sekunde bei sechsfacher Bremse. Die Freigabe ist verbraucht.
- Gesamtprüfung vor Livegang 97 (2026-12-29): Tor b mit Datenbanktests grün, Bühnen auf Telefon und Rechner 59 bis 60 Bilder je Sekunde
  bei sechsfacher Bremse, auf vier Bildschirmgrößen nichts überdeckt.
- Folge-Regel Ersatzbilder: Standbilder und Einzelbilder für Browser ohne Videotechnik kommen gleichmäßig verteilt aus den fertigen
  Filmbildern (packen.py) und liegen unter schau/v2; Studiobilder bleiben unter v1.
- Folge-Regel: verdoppeln.py verwirft Zwischenbilder mit Doppelkanten (Inhalt, den im Umkreis von 4 Bildpunkten kein Nachbarbild zeigt,
  Schwelle 6 von 255) von selbst; Autoschlüssel und Schloss am Telefon werden danach noch einmal nachgebessert.

## A-201 Früherer Startbereich wieder oben, Schlüsselbrett weiter unten (2026-12-29, Orchestrator)

- Anlass: Rückmeldung des Inhabers über den Nutzer. Das Schlüsselbrett im ersten Bildschirm war eine zu große Änderung; es soll bleiben,
  aber weiter unten stehen. Nichts geht verloren.
- Entscheidung: Startbereich und Aufgaben-Kacheln aus dem Stand vor A-197 (c70268ee) wiederhergestellt, mit denselben Texten und Zielen.
  Der Eingangsfilm (A-198) bleibt und öffnet auf diesen Bereich.
- Platz des Bretts: nach „Direkt bestellen“, vor dem Schloss-Film. So rutscht der Kaufweg nicht nach unten (REQ-01), und das Brett leitet
  das dunkle Kapitel ein. Direkt unter den Kacheln stünden dieselben sechs Wege zweimal hintereinander.
- Verbessert gegenüber dem früheren Stand: Am Telefon liegt „Alle Anliegen ansehen“ über der Aktionsleiste, Schwebeknöpfe weichen den
  Kacheln aus, der Hauptknopf bleibt auch bei 375 px einzeilig, in der schmalen Sechserreihe (1024 bis 1279 px) steht der Pfeil neben dem
  Bild statt darauf.
- Folge-Regel: Die Türen des Eingangsfilms warten nur auf Bilder, die im Fenster liegen. Bilder darunter laden erst beim Blättern und
  hielten die Türen sonst bis zur Höchstzeit auf.
- Folge-Regel JavaScript-Budget: Die Bühne des Startbereichs hat eine eigene Datei (`start/start-hero-buehne.tsx`), sonst lädt jede Seite mit
  dunklem Band ihren Code mit. Der Schwung des Bretts (`lib/schau/brett.ts`) lädt erst kurz vor dem Brett. Grundlinie unverändert.

## A-202 ABUS- und BKS-Modelle, Maße und Preise nach dem Nachtrag vom 30.12.2026 (2026-12-30)

- Anlass: Nachtrag des Inhabers samt Tabelle „Maße und Preise“ (liegt nicht im Repo, G13). Beträge und Texte sind Vorgabe des Inhabers (G9).
- Eine Modellliste für alles: `content/abus-systeme.json` führt die sieben ABUS-Modelle mit Einsatz (Schließanlage, Sperrschließung),
  Kurzmaßen, passenden Schlössern und Richtwert. Schließanlagen-Konfigurator, Magtec-Konfigurator und Seiten lesen dieselbe Datei.
- Schließanlage ist immer Anfrage, ohne Beträge im Ablauf. Der Modellname steht je Zylinder im Schließplan, in der Zusammenfassung, im PDF und
  im Vorgang. Beim Wechsel der Marke fällt das Modell weg, Türen und Maße bleiben.
- Maße: Raster 30 bis 70 mm in Schritten von 5 mm. Jedes andere Maß bleibt genau so stehen und wird Anfrage. Die frühere Anpassung auf das
  nächste Listenmaß ist entfernt, 30/55 und 55/30 sind zwei verschiedene Zylinder.
- Preise Magtec bis zur Bestätigung nur Vorschau: `preiseBestaetigt` steht im Bestand auf `false`, und der Seed nimmt den Haken in einer
  befüllten Datenbank genau einmal heraus. Sonst wären die neuen Beträge mit dem nächsten Livegang sofort bestellbar, bevor der Inhaber sie
  gesehen hat. Folge: Ab diesem Livegang läuft Magtec als kostenlose Anfrage, bis der Haken im Admin wieder gesetzt ist.
- Kennungen `abus-magtec-einzel` und `abus-magtec-gleich` bleiben. Das Modell steht in Name und Angaben. Ein älterer Warenkorb ohne Modell
  zählt als Magtec 1500.
- Vorhängeschlösser sind eigene Positionen ohne Schlüssel und ohne Preis („Preis auf Anfrage“, nie 0,00 €). Das 86TI/45 ist ein Set, der
  Halbzylinder 30/10 mm wird nicht zusätzlich berechnet. Beim Wechsel von 1500 auf 2500 bietet die Seite statt des 480-TI45 das 86TI/45 an,
  der Kunde bestätigt.
- BKS PZ 88 gibt es zweimal: als Konfigurator der Servicezylinder (unverändert, eigene Preisliste vom 11.12.2026) und neu als Kaufartikel
  mit 29 Maßen und 104 Festpreisen. Der Konfigurator bleibt bis zur Klärung stehen, wie vom Inhaber verlangt.
- Migration `20261230_144432_magtec_modelle`: vier leere Spalten, sonst nichts. Der Seed gleicht Magtec vor allen anderen Schritten ab, weil
  das Global ohne die neuen Beträge jedes Speichern ablehnt.
- Folge-Regel: Tests, die Magtec als bestellbar brauchen, setzen `preiseBestaetigt: true` selbst und verlassen sich nicht auf den Bestand.
- JS-Budget (30.12.2026): Der erste CI-Lauf von A-202 war rot, sechs Konfiguratoren lagen über der Grundlinie. Ursache bei fünf:
  Zwei kurze Texte und eine Mailbeschriftung zogen den ABUS-Katalog und die ganze Schließanlagen-Logik mit in den Browser. Sie
  stehen jetzt in eigenen Dateien (`src/lib/abus/texte.ts`, `src/lib/projektanfrage/mailtexte.ts`). Der Schließanlagen-Konfigurator
  wächst durch die neuen Funktionen um 4,8 KB auf 296,5 KB; der Anstieg steht begründet in der Grundlinie.

## A-203 Startseite wieder kurz, 3D-Bühnen auf eigener Unterseite (2026-12-30, Orchestrator)

- Anlass: Rückmeldung des Nutzers im Chat. Die Startseite wurde in den letzten Tagen zu stark verändert; die frühere Struktur soll
  zurück, die 3D-Elemente sollen vorübergehend auf eine eigene Unterseite, damit niemand unnötig lange blättert.
- Startseite: Aufbau aus dem Stand vor A-197 (c70268ee), also Kategorieraster statt Verzeichnis, Autoschlüssel und Konfiguratoren mit
  großer Bildkarte, alles linksbündig. Geblieben sind die Verbesserungen aus A-201 (Startbereich am Telefon) und A-202 (ABUS, BKS).
- Neue Seite `/informationsportal/technik-zum-anfassen`: Schlüsselbrett, Schloss, Autoschlüssel, Türen und Fräse, oben Sprungziele.
  Vorübergehend, deshalb „noindex“ und nicht in der Sitemap (`ohneIndex` in `lib/portal/seiten.ts`); verlinkt im Informationsportal.
- Eingang: Auch der gerechnete Film (A-198) ist ein 3D-Element vor der Startseite. Er läuft jetzt auf Knopfdruck auf der neuen Seite
  (`lib/schau/schrank.ts`); auf der Startseite öffnet nur noch die kurze Zeichnung (gut 2 s), die es vorher schon gab.
- Unverändert: die eine Bühne je Rubrikseite (Schlüssel nach Code, Autoschlüssel, Schließanlagen, Schlüssel nach Vorlage).
- Gemessen gegen die Live-Seite: Telefon (390 × 844) 18.347 statt 26.433 px, Rechner (1440 × 900) 10.950 statt 19.965 px. Die
  Startseite lädt keine Datei der Schau mehr.
- Entfernt: Verzeichnis (`schau/verzeichnis.tsx`) und `mittig` am Abschnitt, beide nur von der Startseite genutzt.
