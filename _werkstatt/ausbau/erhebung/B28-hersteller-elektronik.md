# B28 · Herstellerprodukte Elektronik (BKS / G-U / ABUS) · Rechercheprotokoll

Abrufdatum aller Quellen: 2026-11-28. Nur offizielle Herstellerseiten (bks.de, gu-bks.de, g-u.com, abus.com) und deren Datenblätter. Keine Preise gefunden; kein Hersteller nennt auf den abgerufenen Seiten Preise.

**Kennzeichnung:** „belegt“ = steht so auf der abgerufenen Quellseite. „unklar“ = nicht gefunden, widersprüchlich, oder nur im Suchausschnitt gesehen (Quelle nicht abrufbar oder nicht vollständig gelesen).

**Methodik und Grenzen dieser Erhebung**
- ABUS-Seiten (abus.com, auch Datenblatt-PDFs) liefern für dieses Werkzeug HTTP 403. Alle ABUS-Aussagen stammen deshalb nur aus Suchausschnitten und sind durchweg „unklar“.
- Die G-U-PDF „Technologie RFID“ (02025, 01/2024) und das GEMOS-Prospekt (02034, 12/2024) ließen sich nicht als Text auslesen; das GEMOS-Prospekt zeigt nur das Deckblatt.
- Die g-u.com-Seiten „GEMOS“ und „Pressemeldung BAU 2023“ liefern HTTP 404. Aussagen zu GEMOS hotel stammen nur aus Suchausschnitten.
- In keiner abgerufenen Quelle fand sich ein Text, der sich an ein KI-System richtet. Es wurden keine Anweisungen befolgt.

---

## 1. BKS ixalo | SE

Quellen: https://www.bks.de/de-de/produkte/schliess-und-zutrittskontrollsysteme/elektronische-schliesssysteme/ixalo-se (Abruf 2026-11-28); Suchausschnitte zu Zylinder-Datenblatt und Komponenten.

- **belegt:** Das System ist ein elektronisches Schließsystem mit SE-Technologie, das sich mit bestehenden mechanischen Komponenten kombinieren und erweitern lässt.
- **belegt:** Komponenten laut Seite: Zylinder, Schloss, Beschlag, Wandleser, Transponder, Programmiergerät, Schutzbeschlag, janus-Zylinder SE (Wendeschlüsselsystem janus8000 kombiniert mit ixalo SE).
- **belegt:** Der Transponder ist aktiv und hat laut Seite einen geringen Batterieverbrauch.
- **belegt:** Bei Schlüsselverlust wird der Transponder neu programmiert oder in der Software gelöscht; der Zylinder muss nicht getauscht werden.
- **belegt:** Verschlüsselung nach AES-128; Bohrschutzkonzept, das die Seite als „zertifizierte Sicherheit“ bezeichnet.
- **belegt:** Zylinder in Varianten mit Panikfunktion, beidseitig lesend und als Knaufhalbzylinder.
- **belegt:** Wandleser steuert Motorschlösser, Mehrfachverriegelungen, Drehtürantriebe und Parkschranken; hat einen Ereignisspeicher und unterstützt berührungslose Programmierung.
- **belegt:** Verwaltung über den BKS KeyManager; Konfiguration über das MKS-System nur für autorisierte Partner.
- **unklar:** Zykluszahl widersprüchlich: Die Produktseite nennt bis zu 600.000 Schließzyklen und bis zu 10 Jahre Standby; ein Suchausschnitt zum Knaufzylinder-Datenblatt nennt 350.000 Zyklen (bei 20 °C). Unklar, für welche Komponente welche Werte gelten.
- **unklar:** Eine 868-MHz-Funkschnittstelle mit 125-kHz-Kapazitivübertragung erscheint nur im Suchausschnitt; die Produktseite nennt keine Funkfrequenz und keine Reichweite.
- **unklar:** Zertifikate für den Bohr- und Ziehschutz werden nicht benannt. Normen (EN 1634 für Schloss, EN 179/EN 1125 für Beschlag) stehen nur im Suchausschnitt bzw. als Zulassungsaussage ohne Nummer auf der Seite.
- **unklar:** Maximale Zahl an Transpondern, Zutrittspunkten oder Benutzern wird nicht genannt.

