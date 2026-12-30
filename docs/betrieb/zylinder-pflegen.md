# Zylinder pflegen: Hersteller, Bauformen, Maße, Preise und Optionen

Diese Anleitung ist für das Team im Adminbereich unter `/admin`. Sie betrifft die gleichschließenden Zylinder auf `/gleichschliessende-zylinder` und den Konfigurator. Alles hier geht ohne Entwickler.

Drei Stellen in der Gruppe **Shop**:

- **Hersteller**: die Liste aller Hersteller, mit den Bereichen, in denen sie auf der Seite erscheinen.
- **Zylinderkatalog**: Grundwerte, Bauformen, Funktionen, Extras und die Hersteller für den Konfigurator.
- **Zylindersysteme (PZ 88, Magtec)**: Preise, Schlüsselregeln, Ausführungen und Maße von BKS PZ 88 und ABUS Magtec (Abschnitt 9).

Den Zylinderkatalog speichern darf nur der Inhaber. Preise ändert nur der Inhaber oder wer von ihm einen bestätigten Preis bekommen hat.

Weitere Anleitungen: [Shop pflegen](shop-pflegen.md), [Admin im Alltag](admin-alltag.md).

## 1. Hersteller und ihre Bereiche

Ein Hersteller steht nur einmal in **Shop › Hersteller**, in seiner eigenen Schreibweise (etwa „BKS“, „ABUS“).

1. Hersteller öffnen oder über **Neu erstellen** anlegen.
2. **Wir bieten Produkte dieses Herstellers an**: Mit diesem Haken erscheint er sofort auf der Startseite im Bereich „Systeme, mit denen wir arbeiten“.
3. **Bereiche**: Für jeden Bereich, in dem der Hersteller auf der Seite erscheinen soll, eine Zeile anlegen:
   - **Bereich**: „Gleichschließende Zylinder“ (Seite `/gleichschliessende-zylinder`) oder „Elektronischer Zutritt“ (Seite `/elektronische-zutrittsloesungen`).
   - **Wofür die Systeme in diesem Bereich eingesetzt werden**: ein sachlicher Satz, höchstens 300 Zeichen. Nur, was Sie belegen können. Keine Preise und keine Produktreihen, die wir nicht verbauen.
   - Jeden Bereich nur einmal. Doppelte lehnt das Speichern ab.
4. Ohne Bereich erscheint der Hersteller auf keiner der beiden Seiten. Die Startseite zeigt dann den Text aus **Wofür die Systeme eingesetzt werden**. Auf seiner Herstellerseite bei Schlüssel nach Code steht dieser Text immer, mit oder ohne Bereich.
5. **Logo** nur mit Datei und dem Haken **Freigabe liegt vor**. Ohne Freigabe zeigt die Seite den Namen als Schrift.

Die Texte für BKS, ABUS und BURG-WÄCHTER sind Startwerte aus Herstellerquellen. Vor dem Livegang gibt der Inhaber sie frei. Ändern Sie einen Text im Admin, bleibt Ihre Fassung; ein späteres Update überschreibt sie nicht. Leeren Sie die Bereiche bewusst, bleiben sie leer.

## 2. Hersteller im Zylinderkatalog

Reiter **Hersteller** im **Zylinderkatalog**:

1. **Hersteller hinzufügen**.
2. **Hersteller aus der Liste**: den Hersteller aus **Shop › Hersteller** wählen. Name und Kennung übernimmt der Eintrag beim Speichern von dort. Fehlt der Hersteller, zuerst Abschnitt 1.
3. **Angeboten**: Erst mit diesem Haken fragt der Konfigurator nach dem Hersteller. Solange kein Eintrag angeboten wird, gibt es diesen Schritt nicht.
4. **Aufpreis je Zylinder**, **Für Bauformen** (leer heißt alle) und **Zusatzkomponenten** mit Preis je Stück: nur mit bestätigten Preisen.

Die Felder **Name** und **Kennung** sind nur lesbar. Sie kommen beim Speichern aus dem gewählten Hersteller. Ältere Einträge ohne Auswahl aus der Liste behalten dort ihre bisherigen Werte und bleiben gültig. Wählen Sie bei Gelegenheit oben den Hersteller aus der Liste; beim Speichern übernimmt der Eintrag dann Name und Kennung von dort.

