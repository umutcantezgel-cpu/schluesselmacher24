# 01 · Auftrag und Zielbild

| | |
|---|---|
| **Zweck** | Sagt, was mit schluesselmacher24.de geschehen soll, woran der Erfolg gemessen wird, wer was tut, in welchen Phasen gearbeitet wird und in welcher Reihenfolge das Paket gelesen wird. |
| **Leser** | CHROME (vor P0 vollständig lesen), Nutzer, Inhaber, CODE |
| **Abhängigkeiten** | PROMPT.md (Einstieg für CHROME) · Dokument 02 (Regeln, Haltepunkte, Kommunikation, Entscheidungen D-*) · Dokument 12 (was SM24 anbietet, welches Bild wohin) · Dokument 13 (Bildsprache) · Dokument 16 (Bedienablauf in Gemini) · Dokument 17 (Prüfung und Übergabe der Bilder) · Dokument 19 (Fahrzeugdaten) · Dokument 20 (Umsetzung und Abnahme durch CODE; paketinterne Klärungen K-01 bis K-41) · `auftraege.csv` und `prompts/` (alle Bildaufträge mit Los und fertigem Prompt, Abschnitt 8.1) |
| **Stand** | 05.12.2026 |
| **Vorrang** | Bei Widerspruch zwischen Dokumenten gilt Dokument 02. Die bekannten Widersprüche lösen die paketinternen Klärungen K-01 bis K-41 in Dokument 20; findest du einen weiteren, hältst du an und fragst CODE (Dokument 02, Abschnitt 1). Haltepunkte und Entscheidungen des Inhabers gehen jedem Zeitplan vor. Unsicheres ist als „unsicher“ markiert und einem Prüfpunkt des Probelaufs (PL-01 bis PL-10) zugeordnet. |

**Kurzfassung in fünf Sätzen**
1. schluesselmacher24.de (SM24) bekommt ein aufgeräumtes, von Bildern getragenes Erscheinungsbild: Bauplan wie sicher24.de, Identität wie Pfeiffer & May, Bildqualität wie BKS und Burg-Wächter.
2. Der heutige Hub mit 15 Icon-Kacheln und alle dekorativen Zeichnungen, Mono-Etiketten und Profillinien entfallen; an ihre Stelle treten ein Hero-Foto, sechs Bildkacheln, ein Kategorieraster mit freigestellten Produktbildern und Bildkarten.
3. Du (CHROME) erzeugst dafür 119 Motive in Gemini (rund 274 Generierungen, mit Nachbesserung rund 330), prüfst sie, führst das Bildprotokoll und übergibst sie an CODE; dazu erhebst du Fahrzeugdaten und prüfst die Vorschau.
4. CODE setzt im Repository um; Preise, Rechtstexte, Firmendaten, Wortmarke, Kasse und Berechtigungsnachweise bleiben unverändert.
5. Nichts läuft ohne Freigabe weiter: An acht Haltepunkten (H-0 bis H-7) entscheiden der Nutzer oder der Inhaber.

---

## 1. Worum es geht

### 1.1 Der Wunsch des Inhabers

Der Inhaber hat am 05.12.2026 über den Nutzer eine neue Richtung vorgegeben (Herkunft für alle Einträge: „Inhaber über Nutzer, 05.12.2026“). Zusammengefasst in eigenen Worten, mit den Kernsätzen im Wortlaut, wie der Nutzer sie übermittelt hat:

- **Aufgeräumt wie sicher24.de, besonders mobil.** Wenige, klare Bausteine, viel Weißraum, ein durchgehendes Raster, große Überschriften, ein ruhiger Kopf mit Suche. Auf dem Telefon nur drei Muster: Raster mit zwei Spalten, Wischleiste mit angeschnittener nächster Karte, Stapeln.
- **Design-Identität nach Pfeiffer & May.** Sachlich wie ein Werkzeug: ein kräftiges Markenblau, neutrales Grau, genau eine Handlungsfarbe, keine Dekoration. Die Werte werden für SM24 abgeleitet, nicht kopiert (Rote Linie R11). Die Schrift bleibt IBM Plex Sans; die Schriften von Pfeiffer & May sind im Projekt gesperrt (Dokument 06).
- **Bildqualität wie BKS und Burg-Wächter.** Hochwertige, echt wirkende Produkt- und Anwendungsbilder statt Grafiken: scharfe Materialien, ruhiges Licht, ein klares Motiv.
- **„kein Überblick oder sonst was auf der Seite, sowie keinerlei design Elemente“.** Der Hub „Wobei können wir Ihnen helfen?“ mit seinen 15 Icon-Kacheln verschwindet, ebenso alle Zierelemente: Strichzeichnungen, Grafik-Generatoren, Mono-Etiketten, Profillinien, Abschnittsnummern.
- **Nur, was SM24 wirklich anbietet.** Die Aufgeräumtheit von sicher24, „aber nur entsprechend für die Produkte, die wirklich angesprochen werden“. Tresore, Briefkastenanlagen, Mülltonnenschlösser, Pfefferspray oder eine Eigenmarke kommen nicht vor (Dokument 12, Abschnitt 4).

**Auslegung, die der Inhaber bestätigen muss (D-HUB):** Der Hub weicht einem Hero-Foto mit sechs eingebetteten Bildkacheln ohne eigene Überschrift, wie sicher24 es zeigt. Die Aufgabe des Hubs (jeder Weg im ersten Bildschirm erreichbar) übernehmen Suche, Menü und Kacheln. Weil der Hub heute als Anforderung und Test festgeschrieben ist, baut CODE den Ersatz erst nach dem Eintrag in `ENTSCHEIDUNGEN.md` (Dokument 20).

### 1.2 Was der Nutzer für die Bilder verlangt

Der Nutzer will, dass die Bilder **genau so entstehen, wie der Inhaber sie auf den Referenzseiten gesehen hat**: gleicher Stil, gleiches Licht, gleiches Format, gleiche Bildfüllung, aber mit **eigenen Motiven** aus dem SM24-Angebot. Für dich heißt das:

| Familie | Vorbild (gemessen) | Was gleich ist | Was eigen ist |
|---|---|---|---|
| **H** Hero Startseite | sicher24, Startseite | Foto mit eingebautem dunklem Negativraum links (mobil oben), blaue Stunde, eine warme Lichtquelle, Desktop 8:3, mobil eigenes Hochformat | Motiv H01, H02 oder H03 (D-HERO) |
| **A** Aufgaben-Kacheln | sicher24, sechs Kacheln unter dem Hero | Produktillustration mit Tusche, Bleistiftschraffur und grauer Lavur auf Weiß, Objekt füllt etwa 90 %, Aufsicht von oben links, genau eine Kachel mit Farbakzent (A02) | Motive A01 bis A06 aus dem SM24-Angebot; Stil als Zeichnung oder Render entscheidet der Inhaber (D-KACHELSTIL) |
| **K** Kategorie-Freisteller | sicher24, Kategorieraster | freigestellt auf Weiß, längste Kante etwa 80 %, auf hellgrauer Kachel | Produktgruppen von SM24, ohne Marke |
| **F** Fahrzeugklassen | Studiofoto, freigestellt | ruhiges Studiolicht, Dreiviertelansicht | erfundene, markenlose Fahrzeuge |
| **L, C, R, B** Szenen | sicher24 Konfigurator- und Ratgeberbilder, BKS-Produktwelten, Burg-Wächter „Produkt im Gebrauch“ | ein Produkt am Anwendungsort, hell, Fensterlicht von links, Weiß, Hellgrau, Eiche, etwas Grün, Motiv mittig | Leistungen von SM24; Hände nur, wo vorgesehen |

Wie das in Gemini umgesetzt wird, regeln die Stilblöcke (Dokument 13) und die fertigen Prompts (Dokumente 14 und 15); die Blöcke werden wörtlich eingefügt. „Eigene Motive“ heißt: Kein Referenzbild wird nachgestellt, hochgeladen oder kopiert (Rote Linie R11). „Ehrlich bebildert“ heißt: keine Schrift, keine Logos, keine Marken, keine Kennzeichen, keine Hausnummern, keine erkennbaren Personen, und jedes KI-Bild trägt sichtbar „KI-generiert“ (Dokument 02, Abschnitt 2.4).