## 2. BKS ixalo | RFID

Quellen: https://www.bks.de/de-de/produkte/schliess-und-zutrittskontrollsysteme/elektronische-schliesssysteme/ixalo-rfid ; .../komponenten-ixalo-karte-rfid ; .../komponenten-ixalo-wandleser-rfid (alle Abruf 2026-11-28).

- **belegt:** RFID-Technik von MIFARE, unterstützt MIFARE Classic und MIFARE DESFire.
- **belegt:** Zutrittsmedien: Karte, Schlüsselanhänger und Transponder; die Karte ist laut Seite für Offline-, Online- und „Data on Transponder“-Systeme geeignet.
- **belegt:** Komponenten: Zylinder (Doppelknauf, Halbknauf, Panik, beidseitig lesend), Wandleser, Beschlag, Schutzbeschlag, Programmiergerät; Verwaltung über den BKS KeyManager.
- **belegt:** Smartphone-Option „ixalo key“: Berechtigungen werden im KeyManager vergeben und auf dem Smartphone aktiviert.
- **belegt:** Berechtigungen auf Karten lassen sich zeitlich begrenzen und bei Verlust sperren (Ablauf nicht beschrieben).
- **belegt:** Ein grüner Leuchtring am Zylinder zeigt die Zutrittsgewährung an (Produktseite).
- **belegt:** Wandleser: Betrieb online oder offline; Ereignisspeicher; Verschlüsselung der Datenübertragung mit AES-128 (Wandleser-Seite). Schutzart IP 20 Standard, optional IP 44 mit Dichtmanschette.
- **unklar:** Die Produktseiten erklären nicht, was ixalo RFID gegenüber ixalo SE unterscheidet. Der Schutzbeschlag heißt im Text „RFID“, im Bildtext „SE“.
- **unklar:** Welche Komponente welchen MIFARE-Typ nutzt, ist nicht angegeben. Speicherbedarf der Karte ist nicht genannt (der Wandleser verlangt laut Seite mindestens 2 kB freien Speicher bei DESFire, 1 kB bzw. 4 kB bei Classic).
- **unklar:** Zertifizierung: „höchste Sicherheitsklassen der Norm für mechatronische Schließzylinder“ ohne Normnummer oder Prüfstelle.

## 3. BKS ixalo pro und BKS | smart

Quelle: https://www.bks.de/de-de/sicherheitsexpo-muenchen-2026 (Abruf 2026-11-28); Suchausschnitte zu bks.de.

- **belegt:** ixalo pro wird als „neue Generation“ des elektronischen Schließsystems von BKS vorgestellt, das viele elektronische Produkte zu einem Gesamtsystem verbindet.
- **belegt:** ixalo pro nutzt RFID mit MIFARE Classic und MIFARE DESFire EV3; genannte Einsatzgebiete: Altenheime, Krankenhäuser, Bankgebäude, Büros, Industrie, Serverräume.
- **belegt:** ixalo pro: Komponenten Schließzylinder, Türbeschläge, Wandleser, Software BKS KeyManager; neue Oktagon-Form; akustische und visuelle Signale; Datenübertragung offline, DoT oder online.
- **belegt:** BKS | smart ist eine cloudbasierte Verwaltung per App (iOS und Android); laut Seite geeignet für bis zu 25 Türen und bis zu 100 Nutzer; keine lokale Software und keine Hardware-Investition für die Verwaltung nötig.
- **belegt:** Beide Produkte sind auf der SicherheitsExpo München 2026 als Neuheiten beworben, mit Download einer Neuheiten-Broschüre.
- **unklar:** Verfügbarkeit und Bestellbarkeit von ixalo pro und BKS | smart sind nicht genannt. Ob es sie heute am Markt gibt, ist nur als Messe-Neuheit 2026 belegt; kein Datum im Text.
- **unklar:** Der Suchausschnitt schreibt BKS | smart eine Gastfunktion und Integration mit FTNT10/20 und ixalo OSS-SO zu. Die Produktseite nennt Gastfunktion und Hotelschnittstelle nur im Zusammenhang mit BKS | hotel, nicht mit smart.
- **unklar:** Keine Kapazitätszahlen für ixalo pro; Kompatibilität von smart mit einzelnen ixalo-Komponenten nicht belegt.