Hinweis: Der Konfigurator zeigt die Herstellerwahl mit Preisregel, sobald ein Eintrag angeboten wird. Ohne hinterlegte Herstellerpreise rechnet er mit Aufpreis 0. Ob Sie das so wollen, entscheidet der Inhaber, bevor Sie den Haken **Angeboten** setzen.

Ohne angebotenen Eintrag im Zylinderkatalog fragt der Konfigurator trotzdem nach dem Hersteller: Er zeigt alle Hersteller aus **Shop › Hersteller**, die angeboten sind und den Bereich „Gleichschließende Zylinder“ tragen (heute BKS und ABUS), dazu „Keine Vorgabe“. Diese Wahl ist eine Angabe für die Werkstatt ohne Preiswirkung; der Kunde liest „Ihre Wahl geben wir an die Werkstatt weiter. Sie ändert die Summe nicht.“ Sie steht in Zusammenfassung, Warenkorb, Kasse und in der Bestellposition („Hersteller (Ihre Wahl)“), damit auch im Vorgangsblatt der Mail an den Betrieb. Siehe Abschnitt 8.

## 3. Bauformen

Reiter **Bauformen**. Angeboten werden heute Doppelzylinder, Knaufzylinder und Halbzylinder. Eine weitere Bauform braucht eine Erweiterung durch den Entwickler. Bis dahin steht im Konfigurator unter den Türen der Link **Andere Bauform anfragen**; er öffnet die Anfrage mit dem Thema „Gleichschließende Zylinder“ und der Vorbelegung „Andere Zylinder-Bauform“.

- **Bezeichnung** und **Beschreibung**: wie der Kunde sie liest.
- **Angeboten**: ohne Haken verschwindet die Bauform aus dem Konfigurator.
- **Abgefragte Maße**: „Außen und innen“ (Maß A und Maß B) oder „Nur eines“ (Halbzylinder).

## 4. Maße

Je Bauform:

- **Kleinstes Maß** und **Größtes Maß** in Millimetern: der wählbare Bereich je Seite.
- **Schritt**: meist 5 mm. Wählbar sind das kleinste Maß und dann jedes Vielfache des Schritts.
- **Grundlänge**: bis zu dieser Gesamtlänge (A plus B) gilt der Grundpreis.

Maßbereiche ändern Sie nur nach Rücksprache mit der Werkstatt. Bestellungen im Warenkorb mit einem Maß, das es danach nicht mehr gibt, lehnt die Kasse mit einer Meldung ab.

## 5. Preise

Alle Beträge in Euro inklusive Umsatzsteuer, höchstens zwei Nachkommastellen.

- **Grundwerte**: **Preis je weiterem Schlüssel**, **Schlüssel inklusive**, **Höchstens Schlüssel**, **Höchstens Zylinder**. **Höchstens Zylinder** steht seit dem 22.12.2026 auf 20, wie bei BKS PZ 88 und ABUS Magtec. Darüber bittet der Konfigurator um eine Nachricht per E-Mail oder WhatsApp, und die Kasse nimmt die Zusammenstellung nicht an. Stand in der Datenbank noch der frühere Startwert 30, setzt ihn das nächste Update einmal auf 20. Eine andere Zahl und jede spätere Änderung bleiben.
- **Bauformen**: **Grundpreis** und **Aufpreis je angefangene 5 mm** über der Grundlänge.
- **Funktionen**: **Aufpreis** je Zylinder.
- **Extras**: **Preis**, einmal je Bestellung oder je Zylinder.
- **Hersteller**: **Aufpreis je Zylinder** und Preise der **Zusatzkomponenten**.

Der Konfigurator und die Kasse rechnen nur mit diesen Werten. Die Kasse rechnet jede Bestellung neu.

### Preis nicht bestätigt

Jede Bauform, jede Funktion, jedes Extra, jeder Hersteller und der Schlüsselpreis haben den Haken **Preis nicht bestätigt**. Er ist im Bestand nicht gesetzt.

Setzen Sie ihn, solange ein Preis nicht geprüft ist. Dann:

- lässt sich keine Zusammenstellung mit diesem Eintrag bestellen, auch nicht aus einem älteren Warenkorb; die Kasse nennt dann den Weg über den Konfigurator in die Anfrage;
- zeigt die Seite `/gleichschliessende-zylinder` bei diesem Eintrag „Preis auf Anfrage“ statt eines Betrags;
- zeigt der Konfigurator beim Eintrag „Preis auf Anfrage“ und in Summen „auf Anfrage“. Am Ende gibt es keinen Knopf „In den Warenkorb“, sondern den Knopf und den Link **Zusammenstellung als Anfrage schicken**. Beide führen in die allgemeine Anfrage (`/service-und-termin/anfrage`). Die Zusammenstellung geht nicht mit: Der Kunde nennt Bauform, Maße, Anzahl und Optionen dort selbst und bekommt von uns ein Angebot;
- bleibt der eingetragene Preis unverändert stehen.

Beim Schlüsselpreis greift der Haken nur, wenn der Kunde mehr Schlüssel wählt, als inklusive sind. Sobald der Preis bestätigt ist, Haken entfernen und speichern; danach ist alles wieder bestellbar.

## 6. Funktionen und Optionen

- **Funktionen** (etwa Not- und Gefahrenfunktion): **Für Bauformen** legt fest, wo sie wählbar sind. Die Standardfunktion ohne Aufpreis bleibt bitte immer angeboten. Beim Doppelzylinder mit Gefahrenfunktion gibt es kein Maß von 27 mm: Beidseitig ist sie dort technisch nicht möglich. Das prüfen Konfigurator und Kasse selbst, dafür gibt es keine Einstellung.
- **Extras**: Zusatzoptionen wie Sicherungskarte, Aufbohr- und Ziehschutz, Erweiterbar reservieren und Schlüsselanhänger. Die Kennungen `gleichschliessung-erweiterbar` und `ziehschutz` sind mit Fragen im Konfigurator verbunden; bitte nicht ändern.
- **Produktsicherheit**: Angaben, die für alle Zylinder des Katalogs gelten.

## 7. Prüfen nach dem Speichern

1. `/gleichschliessende-zylinder` öffnen: Stimmen die Hersteller im Bereich „Systeme, mit denen wir arbeiten“?
2. Den Konfigurator durchgehen, mindestens zwei Positionen mit verschiedenen Maßen, und die Summe mit Ihrer Preisliste vergleichen.
3. Bei gesetztem Haken **Preis nicht bestätigt**: Die Zusammenfassung zeigt „auf Anfrage“ und den Link **Zusammenstellung als Anfrage schicken**; statt „In den Warenkorb“ steht unten der Knopf **Zusammenstellung als Anfrage schicken**. Beide führen in die allgemeine Anfrage; der Hinweis daneben bittet den Kunden, Bauform, Maße und Anzahl dort zu nennen.

## 8. So bedient der Kunde den Konfigurator

Der Konfigurator `/gleichschliessende-zylinder/konfigurator` fragt in dieser Reihenfolge. Was der Kunde wählt, steht in der Zusammenfassung, im Warenkorb, in der Kasse und in der Bestellposition.

1. **Hersteller**: mit angebotenem Eintrag im Zylinderkatalog die Einträge dort mit ihrem Aufpreis (Abschnitt 2). Sonst die Hersteller aus **Shop › Hersteller** mit Bereich „Gleichschließende Zylinder“ und „Keine Vorgabe“, ohne Preiswirkung. Einen Hersteller bieten Sie an, indem Sie ihm in **Shop › Hersteller** den Bereich „Gleichschließende Zylinder“ geben und **Wir bieten Produkte dieses Herstellers an** setzen. Ein Logo erscheint nur mit Datei und **Freigabe liegt vor**, sonst der Name. Gibt es weder Katalogeintrag noch Hersteller mit diesem Bereich, entfällt der Schritt. Wählt der Kunde BKS, steht darunter ein Hinweis mit dem Ab-Preis und einem Knopf zum eigenen Konfigurator für BKS PZ 88. Der Preis kommt aus **Zylindersysteme (PZ 88, Magtec)** (Abschnitt 9); die Wahl hier bleibt möglich.
2. **Zylinder**: je Tür eine Position mit Bauform, Maß A und Maß B (beim Halbzylinder nur Maß A), Funktion (etwa Not- und Gefahrenfunktion) und Stückzahl. Positionen mit verschiedenen Maßen und Bauformen gehören zu derselben Schließung. Bauformen und Maße kommen aus den Abschnitten 3 und 4. Fehlt eine Bauform: **Andere Bauform anfragen**.
3. **Schlüssel**: Zahl der gemeinsamen Schlüssel, zwischen 1 und **Höchstens Schlüssel**.
4. **Optionen**: die angebotenen Extras, etwa **Sicherungskarte und geschütztes System** und **Aufbohr- und Ziehschutz**, dazu die Zusatzkomponenten des gewählten Katalog-Herstellers.
5. **Erweiterung**: Ja oder Nein. „Ja“ wählt die Option **Erweiterbar reservieren** mit.
6. **Zusammenfassung**: alle Angaben, der Preis aus dem Katalog und der Knopf **In den Warenkorb**. Ist ein genutzter Preis nicht bestätigt (Abschnitt 5), kein Betrag und kein Warenkorb, sondern **Zusammenstellung als Anfrage schicken**.

