# Shop pflegen: Codeprodukte, Kategorien, Preise, Bilder und Verfügbarkeit

Diese Anleitung ist für das Team im Adminbereich unter `/admin`. Alles hier geht ohne Entwickler. Der Shop steht links in der Gruppe **Shop** mit drei Listen:

- **Artikel**: alle Produkte, also Schlüssel nach Code und Standardartikel.
- **Shop-Kategorien**: Kategorien und Unterkategorien des Shops.
- **Hersteller**: die Liste der Hersteller. Artikel wählen ihren Hersteller hier aus.

Grundsätze:

- Neue Artikel zuerst als Entwurf speichern. Erst **Veröffentlichen** bringt sie auf die Seite.
- Was Sie speichern, prüft die Seite. Passt etwas nicht, steht oben eine Meldung in Klartext und das Feld ist rot markiert.
- Löschen legt einen Eintrag in den Papierkorb. Von dort lässt er sich wiederherstellen. Endgültig löschen kann nur der Inhaber.
- Nur echte eigene Fotos hochladen. Keine Bilder oder Texte aus fremden Angeboten übernehmen.

Weitere Anleitungen: [Admin im Alltag](admin-alltag.md).

## 1. Neues Codeprodukt anlegen

Vorher: Gibt es den Hersteller schon unter **Shop › Hersteller**? Wenn nicht, zuerst Abschnitt 3 „Hersteller anlegen“.

1. Links unter **Shop** auf **Artikel** klicken, dann oben rechts auf **Neu erstellen**.
2. Rechts in der Seitenleiste:
   - **Art des Artikels**: „Schlüssel nach Code“.
   - **Adresse (URL-Teil)**: etwa `briefkasten-serie-100`. Nur Kleinbuchstaben, Ziffern und Bindestriche.
   - **Verfügbarkeit**: meist „Lieferbar“.
   - **Kategorie**: „Schlüssel nach Code“ oder eine ihrer Unterkategorien.
   - Den Haken **Beispielartikel** nicht setzen.
3. Reiter **Artikel**:
   - **Name** und **Beschreibung** eintragen.
   - **Hersteller** aus der Liste wählen. Pflicht beim Veröffentlichen.
   - **System**: so, wie der Hersteller das Schließsystem nennt. Pflicht beim Veröffentlichen.
   - **Codebereich**: von bis oder Muster, wie der Hersteller es angibt, etwa „1 bis 999“. Pflicht beim Veröffentlichen.
   - **Schlüsseltyp**, **Einsatzbereich**, **Lieferumfang** und, falls bekannt, **Lieferzeit**.
4. Reiter **Preis und Versand**: **Preis je Stück**, bei Bedarf **Mengenrabatte**, **Höchstmenge je Bestellung** und **Versandklasse**.
5. Reiter **Code**:
   - **Aufbau des Codes (für Kunden)**, etwa „3 bis 4 Ziffern“.
   - **Prüfmuster**, etwa `^[0-9]{3,4}$`. Danach prüft die Seite jeden eingegebenen Code.
   - **Beispielcode**: muss zum Prüfmuster passen, sonst lässt sich nicht speichern.
   - **Wo steht der Code?** und ein Bild der Fundstelle.
   - **Foto vom Schlüssel**: „Pflicht“, wenn der Kunde seine Sicherungskarte zeigen muss.
6. Reiter **Bilder**: **Produktbild** mit eigenem Foto.
7. Reiter **Suchmaschinen**: Titel und Beschreibung, wenn Sie eigene Texte möchten.
8. Unten **Entwurf speichern**. Wenn alles stimmt: **Veröffentlichen**.

Pflichtangaben beim Veröffentlichen: Ein Codeprodukt lässt sich nur mit **Hersteller**, **System** und **Codebereich** veröffentlichen. Fehlt eine Angabe, ist das Feld rot markiert und darunter steht, was fehlt. Als Entwurf dürfen die Felder noch leer sein. Beispielartikel sind ausgenommen. Bei älteren Einträgen genügt als Hersteller auch der alte Freitext (Feld **Hersteller (alter Freitext)**). Bei Hersteller und Codebereich zählen Platzhalter in eckigen Klammern wie „[Hersteller eintragen]“ nicht. Beim System prüft die Seite nur, ob etwas eingetragen ist: Ersetzen Sie einen Platzhalter dort selbst durch die richtige Angabe.

