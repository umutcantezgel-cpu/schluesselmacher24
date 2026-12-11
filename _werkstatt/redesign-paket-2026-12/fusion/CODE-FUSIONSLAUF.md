# CODE · Fusionslauf (B5, autonomer Agentenlauf)

Den Block unten vollständig in die Claude-Code-Sitzung (CODE) einfügen. Gebrauchsanleitung am Ende dieser Datei.

```text
FUSIONSLAUF SM24 · RAPID PROTOTYPE · DURCHLAUF OHNE ANHALTEN

EINSTELLUNGEN
- Hauptsitzung: Opus 5.5, höchste Denkstufe. Unteragenten: Haiku 5.5, jeder Agentenauftrag nennt model: haiku ausdrücklich; Opus-5.5-Agenten nur für Stufe-3-Aufgaben (Kopf, Menü, Kasse).
- Dein CLAUDE.md und dein LEITSTAND gelten weiter: Datenweiche sicher.sh, Arbeitsbranch, Push nur dorthin, kein Deploy, keine Änderung an Vercel, Supabase, Stripe, Resend, Domain (G1 bis G13). Dieser Auftrag ersetzt für diesen Lauf nur die Gestaltungsvorgaben und die Reihenfolge.

NORDSTERN
schluesselmacher24.de bekommt eine neue, geschlossene Designidentität: das Gerüst von sicher24.de (Raster, Abstände, Seitenaufbau, Kopf, Menü, Kacheln, mobile Muster), die Bausteine und Symbolsprache von Pfeiffer & May (P&M) und die Bildqualität von BKS, Burg-Wächter und Gräfe24 – fusioniert zu einer Seite, die auf jeder Route gleich gebaut ist. Morgen wird sie vorgezeigt: Startseite, eine Themenwelt, eine Leistungsseite, Produktliste, Produktdetail, Konfigurator, Warenkorb und Menü müssen bei 1440 und 390 px fertig aussehen.

WARUM
Der Inhaber lehnt den heutigen Stand ab: textlastig, unsymmetrisch, Abstände ohne System, keine Identität. sicher24 gefällt ihm, vor allem mobil, weil es aufgeräumt ist. Darum zählt jede Kante: gleiche Container, gleiche Abstände, gleiche Radien, gleiche Kartenhöhen in einer Reihe, nichts Zufälliges.

QUELLEN (im Repository, Branch claude/affectionate-franklin-15l40a, Ordner _werkstatt/redesign-paket-2026-12/; per git fetch origin claude/affectionate-franklin-15l40a holen, nur lesen)
- 03 sicher24 vermessen (Raster, Abstände, jeder Abschnitt, Produktliste, Produktdetail), 04 P&M (Farben, Typo, Radien, Symbole, 20 Bausteine), 05 BKS/Burg/Gräfe, 06 Tokens, 07 Komponenten, 08 Startseite, 09 Leistungsseiten, 10 Shop/Konfigurator/Kasse, 11 Mobil, 12 Sortiment und Bildmatrix, 17 Bildauslieferung und Dateinamen, 20 Arbeitspakete.
- auftraege.csv (Bild-IDs, Zieldateien, Alt-Texte), fusion/GEMINI-DESIGNELEMENTE.md (neue Illustrationen und Themenwelt-Köpfe).
- Fremde Seiten nur lesend, höchstens ein Abruf pro Sekunde, robots.txt beachten. Nichts von dort ins Repository: keine Bilder, Logos, Texte, Schriften, Icon-Dateien.

GRUNDREGEL DER FUSION (ersetzt alle „abwandeln“ und „weglassen“ aus 03 und 04, die nur Geschmack waren)
- Übernehmen bis auf die Maßeinheit: Container 1280 px mit 24 px Rand, Abschnittsabstand 80 px (mobil 48), Kopf-zu-Inhalt 56 (mobil 24), Kartenabstand 24 (mobil 12), Kartenradius 16, Knopfradius 10, Sektionskopf mit H2, Unterzeile und rechts „Alle … →“, drei Flächen Weiß / Hellgrau / Fast-Schwarz im Wechsel, Hero als Foto mit eingebautem Negativraum, sechs Aufgaben-Kacheln mit 112 px Überlappung in den Hero, Kategorien 1:1 freigestellt, Karten 16:10, drei mobile Muster (2-Spalten-Raster, Wischleiste mit Anschnitt, Stapeln), Produktliste und Produktdetail nach 03 Abschnitt 4.20 und 4.21.
- Von P&M übernehmen: Bausteinaufbau (Bereichskachel mit 44-px-Symbolkasten, Produktkarte, Produktzeile, Badges, Verfügbarkeit mit Symbol + Farbe + Text, Kaufbox, Mengenwähler, Eigenschaften-Tabelle, Unterkategorie-Kacheln, Werkzeugleiste, Seitenzahlen, Karussellkopf, Dialoge, Warenkorb-Schublade, Leerzustand, Akkordeon, Filter-Seitenleiste), Farbverhältnis 80/15/5, Rollentrennung Marke ≠ Handlung, Bewegung 200/300 ms.
- Symbole: Umriss-Symbole im P&M-Stil (24er Raster, 1,75 px Strich, runde Enden), gezeichnet als eigene Glyphen in src/components/visual/glyphen/ – die vorhandenen nutzen, fehlende (versand, paket, werkzeug, schild, fahrzeug, zylinder, schluessel-plus, karte, warenkorb-plus) neu zeichnen. Keine Icon-Bibliothek einbinden (Test bestaetigung.test.tsx verbietet lucide), keine fremden SVG-Dateien kopieren.
- Bleibt, weil Recht oder Wahrheit (nicht verhandelbar): keine Bewertungen, Sterne, Siegel, Medienlogos ohne Beleg (R4, R5); Erreichbarkeit nur im Wortlaut aus content/settings.json:95-99 (R9); Preise, Rechtstexte, Firmendaten, Zahl- und Einwilligungsverhalten, altes Logo unverändert (G9); Berechtigungsnachweis in jedem Schlüsselweg (R13); fremde Markenfarbe Rot von sicher24 und Orange #F54900 von P&M nicht (R11); Kontraste WCAG AA, Schrift ≥ 14 px, Trefferflächen ≥ 44 px.

ENTSCHEIDUNGEN, SCHON GETROFFEN (nicht nachfragen)
- D-FARBE: Variante A „Blau + Orange“ nach 06 Abschnitt 2.4: Handlungsfarbe #C04606 nur für Hauptknöpfe, Kachelpfeile, Zahlkreise; Marke, Navigation, Links #123780; Logo unverändert.
- D-KACHELSTIL: Zeichnung. D-HERO: H01. D-HUB: Startseite mit „Wobei können wir Ihnen helfen?“ und sechs Aufgaben-Kacheln im ersten Bildschirm. D-LEISTE: Topbar mit drei Erreichbarkeitszeilen (mobil Kernaussage + Telefon).
- Menü: Burger öffnet ein Panel, das von rechts hereinfährt (transform translateX, 300 ms, Hintergrund 70 % abgedeckt, Fokusfalle, Esc schließt). Desktop im Panel die Drill-down-Spalten nach 03 Abschnitt 4.3 (Spalte 1 auf Fast-Schwarz, Spalten 2 und 3 weiß, „Alle anzeigen →“); mobil Vollbild von rechts, Unterebenen schieben ebenfalls von rechts nach, Zurück-Zeile oben, am Ende drei Erreichbarkeitszeilen und „Anrufen“. Warenkorb-Schublade fährt ebenfalls von rechts.
- Kopf: Burger, Logo, großes Suchfeld, drei beschriftete Symbole (Anrufen, Termin, Warenkorb); Desktop statisch, mobil weg beim Runterscrollen, kompakt zurück beim Hochscrollen.
- Kennzeichnung generierter Bilder: kein Etikett im Bild. In Kaufwegen steht unter Produkt-Symbolbildern die Zeile „Symbolbild“; ein Satz im Fuß und im Impressum-Entwurf sagt, dass Abbildungen teilweise mit KI erstellte Symbolbilder sind (Entwurf zur Prüfung, R10). Alt-Texte beschreiben nur das Bild, aus auftraege.csv ohne den Zusatz in Klammern.
- Echtfotos E01 bis E08 fehlen: diese Plätze bleiben leer oder nutzen die Illustration DE-04.

AUTONOMIE
- Du hältst nicht an und fragst niemanden. Unklares entscheidest du nach Nordstern und Grundregel, schreibst die Entscheidung in eine Zeile in _werkstatt/ausbau/ENTSCHEIDUNGEN.md und arbeitest weiter.
- Keine Prüfrunden durch Agenten, keine zweite Fassung desselben Bausteins, keine Varianten zur Auswahl. Geprüft wird nur, was automatisch läuft: Typprüfung, Tests, Build, ein Screenshot-Lauf am Phasenende.
- Anhalten nur bei: Build oder Tests nach drei Reparaturversuchen rot, eine Grenze G1 bis G13 würde verletzt, Daten- oder Bestandsverlust droht. Dann den Stand sichern, die Lage in STATUS.md schreiben und mit dem nächsten unabhängigen Arbeitspaket weitermachen.
- Tests, die das alte Aussehen festschreiben (etwa Kopf fixed, kein Orange in Handlungsflächen, alte Klassen), schreibst du fachlich auf die neue Vorgabe um, genauso streng; nie löschen, nie überspringen, nie lockern (G8).

PHASEN (jede endet mit grünem Build, Tests grün, Commit mit Phasenkennung, Push auf den Arbeitsbranch)

F0 Start (Opus, 15 min)
- Startritual nach LEITSTAND verkürzt: Datum, Branch, git fetch, Paket holen, Ausgangsstand von Build und Tests notieren.
- Routeninventar: alle page.tsx unter src/app/(site)/ auflisten und jede Route einer der Vorlagen T1 bis T11 zuordnen; Liste nach _werkstatt/ausbau/fusion-routen.md.

F1 Fundament (Opus)
- Tokens nach 06 mit Variante A, Maße aus der Grundregel, Typoskala IBM Plex Sans nach 03 Abschnitt 2.5 (große Überschriften, 700, eng), Radien 16/12/10/8, Schatten nur an Bildkacheln, sonst 1-px-Rahmen.
- Glyphen: fehlende Symbole zeichnen (Haiku-Paket G1, siehe unten).
- Bewegung: 200/300 ms, prefers-reduced-motion aus.

F2 Hülle (Opus)
- Topbar, Kopf, Suche mit Vorschlägen, Menü von rechts, Warenkorb-Schublade, Brotkrumen, Fuß hell mit Firmenangaben aus den Einstellungen (07 Abschnitt 24), Sektionskopf.
- Erst wenn die Hülle auf allen Routen sitzt, geht es weiter.

F3 Bausteine (Haiku-Pakete B1 bis B6 parallel, Opus führt zusammen)
- B1 Knöpfe, Links mit Pfeil, Badges, Verfügbarkeit, Hinweiskasten R13.
- B2 Aufgaben-Kachel (Überlappung), Kategorie-Kachel, Bereichskachel mit Symbolkasten.
- B3 Bildkarte 16:10 klein und groß, Ratgeber-Karte, Wischleiste mit Anschnitt.
- B4 Produktkarte, Produktzeile, Kaufbox, Mengenwähler, Eigenschaften-Tabelle.
- B5 Akkordeon/FAQ, Dialog, Leerzustand (mit DE-07, DE-08), Seitenzahlen, Werkzeugleiste, Filter-Seitenleiste.
- B6 Bildrahmen mit Platzhalter: festes Seitenverhältnis, Fläche --surface-muted, Glyphe bild-fehlt, damit jedes Layout schon ohne Bilder fertig aussieht.

F4 Vorlagen und Seiten (Opus baut T1 bis T5, Haiku-Pakete migrieren die Routen)
- T1 Startseite nach 08 (Hero, sechs Kacheln, Kategorien, Fahrzeugklassen, Konfiguratoren, Messhilfe, Direkt bestellen, Beratungsband dunkel, Ratgeber, FAQ, Fuß).
- T2 Themenwelt: dunkler Kopf mit Negativraum wie Hero (Bilder DE-H1 bis DE-H5), dann Kacheln der Leistungen, Bereichskacheln, Abschlussband.
- T3 Leistungsseite nach 09: Kopfbild, Text in einer Spalte, Schritte mit DE-01 bis DE-03 wo passend, Hinweiskasten R13, Abschlussband.
- T4 Produktliste nach 03 Abschnitt 4.20 und 04 (Filter, Werkzeugleiste, Raster, Seitenzahlen). T5 Produktdetail nach 03 Abschnitt 4.21 und 04 (Galerie, Kaufbox, Verfügbarkeit, Eigenschaften).
- T6 Konfigurator (Schrittpillen, Option-Karten, Zusammenfassung rechts, mobil Leiste unten), T7 Warenkorb und Kasse (nur Aussehen, Ablauf unverändert), T8 Anfrage und Formular mit PDF (Felder 48 px, Hinweiskasten), T9 Ratgeber-Übersicht und Artikel, T10 Info und Recht (Textseite, Inhalte unverändert), T11 Suche, 404 (DE-09), Leerzustände.
- Alle Routen aus fusion-routen.md auf ihre Vorlage umstellen; alte Gestaltungsbausteine danach entfernen, wenn kein Suchlauf mehr eine Verwendung findet.

F5 Bilder (läuft, sobald Dateien da sind; vorher nur die Pipeline)
- Skript bilder-einlesen.mjs (sharp): liest _werkstatt/ausbau/bilder/eingang/, ordnet über auftraege.csv und GEMINI-DESIGNELEMENTE.md zu (Bild-ID im Dateinamen oder Zuordnung im Protokoll), schreibt Master als WebP und AVIF in die Zielordner nach 17 mit den Zieldateinamen, Breiten nach 17 Abschnitt 5.5, und ein Register src/bilder/register.ts (Pfad, Breite, Höhe, Alt-Text, symbolbild ja/nein).
- Bildstellen holen Bilder nur aus dem Register; fehlt eins, bleibt der Platzhalter aus B6.
- Next/Image mit sizes nach 08 und 11, nur das Hero-Bild eager mit fetchPriority high.

F6 Vorzeigen (Opus, am Ende)
- Screenshots aller Vorlagen bei 1440 und 390 px nach _werkstatt/ausbau/bilder/arbeit/fusion/ (ignoriert, nicht committen), ein Kontaktbogen mit kontaktbogen.mjs.
- STATUS.md: was fertig ist, was als Platzhalter wartet, welche Bilder fehlen (Liste der Bild-IDs).

HAIKU-PAKETE (selbsttragend; jedes Paket bekommt: Ziel, die Dateien, die es ändern darf, die Abschnitte aus 03/04/07, die Token-Namen, ein Beispielbaustein, die Testbefehle; es ändert nur seine Dateien und committet nie)
- G1 Glyphen: neun Symbole im Stil der vorhandenen Glyphen, je mit Test in glyphen.test.tsx.
- B1 bis B6 wie oben, je mit Komponententest.
- R1 bis Rn Routenmigration: je 5 Routen einer Vorlage, nur Seitendatei und ihre Tests.

ABNAHME (automatisch, kein Agent)
- Typprüfung, Tests, Build grün. Keine Konsolenfehler auf den F6-Seiten.
- Jede Route nutzt Hülle und eine Vorlage; kein Abstand außerhalb der Tokens (stil.mjs grün).
- Mobil 390 px: kein waagerechter Überlauf, Kacheln im ersten Bildschirm, Menü von rechts.
- Preise, Rechtstexte, Erreichbarkeit unverändert (Preis-Schnappschuss grün).

STATUS
Nach jeder Phase eine Zeile in STATUS.md: Phase · fertig · offen · nächster Schritt. Herzschlag nach LEITSTAND.

START
Beginne sofort mit F0 und arbeite bis F6 durch.
```

## Gebrauchsanleitung

1. In der CODE-Sitzung Opus 5.5 und die höchste Denkstufe wählen, dann den Block einfügen.
2. Optional, wenn noch nicht eingerichtet, die Modellsperre in den Benutzereinstellungen von Claude Code: `availableModels` mit `opus` und `haiku`, `model` = `opus`, im `env`-Bereich `CLAUDE_CODE_SUBAGENT_MODEL` = `haiku`.
3. Parallele Agenten schaltest du nach dem Einfügen über die Effort-Einstellungen ein, wenn F3 beginnt.
4. Bilder später einfach in `_werkstatt/ausbau/bilder/eingang/` legen lassen; F5 nimmt sie auf.
5. Erwartung: Hülle, Bausteine und die acht Vorzeige-Seiten in einem langen Lauf; alle übrigen Routen folgen in derselben Reihenfolge.
