# Lückenanalyse der Bilder gegen sicher24 und die Bildmatrix (Paket BP-JSON, 6. Dezember 2026)

**Frage:** Welche Bildstellen der Seite sind noch leer, gemessen an der Bildmatrix (Dokument 12), den Leistungsseiten
(Dokument 09) und den Mustern von sicher24 (Dokument 03)? Für welche fehlt noch ein Bildauftrag?

**Vorgehen:** Vier Prüfer haben unabhängig voneinander gesucht: im Seiteninventar aller Routen mit ihren Platzhaltern,
in den Mustern aus Dokument 03 und in der Bildmatrix. Danach hat eine Jury jeden Fund gegen den Code-Stand 52008a3 und die
Entscheidungen geprüft. Ergebnis: 60 Funde. Kein Text und kein Bild von sicher24 wurde übernommen (Rote Linie R11). Verglichen
wurde nur, wo dort ein Bild steht.

**Ergebnis:** Für jede Lücke, die ein erzeugtes Bild füllen darf, gibt es schon einen Auftrag (73 Bild-IDs, 129 JSON-Prompts
in diesem Ordner; mit dem Nachtrag MA-71 heute 77 Bild-IDs und 136 JSON-Prompts, dazu 6 Nachbesserungen für K20 und K21 im Los J-15). **Neue Lücken: keine.** Die sieben schon gelieferten Bilder ohne Bildstelle sind eingebaut (A-099).
Offen bleiben sieben Stellen, an die nur echtes Material des Inhabers gehört, und einige Aufträge, für die der Code noch
keine Bildstelle hat (unten).

**Nachtrag 6.12., abends (F5c, A-103):** Neun Lücken sind gefüllt: L04, L13, L22, L39, L42, L48, L50, R15 und R18
(R18 liegt bereit, bis das Tutorial veröffentlicht ist). Ihre Aufträge sind aus den Losen gefallen; heute stehen
hier 68 Bild-IDs mit 123 JSON-Prompts und die 6 Nachbesserungen für K20 und K21. Die Tabellen unten zeigen den Stand
vor F5c; an den Stellen der neun Bilder steht auf dem Arbeitsbranch kein Platzhalter mehr.

**Stand 7.12., 15:41 (Runde 4, BP-JSON-4, A-113):** Live steht noch für 19 Bild-IDs ein Platzhalter. Für 17 davon hat
das Paket `runde4/` je einen Auftrag (Teil 1): DE-H1, A04, F01, F02, K17, L05, L06, L08, L24, L29, L32, L36, L52,
R03, R05, R07 und R10. Die beiden übrigen, E03 und E04, brauchen echte Fotos des Inhabers. Dazu kommen die Mobil-Köpfe
für H01 und DE-H1 bis DE-H5 (Teil 2) und die geplanten Bilder ohne Bildstelle B03, L20, L27, DE-01 bis DE-08, DE-10 und
DE-T1 (Teil 3).

## Eingebaut (Paket BP-STELLEN-2, A-099)

| Bild-ID | Seite | Stelle | Grundlage |
|---|---|---|---|
| B04 | `/service-und-termin/vor-ort` | Rahmen neben dem Ablauf (Stelle `vor-ort-montage`): ohne Foto B04 in 16:9, mit Foto wie bisher 4:3 | Dokument 12, Nr. 24 („Kopf L29 · Band B04“); A-092-33 schließt B04 nur im dunklen Kopf aus |
| B05 | Fehlerseite (404) und Fehleransicht | Bild der Fehleransicht, bis DE-09 geliefert ist; danach wechselt sie von selbst auf DE-09 | Dokument 09, 3.16; Dokument 12, Nr. 30 |
| K19, K20, K21 | `/gleichschliessende-zylinder/konfigurator` | Auswahlkarten der Bauform, Bild oben mit der Zeile „Symbolbild“ | Dokument 12, Nr. 15 und 5.2; Dokument 03, 4.21 |
| R12 | `/tutorials/so-funktioniert-schluessel-nach-code` | Seitenkopf 16:9 | Dokument 09, 3.14 (Kopf zeigt das Vorschaubild) |
| R17 | `/tutorials/hs-und-ghs` | Seitenkopf 16:9 | Dokument 09, 3.14 |