Ältere Codeprodukte, die schon veröffentlicht sind und eine dieser Angaben nicht haben, bleiben auf der Seite sichtbar. Speichern lassen sie sich aber erst wieder, wenn die fehlende Angabe eingetragen ist. Das gilt auch für kleine Änderungen wie den Preis: zuerst Hersteller oder Codebereich ergänzen, dann speichern.

Auf der Seite stehen Codeprodukte nach Hersteller gruppiert, darunter nach System. Lieferzeit, System und Codebereich erscheinen in der Liste und auf der Seite des Produkts. Die Lieferzeit zeigt die Seite nur, solange das Produkt lieferbar ist.

Schneller geht es mit einer Kopie: Einen ähnlichen Artikel öffnen, oben rechts im Menü **Duplizieren** wählen. Die Kopie bekommt eine neue Adresse mit „kopie“ darin und eine neue Kennung, und sie ist ein Entwurf. Adresse, Name, System, Codebereich und Code anpassen, dann veröffentlichen.

Die Liste **Artikel** zeigt die Spalten Hersteller, System, Preis, Varianten, Verfügbarkeit und Kategorie. Über **Spalten** oben lassen sich weitere einblenden. Die Spalte **Varianten** nennt bei Standardartikeln mit Varianten deren Zahl und den niedrigsten Preis, etwa „3 Varianten, ab 49,90 €“ (Abschnitt 9). Haben Sie die Spalten früher selbst eingestellt, blenden Sie **Varianten** über **Spalten** ein.

## 2. Neue Kategorie oder Unterkategorie anlegen

1. Links unter **Shop** auf **Shop-Kategorien** klicken, dann **Neu erstellen**.
2. **Name** eintragen. Die **Adresse** in der Seitenleiste dürfen Sie leer lassen, sie wird aus dem Namen gebildet.
3. **Übergeordnete Kategorie**: leer für eine Hauptkategorie. Für eine Unterkategorie hier die Hauptkategorie wählen.
4. **Beschreibung**: ein bis zwei kurze Sätze für Kunden.
5. **Wohin führt die Kategorie?** und **Ziel (Adresse)**: etwa „Schlüssel nach Code (Produktliste)“ mit `/schluessel-nach-code`. Gibt es noch keine Produkte, „Anfrage“ wählen und die Adresse der passenden Anfrage eintragen.
6. **Hinweis, solange Produkte fehlen**: etwa „Direkt bestellen können Sie hier derzeit nicht. Bitte fragen Sie bei uns an.“ Leer lassen, sobald es Produkte gibt.
7. **Reihenfolge**: kleinere Zahl steht weiter vorn. **Im Shop zeigen**: Haken setzen, wenn Kunden die Kategorie sehen sollen.
8. **Speichern**.

Umbenennen: Den **Namen** einfach ändern, die Adresse bleibt dabei gleich. Ändern Sie die **Adresse**, merkt sich die Kategorie die alte unter **Frühere Adressen**.

So erscheinen die Kategorien auf der Seite:

- Die Hauptkategorien mit Haken **Im Shop zeigen** stehen in ihrer Reihenfolge auf der Seite `/shop`. Jede führt auf ihr **Ziel**. Gibt es noch keine Produkte, steht dort der **Hinweis**, und der Knopf heißt **Anfragen**. Den Namen der Kategorie übernimmt nur die Anfrage zu einer Leistung (`/service-und-termin/anfrage`) und die Anfrage nach einem Artikel. Ein eigenes Ziel wie die Gehäuse-Anfrage öffnet sich ohne diese Vorbelegung.
- Jede sichtbare Unterkategorie von **Schlüssel nach Code** hat eine eigene Seite unter `/schluessel-nach-code/kategorie/…`. Ohne Artikel zeigt sie den Hinweis und **Code anfragen** und erscheint nicht in Suchmaschinen. Ändern Sie die Adresse, leitet die frühere Adresse dauerhaft auf die neue weiter.
- Ohne Haken bleibt die Kategorie samt Unterkategorien verborgen.

So erscheinen die Kategorien für Standardartikel (Art „Artikel“):