### 1.3 Leitbild in einem Satz

> **SM24 wirkt wie ein aufgeräumter Fachhandel nach dem Bauplan von sicher24, trägt die sachliche Identität von Pfeiffer & May in eigenen SM24-Werten und zeigt nur sein echtes Angebot in Bildern von BKS- und Burg-Wächter-Qualität, ehrlich als KI-generiert gekennzeichnet.**

### 1.4 Kennungen im Paket

| Kennung | Bedeutung | Beispiel |
|---|---|---|
| Bild-ID | Familie und Nummer, Variante als Kleinbuchstabe | A01, K07, L19; A01b |
| E01 bis E08 (ohne Bindestrich) | Echtfotos, die nur der Inhaber liefern kann | E03 BKS PZ 88 |
| E-01 bis E-08 (mit Bindestrich) | Einrichtungsschritte in P0 | E-01 |
| PL-01 bis PL-10 | Prüfpunkte des Probelaufs (P1) | PL-05 |
| M-01 bis M-12 | Generierungen der Musterrunde (P2) | M-07 |
| G-P1-01, G-P2-01, G-P3-01 … | Lose der Produktion (P3, P4, P5) | G-P1-04 |
| F19-01 bis F19-25 | Lose der Fahrzeugdaten (P6); die Probe in Los 01 heißt F19-01a | F19-03 |
| PR-01 … | Prüfschritte der Umsetzung (P7) | PR-02 |
| AB-01 … | Abschlussschritte (P8) | AB-01 |
| REF-<Dokument>-<nn> | Nachmessen einer Referenzseite, nur auf Bitte von CODE (Dokument 02, Abschnitt 5.2) | REF-03-01 |
| H-0 bis H-7 | Haltepunkte | H-2 |
| D-… | Entscheidungen des Inhabers | D-FARBE |
| F-NN-x | offene Frage x in Dokument NN | F-01-2 |
| K1 bis K5 | Gemini-Konten, nur als Kürzel | K1 |
| EK-01 … | Erfolgskriterien (dieses Dokument) | EK-04 |
| K-01 bis K-41 | paketinterne Klärungen (Dokument 20) | K-07 |

Verwechslungsgefahr: `F19-03` ist ein Datenlos, `F-19-3` wäre eine offene Frage in Dokument 19, `F03` ein Bild (Motorroller). `E-03` ist ein Einrichtungsschritt, `E03` ein Echtfoto. `K-07` ist eine Klärung, `K07` ein Bild, `K1` ein Konto.

---

## 2. Vorher und nachher

### 2.1 Übersicht

| Bereich | Heute (Bestand 05.12.2026) | Neu | Dokument |
|---|---|---|---|
| Erster Bildschirm der Startseite | Hub „Wobei können wir Ihnen helfen?“ mit 15 Icon-Kacheln in 4 Spalten, daneben eine animierte Zeichnung „Schlüssel · Zylinder · Schließplan“ und ein Code-Motiv aus Ziffern | Hero-Foto (H01, H02 oder H03) mit Text links im dunklen Negativraum des Bildes, ein Hauptknopf und ein Textlink; darunter 6 Aufgaben-Kacheln mit Bild (A01 bis A06), die in den Hero hineinragen | 08 |
| Bilder insgesamt | kein einziges Foto; jede Bildstelle zeigt eine Strichzeichnung im Werkstattzeichnungs-Stil oder ein Fach-Icon | 119 Motive in acht Bildfamilien (H, A, K, F, L, C, R, B), jedes KI-Bild sichtbar „KI-generiert“; konkrete Herstellerprodukte nur als Echtfoto (E03, E04) | 12, 13, 17 |
| Schrift und Etiketten | Mono-Etiketten in Versalien mit Klammer-Glyphe (226 Vorkommen in 89 Dateien), Eckdaten in Mono, Abschnittsnummern „01“, „02“ | IBM Plex Sans; Überschriften in 700 mit enger Laufweite; Mono nur noch, wo Zeichen exakt gelesen werden (Code-Eingabe, Maße, Vorgangsnummer) | 06 |
| Linien und Zierrat | Profillinie (gezackter Schlüsselbart) unter Seitenköpfen und im Fuß, Zeichenpapier-Raster, Bereichsfarben je Rubrik | entfällt; Flächen nur Weiß, Hellgrau und ein Dunkelton; Karten mit Radius 16 | 06, 07 |
| Kategorien | Shop-Kategorien als nummerierte Textzeilen | Kategorieraster mit freigestellten Produktbildern (K01 bis K14) auf hellgrauen Kacheln, 6 Spalten am Desktop, 2 mobil | 08, 10, 12 |
| Karten | Karten mit Zeichnungen („Ohne Termin“, Projekte), Ratgeber nummeriert und ohne Bild | Bildkarten im Format 16:10 für Konfiguratoren (C01 bis C06) und Ratgeber (R01 bis R18) | 08, 09 |
| Farbe | Dunkelblau als Akzent, dazu Bereichsfarben je Rubrik | genau eine Handlungsfarbe: Variante A (Blau mit orangen Handlungsknöpfen) oder Variante B (nur Blau), Entscheidung D-FARBE | 06 |
| Kopf am Desktop | Wortmarke, 5 Menügruppen mit Megamenü (48-px-Icons, Mono-Zwischenzeilen), Warenkorb, Knopf „Termin anfragen“; keine Suche, keine Topbar | aufgeräumter Kopf: Wortmarke unverändert, großes Suchfeld, Menü-Knopf mit Flyout in drei Spalten, beschriftete Symbole; schmale Topbar mit der Erreichbarkeit im Wortlaut des Inhabers; eine zusätzliche sichtbare Navigationszeile nur nach D-NAV | 03, 07 |
| Kopf und Bedienung mobil | Wortmarke, Warenkorb, Menü; feste Aktionsleiste unten (Autoschlüssel, Nach Code, Termin anfragen, Anrufen) | Kopf scrollt weg und kommt beim Hochscrollen kompakt zurück; Suchfeld in voller Breite; nur drei Muster (2-Spalten-Raster, Wischleiste mit Anschnitt, Stapeln); Aktionsleiste nach D-LEISTE | 11 |
| Seitenköpfe der Unterseiten | großes Fach-Icon (112 px) oder Maßzeichnung im Kopf | Kopfbild aus der L-Familie; Maßzeichnungen wandern in einen Abschnitt „Messhilfe“ | 09 |
| Fehlerseite | Stiftzuhaltungs-Grafik und Profillinie | ruhiges Bild B05 mit viel Weißraum | 12 |

### 2.2 Was wegfällt (Kurzfassung der Wegfall-Liste)

Die vollständige Liste mit Fundstellen im Code steht in Dokument 06. Für deine Sichtprüfung in P7 genügt diese Kurzfassung:

1. Hub mit 15 Icon-Kacheln samt Code-Motiv aus Ziffern
2. Eingangsinszenierung und Fräsbahn-Animation auf der Startseite
3. alle dekorativen Zeichnungen und die Zeichnungs-Rückfallgrafik leerer Bildstellen
4. Profillinie (gezackte Linie) in Seitenköpfen, Abschnitten, Fuß und Fehlerseite
5. Mono-Etiketten (Eyebrows) und Mono als Zierschrift
6. Abschnittsnummern und die Fortschrittslinie im Ablauf
7. große Fach-Icons im Seitenkopf und Bereichs-Icons im Menü
8. Zeichenpapier-Raster und Bereichsfarben je Rubrik
9. Verläufe als Fläche, Glaseffekte, Bewertungsboxen ohne echte Quelle

**Bleibt, aber im neuen Stil (Funktion):** Live-Maßzeichnung Maß A/B in den Zylinder-Konfiguratoren, Schließplan-Planer, interaktive Code-Fundstelle, Messanleitung Profilzylinder, Schemata der Schließsysteme in Infokästen, Orientierungsrechner, Schalter „Bewegung“.

### 2.3 Was bleibt, wie es ist