Dazu:

- **Tutorial-Köpfe:** Die acht veröffentlichten Tutorials zeigen im Kopf ihr Vorschaubild: R12 und R17 als Bild, R09, R10
  und R13 bis R16 bis zur Lieferung als ruhigen Platzhalter mit der Bild-ID, wie bei den Ratgeber-Köpfen (A-097).
- **Funktionszeichnungen in Tutorials wiederhergestellt:** Seit F4 standen die Schließpläne und die Messzeichnung als leere
  Rahmen in den Schritten (`was-bedeutet-gleichschliessend`, `hs-und-ghs`, `profilzylinder-messen`). Sie zeigen wieder die
  Zeichnung (A-092-41; Dokument 09, 3.14). Kein Bildauftrag nötig.
- **Vorbereitet:** Die Infokästen für L07 (`/autoschluessel/kopieren`) und L13 (`/autoschluessel/smart-key`) tragen ihre
  Bild-ID. Nach dem Einlesen erscheinen die Bilder dort von selbst; ein Foto der Stelle geht vor.

## Nachtrag MA-71: vier Bilder wieder offen (A-100)

Am 6.12. abends hat der Nutzer die Rohbilder von L03, L04, L50 und R04 gelöscht. Die vier Bilder sind aus dem Register
entfernt. Live waren sie nie; seit Livegang 15 steht an ihren Stellen auf der Produktion der ruhige Platzhalter mit Bild-ID. Ihre sieben
Aufträge stehen im neuen Los J-14. Die Prüfpunkte stammen aus der Jury zu MA-71 (`../werkzeuge/anreicherung.json`).

| Bild-ID | Aufträge | Platzhalter auf |
|---|---|---|
| L03 | L03a, L03b | `/autoschluessel/marken` (Bild im Inhalt) |
| L04 | L04a, L04b | `/autoschluessel/funkschluessel` (Kopf), `/autoschluessel` (Leistungskarte Funkschlüssel) |
| R04 | R04a, R04b | `/ratgeber/welche-schliessanlage-passt` (Kopf), Ratgeber-Karten auf `/` und `/ratgeber` |
| L50 | L50a | `/seniorenmobile` (Kopf; die Seite steht bewusst nicht in der Sitemap) |

**Stand 7.12. (A-112):** Alle vier Stellen sind wieder belegt, mit neu erzeugten Bildern aus diesen Aufträgen: L04 und L50 in F5c (A-103),
L03 und R04 in F5d (A-107). Live sind sie seit Livegang 16 und 17. Der Nutzer hat am 7.12. bestätigt, dass sie bleiben.

## Nachtrag A-102: Nachbesserung K20 und K21

Keine Lücke, aber ein Bildmangel aus der Sichtprüfung von Livegang 15 (A-101): Die Master von K20 (Knaufzylinder,
F5 Nr. 087) und K21 (Halbzylinder, F5 Nr. 035) zeigen den Zylinder schräg statt in exakter Seitenansicht
(Dokument 13, 4.3). K19 ist richtig. Im Eingang gibt es keine bessere Fassung (F5: K20 Nr. 041, 087, 091 und
K21 Nr. 031, 035, alle schräg; F5b: keine). Die Ursache liegt im Prompt: Der Mechanik-Satz „a visible keyway on the
face“ ließ Gemini den Zylinder drehen. Dokument 14 gibt dem Bildauftrag nur in den Prüfpunkten Vorrang; die
Nachbesserungsaufträge sagen es im Prompt selbst. Die bisherigen Bilder bleiben live, bis der Inhaber entscheidet
(MA-73).