- Die Liste `/artikel` zeigt die Artikel der ersten Kategorie mit der Art „Artikel“ (heute „Schließtechnik und Zubehör“) und ihrer Unterkategorien, dazu alle Artikel ohne Kategorie. Dazu zählen auch Artikel, deren Kategorie gelöscht wurde. Die Zahl auf der Seite `/shop` zählt genau diese Artikel.
- Gehäuse und Ersatzteile für Autoschlüssel (Artikel mit Angaben zum Fahrzeug) stehen nicht in dieser Liste, sondern nur in der Liste `/autoschluessel/gehaeuse/teile`.
- Ein Artikel in einer Kategorie einer anderen Art (etwa „Autoschlüsselgehäuse“) erscheint in keiner Artikelliste. Wählen Sie für Standardartikel eine Kategorie mit der Art „Artikel“ oder lassen Sie das Feld leer.
- Jede weitere sichtbare Kategorie mit der Art „Artikel“ und jede Unterkategorie davon hat eine eigene Liste unter `/artikel/kategorie/…` mit Name und Beschreibung der Kategorie. Ist dort als **Ziel** `/artikel` eingetragen oder nichts, führt der Knopf im Shop trotzdem auf diese eigene Liste. Ein anderes Ziel bleibt.
- Die Liste einer Hauptkategorie verlinkt ihre Unterkategorien, sobald dort Artikel stehen.
- Ohne Artikel zeigt die Liste den Hinweis und **Individuelle Anfrage**. Ohne echten Artikel (nur Beispiele oder keine) erscheint sie nicht in Suchmaschinen und nicht in der Sitemap.
- Auf der Seite eines Artikels steht oben in der Pfadzeile seine Kategorie, etwa „Shop › Schließtechnik und Zubehör › Name des Artikels“.

Ein Artikel kommt in eine Kategorie über das Feld **Kategorie** rechts im Artikel.

## 3. Hersteller anlegen

1. Links unter **Shop** auf **Hersteller** klicken, dann **Neu erstellen**.
2. **Name** genau so schreiben wie der Hersteller selbst. Jeden Hersteller gibt es nur einmal; ein zweiter Eintrag mit gleichem Namen wird abgelehnt.
3. **Wofür die Systeme eingesetzt werden**: ein kurzer Satz, nur was Sie belegen können.
4. **Wir bieten Produkte dieses Herstellers an**: Haken setzen, sobald es Produkte gibt.
5. **Logo** nur, wenn der Hersteller die Nutzung erlaubt hat. Dann **Freigabe liegt vor** anhaken und notieren, wer wann zugestimmt hat. Ohne Haken zeigt die Seite kein Logo.
6. **Speichern**.

Bei **Schlüssel nach Code** bekommt ein Hersteller eine eigene Seite unter `/schluessel-nach-code/hersteller/…`, sobald ihm mindestens ein veröffentlichtes Produkt zugeordnet ist. Dort stehen nur seine Produkte, nach System geordnet. Ein Hersteller ohne Produkte hat keine Seite. Das Logo erscheint nur mit Haken **Freigabe liegt vor**, sonst steht der Name als Text.

## 4. Preis ändern

1. **Shop › Artikel**, den Artikel anklicken.
2. Reiter **Preis und Versand**: **Preis je Stück** ändern. Mengenrabatte stehen in Prozent und passen sich dem neuen Preis an.
3. **Veröffentlichen**. Die Seite zeigt den neuen Preis beim nächsten Aufruf.

Bestellungen, die schon eingegangen sind, behalten ihren Preis.

## 5. Bild tauschen

1. **Shop › Artikel**, den Artikel anklicken, Reiter **Bilder**.
2. Unter **Produktbild** beim Feld **Foto (optional)** das alte Foto entfernen und ein neues hochladen oder aus der Medienablage wählen.
3. **Motiv** kurz beschreiben, etwa „Schlüssel der Serie 100 von vorn“. Das dient auch als Bildbeschreibung für Menschen, die nicht sehen.
4. **Veröffentlichen**.

Das Produktbild erscheint in der Liste und oben auf der Seite des Produkts. Ohne Foto zeigt die Liste ein Symbol und die Seite eine Zeichnung zum Beispielcode. Weitere Bilder (Galerie) zeigt die Seite bisher nur bei Standardartikeln.

## 6. Produkt auf „nicht lieferbar“ setzen