Preis sperren: Haken **Preis nicht bestätigt** am Eintrag setzen (Abschnitt 5). Der eingetragene Betrag bleibt stehen, verkauft wird er erst nach dem Entfernen des Hakens.

Die Herstellerwahl aus dem Stamm ändert den Preis nicht. Soll ein Hersteller einen Aufpreis haben, legen Sie ihn im Zylinderkatalog an (Abschnitt 2); dann gilt dort dessen Preisregel, und die Wahl aus dem Stamm entfällt.

## 9. Preise BKS PZ 88 und ABUS Magtec ändern

Die Seiten `/bks-pz-88` und `/abus-magtec` mit ihren Konfiguratoren (BKS PZ 88: Einzelschließung und Gleichschließung ohne Sicherungskarte; ABUS Magtec: Einzelschließung und Sperrschließung mit Sicherungskarte) rechnen nicht mit dem Zylinderkatalog, sondern mit eigenen Preisregeln. Diese stehen im Admin:

**Shop › Zylindersysteme (PZ 88, Magtec)**, Reiter **BKS PZ 88** oder **ABUS Magtec**.

Speichern darf nur der Inhaber; das Team kann die Werte ansehen.

### So ändern Sie einen Preis

1. `/admin` öffnen, links in der Gruppe **Shop** auf **Zylindersysteme (PZ 88, Magtec)** klicken.
2. Den Reiter des Systems wählen.
3. Den Betrag in Euro eintragen, inklusive Umsatzsteuer, höchstens zwei Nachkommastellen.
4. **Speichern**. Ist etwas nicht in Ordnung, nennt das Feld den Grund; gespeichert wird dann nichts.
5. Prüfen wie in „Nach dem Speichern prüfen“ unten.

### Die Felder

| Feld | Bedeutung |
| --- | --- |
| **Preisstand** | Datum der Preise (JJJJ-MM-TT). Steht auf der Seite und in Anfragen. Ändern Sie Preise und lassen das Datum stehen, setzt es sich beim Speichern auf heute. Ein selbst eingetragenes Datum bleibt. |
| **Grundpreis Doppelzylinder**, **Knaufzylinder**, **Halbzylinder** | Preis je Zylinder bei Maßen ohne Zuschlag. Bei Magtec stehen die Felder zweimal, für **1500** und **2500**. Alle Aufpreise und Schlüsselregeln gelten für beide Modelle. |
| **Aufpreis Gefahrenfunktion** (bei Magtec: **Not- und Gefahrenfunktion**) | Kommt beim Doppelzylinder mit dieser Funktion zum Grundpreis hinzu. Beim Knaufzylinder gibt es keinen Aufpreis dafür. |
| **Aufpreis Freilaufkupplung** (nur Magtec) | Kommt beim Doppelzylinder mit Freilaufkupplung zum Grundpreis hinzu. Freilauf und Not- und Gefahrenfunktion gibt es nur einzeln, nie zusammen. |
| **Zuschlag je Stufe und Seite** | Ab 35 mm kommt je 5 mm über 30 mm eine Stufe hinzu, je verlängerter Seite. Beim Halbzylinder zählt nur die Schlüsselseite. |
| **Schlüssel enthalten** | Im Preis enthaltene Schlüssel je bestelltem Zylinder, bei beiden Systemen und auch, wenn alle Zylinder mit demselben Schlüssel schließen. Beispiel: 10 gleichschließende Zylinder mit je 3 Schlüsseln bringen 30 Schlüssel mit. |
| **Preis je weiterem Schlüssel** | Für jeden Schlüssel über die enthaltenen hinaus. |
| **Schlüssel mindestens**, **Schlüssel höchstens** | Wählbarer Bereich, mit demselben Bezug wie „Schlüssel enthalten“. |
| **Preise bestätigt (bestellbar)** (nur Magtec) | Ohne Haken steht auf der Seite „Preise in Abstimmung, Bestellung bald möglich“, und Kunden schicken ihre Zusammenstellung als kostenlose Anfrage. Mit Haken ist Magtec über Warenkorb und Kasse bestellbar. **Seit dem 30.12.2026 ist der Haken im Bestand (`content/abus-magtec.json`) aus:** Die neuen Preise und die Zahl der enthaltenen Schlüssel sind noch nicht bestätigt (A-202). Das erste Update mit den neuen Preisen nimmt ihn deshalb auch in der Datenbank einmal heraus. Danach setzen Sie ihn selbst, und kein Update ändert ihn mehr. Wer ihn entfernt, stellt Magtec wieder auf Anfrage. |
| **Einzelschlüssel bei Nachbestellung** (nur Magtec) | Steht auf der Seite. Nachbestellungen laufen immer als Anfrage, nach Prüfung der Berechtigung. |
| **Ausführungen** | Je Ausführung **Angeboten** (ja oder nein), **Außenmaße** und **Innenmaße**. |