| Bild-ID | Aufträge | Stellen |
|---|---|---|
| K20 | K20a, K20b, K20c | `/gleichschliessende-zylinder` (Bauform-Liste), Konfigurator (Bauform-Karte „Knaufzylinder“) |
| K21 | K21a, K21b, K21c | `/gleichschliessende-zylinder` (Bauform-Liste), Konfigurator (Bauform-Karte „Halbzylinder“) |

## Aufträge ohne Bildstelle im Code

Diese Bilder erscheinen nach der Lieferung **nirgends von selbst**. Vor dem Erzeugen entscheiden, ob und wo sie stehen sollen:

| Bild-ID | Grund |
|---|---|
| L20, L27 | Gedacht für die Köpfe von `/schliessanlagen` und `/tuer-und-schliesstechnik`. Diese Köpfe sind seit der Fusion dunkel (DE-H3, DE-H5); ein helles Foto hält dort keinen Textkontrast (wie L19, A-097). |
| DE-01 bis DE-08, DE-10, DE-T1 | Designelemente des Fusionslaufs (Einschicken, Beratung, Code, Messhilfe, Leerzustände, Nachweis, dunkle Fläche). Im Code gibt es für sie noch keine Bildstelle; nach der Lieferung baut der Code sie ein. |
| B03 | Nach A-092-33 nicht im dunklen Kopf von `/partner-werden`. Der Platz in einem Abschnitt entsteht mit der Lieferung. |
| H02, H03 (mobil) | Nur, falls der Inhaber den Kopf der Startseite wechselt (D-HERO). |
| R18 | Tutorial `gehaeuseumbau` ist nicht veröffentlicht (F-15-5). |

## Nur echtes Material des Inhabers (nie erzeugen)

| Kennung | Seite | Motiv | Grund |
|---|---|---|---|
| E01 | `/service-und-termin/kontakt` (`kontakt-eingang`) | Eingang und Fassade des Betriebs bei Tageslicht, 4:3, ohne Personen | Ein erzeugtes Gebäude wäre Täuschung (R4, R7) |
| – | `/service-und-termin/kontakt` (`kontakt-anfahrt`) | Anfahrtsskizze oder Kartenausschnitt mit geklärten Nutzungsrechten | Eine erzeugte Karte wäre erfunden (R4; G-42) |
| E03 | `/bks-pz-88` (`bks-pz-88-produkt`) | Produktfoto auf hellem Grund: Herstellerbild mit Nutzungsrecht oder eigenes Foto | Dokument 12, Nr. 16; R12 |
| E04 | `/abus-magtec` (`abus-magtec-produkt`) | Produktfoto ABUS Magtec.1500, wie E03 | Dokument 12, Nr. 17; R12 |
| E08 | Marken- und Modellseiten | Werkstattfoto mit Schlüsseln der jeweiligen Marke | Kein generiertes Markenbild (R12); dasselbe Bild auf 61 Seiten brächte nichts (R3); F-09-6, K-39 |
| E07 | `/tutorials/schluessel-richtig-fotografieren`, `/tutorials/autoschluessel-richtig-fotografieren` | Beispielfotos zu den Schritten | Ein Vorbild für ein gutes Kundenfoto muss echt sein (G-45; Dokument 12, Nr. 28); bis dahin Zeichnungen E01a bis E06a aus Runde 9, wie G-45 es vorsieht (A-162) |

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

## Platzhalter auf der Seite heute

Stand nach Livegang 15 (1dcdf4d), öffentlich auf der Produktion über alle 154 Seiten der Sitemap erfasst (6.12., 18:39,
nur lesend). 48 Bild-IDs warten auf 43 Seiten als ruhiger Platzhalter, dazu L50 auf `/seniorenmobile` (nicht in der
Sitemap). Mit den Fotostellen ohne Bild-ID zeigen 105 der 154 Seiten mindestens einen Platzhalter (vorher 102; neu sind
`/autoschluessel/marken`, `/autoschluessel/funkschluessel` und `/ratgeber/welche-schliessanlage-passt`). Jeder Platzhalter trägt `data-bild-id`. Für jede ID gibt es einen Auftrag hier,
außer E03 und E04 (nur echte Fotos). Ohne Bild-ID warten nur Fotostellen des Inhabers: 61 Marken- und Modellseiten (E08),
die Kontaktseite (E01 und Anfahrt) und die Schritte der zwei Foto-Tutorials (E07).