1. **Shop › Artikel**, den Artikel anklicken.
2. Rechts in der Seitenleiste **Verfügbarkeit** wählen:
   - **Lieferbar**: Kunden legen den Artikel in den Warenkorb.
   - **Auf Anfrage**: kein Warenkorb. Die Seite zeigt **Code anfragen** (bei Artikeln **Artikel anfragen**).
   - **Derzeit nicht lieferbar**: kein Warenkorb, keine Bestellung. Die Seite sagt es ruhig und zeigt die Übersicht.
3. **Veröffentlichen**.

Liegt der Artikel schon in einem Warenkorb, kennzeichnet der Warenkorb die Position mit der Verfügbarkeit und bittet den Kunden, sie zu entfernen. Die Kasse nimmt die Bestellung nicht an.

Soll ein Artikel gar nicht mehr erscheinen, legen Sie ihn in den Papierkorb (oben rechts im Menü **Löschen**). Artikel, auf die sich Bestellungen beziehen, lassen sich nicht endgültig löschen.

## 7. Vorschau

Oben rechts im Artikel öffnet **Vorschau** die Seite des Artikels. Sie zeigt die veröffentlichte Fassung. Ein Entwurf ist dort erst nach dem Veröffentlichen zu sehen.

## 8. Angebote aus einer Tabelle übernehmen

Viele Codeprodukte auf einmal, etwa die bestehenden Angebote, kommen über eine Tabelle in den Shop. Das Skript prüft jede Zeile und rät nichts. Passt etwas nicht, bricht es ab, nennt jede Stelle und ändert nichts.

1. Die Vorlage `_werkstatt/ausbau/erhebung/boegen/SORTIMENT-vorlage.csv` in einem Tabellenprogramm öffnen. Die zwei Zeilen mit „Beispiel“ sind nur Muster und werden nie übernommen.
2. Je Angebot eine Zeile ausfüllen:
   - **hersteller**: genau wie unter **Shop › Hersteller**. Steht er dort nicht, schlägt das Skript einen neuen Eintrag vor. Legen Sie ihn zuerst an (Abschnitt 3).
   - **system** und **codebereich**: wie der Hersteller sie nennt, etwa „1 bis 999“.
   - **beispielcode** und **codeformat**: das Prüfmuster, etwa `^[0-9]{3,4}$`. Der Beispielcode muss dazu passen.
   - **preis**: Preis je Stück, etwa `9,90`. **staffel** freiwillig, etwa `3:8,90|5:7,90` (ab 3 Stück 8,90 Euro je Stück, ab 5 Stück 7,90 Euro).
   - **max_stueck**: höchstens so viele Stück je Bestellung, 1 bis 99.
   - **hinweise**: wo der Code steht. **bild_datei**: Name des eigenen Fotos. Das Foto laden Sie danach im Backend hoch (Abschnitt 5).
   - **kategorie**: leer für „Schlüssel nach Code“ oder der Name einer ihrer Unterkategorien.
   - **quelle**: woher die Angaben stammen, etwa die Nummer Ihres eigenen Angebots. Pflicht.
   - **schluesseltyp** freiwillig, etwa „Flachschlüssel“. Landet im Feld **Schlüsseltyp**.
   - **einsatz** freiwillig, etwa „Briefkasten“. Landet im Feld **Einsatzbereich**. Leer bleibt dort wie bisher Hersteller und System.
   - Die beiden freiwilligen Spalten dürfen in der Tabelle auch ganz fehlen.
3. Als CSV (UTF-8, Semikolon) unter `_werkstatt/ausbau/eingang/sortiment.csv` speichern.
4. Ein Entwickler oder der Betrieb ruft `node scripts/sortiment-import.mjs --trocken` auf. Das prüft nur. Ohne Meldung folgt `node scripts/sortiment-import.mjs`. Es schreibt die Angebote in `content/code-lines.json`. Dort stehen sie zunächst unsichtbar (`"active": false`): Kunden sehen noch nichts.
5. `npm run seed` legt die neuen Angebote in der Datenbank als **Entwurf** an. Vorhandene Einträge bleiben unberührt.
6. Danach jedes neue Produkt im Backend öffnen: Produktbild hochladen, Texte prüfen, **Veröffentlichen**. Erst dann steht es im Shop.

Nur wenn der Inhaber die Angebote mit Preisen freigegeben hat: `node scripts/sortiment-import.mjs --oeffentlich`. Dann stehen die Angebote sichtbar in `content/code-lines.json` (`"active": true`). Ohne Datenbank sind sie nach dem nächsten Deploy im Shop, der Seed legt sie veröffentlicht an. Ein schon veröffentlichtes Angebot ändert das Skript nur mit diesem Schalter; ohne ihn bricht es ab, statt das Angebot still von der Seite zu nehmen.

