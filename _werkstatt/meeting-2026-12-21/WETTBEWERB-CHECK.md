# Wettbewerbs-UX-Check (REQ-62) · Gräfe24 und Sicher24

**Stand:** Nacht vom 21. auf den 22.12.2026. **Zweck:** Bestellwege vergleichen, nicht Anbieter bewerten. Beschrieben wird
nur, was auf den Seiten zu sehen war; keine übernommenen Texte, Bilder, Preise oder Layouts (R11), kein Preisvergleich.

## Vorgehen und Grenzen

- Nur lesend, robots.txt beider Shops vorher gelesen, Seitenaufrufe nacheinander mit Pause. Ansicht bei 390 px, einzelne
  Seiten auch bei 1440 px. Gesperrte Pfade und alle sendenden Anfragen waren im Prüfbrowser blockiert, nur lesende
  Datenabfragen des Zylinder-Beraters von Sicher24 waren erlaubt.
- Nichts in den Warenkorb gelegt, nichts gespeichert, kein Konto, kein Formular, keine Kundendaten.
- **Nicht geprüft:** Warenkorb und Kasse beider Shops (bei Gräfe24 per robots.txt gesperrt). Bei Gräfe24 das Eintragen von
  Türen und Schlüsseln in die Matrix samt Endpreis (würde den Stand vermutlich dort speichern). Bei Sicher24 die Schritte 2 bis
  4 des Schließplaners (der Wechsel sendet den Plan an einen Dienst); sichtbar waren nur die Schrittnamen. Echte Telefone,
  Screenreader und Ladezeiten wurden nicht geprüft.
- Eigener Vergleichsstand: lokaler Build auf Port 3000 (älter als die laufenden Umbauten zu REQ-22 bis REQ-46) und Quellcode.

## Beobachtungen je Weg

| Weg | Schritte bis zum Preis | Maße | Gefahrenfunktion und Schlüsselzahl | Am Telefon (390 px) |
| --- | --- | --- | --- | --- |
| **1 Einzelzylinder · Gräfe24** | Eine Produktseite, Preis sofort sichtbar. Vier Auswahllisten (Länge, Gefahrenfunktion, Farbe, Schließung) und Stückzahl. | Eine gemeinsame Liste „Seite/Seite“ mit 190 Einträgen, Hinweis „wendbar“; 30/30 ist vorbelegt, Kaufen sofort möglich. Messhilfe öffnet direkt am Feld, mit Regel zum Überstand. | Ja/Nein, eigene Hilfe direkt am Feld. Schlüssel je Zylinder erst weiter unten im Text, dort mit Rechenbeispiel. | Lange Liste zum Rollen, einzelne Werte außer der Reihe. Ein schwebender Knopf verdeckt eine Feldbeschriftung. |
| **1 Einzelzylinder · Sicher24** | Entweder Produktseite direkt oder ein Berater mit bis zu neun Fragen. Er zeigt laufend, wie viele Produkte passen, lässt sich jederzeit abkürzen und stellt das Gewählte auf der Produktseite ein. | Außen und innen getrennt. Im Berater große Knöpfe, Messbild einblendbar, „weiß ich nicht“ erlaubt. Auf der Produktseite Auswahllisten mit Aufpreis je Maß, 30/30 vorbelegt. | Im Berater ein Satz an der Auswahl und eine Info-Schaltfläche, auf der Produktseite nur im Beschreibungstext. Schlüsselsatz und Zusatzschlüssel als zwei Listen, die zweite mit rund 70 Einträgen, darunter „ohne“. | Zwölf Auswahllisten untereinander. Die feste Leiste unten zeigt Kaufen, aber keinen Preis; der Preis rollt aus dem Bild. |
| **2 Mit Sicherungskarte · Gräfe24** | Gleiche Produktseite: Schließung als Liste mit einzeln, gleichschließend oder passend zu einer vorhandenen Karte. | Ein Maß je Vorgang; wie verschieden lange Zylinder zusammenfinden, stand nicht am Feld. | Karte je Schließung im Lieferumfang genannt. Ein Feld für die Kartennummer war auf der Produktseite nicht zu sehen, ein Hochladen-Verweis steht im Seitenfuß. | Wie Weg 1. |
| **2 Mit Sicherungskarte · Sicher24** | Fertige Sätze mit zwei bis fünf Zylindern oder Einzelprodukt mit „gleichschließend“. | Im Satz je Zylinder eigenes Außen- und Innenmaß, nur durchnummeriert, ohne Türnamen. | Eine Zahl „Schlüssel insgesamt“, vorbelegt mit der enthaltenen Menge. Dass die Karte für die Schließung gilt, nicht je Zylinder, steht in den Produktdaten. | Neun Listen untereinander; ein schwebendes Siegel liegt zeitweise über Text und Feldern. |
| **3 Schließanlage · Gräfe24** | Erst eines von acht Systemen wählen, dann Matrix. Startpreis sichtbar; Türdialog zeigt Preis und Lieferzeit der Tür. | Im Türdialog dieselbe lange Liste. | Ja/Nein je Tür. | Dialog mit acht Feldern; zwei schwebende Knöpfe überdecken den unteren Rand. Zwischenspeichern verlangt ein Kundenkonto. |
| **3 Schließanlage · Sicher24** | Erst der Plan, dann System, Ausführung, Bestellung. Der Plan ist mit Beispiel gefüllt, drei Muster stehen bereit, am großen Bildschirm auch eine Tabellenvorlage zum Einlesen. | Außen und innen als Zahlenfelder je Tür. | In Schritt 1 nicht abgefragt. Schlüsselzahl je Gruppe über der Spalte. | Nur die Türnamen passen ins Bild, Maße und Matrix erst nach seitlichem Wischen. Eine Kennung mit Laden und Speichern steht oben (nicht ausprobiert). |