| Bild-ID | Seiten |
|---|---|
| A03 | `/` |
| A04 | `/` |
| A05 | `/` |
| A06 | `/` |
| E03 | `/bks-pz-88` |
| E04 | `/abus-magtec` |
| F01 | `/` |
| F02 | `/`, `/autoschluessel` |
| K04 | `/` |
| K05 | `/` |
| K11 | `/` |
| K17 | `/autoschluessel` |
| L03 | `/autoschluessel/marken` |
| L04 | `/autoschluessel`, `/autoschluessel/funkschluessel` |
| L05 | `/autoschluessel` |
| L06 | `/autoschluessel`, `/autoschluessel/kopieren` |
| L08 | `/autoschluessel`, `/autoschluessel/nachmachen` |
| L09 | `/autoschluessel`, `/autoschluessel/programmieren` |
| L10 | `/autoschluessel`, `/autoschluessel/schluesselbart-fraesen` |
| L14 | `/autoschluessel`, `/autoschluessel/fahrzeugoeffnung` |
| L16 | `/schluessel-nach-code` |
| L17 | `/schluessel-nach-vorlage` |
| L22 | `/elektronische-zutrittsloesungen`, `/elektronische-zutrittsloesungen/hotels` |
| L24 | `/elektronische-zutrittsloesungen`, `/elektronische-zutrittsloesungen/klinik-und-pflege` |
| L26 | `/elektronische-zutrittsloesungen`, `/elektronische-zutrittsloesungen/gewerbe-und-betriebe` |
| L29 | `/service-und-termin/vor-ort` |
| L32 | `/tuer-und-schliesstechnik`, `/tuer-und-schliesstechnik/mehrfachverriegelungen` |
| L33 | `/tuer-und-schliesstechnik`, `/tuer-und-schliesstechnik/schutzbeschlaege` |
| L36 | `/tuer-und-schliesstechnik`, `/tuer-und-schliesstechnik/panik-und-fluchttuertechnik` |
| L39 | `/tuer-und-schliesstechnik`, `/tuer-und-schliesstechnik/montage-und-anpassung` |
| L42 | `/sicherheitstechnik`, `/sicherheitstechnik/aussenhautsicherung` |
| L43 | `/sicherheitstechnik`, `/sicherheitstechnik/mechanischer-schutz` |
| L47 | `/motorradschluessel` |
| L48 | `/roller-und-kleinstfahrzeuge` |
| L51 | `/fahrradschluessel` |
| L52 | `/autoschluessel/gehaeuse` |
| L53 | `/autoschluessel/customizing` |
| R03 | `/`, `/ratgeber`, `/ratgeber/zylinder-richtig-ausmessen` |
| R04 | `/`, `/ratgeber`, `/ratgeber/welche-schliessanlage-passt` |
| R05 | `/ratgeber`, `/ratgeber/schluesselcode-finden` |
| R06 | `/ratgeber`, `/ratgeber/einbruchschutz-wo-anfangen` |
| R07 | `/ratgeber`, `/ratgeber/schluessel-verloren-wohnung` |
| R09 | `/tutorials`, `/tutorials/schluessel-richtig-fotografieren` |
| R10 | `/tutorials`, `/autoschluessel/kopieren`, `/autoschluessel/nachmachen`, `/autoschluessel/schluesselbart-fraesen`, `/tutorials/autoschluessel-richtig-fotografieren` |
| R13 | `/tutorials`, `/tutorials/schluessel-richtig-einschicken` |
| R14 | `/tutorials` |
| R15 | `/tutorials`, `/tutorials/not-und-gefahrenfunktion` |
| R16 | `/tutorials`, `/tutorials/was-bedeutet-gleichschliessend` |