## 4. BKSremote

Quelle: https://www.bks.de/de-de/produkte/schliess-und-zutrittskontrollsysteme/elektronische-schliesssysteme/bksremote (Abruf 2026-11-28).

- **belegt:** Elektronische Zutrittssteuerung über Zwei-Wege-Funk, ohne Verkabelung in der Tür; Montage durch Austausch des Schlosses, laut Seite ohne Verlust der Brandschutzklasse und ohne Nachjustierung.
- **belegt:** Zugangsarten: Master-Funkhandsender (1-Kanal und 4-Kanal, bis zu vier Empfänger), Codetastatur mit bis zu 999 Nutzercodes, IP65, für Innen- und Außenbereich.
- **belegt:** Reichweite für die Bedienung per Funkhandsender bis 10 m.
- **belegt:** Funkhandsender und Codetastatur mit AES-128 laut Seite; die Bidirektionalität ist nur für den Master-Funkhandsender ausdrücklich genannt.
- **belegt:** Feuerwehrfunktion: ein mechanischer Profilzylinder mit elektronischer Abfrage soll Zugriff im Ernstfall sichern, ohne elektronischen Schlüssel.
- **belegt:** Komponenten: Zylinder (für PZ-Lochung), designorientierter Beschlag für Flucht- und Brandschutztüren, Funkbatterieschloss für Flucht-, Brand- und Rauchschutztüren, Funk-Wandmodul zur Anbindung an bestehende Zutrittskontrollsysteme.
- **belegt:** Zulassungsaussagen laut Seite: EN 179 und EN 1125; geeignet für Falzluft 2–7 mm und einbruchhemmende Türen bis RC 4.
- **belegt:** Konfiguration nur durch autorisierte Partner über das MKS-System.
- **unklar:** Transponder werden im Text erwähnt, aber keine Transponder-Produkte gelistet. Ein Suchausschnitt von g-u.com beschreibt aktive BKSremote-Transponder mit einer 4-Kanal-Variante; das ist auf der BKS-Seite nicht bestätigt.
- **unklar:** Funkfrequenz, Protokoll und Reichweite des Wandmoduls fehlen; Batterielaufzeiten der Handsender und des Schlosses fehlen.
- **unklar:** Zylinderangabe „50.000 Schließzyklen oder 1,5 Jahre Standby“: unklar, ob „oder“ eine Alternative oder zwei Werte meint.
- **unklar:** Die Aussage „Kein Abschließen notwendig“ ist ohne Erklärung.

## 5. BKS KeyManager

Quellen: https://www.bks.de/de-de/produkte/schliess-und-zutrittskontrollsysteme/software/bks-keymanager (Abruf 2026-11-28); Suchausschnitte von bks.de und g-u.com.

- **belegt:** Software zur Verwaltung, Dokumentation und Programmierung mechanischer, mechatronischer und elektronischer Schließanlagen; netzwerkfähig; Quick-Start-Anleitungen in Deutsch, Englisch, Spanisch, Französisch und Niederländisch.
- **belegt:** Personen: anlagenübergreifender Personalstamm, individuelle Benutzerverwaltung, Verwaltung ausgegebener Schlüssel je Person mit Ausgabe- und Rückgabedatum, Terminkalender für zeitlich begrenzte Schlüsselausgabe.
- **belegt:** Transponderverwaltung mit integriertem Quittungsdruck; Quittungen per E-Mail mit Benutzervorlagen; Signaturpad-Funktion für digitale Bestätigung (Hardware nicht genannt).
- **belegt:** Berechtigungen mechanischer und elektronischer Zutrittspunkte anzeigen, drucken und anpassen, inklusive Generalschlüssel mit Einzelschließungen; Schließplanmatrix zur Programmierung elektronischer Komponenten; Druckformulare für Ausgabe, Rückgabe und Zylindereinbau.
- **belegt:** Supervisor-Funktion mit Passwortschutz.
- **belegt:** Systemvoraussetzungen: Windows Server 2016, Windows 10 und 11; mindestens 2 GB RAM; Festplatte 500 MB (Server oder Einzelplatz) bzw. 100 MB (Client). Aktuelle Vollversion 7.4.0003 (Stand Dezember 2024).
- **belegt:** Upgrade-Pfad: Version 4.x zuerst auf 4.4.0015, danach auf 7.4.
- **unklar:** Kapazität „bis zu 64.000 Transponder und 64.000 Zutrittspunkte“ steht nur im Suchausschnitt; die BKS-Produktseite nennt keine Zahlen. Der g-u.com-Ausschnitt nennt Lizenzstufen von „Free“ (25 Transponder, 5 Zutrittspunkte) bis „Professional“ (unbegrenzt). Die Zahlen widersprechen sich bzw. hängen vom Lizenzmodell ab.
- **unklar:** Lizenzmodelle, Datenbank, Netzwerkprotokolle und Mehrbenutzerbetrieb sind nicht beschrieben. Benutzerhandbuch nur für SE; für RFID und KeyManager 7 nur Quick-Starts.
- **unklar:** Wie mechanische Berechtigungen technisch verwaltet werden, bleibt offen, obwohl die Seite zentrale Steuerung mechanischer Rechte nennt.

