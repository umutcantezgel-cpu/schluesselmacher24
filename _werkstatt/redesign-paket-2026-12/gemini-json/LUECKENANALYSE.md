# Lückenanalyse der Bilder gegen sicher24 und die Bildmatrix (Paket BP-JSON, 6. Dezember 2026)

**Frage:** Welche Bildstellen der Seite sind noch leer, gemessen an der Bildmatrix (Dokument 12), den Leistungsseiten
(Dokument 09) und den Mustern von sicher24 (Dokument 03)? Für welche fehlt noch ein Bildauftrag?

**Vorgehen:** Vier Prüfer haben unabhängig voneinander gesucht: im Seiteninventar aller Routen mit ihren Platzhaltern,
in den Mustern aus Dokument 03 und in der Bildmatrix. Danach hat eine Jury jeden Fund gegen den Code-Stand 52008a3 und die
Entscheidungen geprüft. Ergebnis: 60 Funde. Kein Text und kein Bild von sicher24 wurde übernommen (Rote Linie R11). Verglichen
wurde nur, wo dort ein Bild steht.

**Ergebnis:** Für jede Lücke, die ein erzeugtes Bild füllen darf, gibt es schon einen Auftrag (73 Bild-IDs, 129 JSON-Prompts
in diesem Ordner). **Neue Aufträge: keine.** Offen sind sieben schon gelieferte Bilder ohne Bildstelle und sieben Stellen, an die nur
echtes Material des Inhabers gehört.

## Geliefert, aber noch ohne Bildstelle

Einbau im Paket BP-STELLEN-2.

| Bild-ID | Seite | Stelle | Grundlage |
|---|---|---|---|
| B04 | `/service-und-termin/vor-ort` | Rahmen `vor-ort-montage` neben „Leistungen im Überblick“ (heute leer) | Dokument 12, Nr. 24; A-092-33 schließt B04 nur im dunklen Kopf aus |
| B05 | Fehlerseite (404) | Rahmen der Fehleransicht, bis DE-09 geliefert ist | Dokument 09, 3.16; Dokument 12, Nr. 30 |
| K19, K20, K21 | `/gleichschliessende-zylinder/konfigurator` | Auswahlkarten der Bauform (Doppel-, Knauf-, Halbzylinder), mit „Symbolbild“ | Dokument 12, Nr. 15 und 5.2; Dokument 03, 4.21 |
| R12 | `/tutorials/so-funktioniert-schluessel-nach-code` | Seitenkopf 16:9 | Dokument 09, 3.14 (Kopf zeigt das Vorschaubild) |
| R17 | `/tutorials/hs-und-ghs` | Seitenkopf 16:9 | Dokument 09, 3.14 |

## Nur echtes Material des Inhabers (nie erzeugen)

| Kennung | Seite | Motiv | Grund |
|---|---|---|---|
| E01 | `/service-und-termin/kontakt` (`kontakt-eingang`) | Eingang und Fassade des Betriebs bei Tageslicht, 4:3, ohne Personen | Ein erzeugtes Gebäude wäre Täuschung (R4, R7) |
| – | `/service-und-termin/kontakt` (`kontakt-anfahrt`) | Anfahrtsskizze oder Kartenausschnitt mit geklärten Nutzungsrechten | Eine erzeugte Karte wäre erfunden (R4; G-42) |
| E03 | `/bks-pz-88` (`bks-pz-88-produkt`) | Produktfoto auf hellem Grund: Herstellerbild mit Nutzungsrecht oder eigenes Foto | Dokument 12, Nr. 16; R12 |
| E04 | `/abus-magtec` (`abus-magtec-produkt`) | Produktfoto ABUS Magtec.1500, wie E03 | Dokument 12, Nr. 17; R12 |
| E08 | Marken- und Modellseiten | Werkstattfoto mit Schlüsseln der jeweiligen Marke | Kein generiertes Markenbild (R12); dasselbe Bild auf 61 Seiten brächte nichts (R3); F-09-6, K-39 |
| E07 | `/tutorials/schluessel-richtig-fotografieren`, `/tutorials/autoschluessel-richtig-fotografieren` | Beispielfotos zu den Schritten | Ein Vorbild für ein gutes Kundenfoto muss echt sein (G-45; Dokument 12, Nr. 28) |

## Geprüft und ohne neuen Auftrag

| Fund | Entscheidung |
|---|---|
| Startseite, Beratungsband (Muster sicher24, Dokument 03, 4.11) | B02 ist dafür geliefert; Einbau erst nach Freigabe F-15-7 |
| Startseite, Band Hausverwaltung und Gewerbe (Dokument 03, 4.13) | B01 steht dort schon |
| Kopf `/sicherheitstechnik/sicherheitscheck` | Arbeitsseite ohne Kopfbild (Dokument 09, 3.12); C06 sitzt auf der Karte, die zum Check führt |
| Kopf `/autoschluessel` | Dunkler Kopf für DE-H1 (Auftrag vorhanden); H03 bleibt Reserve für den Start-Hero (D-HERO) |
| `/autoschluessel/schluesselbart-fraesen` | Kopf L10 (Auftrag vorhanden); H02 zeigt dasselbe Motiv und bleibt Reserve |
| Kopf `/gleichschliessende-zylinder` | Dunkler Kopf DE-H2 (Auftrag vorhanden); ein helles Werkbankfoto (L19) hält dort keinen Textkontrast |
| `/autoschluessel/anfrage`, Schritt Schlüsselart | Einheitliche Reihe von Zeichnungen; Packshots erst, wenn K17 geliefert ist und Smart Key ein passendes Bild hat |
| Tutorials mit Schließplan (`was-bedeutet-gleichschliessend`, `hs-und-ghs`) | Kein Foto und kein KI-Bild: Schemata bleiben Funktionszeichnungen (Dokument 09, 3.14; A-092-41) |
| `/autoschluessel`, Band Fahrzeugklassen | F01 dort bewusst nicht, weil die Karte auf die Seite selbst zeigte (A-092-30); Auftrag für F01 besteht |
| `/partner-werden` | Auftrag B03 besteht; nach der Lieferung ein Platz in einem Abschnitt, nicht im dunklen Kopf (A-092-33) |
| Formular- und Arbeitsseiten, Rechtsseiten, Kasse | Kein Bild (Dokument 09; Dokument 12, Abschnitt 4: keine Zahlungslogos) |
| L15, L23, L54, C05, C06, L01, L02; Bild-IDs R01 bis R18 an den Ratgeber- und Tutorial-Karten | Schon eingebaut (52008a3, A-097; 8598bbf, A-095) |