Nur eigene Angaben und Fotos verwenden. Keine Texte oder Bilder aus Angeboten anderer übernehmen.

### Vom eBay-Export zur Tabelle (MA-34)

Der Export der aktiven Angebote aus dem eigenen eBay-Verkäuferkonto (CSV) hat andere Spalten als die Vorlage und enthält nicht alles, was ein Codeprodukt braucht. Darum führt der Weg über die Vorlage:

1. Im eBay-Verkäuferkonto den Bericht der aktiven Angebote als CSV herunterladen und in einem Tabellenprogramm öffnen. Einkaufspreise und Kundendaten kommen nicht in die Tabelle.
2. Für jedes Angebot, das als Schlüssel nach Code in den Shop soll, eine Zeile der Vorlage füllen:
   - aus dem Angebot: **hersteller** und **system** aus dem Titel, **preis** und die Angebotsnummer als **quelle** (etwa „eBay-Angebot 123456789012“);
   - aus dem Betrieb: **codebereich**, **beispielcode**, **codeformat**, **staffel**, **max_stueck** und **hinweise**. Sie stehen nicht im Export, und das Skript rät sie nicht;
   - Fotos nur eigene.
3. Weiter wie oben ab Schritt 3.

Wie eine fertige Tabelle aussieht, zeigt `scripts/testdaten/sortiment-ebay-test.csv` (drei erfundene Zeilen). Der Test `scripts/sortiment-import.test.ts` übernimmt sie bei jedem Prüflauf, nur als Entwurf.

## 9. Standardartikel mit Varianten anlegen

Varianten brauchen Sie, wenn es einen Artikel in mehreren Ausführungen mit eigenem Preis gibt, etwa eine Türgarnitur in DIN links und DIN rechts, in zwei Oberflächen oder mit zwei Dornmaßen. Kunden wählen auf der Seite des Artikels die Ausführung. Preis, Artikelnummer, Verfügbarkeit und, falls hinterlegt, das Bild wechseln dabei mit.

Vorher: Gibt es den Hersteller unter **Shop › Hersteller** (Abschnitt 3) und die passende Kategorie unter **Shop › Shop-Kategorien**, etwa „Panikschlösser“ oder „Elektronische Zutrittslösungen“ (Abschnitt 2)?

1. Links unter **Shop** auf **Artikel** klicken, dann oben rechts auf **Neu erstellen**.
2. Rechts in der Seitenleiste:
   - **Art des Artikels**: „Standardartikel“. Erst dann erscheint der Reiter **Varianten**.
   - **Adresse (URL-Teil)**, **Verfügbarkeit** (gilt für den ganzen Artikel, meist „Lieferbar“) und **Kategorie**.
3. Reiter **Artikel**: **Name** ohne die Ausführung, etwa „Schutzbeschlag“, dazu **Beschreibung**, **Hersteller**, **Eigenschaften**, die für alle Varianten gelten, **Lieferumfang** und **Lieferzeit**.
4. Reiter **Preis und Versand**:
   - **Preis je Stück** ist Pflicht. Mit Varianten zählt auf der Seite und in der Kasse aber nur der Preis der Variante. Tragen Sie hier am besten den niedrigsten Preis der Varianten ein.
   - **Mengenrabatte** in Prozent gelten für jede Variante.
   - **Höchstmenge je Bestellung** gilt je Variante, solange die Variante keine eigene hat.
   - **Versandklasse** wie bei jedem Artikel.
5. Reiter **Varianten**, oben **Merkmale**:
   - **Merkmal hinzufügen**, als **Merkmal** etwa „Ausführung“ eintragen.
   - Unter **Werte** „DIN links“ eintippen und die Eingabetaste drücken, dann „DIN rechts“ und wieder die Eingabetaste.
   - Höchstens drei Merkmale, etwa „Ausführung“, „Oberfläche“ und „Dornmaß“. In dieser Reihenfolge stehen Merkmale und Werte auf der Seite.