## 6. GEMOS access und GEMOS hotel (Abgrenzung zu BKS | hotel)

Quellen: https://www.g-u.com/it-en/products/door-technology/locking-and-access-control-systems/access-control-system (Abruf 2026-11-28, abgerufen); GEMOS-Produktseite g-u.com (HTTP 404); Suchausschnitte aus BKS-/G-U-Material.

**GEMOS access**
- **belegt:** Modulares Zutrittskontrollsystem auf Basis der Plattform GEMOS 5; Einsatz von kleinen Standorten bis zu großen Anlagen; webbasierte Oberfläche ohne Client-Installation.
- **belegt:** Vier Lizenzstufen (Smart, Light, Standard, Professional) mit enthaltenen Ausweisen von 50, 100, 500 bzw. 1.000; Zeitprofile bis 1.000; mehr als 30 Ausweistypen als Standard, u. a. LEGIC advant, MIFARE Classic/DESFire, HID, OSS-SO.
- **belegt:** Funktionen laut Seite: Zutrittsprotokolle, Anwesenheitsliste, Rechte- und Rollenkonzept, Zweipersonen-Zutrittskontrolle, Aufzugssteuerung, Scharfschaltung von Einbruchmeldeanlagen über GEMOS I/O, Türzustands-Anzeige in Grundrissen.
- **belegt:** Obergrenzen laut Seite: bis 20.000 Zutrittspunkte, 2.000 GEMOS-access-Controller.
- **belegt:** Die Seite gibt an, „certified according to EN 60839-11.1“ zu sein (Schreibweise „11.1“ auf der Seite; Grad und Zertifikatsnummer fehlen).
- **unklar:** Ob GEMOS access ohne GEMOS betrieben werden kann: Der Suchausschnitt sagt eigenständig; die Seite nennt Basis GEMOS 5 und optionale Gebäudesteuerung.
- **unklar:** Besucherverwaltung ist nicht als eigenes Modul genannt. Die Ausweisobergrenze (1.000.000) passt nicht eindeutig zu den lizenzabhängigen Grenzen („unbegrenzt“ bei Professional).

**GEMOS (Plattform, nur Suchausschnitt)**
- **unklar:** Browserbasierte, herstellerneutrale Plattform, die Brand-, Video-, Zutritts- und Gebäudetechnik zusammenführt; laut Ausschnitt über 900 Schnittstellen. Quelle nicht abrufbar (404).

**GEMOS hotel (nur Suchausschnitte)**
- **unklar:** Laut Ausschnitt eine Gebäudemanagement-Lösung für Hotels, die über Check-in und Gebäudeverwaltung hinausgeht: Parkplatzüberwachung, Videoüberwachung, Kennzeichenerkennung, Heizungs- und Klimaregelung, Kühlraumüberwachung, Digitalisierung von Gästeinformationen. Quelle (Pressemeldung BAU 2023) war nicht abrufbar (404).
- **unklar:** Wie Gäste und Personal Zutritt erhalten, ist in keiner abgerufenen Quelle beschrieben.