- **Unantastbar ohne Inhaber (G9):** Preise und Preisregeln, Inhalte der Rechtstexte, Firmen- und Kontaktdaten, Wortmarke „SCHLÜSSELMACHER“ mit der farbigen „24“, das Verhalten von Zahlung, Konto und Einwilligung, Aufbewahrungsfristen. Die Farbe der „24“ ändert sich nur, wenn der Inhaber mit D-FARBE Variante A wählt.
- **Erreichbarkeit nur im Wortlaut des Inhabers** (`content/settings.json`, Zeilen 95 bis 99): „24 Stunden erreichbar“, „Notdienst rund um die Uhr“, „Werkstatt und persönliche Beratung nach Terminvereinbarung“. Kein Bild, keine Zeile und keine Bildunterschrift deutet ein Ladengeschäft rund um die Uhr an (R9).
- **Abläufe:** Kasse, Warenkorb, Konfigurator-Logik, Anfrage mit Vorgangsnummer und PDF, Terminbuchung mit Anzahlung, Widerrufsbutton, Pflichtangaben, Berechtigungsnachweis in jedem Schlüsselweg (Fahrzeugschein, Vollmacht, Sicherungskarte; Rote Linie R13). Es ändert sich nur das Aussehen.

---

## 3. Messbare Erfolgskriterien

Das Redesign ist erfolgreich, wenn alle Kriterien erfüllt sind. Die Liste der zu prüfenden Seiten und die Prüfkette stehen in Dokument 20.

| ID | Kriterium | Messung | Prüft | Wann |
|---|---|---|---|---|
| EK-01 | Jede Seite der Matrix in Dokument 12 (Abschnitt 2) zeigt die dort genannten Bild-IDs an der vorgesehenen Stelle; jede Seite mit Kopfbild-Platz hat ihr Kopfbild. Ausnahmen nur: Echtfoto-Plätze E01 bis E08, solange der Inhaber nicht geliefert hat, und Zeilen, für die Dokument 12 kein Bild vorsieht | CODE gleicht die Matrix gegen die Bildzuordnung ab (Liste in Dokument 20); du prüfst je Bereich mindestens eine Seite in der Vorschau | CODE, CHROME | P7, P8 |
| EK-02 | 100 % der KI-Bilder tragen sichtbar „KI-generiert“ als echten Text (mindestens 14 px, Kontrast mindestens 4,5:1 auf eigener Fläche); der Alt-Text endet auf „(KI-generiert)“; K19 bis K21 tragen „KI-generiert · Symbolbild“; nie steht „nicht KI-generiert“ oder „echtes Foto“ an einem generierten Bild | automatischer Test von CODE über alle Bildbausteine; deine Sichtprüfung bei 390 und 1440 px | CODE, CHROME | P7 |
| EK-03 | Kein Element der Wegfall-Liste (Abschnitt 2.2) ist auf einer geprüften Seite sichtbar | deine Sichtprüfung der Musterseiten, danach Stichproben; CODE belegt, dass die Bausteine nicht mehr eingebunden sind | CHROME, CODE | P7 |
| EK-04 | Mobil bei 390 px kein waagerechter Überlauf | Seitenbreite gleich Fensterbreite (`document.documentElement.scrollWidth` höchstens 390) auf jeder geprüften Seite; seitliches Wischen nur in Wischleisten | CHROME, CODE | P7 |
| EK-05 | Largest Contentful Paint unter 2,5 s und Cumulative Layout Shift unter 0,1, mobil, auf Startseite und `/autoschluessel` | Labormessung durch CODE in der Vorschau, Median aus drei Läufen; echte Nutzerdaten gibt es erst nach dem Livegang (unsicher, ob die Vorschau repräsentativ ist) | CODE | P7 |
| EK-06 | Je Seite genau ein Bild mit Vorrang (`loading="eager"`, `fetchPriority="high"`), alle anderen verzögert; jedes Bild mit `sizes` | Code-Prüfung | CODE | P7 |
| EK-07 | Der Inhaber gibt die Musterseiten Startseite und `/autoschluessel` frei | Freigabe des Nutzers im Seitenpanel und in seinem eigenen Chat mit CODE | Inhaber über Nutzer | H-6 |
| EK-08 | Kein Endbild zeigt Schrift, Ziffern, Logo, Marke, Kennzeichen, Hausnummer, Klingelschild oder ein erkennbares Gesicht; keines trägt das sichtbare Gemini-Zeichen; keines wurde beschnitten oder retuschiert, um ein Zeichen zu entfernen | Prüfung je Bild nach Dokument 17, Ziel 0 Funde | CHROME, CODE | P3 bis P5, P8 |
| EK-09 | Nur echtes Angebot: keine Kachel, kein Bild, kein Menüpunkt für Dinge aus Dokument 12, Abschnitt 4; konkrete Herstellermodelle nur mit Echtfoto | Abgleich gegen Dokument 12 | CHROME, CODE | P7 |
| EK-10 | Genau eine Handlungsfarbe; alle Text- und Knopfpaare mindestens 4,5:1 | Token-Test und Kontrastmessung | CODE | P7 |
| EK-11 | Unverändert: Preise, Rechtstexte, Firmen- und Kontaktdaten, Wortmarke (außer D-FARBE), Erreichbarkeit im Wortlaut, Kasse und Anfragewege, Berechtigungsnachweise | CODE: bestehende Tests grün, keine Wertänderung im Diff; du: Wortlautvergleich in der Vorschau | CODE, CHROME | P7 |
| EK-12 | Prüfkette grün (Typprüfung, Lint, Unit-Tests, DB-Tests, Build), keine Prüfung gelockert (G8) | Datenweiche und CI | CODE | P7, P8 |
| EK-13 | Bildprotokoll vollständig: eine Zeile je Generierung; Zahl der Downloads gleich Zahl der neuen Dateien; jede Datei mit Konto (K1 bis K5), Modell, Prompt-Kennung, Download-Zeit, Pixelmaßen, SHA-256 und Prüfergebnis | Abgleich Protokoll gegen Ordner | CHROME, CODE | P8 |
| EK-14 | Rechte-Liste: jedes Bild auf der Seite mit Herkunft (KI-generiert, Echtfoto des Inhabers, Herstellerbild mit nachgewiesenem Recht) | Liste nach Dokument 17 | CODE | H-7 |
| EK-15 | Fahrzeugdaten: jede gelieferte Reihe mit Quelle und Abrufdatum oder leer; kein erfundener Wert | Prüfregeln aus Dokument 19 | CODE | je Los in P6 |

---

## 4. Rollen und Zuständigkeiten

### 4.1 Wer was tut

| Rolle | Wer | Zuständig für | Gibt frei | Erreichbar über |
|---|---|---|---|---|
| **Inhaber** | Betriebsinhaber von SM24 | entscheidet über Gestaltung, Bilder, Texte, Preise und Sortiment; liefert die Echtfotos E01 bis E08; trifft die Entscheidungen D-* (Dokument 02, Abschnitt 7) | H-1 bis H-6 (inhaltlich) | nur über den Nutzer |
| **Nutzer** | Bediener von Chrome, nicht der Inhaber | richtet Chrome, Konten und Übergabeweg ein (P0); meldet Konten an; bestätigt Downloads, Kontowechsel und erlaubte Einstellungen; gibt Entscheidungen des Inhabers im Seitenpanel weiter; bestätigt bindende Entscheidungen zusätzlich selbst im Chat von CODE; lädt Dateien hoch, wenn der Übergabeweg das verlangt | H-0, H-7; überbringt H-1 bis H-6 | Seitenpanel von Claude in Chrome |
| **CHROME** | Claude in Chrome (du) | erzeugt Bilder in Gemini, prüft sie, führt das Bildprotokoll, übergibt sie an CODE; misst Referenzseiten bei Bedarf nach; erhebt Fahrzeugdaten; prüft die Vorschau; meldet jeden Schritt an CODE | nichts | Tab-Gruppe „SM24 Bilder“ |
| **CODE** | Claude-Code-Sitzung im Tab „CODE“ (claude.ai/code), Repository `umutcantezgel-cpu/schluesselmacher24` (öffentlich) | nimmt Bilder an, benennt sie nach Dokument 17 um, optimiert sie, erzeugt Kontaktbögen, prüft technisch; setzt das Redesign im Repository um (Dokumente 03 bis 11, 18, 20); trägt Entscheidungen erst nach Bestätigung des Nutzers in seinem eigenen Chat ein; committet nur freigegebene Endbilder; klärt seinen Arbeitsbranch selbst nach seinem LEITSTAND | nichts; gibt dir Schritte, keine Freigaben | Eingabefeld im Tab „CODE“ |