6. Darunter **Varianten**, je Ausführung eine Zeile über **Variante hinzufügen**:
   - **Merkmal 1** bis **Merkmal 3**: je ein Wert, genau so geschrieben wie oben bei den Merkmalen.
   - **Preis je Stück** in Euro inklusive Umsatzsteuer.
   - **Verfügbarkeit**: „Lieferbar“, „Auf Anfrage“ oder „Derzeit nicht lieferbar“.
   - Freiwillig: **Artikelnummer**, **Eigenes Bild** aus der Medienablage und **Höchstmenge je Bestellung**.
   - Legen Sie nur Kombinationen an, die es gibt. Kunden können nur diese wählen.
7. Reiter **Bilder**: **Produktbild** und **Weitere Fotos**. Die eigenen Bilder der Varianten kommen auf der Seite in dieselbe Galerie.
8. Unten **Entwurf speichern**. Wenn alles stimmt: **Veröffentlichen**.

Das prüft die Seite beim Speichern. Die Meldung steht direkt am Feld, oben steht die Stelle, etwa „Variante 2: Merkmal 1“:

- Jede Kombination gibt es nur einmal. Eine doppelte Zeile nennt die Zeile, in der es sie schon gibt.
- Jeder Wert einer Variante gehört zu seinem Merkmal. Ein Tippfehler wie „DIN Links“ statt „DIN links“ wird abgelehnt, die Meldung nennt die möglichen Werte.
- Jedes Merkmal braucht einen Namen und mindestens einen Wert, kein Merkmal steht doppelt.
- Beim Veröffentlichen braucht jede lieferbare Variante einen Preis über 0 €. Als Entwurf darf der Preis noch fehlen. Kennen Sie den Preis einer Ausführung nicht, wählen Sie „Auf Anfrage“.

So erscheinen Varianten auf der Seite:

- Auf der Seite des Artikels wählen Kunden je Merkmal einen Wert. Gibt es eine Kombination nicht, springt die Wahl auf eine passende Variante und sagt es dazu, etwa „nur mit DIN links“.
- Varianten „Auf Anfrage“ und „Derzeit nicht lieferbar“ bleiben sichtbar, lassen sich aber nicht in den Warenkorb legen. Bei „Auf Anfrage“ führt **Diese Ausführung anfragen** in die Anfrage, Artikel und Ausführung sind dort schon eingetragen.
- Unter der Beschreibung steht die Tabelle **Varianten und Preise** mit allen Ausführungen.
- In Listen steht der niedrigste Preis der lieferbaren Varianten mit „ab“, wenn sich die Preise unterscheiden, dazu die Zahl der Varianten.
- Jede Variante ist im Warenkorb eine eigene Position. Die Kasse prüft beim Absenden noch einmal, ob es die Variante gibt, ob sie lieferbar ist und wie viel sie kostet.
- In der Bestellung steht der Name mit der Ausführung, etwa „Schutzbeschlag (DIN links, Edelstahl matt)“. Unter **Angaben** stehen die Merkmale und die Artikelnummer. So erscheint es im Vorgang, im PDF und in der Druckansicht; die Mail an den Kunden nennt den Namen mit der Ausführung.

Ändern und Kopieren:

- Preis einer Variante ändern und **Veröffentlichen**. Eingegangene Bestellungen behalten ihren Preis.
- Fehlt eine Ausführung nur eine Zeit lang, setzen Sie ihre **Verfügbarkeit** auf „Derzeit nicht lieferbar“, statt die Zeile zu löschen. Löschen Sie eine Zeile, kann ein Warenkorb mit dieser Variante nicht mehr bestellen; der Kunde wählt dann neu.
- **Duplizieren** (oben rechts im Menü) übernimmt Merkmale und Varianten. Die Kopie ist ein Entwurf, ihre Varianten bekommen neue Kennungen.
- Ohne Zeilen unter **Varianten** verhält sich ein Artikel genau wie bisher, mit dem Preis aus **Preis und Versand**.

Für Entwickler: Ohne Datenbank liest die Seite Standardartikel aus `content/standard-articles.json` (die Datei darf fehlen). Varianten stehen dort im selben Format wie auf der Seite: `merkmale` mit `name` und `werte`, `varianten` mit `id`, `werte` (ein Wert je Merkmal), `priceCents` und freiwillig `artikelnummer`, `availability`, `maxQty` und `bulkPrices`.

## 10. Kachel „Onlineshop“ und Shop-Kategorien vom 28.11.2026