So rechnet die Seite einen Zylinder: Grundpreis, beim Doppelzylinder mit Gefahrenfunktion plus Aufpreis, plus Zuschlag je Stufe und Seite. Beispiel BKS PZ 88 im Bestand: Doppelzylinder 45/45 mm mit beidseitiger Gefahrenfunktion = 29,90 € + 5,00 € + 3 × 3,00 € (außen) + 3 × 3,00 € (innen) = 52,90 €. Schlüssel über die enthaltenen hinaus kommen dazu.

### Maße

- Ganze Millimeter, aufsteigend, mit Komma getrennt, z. B. `30, 35, 40, 45`. Jedes Maß nur einmal.
- Ab 35 mm nur im 5-mm-Raster (35, 40, 45 …), damit jeder Preis eindeutig ist. Darunter sind auch andere Maße möglich (BKS PZ 88 hat 27 und 31 mm).
- Beim Halbzylinder nur **Außenmaße** (die Schlüsselseite); **Innenmaße** bleiben leer. Beim ABUS-Magtec-Halbzylinder ist die zweite Seite fest 10 mm.
- Beim Knaufzylinder sind die **Innenmaße** die Knaufseite.
- BKS PZ 88: 27 mm gibt es beim Doppelzylinder nur mit einseitiger Gefahrenfunktion, immer außen. Beidseitige Gefahrenfunktion ist mit 27 mm technisch nicht möglich; das Speichern lehnt einen solchen Eintrag ab.
- ABUS Magtec: Die Liste reicht von 30 bis 70 mm in Schritten von 5 mm. Verkürzte Zylinder ab 28 mm gehören zu ABUS Vitess und Bravus; dort wählt sie der Kunde im Konfigurator für Schließanlagen.
- Jedes andere Maß trägt der Kunde unter **Anderes Maß anfragen** ein, etwa 28 mm oder 75 mm (bis 200 mm je Seite). Es bleibt genau so stehen und geht nur als Anfrage. Die Seite rundet nicht und vertauscht außen und innen nie.

### Stückzahl und Zubehör

Je Zusammenstellung sind höchstens 20 Zylinder möglich; darüber bittet der Konfigurator um eine Nachricht per E-Mail oder WhatsApp. Die **Stulpschraube** ist ein Wunsch ohne Preis: Sie steht in den Angaben der Bestellung, nicht in der Summe. Nennen Sie dem Kunden den Preis, bevor Sie liefern.

**Vorhängeschlösser bei ABUS Magtec** sind eigene Positionen in der Sperrschließung: das 86TI/45 als Set mit Halbzylinder 30/10 mm (1500 und 2500) und das TITALIUM 480-TI45 (nur 1500). Sie haben noch keinen Preis. Steht ein Schloss in der Zusammenstellung, zeigt die Seite für die Zylinder eine Zwischensumme, und alles zusammen geht als kostenlose Anfrage ein. Welche Schlösser zu welchem Modell passen, steht in `content/abus-systeme.json` und ändert der Entwickler.

### Eine Ausführung abschalten

Haken **Angeboten** entfernen und speichern. Die Ausführung verschwindet aus Konfigurator und Seite; ein älterer Warenkorb mit ihr wird in der Kasse mit einer Meldung abgelehnt. Mindestens eine Ausführung bleibt angeboten.