### 4.2 Was du (CHROME) tust

1. Du prüfst die Einrichtung des Nutzers in P0 und meldest Lücken.
2. Du arbeitest in Gemini immer nur in einem Konto, ein Auftrag je neuem Chat, streng nacheinander, mit den Prompts aus den Dokumenten 14 und 15 im Wortlaut. Du nimmst sie als fertige Textdateien aus `prompts/`, die `auftraege.csv` je Auftrag nennt (Abschnitt 8.1).
3. Du prüfst jedes Ergebnis nach Dokument 17, lädst nur über „In Originalgröße herunterladen“ herunter und schreibst jede Generierung ins Bildprotokoll (Konto, Modell, Prompt-Kennung, Zeiten, Datei, Maße, Prüfergebnis). Das Protokoll steht in der Google-Tabelle „SM24-Protokoll“ oder, auf dem Ersatzweg, bei CODE (Dokument 02, Regel 39).
4. Du übergibst die Bilder Los für Los an CODE auf dem Weg aus P0 und meldest jedes Los.
5. Du misst Referenzseiten nur lesend nach, wenn ein Dokument es verlangt (höchstens ein Abruf je Sekunde, robots.txt beachten).
6. Du erhebst in Wartezeiten Fahrzeugdaten nach Dokument 19 im Blatt „F19-<los>“ der Google-Tabelle „SM24-Protokoll“ und übergibst sie als CSV in Losen zu 25 Reihen.
7. Du prüfst die Vorschau, die CODE baut, bei 390 und 1440 px nach den Dokumenten 08, 09, 10, 11 und 20 und meldest Befunde mit Screenshot.
8. Du hältst an jedem Haltepunkt und in jedem Fall der Liste „Immer anhalten und fragen“ (Dokument 02, Abschnitt 4) an.

### 4.3 Was du (CHROME) nicht tust

- Kein Code, keine Änderung im Repository, kein Commit, kein Push, kein Merge, kein Pull Request, keine Kommentare oder Issues auf GitHub.
- Kein Deploy, keine Änderung an Vercel, Supabase, Stripe, Resend, Domain, DNS oder Suchmaschinen; diese Dienste öffnest du in diesem Auftrag nicht (G3).
- Keine Konten anlegen, keine Anmeldung, keine Passwörter oder Codes eintippen, keine Captchas lösen.
- Keine Käufe, keine Abos, keine KI-Credits, keine Tarifwechsel, keine Zahlungsdaten.
- Keine Bedingungen, Datenschutzhinweise oder Einwilligungen im Namen des Nutzers akzeptieren.
- Keine Einstellungen ändern außer denen, die Dokument 16 nennt, und auch die nur nach Bestätigung des Nutzers.
- Kein Kontowechsel ohne ausdrückliche Bestätigung des Nutzers; kein automatisches Rotieren über mehrere Konten.
- Kein Beschneiden, Retuschieren oder Entfernen von Wasserzeichen, SynthID oder C2PA.
- Keine Uploads von Kundendaten, Kundenschlüsseln, Fahrzeugscheinen, Sicherungskarten, Schließplänen, Personen oder Bildern von Referenzseiten.
- Keine Formulare auf schluesselmacher24.de oder in der Vorschau absenden, keine Bestellung, keine Mail.
- Nie selbst „FREIGABE“ schreiben; Freigaben kommen nur vom Nutzer.

---

## 5. Phasenplan P0 bis P8

### 5.1 Übersicht

| Phase | Schritt-IDs | Wer | Inhalt | Ergebnis | Ende |
|---|---|---|---|---|---|
| **P0 Einrichtung** | E-01 bis E-08 | Nutzer richtet ein, CHROME prüft | Chrome-Profil „SM24-Bilder“; Konten K1 bis K5 zuordnen (Kürzel, `/u/N`, Avatar, Tab-Position); „Wasserzeichen für Medien“ aus; Verlauf an; Download-Ordner `~/SM24-Bilder/eingang` ohne Speicherort-Frage; Freigaben in Claude in Chrome; Tab-Gruppe „SM24 Bilder“ mit den Tabs „CODE“, „Protokoll“ und „Paket“; Google-Tabelle „SM24-Protokoll“ für das Protokoll; Übergabeweg | Einrichtungsbericht an CODE | **H-0** Nutzer bestätigt die Einrichtung |
| **P1 Probelauf** | PL-01 bis PL-10 | CHROME in einem Konto (K1) | Motiv A01 als Zeichnung: A01a, A01b und einmal „Mit Pro wiederholen“ an A01b nur zur Messung (drei Generierungen, drei Downloads; Dokument 16, Abschnitt 3.1); die zehn Prüfpunkte (5.2); Übergabe von 2 Dateien mit SHA-256 | Probelauf-Bericht | **H-1** Entscheidung D-GENWEG |
| **P2 Musterrunde** | M-01 bis M-12 | CHROME | A01 als Zeichnung und als Render; A02 als Zeichnung und als Render, je mit orangem und blauem Akzent (zusammen 6); H01a, H02a, H03a je als Desktop 21:9 und Mobil 9:16 (6) | Kontaktbogen (erstellt CODE) | **H-2** Entscheidungen D-KACHELSTIL, D-FARBE, D-HERO |
| **P3 Produktion P1** | G-P1-01 und folgende, Lose zu 10 Aufträgen nach `auftraege.csv` | CHROME | alle 41 Motive der Priorität 1 mit je 3 Varianten, Hero je in 2 Formaten | nach jedem Los Übergabe und Prüfung nach Dokument 17 | **H-3** Inhaber wählt die Varianten P1 |
| **P4 Produktion P2** | G-P2-01 und folgende | CHROME | 58 Motive der Priorität 2 mit je 2 Varianten | wie P3 | **H-4** Auswahl P2 |
| **P5 Produktion P3** | G-P3-01 und folgende | CHROME | 20 Motive der Priorität 3 mit je 1 Variante | wie P3 | **H-5** Auswahl P3 |
| **P6 Fahrzeugdaten** | F19-01 und folgende (`F19-<los>`) | CHROME, auch in Wartezeiten | Erhebung nach Dokument 19, Lose zu 25 Reihen | je Los CSV an CODE | kein eigener Haltepunkt; Prüfung je Los durch CODE |
| **P7 Prüfung der Umsetzung** | PR-01 und folgende | CHROME prüft die Vorschau von CODE | Musterseiten Startseite und `/autoschluessel` nach den Dokumenten 08, 11 und 20 bei 390 und 1440 px; nach H-6 weitere Prüfrunden für die übrigen Seiten | Prüfbericht mit Screenshots | **H-6** Inhaber gibt die Musterseiten frei, dann baut CODE den Rest |
| **P8 Abschluss** | AB-01 und folgende | CHROME und CODE | Bildprotokoll vollständig, Rechte-Liste, Restbefunde, offene Echtfotos | Abschlussbericht | **H-7** Nutzer bestätigt den Abschluss |

Was an jedem Haltepunkt genau vorgelegt wird und wer freigibt, steht in Dokument 02, Abschnitt 3. Die Einzelhandlungen hinter den Schritt-IDs legen Dokument 16 (P0 bis P5), Dokument 19 (P6) und Dokument 20 (P7, P8) fest.

### 5.2 Die zehn Prüfpunkte des Probelaufs

Alles, was in diesem Paket als „unsicher“ markiert ist, wird an einem dieser Punkte geklärt. Das Ergebnis geht in den Probelauf-Bericht für H-1; CODE passt danach Zeitplan und Mengengerüst an.