Beide Shops erlauben im Schließplan, eine Position nur vorzumerken (Reserve für später). Gräfe24 bietet Muster-Schließpläne
als PDF und eine Tabellenvorlage zum Herunterladen an.

## Was bei uns schon trägt (beim Umbau erhalten)

Getrennte Maße A und B mit mitlaufender Zeichnung; Summe am Telefon ständig sichtbar; Schlüsselzahl als ganzer Satz mit
enthaltenen und zusätzlichen Schlüsseln; Türname je Zylinder; auf dem Telefon laut Quellcode eine Türliste je Gruppe statt einer
Matrix zum Wischen; im Schließanlagen-Weg darf ein Maß offen bleiben. Letzteres auch nach der Umstellung auf Auswahllisten (REQ-43 e) als Wert „noch nicht gemessen“ anbieten.

## Prinzipien für unsere Seite

### Risikoarm, innerhalb der laufenden Anforderungen

| Nr. | Prinzip | Wo bei uns | Aufwand | Risiko |
| --- | --- | --- | --- | --- |
| 1 | **Maße bewusst wählen lassen.** Beide Shops und auch wir belegen ein Grundmaß vor; so lässt sich ein nie gemessener Zylinder nach Maß bestellen. Erster Zylinder startet mit „Bitte wählen“, weitere übernehmen wie bisher das letzte Maß. | `/bks-pz-88/einzelschliessung`, `/sperrschliessung`, `/abus-magtec/einzelschliessung`, `/gleichschliessend` (`neuerZylinder` in `src/lib/zylindersystem/kern.ts`; die leere Auswahl gibt es in `teile.tsx` schon) | klein bis mittel, Tests mit Startmaß anpassen | niedrig: Summe zeigt anfangs „ab“; Feld darf nicht schon beim Öffnen rot sein; Zeichnung braucht einen Leerzustand |
| 2 | **Aufpreis dort zeigen, wo er entsteht.** Bei uns steht die Stufenregel nur als Satz unter den Maßen. Den Zuschlag an jede Maßoption schreiben. | dieselben vier Konfiguratoren | klein | niedrig: nur aus der vorhandenen Preisfunktion rechnen, keine neuen Zahlen |
| 3 | **Karte neben der Schlüsselzahl erklären.** Dass eine Karte für die ganze Schließung gilt, steht bei uns erst in der Übersicht, nicht in Schritt 1. | `/abus-magtec/gleichschliessend`, Text aus `content/abus-magtec.json` (`lieferumfang`); nicht bei BKS PZ 88, dort ohne Karte | klein | sehr niedrig |
| 4 | **Prüfregel an die Messstelle.** Der Hinweis auf höchstens 3 mm Überstand steht auf `/bks-pz-88`, fehlt aber in der Info-Hilfe am Maßfeld. | `content/cylinder-catalog.json` (`measuringInfo`), wirkt in den BKS- und Magtec-Konfiguratoren und im Schließanlagen-Weg | klein | niedrig: Aussage im Repo belegt; gepflegte Fassung in der Datenbank mitziehen |
| 5 | **Rückfrage nimmt die Auswahl mit.** Unser Verweis zur Frage führt ohne Angaben auf die Kontaktseite. Mail und WhatsApp aus dem Dialog ab 20 Stück (REQ-30) mit Bauform, Maßen und Stückzahl vorbefüllen. | Konfiguratoren, `src/lib/whatsapp.ts` (nennt bisher bewusst nur das Thema) | klein bis mittel | niedrig: keine persönlichen Angaben, Kunde sieht und ändert den Text vor dem Senden |

### Idee für später

| Nr. | Prinzip | Aufwand | Risiko |
| --- | --- | --- | --- |
| 6 | **Einzelne Tür als „kommt später“ vormerken**, statt Reserve nur allgemein abzufragen (`/schliessanlagen/konfigurator`, Plan und PDF). | mittel | mittel: Fachberater muss klären, was eine Vormerkung für Fertigung und Angebot bedeutet |
| 7 | **Zusammenstellung auf einem anderen Gerät fortsetzen**, ohne Konto, über einen Link. `/gleichschliessende-zylinder/konfigurator` kann Angaben schon aus einem Link laden; auf BKS, Magtec und Schließanlage übertragen (Anschluss an REQ-35 und REQ-56). | mittel | niedrig bis mittel: keine persönlichen Angaben in den Link |
| 8 | **Tabelle für große Objekte** neben dem Blanko-PDF (REQ-37), zuerst nur als Vorlage zum Herunterladen, Einlesen erst danach. | Vorlage klein, Einlesen hoch | mittel: Prüfung fremder Dateien, verständliche Fehlermeldungen |
