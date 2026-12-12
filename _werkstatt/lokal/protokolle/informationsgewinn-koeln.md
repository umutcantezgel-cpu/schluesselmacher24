# Informationsgewinn-Probe Köln (AUFTRAG Abschnitt 14, R3)

Stand 12.12.2026, neu erhoben nach der Gegenprüfung (W7). Grundlage: Websuche am 12.12.2026, je Anfrage die ersten fünf
Treffer in der Reihenfolge der Suche. Bewertet wurde nach den Suchausschnitten. Keine Wettbewerberseite wurde abgerufen
oder übernommen (R11).

## Leitanfrage 1: „Schließanlage Köln“

| Rang | Adresse | Art | Was der Treffer bietet |
|---|---|---|---|
| 1 | https://ted.europa.eu/en/notice/196077-2021/pdf | Ausschreibung (EU-Amtsblatt) | Vergabe einer einzelnen Liegenschaft, keine Hilfe für Eigentümer |
| 2 | https://ted.europa.eu/en/notice/344051-2022/pdf | Ausschreibung (EU-Amtsblatt) | wie Rang 1 |
| 3 | https://www.koeln.de/branchen/eintrag/76160/schliessanlagen/sm-schloss-schluessel-gmbh | Branchenverzeichnis | Firmeneintrag mit Leistungsliste, keine Sachinformation |
| 4 | https://www.koeln.de/branchen/eintrag/76160/schluessel-und-schloesser/sm-schloss-schluessel-gmbh | Branchenverzeichnis | derselbe Eintrag unter anderer Rubrik |
| 5 | https://www.heinze.de/architekturobjekt/rheinenergie-stadion-koeln-modernisierung-des-zutrittskontrollsystems/13192078/ | Referenzobjekt eines Fachportals | ein einzelnes Projekt (elektronisches System im Stadion), keine Regeln |

Weiter unten: die Kölner Anschlussbedingungen 2010 (ULB Bonn), Gelbe Seiten, Herstellerseiten zu Schließanlagen
allgemein, Patente.

## Leitanfrage 2: „Feuerwehrschlüsseldepot Köln Anschlussbedingungen“

| Rang | Adresse | Art | Was der Treffer bietet |
|---|---|---|---|
| 1 | https://epflicht.ulb.uni-bonn.de/download/pdf/335211 | Kölner Anschlussbedingungen, Stand Mai 2010 (Pflichtexemplar) | Rohtext ohne Einordnung, ohne Hinweis auf die Fassung 2018 |
| 2 | https://www.schleiden.de/rathaus/buergerservice/brand-und-katastrophenschutz/vorbeugender-brandschutz-brandmeldeanlagen-infos-fuer-bauherren/anschlussbedingungen.pdf?cid=1ea1 | Anschlussbedingungen einer anderen Stadt | für Köln nicht zuständig |
| 3 | https://service.eschweiler.de/detail/-/vr-bis-detail/dokument/1870030/download | Anschlussbedingungen einer anderen Stadt | für Köln nicht zuständig |
| 4 | https://www.berliner-feuerwehr.de/fileadmin/bfw/dokumente/VB/Merkblaetter/Merkblatt_FSD_3.pdf | Merkblatt einer anderen Feuerwehr | für Köln nicht zuständig |
| 5 | https://aachen.de/DE/Stadt_buerger/politik_verwaltung/feuerwehr/downloads/anschlussbedingungen/AB-BMA-FW-AC-12-2024.pdf | Anschlussbedingungen einer anderen Stadt | für Köln nicht zuständig |

Die Fassung 2018 (din-14675.de) steht nicht unter den ersten Treffern. Die Kölner Gebührensatzung erscheint erst weit
unten.

## Was der Hub bietet und keiner der zehn Treffer

1. Beide öffentlich einsehbaren Fassungen der Kölner Anschlussbedingungen (2010 und 2018) mit Fundstelle, dem offenen
   Hinweis, dass die geltende Fassung nicht belegt ist, und der Folge für den Schließplan: zwei gleichschließende
   Halbzylinder der Schließanlage im Depot, zwei Generalschlüssel, höchstens drei verschiedene Schlüssel, eigene Zeilen
   im Schließplan, elektronische Schlüssel nur nach Absprache.
2. Türregeln aus Landesbauordnung, Sonderbauverordnung, Krankenhausbaurichtlinie und Arbeitsstättenverordnung je
   Gebäudeart mit Fundstelle, dazu das Denkmalrecht mit der zuständigen Behörde in Köln.
3. Belegte Gebäudebestände der Stadt (Wohnungen, Schulstandorte, Hochschulen) und was sie für Schließanlagen bedeuten.
4. Ehrliche Trennung von Versand und Leistung vor Ort, Luftlinie zur Werkstatt und Umland aus dem Gemeindeverzeichnis,
   mit dem Hinweis, dass die Kölner Anschlussbedingungen im Umland nicht gelten.

Die Verzeichnisse und Ausschreibungen bieten keinen dieser Punkte. Die Kölner TAB als Rohtext bietet Teile von Punkt 1,
aber ohne Fassungsvergleich und ohne Folge für den Schließplan.

## Ergebnis

Probe bestanden (vier Punkte, verlangt drei). Die Punkte stehen auch im Datensatz (`src/lib/lokal/staedte/koeln.ts`,
Feld `informationsgewinn`); die Prüfung `src/lib/lokal/pruefung.ts` verlangt mindestens drei.

Grenze der Probe: Die Websuche dieser Sitzung ist nicht die Ergebnisliste einer bestimmten Suchmaschine. Rang und
Auswahl können dort anders sein.