| ID | Was geklärt wird | Warum unsicher |
|---|---|---|
| PL-01 | Welches Bildmodell die App anzeigt (Nano Banana 2 oder 2.1) und woran „Lite“ zu erkennen ist | Nano Banana 2.1 ist für die App angekündigt, in der Hilfe nicht genannt |
| PL-02 | Ob es ein Bedienelement für das Seitenverhältnis gibt und ob der Formatsatz im Prompt das Format trifft | kein Bedienelement belegt; Google nennt nur den Weg über den Prompt. P1 prüft 1:1; 21:9 und 9:16 prüft die Musterrunde (M-07 bis M-12) mit, 3:2, 4:3 und 16:9 das erste Los, in dem sie vorkommen |
| PL-03 | Dateiname, Dateiformat, Pixelmaße und Dateigröße nach „In Originalgröße herunterladen“ | nur Fremdbelege (zufälliger Name, PNG oder WebP); offen, ob 21:9 in 2K breit genug für 2560 px am Desktop ist |
| PL-04 | Ob das sichtbare Gemini-Zeichen fehlt, wenn „Wasserzeichen für Medien“ aus ist | Standardwert der Einstellung unbelegt |
| PL-05 | Verbrauch der Nutzungsanzeige je Bild und je „Mit Pro wiederholen“, Zeit bis zur Erneuerung, Wortlaut der Meldung am Limit | Google nennt keine Bildzahlen; ein Testbericht maß etwa 1 % je Bild; Wochenlimit unbekannt |
| PL-06 | Ob Claude in Chrome jeden Download einzeln bestätigen lässt | auch bei „Immer erlauben“ dokumentiert; bei „Skip all approvals“ unklar |
| PL-07 | Ob der Upload eines eigenen Bildes als Stilreferenz in Gemini klappt (unter 10 MB) | Weg über Seitenleiste oder Claude Code nicht getestet |
| PL-08 | Ob sich ein Gemini-Chat umbenennen lässt | nicht belegt |
| PL-09 | Ob C2PA-Daten in der Datei stehen und die Bildoptimierung der Website überstehen (prüft CODE) | Werkzeug ungetestet |
| PL-10 | Ob der Übergabeweg zwei Testdateien unverändert ankommen lässt (SHA-256 vor und nach der Übergabe gleich) | Chat-Upload in Cloud-Sitzungen nicht offiziell dokumentiert; Ordner-Verbindung braucht Claude Desktop auf Mac oder Linux |

### 5.3 Abhängigkeiten zwischen den Phasen

- P0 bis P2 laufen streng nacheinander. Ohne H-1 beginnt keine Musterrunde, ohne H-2 keine Serienproduktion der A-Kacheln.
- In P3 laufen Motive, die nicht vom Kachelstil abhängen (H, K, F, L, C, B), unabhängig von der Akzentfrage; A-Motive erst nach H-2.
- P6 läuft immer dann, wenn ein Konto ruht, ein Haltepunkt wartet oder CODE ein Los prüft.
- P7 beginnt, sobald CODE die Musterseiten in der Vorschau zeigt, frühestens nach H-3. Vollständig sind die Musterseiten erst mit Bildern der Priorität 2: Die Startseite braucht auch K05, K06, K10 bis K14 und R01 bis R04, die Seite `/autoschluessel` auch L02 bis L07 und L09 bis L14. Realistisch fällt H-6 deshalb nach H-4. Bis dahin zeigt CODE Lücken sichtbar markiert, nie mit fremden oder erfundenen Bildern.
- Nichts geht live. Auch nach H-6 und H-7 entscheidet über einen Livegang allein der Inhaber außerhalb dieses Pakets (G3).

---

## 6. Mengengerüst

### 6.1 Motive nach Familie und Priorität

| Familie | Inhalt | P1 | P2 | P3 | Summe |
|---|---|---|---|---|---|
| H | Hero Startseite | 3 | 0 | 0 | 3 |
| A | Aufgaben-Kacheln | 6 | 0 | 0 | 6 |
| F | Fahrzeugklassen | 2 | 4 | 0 | 6 |
| K | Kategorie- und Formfreisteller | 14 | 7 | 0 | 21 |
| L | Leistungsseiten | 10 | 35 | 9 | 54 |
| C | Konfigurator- und Werkzeugkarten | 4 | 2 | 0 | 6 |
| R | Ratgeber und Tutorials | 0 | 8 | 10 | 18 |
| B | Bänder und Abschnittsbilder | 2 | 2 | 1 | 5 |
| **Summe** | | **41** | **58** | **20** | **119** |

Dazu 8 Echtfotos E01 bis E08, die nicht generiert werden und nur der Inhaber liefern kann (Dokument 12, Abschnitt 7).

### 6.2 Generierungen

| Phase | Umfang | Generierungen | Lose zu 10 |
|---|---|---|---|
| P1 Probelauf | A01a, A01b und einmal „Mit Pro wiederholen“ an A01b, nur zur Messung | 3 | keine |
| P2 Musterrunde | 6 A-Muster und 6 Hero-Muster | 12 | keine |
| P3 Produktion P1 | 41 Motive × 3 Varianten = 123, dazu Hero mobil 9:16 je Variante 3 × 3 = 9 | 132 | 13 (G-P1-01 bis G-P1-13), Nachbesserung ab G-P1-14 |
| P4 Produktion P2 | 58 Motive × 2 Varianten | 116 | 12 (G-P2-01 bis G-P2-12) |
| P5 Produktion P3 | 20 Motive × 1 Variante | 20 | 2 (G-P3-01, G-P3-02) |
| **Summe laut Bildliste** | Musterrunde 6 + 132 + 116 + 20 | **rund 274** | |
| Nachbesserung etwa 20 % | Ausschuss, Neuversuche, „Mit Pro wiederholen“ | rund 55 | eigene Lose am Ende der Phase |
| **Gesamt** | | **rund 330** | **rund 33** |

Zählweise nach Dokument 16, Abschnitt 6.5: Die Summe von rund 274 zählt in der Musterrunde nur die 6 A-Muster. Die 6 Hero-Muster H01a bis H03a gehen als Variante a in P3 ein, wenn der Inhaber sie nicht verwirft; dann entstehen in P3 für den Hero nur noch die Varianten b und c. Die 3 Generierungen des Probelaufs kommen hinzu (A01a, A01b und die Pro-Messung an A01b; Klärung K-07, Dokument 20). Den Plan aller Lose mit jedem Auftrag enthält `auftraege.csv` (Dokument 16, Abschnitt 8.2).

### 6.3 Fahrzeugdaten

Grundlage sind die 624 Pkw-Reihen des Katalogs, absteigend nach Bestand. Dokument 19 teilt sie in 25 Lose zu 25 Reihen (F19-01 bis F19-25; Los 25 hat 24 Reihen), übergeben als CSV, und in vier Wellen:

| Welle | Lose | Reihen | Anteil der Pkw in Deutschland (kumuliert, laut Dokument 19) |
|---|---|---|---|
| 1 | F19-01 bis F19-04 | 100 | 73,8 % |
| 2 | F19-05 bis F19-08 | 100 | 88,7 % |
| 3 | F19-09 bis F19-14 | 150 | 95,25 % |
| 4 | F19-15 bis F19-25 | 274 | 97,3 % |

Vorrang hat Welle 1. In Los 01 geht nach drei Reihen eine Probe (F19-01a) an CODE. Weitere Wellen (Reihen aus einer zweiten Quelle, danach Krafträder) entscheidet CODE nach Dokument 19. Wie viele Generationen je Reihe entstehen, ist offen (unsicher, abhängig von der Quellenlage).

---

## 7. Zeitschätzung (unsicher)

Die Schätzung hängt vom Kontingent der Konten, von der Download-Bestätigung je Datei und von der Wartezeit an den Haltepunkten ab. CODE aktualisiert sie nach dem Probelauf mit den Messwerten aus PL-05 und PL-06.

**Annahmen:** je Generierung 3 bis 5 Minuten (Konto prüfen, neuer Chat, Prompt einfügen, Erzeugung, Sichtprüfung, Screenshot, Download mit Bestätigung, Protokoll); je Los zusätzlich etwa 10 Minuten für Übergabe und Meldung; etwa 1 % Kontingent je Bild und Ruhe ab 80 % (also rund 75 bis 80 Bilder je Konto und 5-Stunden-Fenster, unsicher, PL-05); das Wochenlimit ist unbekannt.