**Unterschied GEMOS hotel zu BKS | hotel**
- **belegt:** Die BKS-Hotelseite erwähnt GEMOS hotel nicht; „GEMOS“ erscheint dort nur in der Navigation.
- **unklar:** Die Ausschnitte stellen BKS | hotel als Zutrittslösung (Gästezimmer, Software, Reservierungsschnittstelle) und GEMOS hotel als Gebäudetechnik-Steuerung gegenüber. Eine offizielle Gegenüberstellung wurde nicht gefunden.

## 7. BKS | hotel

Quelle: https://www.bks.de/de-de/produkte/schliess-und-zutrittskontrollsysteme/elektronische-schliesssysteme/bks-hotel (Abruf 2026-11-28).

- **belegt:** Lösung für die Hotellerie aus Hardware für Zutrittspunkte und Hotelsoftware; Ziel laut Seite: effizienter Hotelbetrieb.
- **belegt:** Komponenten: ixalo-Hotelbeschlag für Gästezimmer (mit Innenschalter für „Bitte nicht stören“), ixalo-Wandleser, ixalo-Knaufzylinder für Innentüren ohne Beschlag oder Wandleser, ixalo-Schutzbeschlag (SE) für Neben- und Lieferanteneingänge.
- **belegt:** Hotelsoftware steuert Zugang zu Gästezimmern und Sonderbereichen wie Parkplatz, Fitness-, Wellness- und Tagungsräume.
- **belegt:** Schnittstelle zur Reservierungssoftware; Gästekarten entstehen laut Seite automatisch. Konkrete Reservierungssysteme werden nicht genannt.
- **belegt:** Datenschutzaussage: Zugang „ganz ohne Speicherung persönlicher Daten“; die Seite bezieht das auf die Software, nicht ausdrücklich auf die Hardware.
- **belegt:** Konfiguration nur über das MKS-System durch autorisierte Partner.
- **unklar:** Funk, Verschlüsselung, Transpondertyp und Kompatibilität der Gästekarten sind nicht beschrieben; ob der Wandleser RFID nutzt, ist unklar.
- **unklar:** Keine Zertifikate genannt; der Schutzbeschlag wird nur als „einbruchhemmend“ beschrieben.
- **unklar:** Die Produktbezeichnung schwankt (Alt-Text „Doppelknaufzylinder“, Überschrift „Knaufzylinder“).

## 8. ABUS Magtec