- Auf der Startseite führt die Kachel **Onlineshop** an Platz 7 auf die Seite `/shop`. Sie steht unter **Inhalte › Rubriken** wie die übrigen Kacheln (Reihenfolge 65, zwischen Fahrradschlüssel und Schlüssel nach Vorlage). In der Navigation steht sie unter **Mehr**. Die Seite `/shop` zeigt dazu den Ablauf aus dieser Rubrik.
- Neu unter **Shop › Shop-Kategorien**: die Hauptkategorie **Elektronische Zutrittslösungen** und unter **Schließtechnik und Zubehör** die Unterkategorien **Panikschlösser**, **Türgarnituren** und **Sicherheitsbeschläge**. Sie sind sofort zum Befüllen da: Im Artikel rechts unter **Kategorie** auswählen.
- Ohne veröffentlichte Artikel erscheinen die Unterkategorien in keiner Liste und nicht in der Sitemap. Die Hauptkategorie steht auf `/shop` mit dem Hinweis und **Individuelle Anfrage**, bis es Artikel gibt.
- Sobald Artikel der Kategorie **Elektronische Zutrittslösungen** veröffentlicht sind, zeigt die Seite `/elektronische-zutrittsloesungen` den Abschnitt **Produkte mit Preisen** mit bis zu sechs Artikeln und dem Weg zur ganzen Liste. Ganze Projekte bleiben eine Anfrage über **Bedarf erfassen**, ohne Gesamtpreis.
- Auf `/shop` stehen bei den gleichschließenden Zylindern die zwei Wege für BKS PZ 88 als eigene Einstiege. Laden Sie bei einer Hauptkategorie unter **Bild der Kategorie** ein Foto hoch, erscheint es dort über dem Namen.

## 11. Artikelliste schicken

Dieser Abschnitt ist für den Inhaber. So kommen Ihre Artikel mit Preis in den Shop, etwa Panikschlösser, Türgarnituren, Sicherheitsbeschläge oder Zutrittslösungen. Solange die Seite ohne Datenbank läuft, gibt es kein Backend. Dann kommen Artikel nur über diese Liste in den Shop.

### Vorlage ausfüllen

Öffnen Sie `_werkstatt/ausbau/erhebung/boegen/ARTIKEL-vorlage.csv` in Excel, Numbers oder LibreOffice. Die zwei Zeilen mit „Beispiel“ sind nur Muster und werden nie übernommen. Übergangen wird eine Zeile nur, wenn **name** und **hersteller** beide mit „Beispiel“ beginnen. Überschreiben Sie eine Musterzeile, ersetzen Sie bitte alle Beispielangaben (auch **quelle**, **gruppe** und den Satz „Beispielzeile, wird nicht übernommen“). Sonst hält die Prüfung an und nennt die Zeile, statt sie still wegzulassen. Tragen Sie je Artikel eine Zeile ein:

- **name**: So heißt der Artikel im Shop, etwa „Panikschloss 2100“.
- **preis**: Endpreis je Stück in Euro mit Komma, mit Umsatzsteuer, etwa `129,00`. Ohne Euro-Zeichen.
- **kategorie**: „Schließtechnik und Zubehör“, „Panikschlösser“, „Türgarnituren“, „Sicherheitsbeschläge“ oder „Elektronische Zutrittslösungen“.
- **hersteller**: genau wie in der Herstellerliste, heute BKS, ABUS oder BURG-WÄCHTER. Fehlt ein Hersteller dort, meldet die Prüfung ihn, und er wird zuerst angelegt.
- **beschreibung**: zwei, drei Sätze in eigenen Worten: was der Artikel ist und wofür er passt. Keine Texte von anderen Seiten.
- **versandklasse**: `zubehoer` für kleine Teile, die auch als verfolgbarer Brief gehen, oder `zylinder`, wenn der Artikel nur als Paket geht.
- **bild_datei**: Dateiname des Fotos, etwa `panikschloss-2100.jpg`. Schicken Sie das Foto mit. Nur eigene Fotos oder Fotos, die Sie vom Hersteller verwenden dürfen.

Freiwillig, sonst leer lassen:

- **staffel**: Mengenpreise, etwa `3:119,00|5:115,00`. Das heißt: ab 3 Stück 119,00 Euro je Stück, ab 5 Stück 115,00 Euro.
- **max_stueck**: höchstens so viele Stück je Bestellung, 1 bis 999. Leer heißt 20.
- **eigenschaften**: je Angabe `Merkmal: Wert`, mehrere mit `|` getrennt, etwa `Material: Edelstahl|Dornmaß: 65 mm`.
- **lieferumfang**, **lieferzeit** und **artikelnummer**.
- **verfuegbarkeit**: leer heißt lieferbar. Mit `auf-anfrage` oder `nicht-lieferbar` steht der Artikel im Shop, kommt aber nicht in den Warenkorb.
- **Ausführungen mit eigenem Preis**, etwa DIN links und DIN rechts: je Ausführung eine Zeile. In **gruppe** steht bei allen derselbe Name, in **variante** die Ausführung, etwa `Ausführung: DIN links|Oberfläche: Edelstahl matt`, dazu der eigene **preis**. Name, Beschreibung und die übrigen Angaben genügen in der ersten Zeile. Mengenpreise gehen bei Ausführungen nicht. Ist keine Ausführung lieferbar, steht auch der Artikel nicht als lieferbar im Shop.
- **Produktsicherheit**: **gpsr_hersteller** (Firmenname des Herstellers), **gpsr_anschrift**, **gpsr_email**, **gpsr_website** und **sicherheitshinweise**. Diese Angaben stehen auf der Seite des Artikels unter „Produktsicherheit“.
- **quelle**: woher die Angaben stammen, etwa „Preisliste vom 10.12.2026“.

Keine Einkaufspreise und keine Kundendaten in die Liste. Eine Spalte, die die Vorlage nicht kennt (etwa „EK“), hält die Übernahme an.

### Schicken

Speichern Sie die Liste als CSV (UTF-8, Semikolon). Eine Excel-Datei geht auch, dann speichert die Betreuung sie als CSV. Schicken Sie Liste und Fotos an die Person, die Ihre Website betreut, per WhatsApp oder E-Mail. Sie legt beides unter `_werkstatt/ausbau/daten/` ab. Dieser Ordner wird nie veröffentlicht.

### Was danach passiert

1. **Prüfen:** `node scripts/artikel-import.mjs --trocken`. Das Skript prüft jede Zeile und rät nichts. Passt etwas nicht, etwa ein Preis ohne Komma, ein unbekannter Hersteller oder eine falsch geschriebene Kategorie, nennt es Zeile und Grund und ändert nichts. Offene Fragen gehen an Sie.
2. **Entwurf:** `node scripts/artikel-import.mjs` schreibt die Artikel in einen Entwurf (`_werkstatt/ausbau/daten/artikel-entwurf.json`). Auf der Seite ändert sich nichts. Sie bekommen Namen, Preise und Kategorien zum Gegenlesen.
3. **Freigabe:** Erst wenn Sie Artikel und Preise freigeben, folgt `node scripts/artikel-import.mjs --oeffentlich`. Das schreibt die Artikel in `content/standard-articles.json`. Nach dem nächsten Deploy stehen sie unter `/artikel` und in ihrer Kategorie und lassen sich in den Warenkorb legen. Bestellen kann man, sobald die Kasse eingerichtet ist.
4. **Ändern:** Schicken Sie die geänderte Liste. Ein Artikel mit gleichem Hersteller und Namen wird ersetzt, etwa mit neuem Preis. Fehlt ein Artikel in der neuen Liste, bleibt er im Shop. Soll er weg, sagen Sie Bescheid oder setzen **verfuegbarkeit** auf `nicht-lieferbar`. Das gilt für den Stand ohne Datenbank (so läuft die Seite heute).

Fotos: Ohne Datenbank zeigt die Karte des Artikels zunächst eine ruhige Fläche ohne Foto. Das Foto kommt mit der Datenbank dazu und wird dann im Backend hochgeladen (Anleitung [Bilder pflegen](bilder-pflegen.md)). Bis dahin liegt es mit der Liste unter `_werkstatt/ausbau/daten/`.

Mit Datenbank: Dann pflegt das Team Artikel im Backend (Abschnitt 9). `npm run seed` übernimmt neue Artikel aus `content/standard-articles.json` einmal als veröffentlicht. Einen schon angelegten Artikel ändert der Seed nicht: Neue Preise oder eine andere Verfügbarkeit trägt das Team dann im Backend ein. Ersetzt das Skript Artikel, weist es darauf hin.