| Phase | aktive Arbeitszeit CHROME | Hinweis |
|---|---|---|
| P0 | 1 bis 2 h | überwiegend Arbeit des Nutzers |
| P1 | 1 bis 2 h | danach Warten auf H-1 |
| P2 | 1 bis 1,5 h | danach Warten auf H-2; Kontaktbogen von CODE |
| P3 | 9 bis 13 h | 132 Generierungen plus Nachbesserung, 2 bis 3 Kontingentfenster eines Kontos |
| P4 | 8 bis 11 h | 116 Generierungen plus Nachbesserung |
| P5 | 1,5 bis 2 h | 20 Generierungen plus Nachbesserung |
| P7 | 2 bis 4 h je Prüfrunde | mindestens zwei Runden (Musterseiten, Rest) |
| P8 | 1 bis 2 h | |
| **Summe ohne P6** | **rund 27 bis 42 h** | verteilt auf 1 bis 3 Wochen Kalenderzeit, je nach Antwortzeit des Inhabers |
| P6 zusätzlich | etwa 4 h je Los; Welle 1 etwa 17 h; alle 25 Lose etwa 80 bis 105 h | Schätzung aus Dokument 19 (etwa 10 Minuten je Reihe, unsicher); läuft in Wartezeiten mit, ohne festen Termin, in Blöcken von höchstens 2 Stunden |

Wichtig für die Planung: Wenn Claude in Chrome jeden Download bestätigen lässt (PL-06), muss der Nutzer während der Produktion erreichbar sein. Bei rund 330 Generierungen sind das rund 330 Klicks.

---

## 8. Lesereihenfolge

### 8.1 Was du (CHROME) vor welcher Phase liest

| Wann | Dokumente | Wozu |
|---|---|---|
| vor dem Start | PROMPT.md, dann 01, 02 | Auftrag, Regeln, Haltepunkte |
| P0 Einrichtung | 01, 02, 16 (Abschnitt 2) | Einrichtung prüfen, Konten zuordnen, Übergabeweg |
| P1 Probelauf | 16 (Abschnitt 3), 17 (Abschnitte 1 und 3); die Promptdateien `prompts/14-A01-Z-a.txt` und `prompts/14-A01-Z-b.txt` | Bedienung in Gemini, Protokoll, Prüfung, Übergabe |
| P2 Musterrunde | 13, 14 (Abschnitt 5), 16 (Abschnitt 4); in `auftraege.csv` die Lose M-01 bis M-12 mit ihren Dateien aus `prompts/` | Bildsprache, Prompts für A01, A02, H01 bis H03 |
| P3 bis P5 Produktion | `auftraege.csv` und `prompts/`; 14, 15, 16, 17, 12 | Auftrag, Los und Promptdatei; Prüfpunkte je Motiv (14, 15), Bedienung, Prüfung und Übergabe, Zuordnung Bild zu Seite |
| P6 Fahrzeugdaten | 19, 18 | Erhebungsauftrag; aus 18 nur die Abschnitte, die Dokument 18 für dich nennt |
| P7 Prüfung der Umsetzung | 08, 09, 10, 11, 06, 07, 20 | Sollzustand der Seiten, Mobil, Tokens, Komponenten, Abnahme |
| P8 Abschluss | 17, 20 | Vollständigkeit von Protokoll, Rechte-Liste, Abnahme |
| bei Bedarf | 03, 04, 05 | nur wenn CODE um ein Nachmessen der Referenzseiten bittet (Schritt-ID REF-<Dokument>-<nn>, Dokument 02, Abschnitt 5.2) |

Vor jedem Haltepunkt liest du in Dokument 02 den Abschnitt zu diesem Haltepunkt neu.

**Wie du das Paket liest:** Jede Datei öffnest du als Rohtext über raw.githubusercontent.com im Tab „Paket“ (Adresse in PROMPT.md, Abschnitt 2; nur lesen). Für die Bilder gibt es zwei Hilfen:

- **`auftraege.csv`**: alle 292 Bildaufträge der Musterrunde und der Produktion in Arbeitsreihenfolge, mit den Spalten `los`, `nr_im_los`, `auftrag_id`, `stil`, `akzent`, `prompt_ref`, `prompt_datei`, `seitenverhaeltnis_soll`, `bild_id`, `variante`, `titel`, `prioritaet`, `datei_final`, `ordner_final`, `alt_text`, `hinweis`. Die Lose entsprechen Dokument 16, Abschnitte 4.2 und 8.2. Für A01 bis A06 stehen je Auftrag mehrere Zeilen (Stil und Akzent); du nimmst nur die Zeile mit der Wahl aus H-2.
- **`prompts/`**: eine Textdatei je `prompt_ref`, Dateiname `prompts/<Dokument>-<Bild-ID>-<Fassung ohne +>-<Variante>.txt`, etwa `prompts/14-A01-Z-a.txt`, `prompts/14-A02-ZO-b.txt`, `prompts/14-H01-M-c.txt`, `prompts/15-L08-S-c.txt`. Jede Datei ist ein wortgetreuer Auszug aus Dokument 14 oder 15; Varianten b und c sind schon eingesetzt.

Dokument 14 und 15 bleiben die Quelle und der Rückfall: Dort stehen Alt-Text und Prüfpunkte je Motiv, und ist eine Promptdatei nicht lesbar, nimmst du den Prompt von dort (Dokument 16, Abschnitt 5.2). Den Probelauf (P1) führt `auftraege.csv` nicht; dafür gelten die zwei Dateien aus der Zeile P1. Weichen `auftraege.csv`, eine Promptdatei und Dokument 14, 15 oder 16 voneinander ab, hältst du an und fragst CODE.

### 8.2 Dokumente vor allem für CODE

03 bis 11 (Referenzen, Designsystem, Komponenten, Seiten, Shop, Mobil), 18 (Fahrzeugdatenbank) und 20 (Umsetzung und Abnahme). Dazu braucht CODE 12 (Zuordnung Bild zu Seite) und 17 (Annahme, Benennung, Formate, Kennzeichnung der Bilder). 01 und 02 geben CODE den Rahmen und das Nachrichtenformat. Nach Änderungen an 12, 14, 15 oder 16 erzeugt CODE `auftraege.csv` und `prompts/` neu (`werkzeuge/prompts_extract.py`, README des Pakets).

### 8.3 Für Inhaber und Nutzer

Dieses Dokument, Dokument 02 Abschnitt 7 (alle Entscheidungen D-* mit Empfehlung), Dokument 12 (was gezeigt wird, welche Echtfotos fehlen) und Dokument 20 (Abnahme und Freigaben).

---

## Offene Fragen an den Inhaber

| Nr | Frage | Empfehlung | Folge ohne Antwort | Entscheidung |
|---|---|---|---|---|
| F-01-1 | Ist die Auslegung von „kein Überblick“ richtig: Der Hub mit 15 Icon-Kacheln entfällt, an seine Stelle treten Hero-Foto und sechs Bildkacheln ohne eigene Überschrift? | ja, weil sie dem Bauplan von sicher24 entspricht und jeder Weg im ersten Bildschirm erreichbar bleibt | CODE baut den Ersatz nicht; der Hub bleibt live; die A-Bilder entstehen trotzdem und werden nur in der Vorschau gezeigt | D-HUB |
| F-01-2 | Sollen die Kachelbilder wie bei sicher24 als feine Produktzeichnung entstehen oder als fotorealistisches Render? | am Musterbild entscheiden (A01 und A02 in beiden Stilen); Vorgabe ist die Zeichnung, weil der Nutzer die Bilder genau wie auf den Referenzseiten will | Vorgabe Zeichnung gilt; ihre Serienproduktion beginnt erst nach ausdrücklicher Bestätigung an H-2 | D-KACHELSTIL |
| F-01-3 | Gelten die Erfolgskriterien EK-01 bis EK-15, insbesondere die Musterseiten Startseite und `/autoschluessel` und die Grenze von 2,5 s für den LCP? | ja | die Kriterien gelten wie vorgeschlagen | keine D-Entscheidung; Abnahme in Dokument 20 |
| F-01-4 | Gehören die Konten K1 bis K5 dem Betrieb, sind sie einzeln bezahlt und nicht mit anderen Personen geteilt? | nur solche Konten nutzen; zuerst nur K1 | nur K1; weitere Konten bleiben ungenutzt | D-GENWEG |
| F-01-5 | Liefert der Inhaber die Echtfotos E01 bis E08, zuerst E03 und E04 für die Kaufwege BKS PZ 88 und ABUS Magtec.1500? | ja, E03, E04 und E01 zuerst | die Plätze bleiben ohne Bild; kein Ersatz durch KI-Bilder | D-ECHTFOTOS |
| F-01-6 | Zu welchen Zeiten ist der Inhaber für Entscheidungen an den Haltepunkten erreichbar? | feste Zeitfenster vereinbaren, etwa nach jeder Produktionsphase | du wartest am Haltepunkt und arbeitest in der Zeit an den Fahrzeugdaten (P6); Schweigen gilt nie als Freigabe | alle Haltepunkte |