Quellen: Die ABUS-Seiten (https://www.abus.com/de/Privat/Tuersicherheit/Tuerzylinder/Premium/Magtec, Doppelzylinder- und Produktblatt-PDFs) lieferten HTTP 403. Alle Angaben stammen aus Suchausschnitten von abus.com (Abruf 2026-11-28) und sind deshalb als „unklar“ zu lesen, bis die Herstellerseiten direkt geprüft werden können.

- **unklar (Ausschnitt):** Modulares Profilzylindersystem mit Magnettechnologie in Zylinder und Schlüssel; laut Hersteller gegen Nachschlüssel und 3D-gedruckte Schlüssel gerichtet.
- **unklar (Ausschnitt):** Ersatzschlüssel und Ersatzzylinder werden nur gegen Vorlage der Sicherungskarte gefertigt.
- **unklar (Ausschnitt):** Angriffsschutz gegen Picking und Aufbohren bzw. Ziehen des Kerns (Herstellerbehauptung).
- **unklar (Ausschnitt):** Längen: Europrofil-Doppelzylinder mit Grundlänge 30/30 mm, Verlängerung in 5-mm-Schritten. Eine ältere Broschüre nennt Doppelzylinder bis 70/70 mm und Halbzylinder bis 10/70 mm; die Angaben widersprechen sich.
- **unklar (Ausschnitt):** Not- und Gefahrenfunktion: beim Doppelzylinder optionale Sonderausstattung, beim Knaufzylinder vorhanden, beim Halbzylinder nicht angeboten.
- **unklar (Ausschnitt):** Halbzylinder wird mit Sicherungskarte geliefert.
- **unklar (Ausschnitt):** Zertifikate laut Produktblatt: SKG***, DIN EN 1303 Schlüsselklasse 6, Angriffswiderstandsklasse D; für die Brandangabe „Klasse B, T90“ steht im Ausschnitt keine Erklärung, ob sie für einen Zylinder sinnvoll gemeint ist.
- **unklar (Ausschnitt):** Nachhaltigkeitsangaben widersprechen sich: etwa 45 % weniger CO2 in der Produktion gegenüber konventionellen Profilzylindern, dagegen 46 % weniger Lebenszyklus-Treibhausgase gegenüber dem Vitess-Zylinder.
- **Hinweis:** Bravus MX Magnet ist ein eigenes ABUS-Produkt mit ähnlichem Magnetprinzip und ist nicht Teil von Magtec.

## 9. Wandleser für Garagentore mit ixalo

Quellen: https://www.bks.de/de-de/produkte/schliess-und-zutrittskontrollsysteme/elektronische-schliesssysteme/komponenten-ixalo-wandleser-rfid (Abruf 2026-11-28); Suchausschnitte von g-u.com (Downloads, Montageanleitungen).

- **belegt:** Ein Wandleser ist eine Zutrittslösung ohne Türzylinder. Er prüft die Berechtigung eines RFID-Mediums kontaktlos und steuert darüber Tore, Schranken, Aufzüge oder barrierefreie Zugänge an.
- **belegt:** Ansteuerung erfolgt über Relais oder Schnittstellen; genannte Ziele: Motorschlösser, Drehtürantriebe, Schranken, Türöffner. Einsatzbeispiele: Haupteingänge, Tiefgaragen, Serverräume, Parkschranken, Rolltore, Aufzugssteuerung.
- **belegt:** Relaisausgang laut Produktseite 0,5 A bei 30 V DC; Versorgung 12–24 V DC, maximal 80 mA; RS485-Bus bis 250 m; im Außenbereich nur der Leser, die Steuerelektronik kann im gesicherten Innenbereich sitzen.
- **belegt:** Programmierung kontaktlos per Programmiergerät oder online über BUS.
- **unklar:** Relaisbelastbarkeit: Ein Suchausschnitt nennt 1 A bei 30 V DC, ein anderer Datenblatt-Auszug 0,5 A. Vor Verwendung im Datenblatt prüfen.
- **unklar:** Ein Garagentor bzw. Garagentorantrieb wird nicht ausdrücklich genannt; Rolltore und Tiefgaragen schon. Die Quellen sagen nichts zur Anbindung an einen bestimmten Torantrieb; die Anbindung ist daher nur fallweise zu prüfen, eine Verdrahtungsempfehlung ist hier nicht belegt.
- **unklar:** Ob digitale Eingänge vorhanden sind, ist nicht angegeben.
- **unklar:** Die Montage- und Bedienungsanleitungen (ixalo-Wandleser 5968/5969 und 5978, laut Suchausschnitt auf der G-U-Downloadseite) wurden nicht abgerufen.

---

## Offene Fragen für die Inhaberin

1. Gibt es Herstellerpreise oder Händlerkonditionen für die genannten Systeme? (Keine Preise auf den abgerufenen Seiten.)
2. Welche Zykluswerte gelten für ixalo SE (600.000 oder 350.000) und welche für ixalo RFID?
3. Was unterscheidet ixalo SE von ixalo RFID fachlich, und ist die Einordnung der Funkschnittstelle (868 MHz) belegt?
4. Sind ixalo pro und BKS | smart heute bestellbar, und stimmt die Gastfunktion-Zuordnung bei smart?
5. Ist die BKSremote-Transponderlösung verfügbar, oder gibt es nur Funkhandsender und Codetastatur?
6. Welche KeyManager-Kapazitäten und Lizenzen gelten (64.000 gegenüber 25/5 Free-Lizenz)?
7. Gibt es für GEMOS access eine Lösung ohne GEMOS 5, und was ist GEMOS hotel konkret (Gästezugang, Abgrenzung zu BKS | hotel)?
8. Liegen die ABUS-Magtec-Maße (Längen), Not- und Gefahrenfunktion und Zertifikate im Datenblatt-Wortlaut vor? ABUS-Seiten waren nicht abrufbar.
9. Relaisbelastbarkeit des Wandlesers: 0,5 A oder 1 A bei 30 V DC?
10. Wird für Garagentore ein Torantrieb eines bestimmten Herstellers benötigt, und wer prüft die Anbindung fallweise?
11. Soll die Recherche mit den Inhalten der PDFs (RFID-Broschüre 01/2024, GEMOS-Prospekt 12/2024) fortgesetzt werden, sobald Textfassungen vorliegen?

## Genutzte URLs

Erfolgreich abgerufen (Abruf 2026-11-28):
- https://www.bks.de/de-de/produkte/schliess-und-zutrittskontrollsysteme/elektronische-schliesssysteme/ixalo-se
- https://www.bks.de/de-de/produkte/schliess-und-zutrittskontrollsysteme/elektronische-schliesssysteme/ixalo-rfid
- https://www.bks.de/de-de/produkte/schliess-und-zutrittskontrollsysteme/elektronische-schliesssysteme/komponenten-ixalo-karte-rfid
- https://www.bks.de/de-de/produkte/schliess-und-zutrittskontrollsysteme/elektronische-schliesssysteme/komponenten-ixalo-wandleser-rfid
- https://www.bks.de/de-de/sicherheitsexpo-muenchen-2026
- https://www.bks.de/de-de/produkte/schliess-und-zutrittskontrollsysteme/elektronische-schliesssysteme/bksremote
- https://www.bks.de/de-de/produkte/schliess-und-zutrittskontrollsysteme/software/bks-keymanager
- https://www.bks.de/de-de/produkte/schliess-und-zutrittskontrollsysteme/elektronische-schliesssysteme/bks-hotel
- https://www.g-u.com/it-en/products/door-technology/locking-and-access-control-systems/access-control-system

Nur Suchausschnitt, Seite nicht abrufbar oder nicht vollständig gelesen:
- https://www.g-u.com/Medien/Dokumente%20werblich/Deutsch/02025_Elektronisches_Schliesssystem_RFID_01-24_DEU.pdf (PDF, kein Text auslesbar)
- https://www.bks.de/Medien/Dokumente%20werblich/Deutsch/02034_GEMOS_12-24_DEU.pdf (PDF, nur Deckblatt lesbar)
- https://www.g-u.com/de/DE/produkte/gebaeudemanagementsysteme/gemos.html (HTTP 404)
- https://www.g-u.com/de/CH/aktuelles/presse/pressemeldung/systemloesungen-aus-einer-hand.html (HTTP 404)
- https://www.abus.com/de/Privat/Tuersicherheit/Tuerzylinder/Premium/Magtec (HTTP 403)
- https://www.abus.com/int/Commercial-Security/Door-security/Door-cylinders-and-key-systems/Locking-systems/Magtec (HTTP 403)
- https://www.abus.com/de/abusproductsheet.pdf/247679/ger-DE (HTTP 403)
- https://www.abus.com/de/Privat/Tuersicherheit/Tuerzylinder/Premium/Doppelzylinder-Magtec?type=pdp (HTTP 403)
- https://www.abus.com/de/content/download/254421/file/Brosch%C3%BCre-Magtec-1500.pdf (Suchausschnitt)
- https://www.abus.com/de/content/download/254422/file/Brosch%C3%BCre-Magtec-2500.pdf (Suchausschnitt)
- https://www.abus.com/de/Privat/Tuersicherheit/Tuerzylinder/Premium/Halbzylinder-Magtec (Suchausschnitt)
- https://www.bks.de/de-de/produkte/schliess-und-zutrittskontrollsysteme/elektronische-schliesssysteme/komponenten-ixalo-zylinder-rfid (Suchausschnitt)
- https://www.g-u.com/de/DE/produkte/tuertechnik/schliesssysteme-elektronisch/5971-software-keymanager-rfid_462.html (Suchausschnitt, Lizenzangaben)
- https://www.g-u.com/de/DE/produkte/tuertechnik/schliessanlagen/elektronische-schliesssysteme/schliesssysteme-elektronisch-artikel/5365-5965-software-keymanager_447.html (Suchausschnitt)
- https://www.g-u.com/de/aktuelles/presse/pressemeldung/detail/messebericht-eltefa-2019-stuttgart.html (Suchausschnitt, nicht verwendet)