Ausführungen bitte weder löschen noch hinzufügen: Jede trägt Texte, Servicetyp oder Kürzel und die Darstellung im Konfigurator. Eine neue Ausführung legt der Entwickler an. Haben Sie versehentlich eine Zeile gelöscht, laden Sie die Seite ohne Speichern neu.

### Was beim Speichern geprüft wird

- keine negativen Preise, höchstens zwei Nachkommastellen;
- Maßlisten aufsteigend, ohne doppelte Maße, passend zu den Stufen;
- Schlüssel mindestens nicht größer als Schlüssel höchstens, ganze Zahlen;
- mindestens eine Ausführung angeboten, keine Ausführung gelöscht, doppelt oder hinzugefügt;
- Preisstand als Datum JJJJ-MM-TT.

Jede Meldung steht am betroffenen Feld. Gespeichert wird erst, wenn alles passt.

### Wann eine Änderung gilt

- Sofort nach dem Speichern für Seite, Konfigurator, Warenkorb und Kasse. Alle rechnen mit denselben Werten.
- Schickt ein Kunde eine Bestellung mit dem alten Betrag ab, nimmt die Kasse sie nicht an und nennt den neuen Gesamtbetrag; der Kunde prüft die Übersicht und bestellt erneut.
- Bestehende Bestellungen und Anfragen behalten ihre Preise. Eine Änderung gilt nur für neue Bestellungen.

### ABUS Magtec freigeben

Vor der Freigabe die Preise beider Modelle und die Zahl der enthaltenen Schlüssel prüfen; auf den Preistabellen von `/abus-magtec` stehen alle Beträge nebeneinander. Dann Haken **Preise bestätigt (bestellbar)** setzen und speichern. Zurück zur reinen Anfrage: Haken entfernen und speichern; die Preise bleiben stehen.

### Nach dem Speichern prüfen

1. `/bks-pz-88` bzw. `/abus-magtec` öffnen: Stimmen die Preisbeispiele und der Preisstand?
2. Den Konfigurator mit mindestens zwei verschiedenen Maßen durchgehen und die Summe mit Ihrer Preisliste vergleichen.
3. Bei Magtec: Mit Haken steht unten im Konfigurator **In den Warenkorb**, ohne Haken **Kostenlos anfragen**.

### Texte mit Zahlen

Einige Hinweise und Fragen der Seiten nennen Zahlen im Wortlaut, etwa „drei Schlüssel enthalten“, bei Magtec die Maße „30 bis 70 mm“ und bei PZ 88 „27 mm außen“ für die einseitige Gefahrenfunktion. Beträge setzt die Seite immer selbst aus den Werten oben ein. Ändern Sie **Schlüssel enthalten** oder die Maßbereiche, sagen Sie bitte dem Entwickler Bescheid, damit diese Texte passen.

### Was nicht hier steht

Texte und Hinweise der Seiten, Lieferumfang, Servicetypen und Kürzel, Grundmaß und Stufen (30 mm, 5 mm, ab 35 mm), Zubehör sowie neue Ausführungen stehen in `content/bks-pz88.json` und `content/abus-magtec.json` und ändert der Entwickler. Diese Dateien waren der Startwert der Preise: Beim ersten Start mit Datenbank übernimmt der Seed sie einmal. Danach gilt für Preise, Schlüsselregeln, Ausführungen und Maße das Admin; ein späteres Update überschreibt Ihre Werte nicht. Ausnahmen: der Haken „Preise bestätigt (bestellbar)“, solange diese Seite nie gespeichert wurde (siehe oben, A-122), und einmalig BKS PZ 88 nach dem Meeting vom 21.12.2026: Steht der **Preis je weiterem Schlüssel** noch auf dem alten Startwert 14,90 €, setzt ihn das nächste Update auf 7,90 €; die Ausführung ohne Gefahrenfunktion (Servicetyp 8890) entfällt. Ein Preis, den Sie danach selbst eintragen, bleibt. Ebenso einmalig ABUS Magtec nach dem Nachtrag vom 30.12.2026 (A-202): Beträge, die noch auf dem alten Startwert stehen, wechseln auf die neue Preisliste, dazu kommen Magtec 2500 und die Freilaufkupplung. Beträge, die Sie vorher selbst geändert haben, bleiben. Läuft die Seite im Notbetrieb ohne Datenbank (JSON-Modus), gelten die Dateien.