---

## Prüfliste

- [ ] Kopfblock mit Zweck, Leser, Abhängigkeiten und Stand 05.12.2026 vorhanden.
- [ ] Inhaberwunsch mit den Kernsätzen im Wortlaut; Auslegung „kein Überblick“ als Entscheidung D-HUB markiert.
- [ ] Leitbild in einem Satz; keine Schrift von Pfeiffer & May vorgeschlagen.
- [ ] Vorher und nachher für Startseite, Bilder, Schrift, Zierrat, Kategorien, Karten, Farbe, Kopf, Mobil, Seitenköpfe, Fehlerseite.
- [ ] Wegfall-Liste in Kurzform; Funktionszeichnungen ausdrücklich ausgenommen.
- [ ] Unantastbares nach G9 und Erreichbarkeit im Wortlaut von `content/settings.json`, Zeilen 95 bis 99.
- [ ] Erfolgskriterien EK-01 bis EK-15 mit Messweg, Prüfer und Zeitpunkt.
- [ ] Rollen Inhaber, Nutzer, CHROME, CODE; was CHROME tut und nicht tut.
- [ ] Phasen P0 bis P8 mit Schritt-IDs und Haltepunkten H-0 bis H-7 exakt wie im Phasenplan.
- [ ] Prüfpunkte PL-01 bis PL-10 mit Zuordnung des Unsicheren.
- [ ] Mengengerüst: 119 Motive (41, 58, 20), rund 274 Generierungen, rund 330 mit Nachbesserung, Fahrzeugdaten in Losen zu 25.
- [ ] Zeitschätzung als unsicher gekennzeichnet, mit Annahmen.
- [ ] Lesereihenfolge je Phase und Dokumente für CODE.
- [ ] Offene Fragen mit Empfehlung, Folge ohne Antwort und D-ID.
- [ ] Keine E-Mail-Adressen, keine Kontonamen außer K1 bis K5, keine internen Zahlen, keine Kundendaten.

---

## Anhang F · Festlegungen 1 bis 21

Die Dokumente 02 bis 20 verweisen mit „Festlegung N“ auf diesen Anhang. Die Festlegungen stammen aus der Analyse vom 04. und 05.12.2026, die nicht zum Paket gehört. Wo ein späteres Dokument genauer ist, nennt Dokument 20 im Abschnitt „Paketinterne Klärungen“ (K-01 bis K-41) die verbindliche Fassung. Keine Festlegung ersetzt eine Entscheidung des Inhabers (D-*), eine Grenze G1 bis G13 oder eine Rote Linie.

1. **Schrift:** IBM Plex Sans bleibt (liegt lokal, A-003). Poppins, Montserrat und Inter stehen auf der Anti-Slop-Liste S1 (`AUFTRAG.md` §12) und sind tabu. Den Eindruck von sicher24 erreichen wir über Gewicht 700, enge Laufweite (−0,02 bis −0,025 em) und große Überschriften. IBM Plex Mono nur für Codes und Maße in Eingabefeldern, nie als Zierbeschriftung.
2. **Farbe ist eine Entscheidung des Inhabers (D-FARBE, Haltepunkt H-2):** Der Inhaber wünschte am 28.11. Orange als wichtige Markenfarbe (MA-61, MA-65); live ist seit A-074 und A-078 Dunkelblau. Variante A „Blau + Orange“: SM24-Blau trägt die Marke, ein eigenes dunkles Orange ist die einzige Handlungsfarbe (Hauptknöpfe, Kachelpfeile, Zahlkreise, die „24“ nur nach F-04-1). Variante B „Nur Blau“: Handlungsfarbe #123780 wie heute. `area-theme.test.ts` („kein Orange“) wird nur nach dokumentierter Entscheidung fachlich geändert, nie gelockert (G8). In den Bildern trägt nur A02 Farbe; die Musterrunde zeigt A02 je mit orangem und mit blauem Akzent (K-01).
3. **Anti-Slop bleibt gültig (G8):** keine Verläufe als Fläche, kein Glas, keine Standard-Icons oder Emojis, nicht derselbe Radius auf mehr als 40 % der Flächen (Karten 16, Knöpfe 10, Felder 8, Bildecken 12, Pillen voll), höchstens ein Raster aus drei oder mehr gleich gebauten Icon-Karten je Ansicht (Bildkacheln sind keine Icon-Karten; die Abwägung steht im Slop-Audit), kein zentrierter Einstieg mit zwei gleichrangigen Knöpfen (Hero linksbündig, ein Hauptknopf und ein Textlink).
4. **Hub-Ablösung (D-HUB):** Der Hub ist durch den Nordstern, die Abnahme Z-04, ANFORDERUNGEN G-01 bis G-05 und `hub.test.tsx` gebunden. CODE baut erst nach einem Eintrag in `ENTSCHEIDUNGEN.md` (Inhaber über Nutzer, 05.12.2026: kein Überblick, keine Designelemente, Leitbild sicher24 und P&M) und ändert die Tests fachlich, gleich streng. Ersatz: Hero und sechs Aufgaben-Kacheln mit Bild nach dem Muster von sicher24. Die Aufgabe des Hubs, jeden Weg im ersten Bildschirm erreichbar zu machen, übernehmen Suche, Menü und Kacheln.
5. **Ehrliche Bilder (Rote Linien R4, R7, Rote Linie R11, Rote Linie R12, G-46, MA-68):** KI-Bilder sind erlaubt für Produkte, Szenen und Situationen; nie als „unsere Werkstatt“, „unser Team“ oder „Kundenauftrag“ ausgegeben; keine erkennbaren Personen (nur Hände); keine Schrift, keine Marken, keine Logos, keine Kennzeichen im Bild. Konkrete Modelle von BKS, ABUS oder Burg-Wächter nur als Herstellerbild mit Rechten oder als Echtfoto. Jedes generierte Bild trägt sichtbar „KI-generiert“ (Festlegung 12); nie „nicht KI-generiert“ oder Ähnliches.
6. **Bildweg (D-BILDWEG, Empfehlung Mischform):** Freigegebene Gestaltungsbilder (H, A, K, F, L, C, R, B) liegen statisch im Repository unter `src/bilder/<ordner>/sm24-<id>-<slug>.webp` und werden statisch importiert (Maße und Unschärfe-Vorschau automatisch, funktioniert im Schaufenster ohne Datenbank). Sortiments- und Werkstattfotos kommen später über Payload-Medien und Bildstellen. Entwürfe und Varianten nie ins Repository (A-080, G13). Next 16: `images.qualities` setzen (etwa [60, 75, 85]), `formats` AVIF und WebP, immer `sizes`, LCP-Bild mit `loading="eager"` und `fetchPriority="high"` (kein `priority`).
7. **Bildstellen-Formate:** `16/9`, `4/3`, `1/1`, `3/2` und `21/9` gibt es schon (`src/lib/types.ts:21`, `bild-flaeche.tsx`). Additiv neu sind drei Verhältnisse mit Schlüsseln nach dem Verhältnis: `'8/3'` (Hero Desktop), `'16/10'` (Karten C und R) und `'15/26'` (Hero mobil); einen Schlüssel `hero-mobil` gibt es nicht (K-03, K-26, K-32).
8. **Muster vor Masse (MA-68, Lehre aus A-078):** Erst Startseite und eine Musterunterseite (`/autoschluessel`) mit freigegebenen Bildern als Vorschau, dann alle Seiten. Nichts geht live ohne Freigabe (A-085, G3).
9. **Branch:** Das Paket liegt auf `claude/affectionate-franklin-15l40a`. Auf welchem Branch die umsetzende CODE-Sitzung baut, klärt sie nach ihrem LEITSTAND (dort: `claude/charming-heisenberg-q4ocfc`); die Frage steht in Dokument 20.
10. **Bestehende Abläufe bleiben unangetastet:** Kasse, Warenkorb, Preise, Konfigurator-Logik, Anfrage und PDF, Rechtstexte, Pflichtangaben, Widerrufsbutton, Berechtigungsnachweis (Rote Linie R13: Fahrzeugschein, Vollmacht, Sicherungskarte). Nur das Aussehen ändert sich. Neue Funktionen (etwa die Seitensuche, F-03-5) nur nach Freigabe.
11. **Eine Handlungsfarbe:** Beide Farbvarianten sind regelkonform, solange es genau eine Handlungsfarbe gibt. Dokument 06 liefert beide Tokensätze vollständig. Bevor die Variante an einer Stelle umschaltbar ist, ordnet CODE jede Verwendung von `primary` ein (K-25). Der Inhaber entscheidet an der Musterrunde (A02 in beiden Akzenten) und an zwei Vorschaubildern der Startseite. Ohne Antwort gilt Variante B, weil sie nichts Bestehendes ändert.
12. **Kennzeichnung:** BKS kennzeichnet KI-Bilder mit einem kleinen Etikett unten rechts (12 px, 75 % deckend). SM24 macht es barrierefrei besser: „KI-generiert“ als echter Text mit mindestens 14 px, Kontrast mindestens 4,5:1 auf eigener Fläche, unten rechts im Bild oder als Zeile im Kachelfuß (Schwelle K-09), dazu am Ende des Alt-Texts „(KI-generiert)“. Gesteuert wird das über ein Feld je Bild (statische Bildkarte oder Payload-Medienfeld `kiGeneriert`). In Kaufwegen „KI-generiert · Symbolbild“.
13. **Container:** Inhalt 1280 px, Shop-Listen bis 1440 px.
14. **Korrekturen nach der Messung von sicher24:**
    - Die Aufgaben-Kacheln bei sicher24 sind Illustrationen (Tusche, Schraffur, graue Lavur), keine Fotorenderings; das Objekt füllt 90 bis 95 %; nur eine von sechs Kacheln hat Farbe. Vorgabe STIL-A-ZEICHNUNG, STIL-A-RENDER nur als Alternative in der Musterrunde (K-02). Die heutigen SM24-Zeichnungen (blaue Linien als Zierde) entfallen; die Kachelbilder sind Produktbilder in Illustrationsform, und die Musterrunde fragt den Inhaber ausdrücklich.
    - Hero: Der dunkle Freiraum steckt im Foto, es gibt keine CSS-Überlagerung. Desktop 8:3 (2560 × 960), mobil eigenes Hochformat 15:26 (Anzeigebasis 750 × 1300, Master 1170 × 2028, K-03); erzeugt in 21:9 und 9:16; mobil bleibt die obere 65 % frei (K-04).
    - Kopf: Desktop ohne sichtbare Hauptnavigation (Burger mit Menü in drei Spalten, Logo, großes Suchfeld, drei beschriftete Symbole), nicht fixiert; mobil scrollt er weg und kommt beim Hochscrollen kompakt wieder (Einzelheiten K-13 bis K-16). Ob am Desktop zusätzlich eine Navigationszeile steht, entscheidet der Inhaber (D-NAV); Empfehlung: nein.
    - Flächen: Weiß, Hellgrau, ein Dunkelton; Karten Radius 16; Sektionen 80/56 px, mobil 48/24 px; Raster 1280/1208 px, Spaltenabstand 24 (mobil 12).
    - Mobil nur drei Muster: Raster mit zwei Spalten, Wischleiste mit Anschnitt, Stapeln. Links „Alle … →“ stehen mobil unter dem Inhalt.
    - Nicht übernehmen: grüner Warenkorbknopf (2,05:1), Grau der Artikelnummern (4,26:1), Bewertungsbox aus Glas, Siegel und Bewertungen ohne Beleg, Teamfoto ohne echtes Foto, Eigenmarke.
    - Karten- und Ratgeberbilder bei sicher24 in 16:10 (800 × 500), Motiv mittig, damit es auch einen Zuschnitt auf etwa 1,3:1 übersteht.
15. **Konten:** Kein automatisches Rotieren über fünf Konten (Missbrauchserkennung, Nutzungsbedingungen, `robots.txt` sperrt `/app/`). CHROME arbeitet immer nur in einem Konto; ein Kontowechsel geschieht nur nach ausdrücklicher Bestätigung des Nutzers im Seitenpanel. Die Konten müssen dem Betrieb gehören und einzeln bezahlt sein. Probelauf mit einem Konto; reicht es, bleiben die anderen ungenutzt. Plan B (D-GENWEG): Gemini-API mit bezahltem Schlüssel aus der CODE-Sitzung (kein sichtbares Wasserzeichen, Seitenverhältnis als Parameter, etwa 0,05 $ je 2K-Bild). Den Schlüssel legt nur der Inhaber an (G3, G4).
16. **Wasserzeichen:** In jedem genutzten Konto steht „Wasserzeichen für Medien“ auf Aus (Einstellung des Nutzers, Dokument 16). Nie beschneiden, nie retuschieren, keine Entferner; ein Bild mit sichtbarem Zeichen wird neu erzeugt. Unsichtbare Kennungen (SynthID, C2PA) nie gezielt entfernen.
17. **Gemini-Bedienung:** Modell Nano Banana 2 (Standard), „Mit Pro wiederholen“ nur bei Ausschuss eines P1-Motivs und einmal im Probelauf zur Messung. Seitenverhältnis über den Formatsatz im Prompt (ob es ein Bedienelement gibt, prüft PL-02). Download „In Originalgröße herunterladen“ (2K). Ein Auftrag je neuem Chat, streng nacheinander. Dateinamen sind zufällig; die Zuordnung läuft über das Bildprotokoll mit sekundengenauer Download-Zeit, Pixelmaßen und Merkmalen; umbenannt wird nach Dokument 17. Keine Auftrags-ID in den Prompt. Keine Fotos von Kunden, Schlüsseln, Sicherungskarten oder Schließplänen hochladen.
18. **Ruheregel je Konto:** Ein Konto ruht bei einer Nutzungsanzeige ab 80 % des Fünf-Stunden-Fensters, bei einem Wechsel auf „Lite“ oder Flash-Lite, bei einer Limit-Meldung oder nach zwei Fehlschlägen in Folge. Wartezeiten nutzt CHROME für die Fahrzeugdaten (Dokument 19).
19. **Übergabe der Bilder an CODE** (Reihenfolge; im Probelauf mit zwei Dateien und SHA-256 getestet): (1) Ordner-Verbindung der Claude-Desktop-App zur Cloud-Sitzung (Einstellungen, Claude Code, Remote Control, Ordner `~/SM24-Bilder`); (2) Datei-Upload in den Chat der CODE-Sitzung; (3) Google-Drive-Ordner „SM24-Bilder“, den CODE über den Drive-Connector liest. Nie über das öffentliche GitHub-Repository; nur freigegebene, optimierte Endbilder committet CODE (A-080, G13).
20. **Recht (Einordnung zur Prüfung, Rote Linie R10):** Art. 50 Abs. 4 KI-VO gilt seit 02.08.2026; fotorealistische Darstellungen sind wahrscheinlich zu kennzeichnen, deshalb trägt jedes KI-Bild sichtbar „KI-generiert“. UWG: Im Shop als Produktbild nur echte Fotos; KI-Bilder dort höchstens als gekennzeichnete Kategorie- oder Symbolbilder. Keine Bilder, die Öffnungs- oder Einbruchstechniken anleiten.
21. **Claude in Chrome:** keine Konten anlegen, nichts kaufen, keine Captchas umgehen, keine Bedingungen im Namen des Nutzers annehmen, keine Einstellungen außer den in Dokument 16 genannten (und die nur nach Bestätigung). Downloads brauchen eine Bestätigung je Datei. `chrome://`-Seiten sind nicht erreichbar. Eigenes Chrome-Profil „SM24-Bilder“ ohne Bank-, Mail- und Verwaltungskonten.
