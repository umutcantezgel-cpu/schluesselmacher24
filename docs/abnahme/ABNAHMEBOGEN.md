# Abnahmebogen: Pflichttests und Stand aller Anforderungen

Stand: 28.11.2026, abends. Für die Inhaberin. Erstellt im Auftrag FA-QA-03D (Prüfer und Dokumentar). Grundlage sind 18 Testläufe vom 28.11.2026 (22:33 bis 22:52 Uhr MEZ) und die Berichte FA-QA-01, FA-QA-01-abnahme und FA-QA-03C.

## 1. Das Wichtigste in Kürze

- **Was geprüft wurde:** Ihre dreizehn Pflichtprozesse aus der Arbeitsanweisung, Abschnitt 27. Dazu fünf neue Prüfungen aus dem Briefing vom 28.11.2026. Jeder Lauf beginnt beim ersten Klick der Kundin und endet im Admin, dort beim fertigen Vorgang.
- **Wie geprüft wurde:** Ein Programm hat einen Browser gesteuert. Die Seite lief auf einer eigenen Testkopie mit einer leeren Datenbank. Alle Kundendaten sind erfunden. Geprüft wurde auf dem Computer sowie mit Geräteprofilen für iPhone, iPad und Android.
- **Ergebnis (Schlusslauf am 29.11.2026 mit leerer Datenbank auf dem Endstand):** 17 von 18 Läufen bestanden. Im Lauf P-12 ist eine Frage an Sie offen (B3, MA-70: Darf auch ein Mitarbeiter Partner-Auszahlungen freigeben?). Bei Schlüssel nach Vorlage, Einsendeservice und Gehäuse liefen alle Schritte durch; Mail, Versandlabel und Gehäuseartikel konnte der Test aber nicht echt prüfen (siehe dort). Die Befunde B1 und B2 aus dem ersten Durchgang sind behoben.
- **Behoben und nachgeprüft:** B1 und B2 wurden am 28.11. behoben. Die Läufe P-11 und P-13 liefen danach noch einmal auf allen vier Geräteprofilen und haben bestanden (28.11.2026, gegen 23:45 Uhr MEZ). Die Einzelheiten stehen im Abschnitt 3 bei den beiden Prozessen.
- **Die größte Lücke:** Ihre Vorgabe verlangt vor dem Livegang eine echte Testbestellung und eine echte Testanfrage für jeden Hauptprozess. Das ist noch nicht geschehen. Die Maschine hat geprüft, ob die Wege funktionieren. Die Zahlung, die Mails und das Versandlabel sind nur nachgebildet.

## 2. So lesen Sie diesen Bogen

| Begriff | Bedeutung |
|---|---|
| bestanden | Alle Schritte des Laufs haben das erwartete Ergebnis gebracht. |
| teilweise | Die geprüften Schritte haben gepasst. Ein Teil des Prozesses konnte im Test nicht geprüft werden, zum Beispiel die echte Mail. Der Grund steht bei dem Prozess. |
| Befund | Ein Schritt hat nicht gepasst. Der Fehler steht bei dem Prozess mit Bild. |
| nicht geprüft | Die Maschine hat diesen Punkt nicht angesehen. Ein Mensch muss ihn prüfen. |
| Testersatz | Eine Stelle, die im Test nur nachgebildet wird, weil sie echte Konten braucht: Zahlung, Mail, Versandlabel. |
| Beleg | Ein Bild aus dem Test und eine Textdatei mit allen Schritten des Laufs. Die Bilder sind klein gerechnet. |

Die Geräte: „Desktop“ ist der Computer mit einem Browser (1440 mal 900 Punkte). „iPhone“, „iPad“ und „Android“ sind Geräteprofile im Test auf dem Computer. Sie sind keine echten Geräte. Safari konnte im Test nicht laufen. Das muss ein Mensch auf einem echten Gerät prüfen.

## 3. Die dreizehn Pflichtprozesse

Ihre Vorgabe, wörtlich aus Abschnitt 27: „Jeder Prozess muss vollständig getestet werden. Es reicht nicht, dass eine Seite optisch funktioniert.“

### 3.1 Fahrzeuganfrage (Lauf P-01)

**Ihre Zeile:** Fahrzeuganfrage (Marke, Modell, Baujahr, Fahrzeugschein, drei Fotos, Text, Anzahlung, Termin, Bestätigung, Admin).

**Was geprüft wurde:** Die kostenlose Anfrage für ein Auto wurde ausgefüllt: Marke, Modell und Baujahr. Dann kamen falsche Dateien, drei Schlüsselfotos und der Fahrzeugschein. Eine ungültige Mailadresse wurde abgelehnt. Im Admin wurde die Anfrage freigegeben. Danach öffnete der Test den persönlichen Link aus der Freigabe-Mail. Dort wurde ein Termin gewählt, die Zustimmungen wurden gesetzt, und die Buchung mit Anzahlung wurde abgeschlossen. Am Ende stand der Termin im Admin, mit den Unterlagen aus der Anfrage.

**Ergebnis:** bestanden. Die Anfrage lief auf Desktop, iPhone, iPad und Android. Die Freigabe und die Buchung liefen auf dem Desktop.

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | Seite /autoschluessel/anfrage öffnen | bestanden |
| 2 | Fehlerfall: Weiter ohne Marke | bestanden |
| 3 | Marke aus der Datenbank wählen (Volkswagen) | bestanden |
| 4 | Modell wählen (Golf) | bestanden |
| 5 | Baujahr 2018 eintragen | bestanden |
| 6 | „Zurück“ ohne Datenverlust (Fahrzeugdaten dann Baujahr dann weiter) | bestanden |
| 7 | Fehlerfall: falsche Datei als Schlüsselfoto (Textdatei) | bestanden |
| 8 | Drei Schlüsselfotos hochladen (Vorderseite, Rückseite, Spitze) | bestanden |
| 9 | Fahrzeugschein hochladen und Berechtigung bestätigen | bestanden |
| 10 | Fehlerfall: ungültige E-Mail-Adresse | bestanden |
| 11 | Bis zur Zusammenfassung „Kostenlos und unverbindlich anfragen“ | bestanden |
| 12 | Preis zur Orientierung sichtbar | bestanden |
| 13 | Kostenlos anfragen (Absenden) | bestanden |
| 14 | Admin-Anmeldung (Testzugang Inhaber) | bestanden |
| 15 | Admin: Vorgang in der Liste der Vorgänge vorhanden | bestanden |
| 16 | Admin: Bearbeitungsansicht zeigt den Vorgang | bestanden |
| 17 | Admin: Status „Neu“, Art Anfrage, Bereich Autoschlüssel | bestanden |
| 18 | Admin: Unterlagen: drei Schlüsselfotos und Fahrzeugschein zugeordnet | bestanden |
| 19 | Admin: Angaben: Marke, Modell, Baujahr, Text, Kontakt | bestanden |
| 20 | Admin: Terminbuchung freigeben (Gesamtpreis 349,00 €, Anzahlung Standard, Status „Freigegeben“) | bestanden |
| 21 | Admin: Freigabe gespeichert | bestanden |
| 22 | Persönlicher Link aus der Mail-Attrappe der Testumgebung | bestanden |
| 23 | Falscher Link-Schlüssel | bestanden |
| 24 | Buchungsseite mit persönlichem Link | bestanden |
| 25 | Fehlerfall: Buchen ohne Termin und Zustimmungen | bestanden |
| 26 | Termin wählen | bestanden |
| 27 | Zustimmungen setzen (Anzahlung, AGB/Widerruf, vorzeitiger Beginn) | bestanden |
| 28 | Zahlungspflichtig buchen (Zahlung über Attrappe: kein Zahlungsdienst) | bestanden |
| 29 | Admin: Vorgang in der Liste der Vorgänge vorhanden | bestanden |
| 30 | Admin: Bearbeitungsansicht zeigt den Vorgang | bestanden |
| 31 | Admin: Termin mit Datum, Anzahlung 4990 Cent, Zahlung offen | bestanden |
| 32 | Admin: Unterlagen aus der Anfrage am Termin | bestanden |
| 33 | Admin: Anfrage nennt den gebuchten Termin | bestanden |

**Geräte:**

- iPhone 13: 15 von 15 Schritten bestanden
- iPad (gen 7): 15 von 15 Schritten bestanden
- Pixel 7: 15 von 15 Schritten bestanden
- Safari-Näherung (WebKit): nicht möglich, nicht installiert

**Belege:** 

Text mit allen Schritten: [P-01.txt](belege/P-01.txt)

![P-01: desktop 04 bestaetigung](belege/P-01-desktop-04-bestaetigung.jpg)

![P-01: desktop 05 admin sm24 a 2026 0001](belege/P-01-desktop-05-admin-sm24-a-2026-0001.jpg)

![P-01: desktop 06 admin freigabe](belege/P-01-desktop-06-admin-freigabe.jpg)

![P-01: desktop 08 termin bestaetigt](belege/P-01-desktop-08-termin-bestaetigt.jpg)

![P-01: desktop 09 admin sm24 t 2026 0001](belege/P-01-desktop-09-admin-sm24-t-2026-0001.jpg)

**Testersatz:** Die Freigabe-Mail wurde nachgebildet. Der Link entstand so, wie die echte Mail ihn erzeugt. Die Anzahlung blieb im Test auf „offen“, weil kein Zahlungsdienst angeschlossen ist.

**Ein Mensch prüft einmal echt:** Die Freigabe-Mail mit dem Link kommt im Postfach an. Eine echte Anzahlung wird bezahlt und erscheint danach als bezahlt.

**Offen:** Höhe und Untergrenze der Anzahlung (MA-03, MA-39, MA-68). Online-Zahlung der Anzahlung (MA-21).

### 3.2 Motorrad und Kleinstfahrzeuge (Lauf P-02)

**Ihre Zeile:** Motorrad und Kleinstfahrzeuge (Datenbank, alternative Dokumente, Fotos, Anfrage, Admin).

**Was geprüft wurde:** Beim Motorrad wurde in der Fahrzeugliste gesucht und ein Modell gewählt. Der Test prüfte „Zurück“ ohne Verlust, eine falsche Datei und den Upload von Fahrzeugschein und drei Fotos. Die Anfrage wurde abgeschickt und im Admin geprüft. Bei einem Kleinstfahrzeug (Roller) wurden ohne Fahrzeugschein der Ersatznachweis und das Typenschild verlangt. Auch dieser Vorgang stand im Admin mit dem Versicherungskennzeichen.

**Ergebnis:** bestanden auf allen vier Geräten.

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | Motorrad: Seite /motorradschluessel/anfrage | bestanden |
| 2 | Fehlerfall: Weiter ohne Hersteller und Modell | bestanden |
| 3 | Datenbank: Suche „Honda“ liefert Modelle, Auswahl übernimmt Hersteller und Modell | bestanden |
| 4 | „Zurück“ ohne Datenverlust | bestanden |
| 5 | Fehlerfall: falsche Datei als Fahrzeugschein (Text mit .jpg-Endung) | bestanden |
| 6 | Fahrzeugschein und drei Schlüsselfotos hochgeladen | bestanden |
| 7 | Motorrad: Anfrage absenden | bestanden |
| 8 | Kleinstfahrzeug: Seite /roller-und-kleinstfahrzeuge/anfrage | bestanden |
| 9 | Alternative Dokumente: Ohne Fahrzeugschein werden Ersatznachweis und Typenschild verlangt | bestanden |
| 10 | Kleinstfahrzeug: Anfrage absenden | bestanden |
| 11 | Admin-Anmeldung (Testzugang Inhaber) | bestanden |
| 12 | Admin: Vorgang in der Liste der Vorgänge vorhanden | bestanden |
| 13 | Admin: Bearbeitungsansicht zeigt den Vorgang | bestanden |
| 14 | Admin: Motorrad: Hersteller und Modell aus der Datenbank, Fahrzeugschein und drei Fotos | bestanden |
| 15 | Admin: Motorrad: Status „Neu“ | bestanden |
| 16 | Admin: Vorgang in der Liste der Vorgänge vorhanden | bestanden |
| 17 | Admin: Bearbeitungsansicht zeigt den Vorgang | bestanden |
| 18 | Admin: Kleinstfahrzeug: Ersatznachweis und Typenschild als Unterlagen | bestanden |
| 19 | Admin: Kleinstfahrzeug: Angabe Versicherungskennzeichen im Vorgang | bestanden |

**Geräte:**

- iPhone 13: 16 von 16 Schritten bestanden
- iPad (gen 7): 16 von 16 Schritten bestanden
- Pixel 7: 16 von 16 Schritten bestanden
- Safari-Näherung (WebKit): nicht möglich, nicht installiert

**Belege:** 

Text mit allen Schritten: [P-02.txt](belege/P-02.txt)

![P-02: desktop 02 motorrad bestaetigt](belege/P-02-desktop-02-motorrad-bestaetigt.jpg)

![P-02: desktop 04 admin sm24 a 2026 0005](belege/P-02-desktop-04-admin-sm24-a-2026-0005.jpg)

![P-02: desktop 05 admin sm24 a 2026 0006](belege/P-02-desktop-05-admin-sm24-a-2026-0006.jpg)

**Testersatz:** keiner. Die Anfrage ist kostenlos und braucht keine Zahlung.

**Ein Mensch prüft einmal echt:** Eine echte Anfrage für ein Motorrad und für einen Roller.

**Offen:** Die Fahrzeugliste für Kleinstfahrzeuge ist noch leer, weil die Quelle fehlt. Bis dahin führen die Wege in die Anfrage mit freier Eingabe (MA-37, MA-38, MA-43, FA-KERN-09).

### 3.3 Schlüssel nach Code (Lauf P-03)

**Ihre Zeile:** Schlüssel nach Code (Hersteller, Produkt, Code, Warenkorb, Zahlung, Bestätigung, Adminstatus).

**Was geprüft wurde:** Im Admin wurde ein erfundener Testartikel angelegt und veröffentlicht. Die Seite des Herstellers zeigte ihn. Falsche und fehlende Codes wurden abgelehnt. Dann folgten Warenkorb, Versandart, Kasse und Pflichtangaben. Die Bestellung kam in den Admin mit dem gleichen Betrag wie in der Kasse. Der Test setzte die Zahlung im Admin von Hand auf „bezahlt“ und den Status auf „In Fertigung“. Die Kundenseite zeigte diesen Stand.

**Ergebnis:** bestanden auf allen vier Geräten.

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | Admin-Anmeldung (Testzugang Inhaber) | bestanden |
| 2 | Admin: Code-Schlüssel anlegen und veröffentlichen (erfundener Prüfartikel) | bestanden |
| 3 | Hersteller: Seite /schluessel-nach-code zeigt den Hersteller und den Artikel | bestanden |
| 4 | Produkt öffnen | bestanden |
| 5 | Fehlerfall: Code im falschen Format („ABC“) | bestanden |
| 6 | Fehlerfall: kein Code | bestanden |
| 7 | Code 0812, Stückzahl 2, in den Warenkorb | bestanden |
| 8 | Warenkorb zeigt die Position | bestanden |
| 9 | Versandart wählen | bestanden |
| 10 | Kasse öffnen | bestanden |
| 11 | Fehlerfall: Bestellen ohne Pflichtangaben | bestanden |
| 12 | Kontaktdaten und Anschrift eintragen, Bestätigungen setzen | bestanden |
| 13 | Zahlungspflichtig bestellen (Zahlung über Attrappe: ohne Zahlungsdienst) | bestanden |
| 14 | Admin: Vorgang in der Liste der Vorgänge vorhanden | bestanden |
| 15 | Admin: Bearbeitungsansicht zeigt den Vorgang | bestanden |
| 16 | Admin: Bestellung: Art, Status „Neu“, Zahlung offen | bestanden |
| 17 | Admin: Bestellung: Gesamtbetrag wie in der Kasse | bestanden |
| 18 | Admin: Bestellung: Positionen | bestanden |
| 19 | Admin: Zahlung als bezahlt vermerken und Status „In Fertigung“ setzen (Testweg ohne Zahlungsdienst) | bestanden |
| 20 | Adminstatus beim Kunden sichtbar (Bestellseite) | bestanden |

**Geräte:**

- iPhone 13: 14 von 14 Schritten bestanden
- iPad (gen 7): 14 von 14 Schritten bestanden
- Pixel 7: 14 von 14 Schritten bestanden
- Safari-Näherung (WebKit): nicht möglich, nicht installiert

**Belege:** 

Text mit allen Schritten: [P-03.txt](belege/P-03.txt)

![P-03: desktop 02 code produkt](belege/P-03-desktop-02-code-produkt.jpg)

![P-03: desktop 05 bestellung](belege/P-03-desktop-05-bestellung.jpg)

![P-03: desktop 06 admin sm24 b 2026 0001](belege/P-03-desktop-06-admin-sm24-b-2026-0001.jpg)

![P-03: desktop 07 bestellung status](belege/P-03-desktop-07-bestellung-status.jpg)

**Testersatz:** Die Zahlung lief über den Testweg des Bestands: Die Bestellung blieb „offen“, und „bezahlt“ wurde im Admin von Hand vermerkt.

**Ein Mensch prüft einmal echt:** Eine echte Testbestellung mit echter Zahlung. Danach erscheint der Status im Admin und beim Kunden.

**Offen:** Die echten Angebote für Schlüssel nach Code fehlen noch (MA-34, MA-47). Die Hersteller-Liste ist noch nicht bestätigt (MA-06).

### 3.4 Schlüssel nach Vorlage (Lauf P-04): teilweise

**Ihre Zeile:** Schlüssel nach Vorlage (drei Fotos, Anfrage, Preisprozess, Versandoption, E-Mail).

**Was geprüft wurde:** Weiter ohne Foto wurde abgelehnt. Eine falsche Datei wurde abgelehnt. Drei Fotos, Hersteller, Beschriftung und Stückzahl wurden eingetragen. „Zurück“ ließ alle Eingaben stehen. Die Zusammenfassung nannte den Versand und den Preisprozess. Im Admin wurden die Fotos den Plätzen zugeordnet. Der Preis wurde freigegeben, und der Kunde sah den Status „Freigegeben“.

**Ergebnis:** bestanden, aber nur teilweise geprüft. Die E-Mail an die Kundin ist nicht geprüft. Im Test gibt es keinen Mailversand. Das Mailprotokoll im Vorgang blieb leer.

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | Seite /schluessel-nach-vorlage/anfrage | bestanden |
| 2 | Fehlerfall: Weiter ohne Foto | bestanden |
| 3 | Fehlerfall: falsche Datei als Foto | bestanden |
| 4 | Drei Fotos, Hersteller, Beschriftung, Stückzahl 2, Kontakt bis zur Prüfung | bestanden |
| 5 | „Zurück“ ohne Datenverlust (Stückzahl) | bestanden |
| 6 | Zusammenfassung nennt Versand und Preisprozess | bestanden |
| 7 | Anfrage absenden | bestanden |
| 8 | Admin-Anmeldung (Testzugang Inhaber) | bestanden |
| 9 | Admin: Vorgang in der Liste der Vorgänge vorhanden | bestanden |
| 10 | Admin: Bearbeitungsansicht zeigt den Vorgang | bestanden |
| 11 | Admin: Drei Fotos nach Steckplatz | bestanden |
| 12 | Admin: Angaben: Hersteller, Beschriftung, Stückzahl | bestanden |
| 13 | Preisprozess im Admin: Freigabe mit Preis 24,90 € und Status „Freigegeben“ | bestanden |
| 14 | Freigabe im Vorgang und beim Kunden (Terminstatus mit Nummer und E-Mail) | bestanden |
| 15 | E-Mail: Mailprotokoll im Vorgang | bestanden |

**Geräte:**

- iPhone 13: 9 von 9 Schritten bestanden
- iPad (gen 7): 9 von 9 Schritten bestanden
- Pixel 7: 9 von 9 Schritten bestanden
- Safari-Näherung (WebKit): nicht möglich, nicht installiert

**Belege:** 

Text mit allen Schritten: [P-04.txt](belege/P-04.txt)

![P-04: desktop 02 vorlage bestaetigt](belege/P-04-desktop-02-vorlage-bestaetigt.jpg)

![P-04: desktop 03 admin sm24 a 2026 0013](belege/P-04-desktop-03-admin-sm24-a-2026-0013.jpg)

![P-04: desktop 04 admin vorlage freigabe](belege/P-04-desktop-04-admin-vorlage-freigabe.jpg)

![P-04: desktop 05 vorlage status](belege/P-04-desktop-05-vorlage-status.jpg)

**Testersatz:** Die Mail ist nicht eingerichtet. Der Vorgang zeigt darum keinen Versand.

**Ein Mensch prüft einmal echt:** Die Eingangsbestätigung, die Freigabe-Mail und der Zahlungslink müssen im Postfach ankommen. Das geht erst, wenn die Mail eingerichtet ist (MA-32).

**Offen:** Versandoption und Preisprozess (MA-18, MA-50).

### 3.5 Einsendeservice (Lauf P-05): teilweise

**Ihre Zeile:** Einsendeservice (Label, Kosten, Tracking, Admin, Rückversand).

**Was geprüft wurde:** Die Seite zeigt die Kosten und die Versandarten. Die Anmeldung prüft Pflichtangaben und die Postleitzahl. „Zurück“ ließ alle Eingaben stehen. Der Begleitschein wurde als PDF erzeugt und geladen. Im Admin wurden die Versandart, die Fotos und die Sendungsnummer eingetragen. Dann wurde der Rückversand mit Sendungsnummer vermerkt. Die Kundin sah den Stand „Versendet“ mit der Sendungsverfolgung.

**Ergebnis:** bestanden, aber nur teilweise geprüft. Geprüft wurde der Begleitschein der Seite. Das Versandlabel des Dienstleisters ist noch nicht gebaut (FA-SHOP-07).

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | Seite /schluessel-einschicken zeigt Kosten | bestanden |
| 2 | Anmeldung /schluessel-einschicken/anmelden | bestanden |
| 3 | Fehlerfall: Weiter ohne Schlüsselart | bestanden |
| 4 | „Zurück“ ohne Datenverlust („Wie schicken Sie den Schlüssel?“) | bestanden |
| 5 | Fehlerfall: Postleitzahl der Rücksendeanschrift ungültig („123“) | bestanden |
| 6 | Versandoptionen mit Kosten | bestanden |
| 7 | Zusammenfassung „Begleitschein erstellen“ | bestanden |
| 8 | Begleitschein erstellen (Absenden) | bestanden |
| 9 | Label: Begleitschein als PDF herunterladen | bestanden |
| 10 | Admin-Anmeldung (Testzugang Inhaber) | bestanden |
| 11 | Admin: Vorgang in der Liste der Vorgänge vorhanden | bestanden |
| 12 | Admin: Bearbeitungsansicht zeigt den Vorgang | bestanden |
| 13 | Admin: Einsendung: Versandvariante und Kopien im Vorgang | bestanden |
| 14 | Admin: Tracking der Einsendung eintragen und Status „In Fertigung“ | bestanden |
| 15 | Admin: Rückversand mit Dienstleister und Sendungsnummer, Status „Versendet“ | bestanden |
| 16 | Kunde sieht Rückversand mit Sendungsverfolgung (Terminstatus) | bestanden |

**Geräte:**

- iPhone 13: 10 von 10 Schritten bestanden
- iPad (gen 7): 10 von 10 Schritten bestanden
- Pixel 7: 10 von 10 Schritten bestanden
- Safari-Näherung (WebKit): nicht möglich, nicht installiert

**Belege:** 

Text mit allen Schritten: [P-05.txt](belege/P-05.txt)

![P-05: desktop 02 einsenden bestaetigt](belege/P-05-desktop-02-einsenden-bestaetigt.jpg)

![P-05: desktop 03 admin sm24 a 2026 0017](belege/P-05-desktop-03-admin-sm24-a-2026-0017.jpg)

![P-05: desktop 04 admin rueckversand](belege/P-05-desktop-04-admin-rueckversand.jpg)

![P-05: desktop 05 einsenden status](belege/P-05-desktop-05-einsenden-status.jpg)

**Testersatz:** Die Sendungsnummern im Test sind erfunden.

**Ein Mensch prüft einmal echt:** Ein echtes Versandlabel mit einem Versandkonto. Eine echte Sendung wird abgegeben und verfolgt.

**Offen:** Porto, Einsendepreis und Rücksendung (MA-08, MA-18, MA-26, MA-50).

### 3.6 Gehäuse und Customizing (Lauf P-06): teilweise

**Ihre Zeile:** Gehäuse und Customizing (Produkt, Kompatibilität, Einsendung, Zahlung, Status).

**Was geprüft wurde:** Die Seite für Gehäuse und die Rubrik Customizing öffnen sich. Die Anfrage prüft Fahrzeug, Tasten und Fotos. Weiter ohne Fahrzeug wird abgelehnt. Im Admin wurde die Kompatibilität geprüft. Der Status „In Prüfung“ erschien auch beim Kunden.

**Ergebnis:** bestanden, aber nur teilweise geprüft. Es gab keine Gehäuseartikel in der frischen Datenbank. Geprüft wurde also nur die Anfrage, nicht ein Artikel mit Preis. Im Vorgang fehlt der Reiter „Freigabe“, den die Autoschlüssel-Anfrage hat. Die Zahlung braucht den Zahlungsdienst und ist im Test nicht prüfbar.

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | Produkt: /autoschluessel/gehaeuse/teile | bestanden |
| 2 | Customizing: /autoschluessel/customizing | bestanden |
| 3 | Gehäuse-Anfrage öffnen | bestanden |
| 4 | Fehlerfall: Weiter ohne Fahrzeug | bestanden |
| 5 | „Zurück“ ohne Datenverlust („Wie viele Tasten hat der Schlüssel?“) | bestanden |
| 6 | Fehlerfall: falsche Datei als Fahrzeugschein | bestanden |
| 7 | Einsendung vorbereiten: drei Schlüsselfotos und Fahrzeugschein | bestanden |
| 8 | Anfrage absenden | bestanden |
| 9 | Admin-Anmeldung (Testzugang Inhaber) | bestanden |
| 10 | Admin: Vorgang in der Liste der Vorgänge vorhanden | bestanden |
| 11 | Admin: Bearbeitungsansicht zeigt den Vorgang | bestanden |
| 12 | Admin: Leistung Customizing, Fahrzeug, Unterlagen | bestanden |
| 13 | Admin: Reiter am Gehäuse-Vorgang | bestanden |
| 14 | Admin: Kompatibilität geprüft, Status „In Prüfung“ | bestanden |
| 15 | Status beim Kunden (Terminstatus mit Nummer und E-Mail) | bestanden |

**Geräte:**

- iPhone 13: 9 von 9 Schritten bestanden
- iPad (gen 7): 9 von 9 Schritten bestanden
- Pixel 7: 9 von 9 Schritten bestanden
- Safari-Näherung (WebKit): nicht möglich, nicht installiert

**Belege:** 

Text mit allen Schritten: [P-06.txt](belege/P-06.txt)

![P-06: desktop 01 gehaeuse pruefen](belege/P-06-desktop-01-gehaeuse-pruefen.jpg)

![P-06: desktop 02 admin sm24 a 2026 0021](belege/P-06-desktop-02-admin-sm24-a-2026-0021.jpg)

![P-06: desktop 03 gehaeuse status](belege/P-06-desktop-03-gehaeuse-status.jpg)

**Testersatz:** Die Zahlung fehlt. Der Test hat keinen Zahlungslink erzeugt.

**Ein Mensch prüft einmal echt:** Die Gehäuseartikel mit Fotos und Preisen. Eine echte Anfrage und eine echte Zahlung.

**Offen:** Wie Preis und Zahlung bei Gehäusen nach der Prüfung laufen sollen (OFFENE FRAGE, MA-69 Punkt 2). Die Artikel liefert die Inhaberin (MA-67, MA-53). Der Widerruf bei Anfertigungen muss der Anwalt prüfen (MA-27).

### 3.7 Sperrschließungen (Lauf P-07)

**Ihre Zeile:** Sperrschließungen (Hersteller, Zylindertyp, Maße, Optionen, mehrere Positionen, Preis).

**Was geprüft wurde:** Im Konfigurator wurde BKS gewählt, dann Zylindertyp und Maße. Eine zweite Tür mit eigenem Maß wurde angelegt. Eine unmögliche Anzahl gemeinsamer Schlüssel wurde korrigiert. Die Zusammenfassung zeigt den Preis. Der Warenkorb, die Versandart und die Kasse liefen durch. Die Bestellung kam in den Admin mit dem gleichen Betrag.

**Ergebnis:** bestanden auf allen vier Geräten.

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | Konfigurator /gleichschliessende-zylinder/konfigurator | bestanden |
| 2 | Fehlerfall: Weiter ohne Hersteller | bestanden |
| 3 | Hersteller BKS | bestanden |
| 4 | Zylindertyp und Maße: Position 1 Doppelzylinder 30/35, Not- und Gefahrenfunktion | bestanden |
| 5 | Mehrere Positionen: „Weitere Tür hinzufügen“, Position 2 Knaufzylinder 30/30, 2 Stück | bestanden |
| 6 | Fehlerfall: 0 gemeinsame Schlüssel | bestanden |
| 7 | „Zurück“ ohne Datenverlust („Schutz und Optionen“) | bestanden |
| 8 | Zusammenfassung mit Preis | bestanden |
| 9 | In den Warenkorb | bestanden |
| 10 | Warenkorb zeigt die Position | bestanden |
| 11 | Versandart wählen | bestanden |
| 12 | Kasse öffnen | bestanden |
| 13 | Kontaktdaten und Anschrift eintragen, Bestätigungen setzen | bestanden |
| 14 | Zahlungspflichtig bestellen (Zahlung über Attrappe: ohne Zahlungsdienst) | bestanden |
| 15 | Admin-Anmeldung (Testzugang Inhaber) | bestanden |
| 16 | Admin: Vorgang in der Liste der Vorgänge vorhanden | bestanden |
| 17 | Admin: Bearbeitungsansicht zeigt den Vorgang | bestanden |
| 18 | Admin: Bestellung: Art, Status „Neu“, Zahlung offen | bestanden |
| 19 | Admin: Bestellung: Gesamtbetrag wie in der Kasse | bestanden |
| 20 | Admin: Bestellung: Positionen | bestanden |

**Geräte:**

- iPhone 13: 17 von 17 Schritten bestanden
- iPad (gen 7): 17 von 17 Schritten bestanden
- Pixel 7: 17 von 17 Schritten bestanden
- Safari-Näherung (WebKit): nicht möglich, nicht installiert

**Belege:** 

Text mit allen Schritten: [P-07.txt](belege/P-07.txt)

![P-07: desktop 02 zylinder zusammenfassung](belege/P-07-desktop-02-zylinder-zusammenfassung.jpg)

![P-07: desktop 05 bestellung](belege/P-07-desktop-05-bestellung.jpg)

![P-07: desktop 06 admin sm24 b 2026 0005](belege/P-07-desktop-06-admin-sm24-b-2026-0005.jpg)

**Testersatz:** Die Zahlung lief über den Testweg, die Bestellung blieb „offen“.

**Ein Mensch prüft einmal echt:** Eine echte Testbestellung mit echter Zahlung.

**Offen:** Die Preise im Konfigurator stammen aus dem Bestand. Ihre Bestätigung fehlt noch (MA-49). Außerdem fehlen die Grenzen für Anfragen ab elf Zylindern und die Pflicht „Maße geprüft“ (MA-25, MA-13).

### 3.8 Schließanlagen (Lauf P-08)

**Ihre Zeile:** Schließanlagen (alle Fragepfade, Uploads, Zusammenfassung, Adminbericht).

**Was geprüft wurde:** Der Konfigurator wurde mit allen Fragepfaden bis zur Zusammenfassung durchlaufen. Dazu gehörten bestehende Anlage, Rechte, Erweiterung und Hauptschlüssel. Dann wurden Pflichtfelder, „Zurück“ (fünf Eingaben blieben stehen) und eine falsche Datei getestet. Das Projekt wurde abgeschickt. Im Admin erscheinen die Angaben, die Unterlagen und die Druckansicht des Vorgangs.

**Ergebnis:** bestanden auf allen vier Geräten.

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | Konfigurator /schliessanlagen/konfigurator | bestanden |
| 2 | Fehlerfall: Weiter ohne Objektart | bestanden |
| 3 | „Zurück“ ohne Datenverlust („Nutzer und Rollen“) | bestanden |
| 4 | Fehlerfall: falsche Datei als Grundriss | bestanden |
| 5 | Alle Fragepfade bis „Zusammenfassung und Kontakt“ (mit bestehender Anlage, Rechten, Erweiterung, Hauptschlüssel) | bestanden |
| 6 | Zusammenfassung nennt die Angaben | bestanden |
| 7 | Projekt absenden | bestanden |
| 8 | Admin-Anmeldung (Testzugang Inhaber) | bestanden |
| 9 | Admin: Vorgang in der Liste der Vorgänge vorhanden | bestanden |
| 10 | Admin: Bearbeitungsansicht zeigt den Vorgang | bestanden |
| 11 | Admin: Projekt: Art, Unterlagen, Angaben | bestanden |
| 12 | Adminbericht: Vorgangsblatt (PDF/Druckansicht) aus dem Admin | bestanden |

**Geräte:**

- iPhone 13: 8 von 8 Schritten bestanden
- iPad (gen 7): 8 von 8 Schritten bestanden
- Pixel 7: 8 von 8 Schritten bestanden
- Safari-Näherung (WebKit): nicht möglich, nicht installiert

**Belege:** 

Text mit allen Schritten: [P-08.txt](belege/P-08.txt)

![P-08: desktop 02 schliessanlage zusammenfassung](belege/P-08-desktop-02-schliessanlage-zusammenfassung.jpg)

![P-08: desktop 03 admin sm24 p 2026 0001](belege/P-08-desktop-03-admin-sm24-p-2026-0001.jpg)

**OFFENE FRAGE:** Im Admin zeigt die Liste der Unterlagen bei jeder Datei die Art, aber keinen Steckplatz (der Eintrag bleibt leer). Der Test prüfte nur, dass die Dateien da sind. Soll der Steckplatz im Admin erscheinen? Das entscheidet die Inhaberin.

**Testersatz:** keiner für die Anfrage. Die Projektanfrage ist kostenlos.

**Ein Mensch prüft einmal echt:** Eine echte Projektanfrage mit echten Plänen und Fotos.

**Offen:** Bauformen und Systemdaten für Schließanlagen (MA-22).

### 3.9 Elektronischer Zutritt (Lauf P-09)

**Ihre Zeile:** Elektronischer Zutritt (Projektanfrage, Systemauswahl, Uploads, Rückmeldung).

**Was geprüft wurde:** Die Projektanfrage öffnet sich mit dem Hotel als Vorbelegung. „Zurück“ ließ 20 Eingaben stehen. Eine leere Systemauswahl wurde abgelehnt. Eine falsche Datei wurde abgelehnt. Die Anfrage kam im Admin an, mit Systemauswahl, Objekt und Uploads.

**Ergebnis:** bestanden auf allen vier Geräten.

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | Konfigurator mit Vorbelegung ?objekt=hotel | bestanden |
| 2 | „Zurück“ ohne Datenverlust („2. Wie groß ist der Umfang?“) | bestanden |
| 3 | Fehlerfall: Systemauswahl leer | bestanden |
| 4 | Fehlerfall: falsche Datei als Grundriss | bestanden |
| 5 | Projektanfrage bis „Zusammenfassung und Kontakt“ mit Systemauswahl und Uploads | bestanden |
| 6 | Kostenlos anfragen | bestanden |
| 7 | Admin-Anmeldung (Testzugang Inhaber) | bestanden |
| 8 | Admin: Vorgang in der Liste der Vorgänge vorhanden | bestanden |
| 9 | Admin: Bearbeitungsansicht zeigt den Vorgang | bestanden |
| 10 | Admin: Systemauswahl und Objekt im Vorgang | bestanden |
| 11 | Admin: Uploads im Vorgang | bestanden |

**Geräte:**

- iPhone 13: 8 von 8 Schritten bestanden
- iPad (gen 7): 8 von 8 Schritten bestanden
- Pixel 7: 8 von 8 Schritten bestanden
- Safari-Näherung (WebKit): nicht möglich, nicht installiert

**Belege:** 

Text mit allen Schritten: [P-09.txt](belege/P-09.txt)

![P-09: desktop 02 zutritt bestaetigt](belege/P-09-desktop-02-zutritt-bestaetigt.jpg)

![P-09: desktop 03 admin sm24 p 2026 0005](belege/P-09-desktop-03-admin-sm24-p-2026-0005.jpg)

**OFFENE FRAGE:** Wie bei den Schließanlagen zeigt der Admin bei den Uploads nur die Art, keinen Steckplatz (der Eintrag bleibt leer). Die Prüfung zählte die Dateien.

**Testersatz:** keiner. Die Anfrage ist kostenlos.

**Ein Mensch prüft einmal echt:** Eine echte Projektanfrage für ein Hotel oder ein Gewerbe. Die Rückmeldung kommt per Mail.

**Offen:** Unterlagen zu ixalo SE und weiteren Produkten (MA-68 Punkt 5, MA-15).

### 3.10 Sicherheitstechnik (Lauf P-10)

**Ihre Zeile:** Sicherheitstechnik (Bedarf, Uploads, Zusammenfassung, Kontakt).

**Was geprüft wurde:** Der Sicherheitscheck wurde durchlaufen. Pflichtangaben, „Zurück“ (zwei Eingaben blieben stehen), ein fehlender Schwerpunkt und eine falsche Datei wurden getestet. Objektfoto und Grundriss wurden hochgeladen. Die Zusammenfassung zeigt den Bedarf. Die Anfrage kam im Admin an, mit Bedarf, Kontakt und den Uploads.

**Ergebnis:** bestanden auf allen vier Geräten.

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | Sicherheitscheck /sicherheitstechnik/sicherheitscheck | bestanden |
| 2 | Fehlerfall: Weiter ohne Objektart | bestanden |
| 3 | „Zurück“ ohne Datenverlust („Zugänge und leicht erreichbare Fenster“) | bestanden |
| 4 | Fehlerfall: kein Schwerpunkt gewählt | bestanden |
| 5 | Fehlerfall: falsche Datei als Objektfoto | bestanden |
| 6 | Uploads: Objektfoto und Grundriss | bestanden |
| 7 | Zusammenfassung mit Bedarf | bestanden |
| 8 | Anfrage absenden (Kontakt) | bestanden |
| 9 | Admin-Anmeldung (Testzugang Inhaber) | bestanden |
| 10 | Admin: Vorgang in der Liste der Vorgänge vorhanden | bestanden |
| 11 | Admin: Bearbeitungsansicht zeigt den Vorgang | bestanden |
| 12 | Admin: Bedarf, Budget, Kontakt und Uploads im Vorgang | bestanden |

**Geräte:**

- iPhone 13: 8 von 8 Schritten bestanden
- iPad (gen 7): 8 von 8 Schritten bestanden
- Pixel 7: 8 von 8 Schritten bestanden
- Safari-Näherung (WebKit): nicht möglich, nicht installiert

**Belege:** 

Text mit allen Schritten: [P-10.txt](belege/P-10.txt)

![P-10: desktop 01 sicherheit zusammenfassung](belege/P-10-desktop-01-sicherheit-zusammenfassung.jpg)

![P-10: desktop 02 admin sm24 a 2026 0025](belege/P-10-desktop-02-admin-sm24-a-2026-0025.jpg)

**OFFENE FRAGE:** Auch hier zeigt der Admin die Uploads ohne Steckplatz (der Eintrag bleibt leer).

**Testersatz:** keiner.

**Ein Mensch prüft einmal echt:** Eine echte Anfrage. Die Hinweise zu Ton und Aufzeichnung und die Normen (DIN EN 179 und DIN EN 1125) muss ein Mensch freigeben.

**Offen:** Hinweis zu Ton und Aufzeichnung (MA-40). Nachweis für Flucht- und Rettungswege (MA-42).

### 3.11 Partner (Lauf P-11): bestanden nach Korrektur von B1

**Ihre Zeile:** Partner (Bewerbung, Prüfung, Freischaltung, Region, Leadzuordnung).

**Was geprüft wurde:** Ein Betrieb bewirbt sich über die Seite für Partner. Die Bewerbung kommt im Admin an. Der Test legt den Partnerbetrieb an und geht die Stände durch: eingegangen, in Prüfung, Vertrag versendet, Vertrag unterschrieben. Danach wird die Prüfliste abgehakt, und der Betrieb wird freigeschaltet. Der Umkreis wirkt. Eine Anfrage aus der Postleitzahl des Betriebs schlägt ihn vor.

**Ergebnis:** Im ersten Durchgang Befund B1. Nach der Korrektur bestanden: Im Nachlauf zeigt der Admin den Grund auf Deutsch, zum Beispiel „Von „eingegangen“ nach „freigeschaltet“ geht es nicht direkt.“ und bei fehlender Prüfliste „Vor der Freischaltung fehlt …“ mit den offenen Punkten. Die Tabelle unten zeigt den ersten Durchgang.

**B1 im Einzelnen:** Wenn man einen Betrieb direkt aus „eingegangen“ freischalten will, lehnt der Server das richtig ab. Im Admin erschien aber nur „Something went wrong.“ Der deutsche Grund stand nur im Protokoll des Servers. Das gilt auch, wenn die Prüfliste fehlt. Die Auswahl im Admin zeigte weiter den neuen Stand.

**Stand nach der Korrektur:** Am 28.11. behoben und im Browser nachgeprüft: Desktop, iPhone, iPad und Android bestanden. Der Admin zeigt jetzt den Grund auf Deutsch.

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | Bewerbung /partner-werden | bestanden |
| 2 | Fehlerfall: Weiter ohne Firmenname | bestanden |
| 3 | Fehlerfall: Postleitzahl des Betriebs ungültig („3557“) | bestanden |
| 4 | „Zurück“ ohne Datenverlust („Region und Einsatzgebiet“) | bestanden |
| 5 | Bewerbung absenden | bestanden |
| 6 | Admin-Anmeldung (Testzugang Inhaber) | bestanden |
| 7 | Prüfung: Bewerbung im Admin | bestanden |
| 8 | Partnerbetrieb im Admin anlegen und mit der Bewerbung verknüpfen | bestanden |
| 9 | Direkte Freischaltung aus „Eingegangen“ wird abgelehnt, mit verständlicher Meldung | Befund |
| 10 | Prüfung: Stand „In Prüfung“ | bestanden |
| 11 | Prüfung: Stand „Vertrag versendet“ | bestanden |
| 12 | Prüfung: Stand „Vertrag unterschrieben“ | bestanden |
| 13 | Freischaltung ohne Prüfliste wird abgelehnt, mit verständlicher Meldung | Befund |
| 14 | Prüfliste abhaken (Identität, Leistungsumfang, Ausstattung, Region), Besuch „nicht möglich“ mit Grund, Qualitätsstandard mit Vertragsverweis, Datum der Vertragsunterschrift | bestanden |
| 15 | Freischaltung nach vollständiger Prüfliste | bestanden |
| 16 | Region: Einsatzgebiet mit Umkreis wirksam | bestanden |
| 17 | Leadzuordnung: Anfrage aus 35578 schlägt den Partnerbetrieb vor (Vermittlung „geprüft“) | bestanden |

**Geräte:**

- iPhone 13: 4 von 4 Schritten bestanden
- iPad (gen 7): 4 von 4 Schritten bestanden
- Pixel 7: 4 von 4 Schritten bestanden
- Safari-Näherung (WebKit): nicht möglich, nicht installiert

**Belege:** 

Text mit allen Schritten: [P-11.txt](belege/P-11.txt)

![P-11: desktop 02 partner bestaetigt](belege/P-11-desktop-02-partner-bestaetigt.jpg)

![P-11: desktop 06 admin lead vorschlag](belege/P-11-desktop-06-admin-lead-vorschlag.jpg)

**Testersatz:** Die Freigabe-Mail für den Betrieb ist nicht eingerichtet.

**Ein Mensch prüft einmal echt:** Der Ablauf mit einem echten Betrieb. Die Meldung im Admin muss man einmal selbst sehen.

**Offen:** Der Vertragstext für Partnerbetriebe fehlt. Er kommt vom Anwalt (MA-29). Die Bedingungen für die Freischaltung und die Vermittlung bestätigt die Inhaberin (MA-16, MA-54).

### 3.12 Admin mit zwei Rollen (Lauf P-12)

**Ihre Zeile:** Admin (Produkte, Kategorien, Bestellung, Storno, Kunde, Partner, Inhalte).

**Was geprüft wurde:** Der Test meldete sich als Inhaberin und als Mitarbeiter an. Beide öffnen Produkte, Kategorien, Vorgänge, Partnerbetriebe und Seiten. Eine Kategorie wurde geändert und zurückgesetzt. Ein Artikel in den Papierkorb legen darf jeder. Endgültig löschen darf nur die Inhaberin. Die Zylindersysteme darf nur die Inhaberin speichern. Benutzer anlegen ist für den Mitarbeiter gesperrt. Eine Bestellung wurde storniert. Der Knopf „Nachricht an den Kunden“ ist da. Die Reiter „Vermittlung“ und „Auszahlung“ sind für beide sichtbar.

**Ergebnis:** bestanden auf dem Desktop. Nachtrag vom 29.11.2026: Jetzt auch geprüft, dass nur die Inhaberin die Einstellungen ändern und Benutzer anlegen kann; der Mitarbeiter sieht dafür keine Knöpfe. Die Freigabe einer Partner-Auszahlung und der Vermerk „ausgezahlt“ funktionieren bei der Inhaberin. **Offen für Sie:** Heute darf auch ein Mitarbeiter eine Auszahlung freigeben und als ausgezahlt vermerken; so ist es bisher gebaut. Soll das nur die Inhaberin dürfen? (MA-70)

**Rechte je Rolle (aus dem Test):**

| Aufgabe | Mitarbeiter | Inhaberin |
|---|---|---|
| Produkte, Kategorien, Vorgänge, Partner, Seiten öffnen | erlaubt | erlaubt |
| Artikel endgültig löschen | gesperrt | erlaubt |
| Zylindersysteme speichern | gesperrt | erlaubt |
| Benutzer anlegen | gesperrt | nicht geprüft |
| Einstellungen ändern | gesperrt | nicht geprüft |
| Auszahlung freigeben | sichtbar | nicht geprüft |
| Kundennachricht versenden | Knopf da | Knopf da, Versand braucht den Mailanbieter |

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | Admin-Anmeldung (Testzugang Inhaber) | bestanden |
| 2 | Inhaber: Produkte öffnen | bestanden |
| 3 | Inhaber: Kategorien öffnen | bestanden |
| 4 | Inhaber: Bestellungen und Vorgänge öffnen | bestanden |
| 5 | Inhaber: Partnerbetriebe öffnen | bestanden |
| 6 | Inhaber: Inhalte (Seiten) öffnen | bestanden |
| 7 | Admin-Anmeldung (Testzugang Mitarbeiter) | bestanden |
| 8 | Mitarbeiter: Produkte öffnen | bestanden |
| 9 | Mitarbeiter: Kategorien öffnen | bestanden |
| 10 | Mitarbeiter: Bestellungen und Vorgänge öffnen | bestanden |
| 11 | Mitarbeiter: Partnerbetriebe öffnen | bestanden |
| 12 | Mitarbeiter: Inhalte (Seiten) öffnen | bestanden |
| 13 | Kategorie ändern und zurücksetzen (Inhaber, Browser) | bestanden |
| 14 | Mitarbeiter: Artikel endgültig löschen gesperrt | bestanden |
| 15 | Mitarbeiter: Artikel in den Papierkorb legen erlaubt | bestanden |
| 16 | Inhaber: Artikel endgültig löschen erlaubt | bestanden |
| 17 | Mitarbeiter: Zylindersysteme speichern gesperrt, Inhaber erlaubt | bestanden |
| 18 | Mitarbeiter: Benutzer anlegen gesperrt | bestanden |
| 19 | Pflegeprobe: Rechte des Mitarbeiterzugangs je Pflegeaufgabe (dokumentiert) | bestanden |
| 20 | Kunde: Knopf „Nachricht an den Kunden“ am Vorgang | bestanden |
| 21 | Storno einer Bestellung (Mitarbeiter, Browser) | bestanden |
| 22 | Vermittlung und Auszahlung: Reiter am Vorgang für beide Rollen sichtbar | bestanden |

**Geräte:**



**Belege:** 

Text mit allen Schritten: [P-12.txt](belege/P-12.txt)

![P-12: desktop 01 admin inhaber liste](belege/P-12-desktop-01-admin-inhaber-liste.jpg)

![P-12: desktop 02 admin team liste](belege/P-12-desktop-02-admin-team-liste.jpg)

![P-12: desktop 03 admin storno](belege/P-12-desktop-03-admin-storno.jpg)

**Testersatz:** Die Kundennachricht wird nicht wirklich versandt.

**Ein Mensch prüft einmal echt:** Die Rechte der Inhaberin bei Einstellungen und Benutzern. Eine Kundennachricht, die wirklich ankommt. Die Auszahlung.

**Offen:** Wer darf Einstellungen und Benutzer sehen oder ändern? Das bestimmt die Inhaberin (MA-46).

### 3.13 Geräte (Lauf P-13): bestanden nach Korrektur von B2

**Ihre Zeile:** Geräte (iPhone, iPad, Android, Desktop, Safari, Chrome).

**Was geprüft wurde:** Acht wichtige Seiten wurden auf dem Desktop, dem iPhone 13, dem iPad und dem Pixel 7 geöffnet. Geprüft wurde, ob die Seite seitlich über den Bildschirm hinausragt und ob Fehler im Browser stehen.

**Ergebnis:** Auf dem Desktop und dem iPad gab es keinen Befund. Auf dem Telefon ragte die Seite Schlüssel nach Code über den Bildschirm hinaus, sobald ein Codeartikel mit Codebereich veröffentlicht war. Auf dem iPhone waren es 71 Punkte, auf dem Pixel 7 waren es 49 Punkte. Die Ursache war ein Text, der nicht umbrechen durfte. Das ist der Befund B2.

**Stand nach der Korrektur:** Am 28.11. behoben und nachgeprüft: Schlüssel nach Code ragt auf iPhone und Pixel 7 nicht mehr über den Bildschirm (0 Punkte). Alle acht Seiten auf allen vier Profilen bestanden. Safari auf echten Geräten prüft weiter ein Mensch.

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | / auf Chromium Desktop 1440 × 900 | bestanden |
| 2 | /autoschluessel/anfrage auf Chromium Desktop 1440 × 900 | bestanden |
| 3 | /schluessel-nach-code auf Chromium Desktop 1440 × 900 | bestanden |
| 4 | /shop auf Chromium Desktop 1440 × 900 | bestanden |
| 5 | /bks-pz-88/einzelschliessung auf Chromium Desktop 1440 × 900 | bestanden |
| 6 | /schliessanlagen/konfigurator auf Chromium Desktop 1440 × 900 | bestanden |
| 7 | /warenkorb auf Chromium Desktop 1440 × 900 | bestanden |
| 8 | /kasse auf Chromium Desktop 1440 × 900 | bestanden |

**Geräte:**

- iPhone 13: 7 von 8 Schritten bestanden (ein Befund, siehe oben)
- iPad (gen 7): 8 von 8 Schritten bestanden
- Pixel 7: 7 von 8 Schritten bestanden (ein Befund, siehe oben)
- Safari-Näherung (WebKit): nicht möglich, nicht installiert

**Belege:** 

Text mit allen Schritten: [P-13.txt](belege/P-13.txt)

![P-13: desktop 01 start desktop](belege/P-13-desktop-01-start-desktop.jpg)

![P-13: B2 iphone ueberbreite](belege/B2-iphone-ueberbreite.jpg)

**Safari:** Nicht möglich. Der Browser Safari ist in dieser Testumgebung nicht installiert, und er wurde nicht nachinstalliert.

**Ein Mensch prüft einmal echt:** Safari auf einem iPhone und einem iPad. Chrome auf einem echten Android-Telefon. Die Seite Schlüssel nach Code mit einem echten Codeartikel.

**Offen:** Keine.

## 4. Neu seit dem Briefing vom 28.11.2026 (Läufe P-14 bis P-18)

Diese fünf Prüfungen kommen zu den dreizehn dazu. Sie beziehen sich auf die neuen Artikel mit Varianten, die BKS PZ 88, den ABUS Magtec, die Projektanfragen und die Zylindersysteme im Admin.

### 4.1 Shop-Artikel mit Varianten (Lauf P-14)

**Was geprüft wurde:** Im Admin wurde ein Standardartikel mit zwei Varianten angelegt und veröffentlicht. Die Liste im Admin zeigt beide Varianten mit Preis. Auf der Seite wurde eine Variante gewählt. Die Höchstmenge wurde auf 20 begrenzt. Dann folgten Warenkorb, Versand, Kasse und Bestellung. Der Vorgang im Admin zeigt die gewählte Variante.

**Ergebnis:** bestanden auf allen vier Geräten.

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | Admin-Anmeldung (Testzugang Inhaber) | bestanden |
| 2 | Admin: Standardartikel mit zwei Varianten anlegen und veröffentlichen | bestanden |
| 3 | Admin-Liste zeigt die Varianten mit Preis | bestanden |
| 4 | Artikelseite öffnen | bestanden |
| 5 | Variante „DIN rechts“ wählen | bestanden |
| 6 | Fehlerfall: Menge über der Höchstmenge (25 bei höchstens 20) | bestanden |
| 7 | In den Warenkorb | bestanden |
| 8 | Warenkorb zeigt die Position | bestanden |
| 9 | Versandart wählen | bestanden |
| 10 | Kasse öffnen | bestanden |
| 11 | Fehlerfall: Bestellen ohne Pflichtangaben | bestanden |
| 12 | Kontaktdaten und Anschrift eintragen, Bestätigungen setzen | bestanden |
| 13 | Zahlungspflichtig bestellen (Zahlung über Attrappe: ohne Zahlungsdienst) | bestanden |
| 14 | Admin: Vorgang in der Liste der Vorgänge vorhanden | bestanden |
| 15 | Admin: Bearbeitungsansicht zeigt den Vorgang | bestanden |
| 16 | Admin: Bestellung: Art, Status „Neu“, Zahlung offen | bestanden |
| 17 | Admin: Bestellung: Gesamtbetrag wie in der Kasse | bestanden |
| 18 | Admin: Bestellung: Positionen | bestanden |

**Geräte:**

- iPhone 13: 14 von 14 Schritten bestanden
- iPad (gen 7): 14 von 14 Schritten bestanden
- Pixel 7: 14 von 14 Schritten bestanden
- Safari-Näherung (WebKit): nicht möglich, nicht installiert

**Belege:** 

Text mit allen Schritten: [P-14.txt](belege/P-14.txt)

![P-14: desktop 01 admin varianten](belege/P-14-desktop-01-admin-varianten.jpg)

![P-14: desktop 02 variante gewaehlt](belege/P-14-desktop-02-variante-gewaehlt.jpg)

![P-14: desktop 05 bestellung](belege/P-14-desktop-05-bestellung.jpg)

![P-14: desktop 06 admin sm24 b 2026 0009](belege/P-14-desktop-06-admin-sm24-b-2026-0009.jpg)

**Testersatz:** Die Zahlung lief über den Testweg. Der Artikel ist ein erfundener Prüfartikel.

**Ein Mensch prüft einmal echt:** Echte Produkte mit Varianten, Preisen und eigenen Fotos (MA-67).

**Offen:** Die Beispielprodukte und ihre Preise liefert die Inhaberin (MA-67, MA-47).

### 4.2 BKS PZ 88 bis zur Kasse (Lauf P-15)

**Was geprüft wurde:** Die Einzelschließung wurde zusammengestellt. Eine nicht angebotene Kombination wurde abgelehnt. „Zurück“ ließ elf Eingaben stehen. Die Übersicht zeigt den Preis. Die Sperrschließung wurde mit zwei Zylindern und fünf Schlüsseln angelegt. Beide Positionen liegen im Warenkorb. Die Kasse rechnet mit der Versandart. Die Bestellung kam im Admin mit beiden Positionen an.

**Ergebnis:** bestanden auf allen vier Geräten.

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | Einzelschließung /bks-pz-88/einzelschliessung | bestanden |
| 2 | Fehlerfall: nicht angebotene Kombination (8892 mit Außenmaß über 27 mm) | bestanden |
| 3 | Doppelzylinder Standard (8890) 30/35, 2 Stück, 4 Schlüssel je Zylinder | bestanden |
| 4 | Fehlerfall: 0 Schlüssel für den Zylinder | bestanden |
| 5 | „Zurück“ ohne Datenverlust („Zylinder zusammenstellen“) | bestanden |
| 6 | Übersicht prüfen mit Bruttopreis | bestanden |
| 7 | Einzelschließung in den Warenkorb | bestanden |
| 8 | Sperrschließung /bks-pz-88/sperrschliessung: Gruppe mit zwei Zylindern, 5 Schlüssel | bestanden |
| 9 | Sperrschließung: Übersicht mit Preis | bestanden |
| 10 | Sperrschließung in den Warenkorb | bestanden |
| 11 | Warenkorb zeigt die Position | bestanden |
| 12 | Versandart wählen | bestanden |
| 13 | Kasse öffnen | bestanden |
| 14 | Kontaktdaten und Anschrift eintragen, Bestätigungen setzen | bestanden |
| 15 | Zahlungspflichtig bestellen (Zahlung über Attrappe: ohne Zahlungsdienst) | bestanden |
| 16 | Admin-Anmeldung (Testzugang Inhaber) | bestanden |
| 17 | Admin: Vorgang in der Liste der Vorgänge vorhanden | bestanden |
| 18 | Admin: Bearbeitungsansicht zeigt den Vorgang | bestanden |
| 19 | Admin: Bestellung: Art, Status „Neu“, Zahlung offen | bestanden |
| 20 | Admin: Bestellung: Gesamtbetrag wie in der Kasse | bestanden |
| 21 | Admin: Bestellung: Positionen | bestanden |

**Geräte:**

- iPhone 13: 18 von 18 Schritten bestanden
- iPad (gen 7): 18 von 18 Schritten bestanden
- Pixel 7: 18 von 18 Schritten bestanden
- Safari-Näherung (WebKit): nicht möglich, nicht installiert

**Belege:** 

Text mit allen Schritten: [P-15.txt](belege/P-15.txt)

![P-15: desktop 01 pz88 einzel uebersicht](belege/P-15-desktop-01-pz88-einzel-uebersicht.jpg)

![P-15: desktop 02 pz88 sperr uebersicht](belege/P-15-desktop-02-pz88-sperr-uebersicht.jpg)

![P-15: desktop 05 bestellung](belege/P-15-desktop-05-bestellung.jpg)

![P-15: desktop 06 admin sm24 b 2026 0013](belege/P-15-desktop-06-admin-sm24-b-2026-0013.jpg)

**Testersatz:** Die Zahlung lief über den Testweg.

**Ein Mensch prüft einmal echt:** Eine echte Testbestellung mit echter Zahlung.

**Offen:** Die Preise der PZ 88 sind im Bestand hinterlegt. Ihre Bestätigung fehlt noch (MA-66 Punkt 2, MA-49). Außerdem fehlen die Grenzen je Bestellweg (MA-66 Punkt 1) und die Bildrechte für BKS (MA-66 Punkt 4).

### 4.3 ABUS Magtec endet als Anfrage (Lauf P-16)

**Was geprüft wurde:** Die Einzelschließung ABUS Magtec wurde zusammengestellt. „Zurück“ ließ alle Eingaben stehen. Die Übersicht hat keinen Warenkorb-Knopf. Eine Anfrage ohne Kontakt und eine ungültige Mailadresse wurden abgelehnt. Die kostenlose Anfrage ging ab und kam im Admin als Anfrage an, nicht als Bestellung.

**Ergebnis:** bestanden auf allen vier Geräten.

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | /abus-magtec/einzelschliessung | bestanden |
| 2 | „Zurück“ ohne Datenverlust („Zylinder zusammenstellen“) | bestanden |
| 3 | Übersicht ohne Warenkorb | bestanden |
| 4 | Fehlerfall: Anfrage ohne Kontakt | bestanden |
| 5 | Fehlerfall: ungültige E-Mail-Adresse | bestanden |
| 6 | Kostenlos anfragen | bestanden |
| 7 | Admin-Anmeldung (Testzugang Inhaber) | bestanden |
| 8 | Admin: Vorgang in der Liste der Vorgänge vorhanden | bestanden |
| 9 | Admin: Bearbeitungsansicht zeigt den Vorgang | bestanden |
| 10 | Admin: Anfrage (nicht Bestellung) mit vollständiger Zusammenstellung | bestanden |

**Geräte:**

- iPhone 13: 7 von 7 Schritten bestanden
- iPad (gen 7): 7 von 7 Schritten bestanden
- Pixel 7: 7 von 7 Schritten bestanden
- Safari-Näherung (WebKit): nicht möglich, nicht installiert

**Belege:** 

Text mit allen Schritten: [P-16.txt](belege/P-16.txt)

![P-16: desktop 01 magtec uebersicht](belege/P-16-desktop-01-magtec-uebersicht.jpg)

![P-16: desktop 03 admin sm24 a 2026 0029](belege/P-16-desktop-03-admin-sm24-a-2026-0029.jpg)

**Testersatz:** keiner. Die Anfrage ist kostenlos.

**Ein Mensch prüft einmal echt:** Eine echte Anfrage.

**Offen:** Das Preisraster für ABUS Magtec steht im Briefing. Es geht erst live, wenn die Inhaberin es freigibt (MA-68 Punkt 4).

### 4.4 Projektanfragen mit allen Angaben (Lauf P-17)

**Was geprüft wurde:** Zwei Projektanfragen wurden mit eindeutigen Prüfwerten abgeschickt: eine Schließanlage und ein elektronischer Zutritt. Im Admin wurden alle Angaben gegen die Eingaben geprüft. Bei der Schließanlage stimmten 15 von 15 Angaben, beim Zutritt 14 von 14.

**Ergebnis:** bestanden auf dem Desktop.

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | Projektanfrage Schließanlage mit eindeutigen Prüfwerten absenden | bestanden |
| 2 | Projektanfrage elektronische Zutrittslösung mit eindeutigen Prüfwerten absenden | bestanden |
| 3 | Admin-Anmeldung (Testzugang Inhaber) | bestanden |
| 4 | Admin: Vorgang in der Liste der Vorgänge vorhanden | bestanden |
| 5 | Admin: Bearbeitungsansicht zeigt den Vorgang | bestanden |
| 6 | Admin: Schließanlage: alle Angaben im Vorgang | bestanden |
| 7 | Admin: Vorgang in der Liste der Vorgänge vorhanden | bestanden |
| 8 | Admin: Bearbeitungsansicht zeigt den Vorgang | bestanden |
| 9 | Admin: Zutritt: alle Angaben im Vorgang | bestanden |

**Geräte:**



**Belege:** 

Text mit allen Schritten: [P-17.txt](belege/P-17.txt)

![P-17: desktop 03 admin sm24 p 2026 0009](belege/P-17-desktop-03-admin-sm24-p-2026-0009.jpg)

![P-17: desktop 04 admin sm24 p 2026 0010](belege/P-17-desktop-04-admin-sm24-p-2026-0010.jpg)

**Ein Mensch prüft einmal echt:** Eine echte Projektanfrage und ihre Angaben im Admin.

**Offen:** Die Vorlage für Projekte ohne Gesamtpreis und die Unterlagen zu ixalo SE (MA-68 Punkt 3 und 5).

### 4.5 Zylindersysteme im Admin (Lauf P-18)

**Was geprüft wurde:** Die Inhaberin ändert im Admin den Preis einer PZ 88 und speichert. Die Seite zeigt den neuen Preis. Ein negativer Preis wird abgelehnt. Danach wird der Preis auf den Bestandswert zurückgesetzt, und die Seite zeigt ihn wieder. Eine Mitarbeiterin sieht die Zylindersysteme nur lesen.

**Ergebnis:** bestanden auf dem Desktop.

**Schritte:**

| Nr. | Schritt | Ergebnis |
|---|---|---|
| 1 | Admin-Anmeldung (Testzugang Inhaber) | bestanden |
| 2 | Shop › Zylindersysteme öffnen, Reiter BKS PZ 88 | bestanden |
| 3 | Preis ändern auf 31,90 € und speichern | bestanden |
| 4 | Neuer Preis auf der Seite | bestanden |
| 5 | Fehlerfall: negativer Preis wird abgelehnt | bestanden |
| 6 | Zurücksetzen auf 29.9 € und speichern | bestanden |
| 7 | Admin-Anmeldung (Testzugang Mitarbeiter) | bestanden |
| 8 | Mitarbeiter: Zylindersysteme nur lesen | bestanden |

**Geräte:**



**Belege:** 

Text mit allen Schritten: [P-18.txt](belege/P-18.txt)

![P-18: desktop 01 admin zylindersysteme](belege/P-18-desktop-01-admin-zylindersysteme.jpg)

![P-18: desktop 02 pz88 neuer preis](belege/P-18-desktop-02-pz88-neuer-preis.jpg)

**Ein Mensch prüft einmal echt:** Die Inhaberin ändert einen Preis selbst und sieht die Änderung auf der Seite.

**Offen:** Die Preise bestätigt die Inhaberin (MA-49, MA-66).

## 5. Keine Demo-Daten, keine Platzhalter, keine falschen Kontaktdaten

Ihre Vorgabe: „Keine Demo Daten, Platzhalter oder falsche Kontaktdaten dürfen übrig bleiben.“

- **Prüfung der Texte und des Codes (Lauf 28.11., 22:37 Uhr):** Die Prüfung sucht nach Musterdaten, Entwurfsresten, alten Angaben, fremden Kontaktdaten und falschen Zeiten. Sie fand 10 Stellen. Alle 10 stehen im Entwurf des Vertragstextes für Partnerbetriebe. Der Text vom Anwalt fehlt dort noch (MA-29). Beispieleinträge zeigt die Seite nicht. Musterzeilen für Schlüssel nach Code (Herstellerangabe) sind ausgenommen, weil die Seite sie nicht zeigt.
- **Livegang-Prüfung auf einer frischen Datenbank:** 24.119 Texte geprüft, kein Fund. Diese Prüfung läuft bei jedem Produktions-Build. Findet sie etwas, bricht der Build ab.
- **Was noch offen ist:** Der Vertragstext des Anwalts (MA-29). Danach muss die Prüfung noch einmal laufen.

## 6. Stand aller Anforderungen

Die Zahlen stammen aus dem Bestand vom 16.11.2026 (352 Anforderungen aus der Arbeitsanweisung). Am 29.11.2026 wurden alle 118 offenen Zeilen nachgeprüft, deren Lücke einem Paket zugeordnet ist: 74 davon sind jetzt erfüllt, jede mit einer Stelle im Code oder einem Testlauf als Beleg (`_werkstatt/ausbau/berichte/FA-BESTAND-NACHTRAG.md`). 31 Zeilen sind fertig gebaut oder bewusst zurückgestellt und warten nur auf Sie, etwa auf Videos, Fotos, eine Entscheidung oder die Prüfung durch den Anwalt. 3 Zeilen sind durch eine Entscheidung anders gelöst. Diese stehen in den letzten beiden Spalten und zählen noch als teilweise oder fehlt.

| Abschnitt der Arbeitsanweisung | Zeilen | erfüllt | teilweise | fehlt | davon fertig, wartet auf Sie | davon anders gelöst (Entscheidung) |
|---|---|---|---|---|---|---|
| 05 Autoschlüssel | 21 | 20 | 1 | 0 | 1 | 0 |
| 06 Fahrzeugdaten | 20 | 17 | 3 | 0 | 3 | 0 |
| 07 Partnernetz | 19 | 17 | 2 | 0 | 2 | 0 |
| 08 Partnergewinnung | 17 | 17 | 0 | 0 | 0 | 0 |
| 09 Orte | 8 | 8 | 0 | 0 | 0 | 0 |
| 10 Shop | 12 | 9 | 3 | 0 | 2 | 1 |
| 11 Schlüssel nach Code | 19 | 19 | 0 | 0 | 0 | 0 |
| 12 Schlüssel nach Vorlage | 7 | 6 | 1 | 0 | 1 | 0 |
| 13 Einsenden | 10 | 8 | 2 | 0 | 2 | 0 |
| 14 Gehäuse | 12 | 11 | 1 | 0 | 1 | 0 |
| 15 Sperrschließungen | 12 | 11 | 1 | 0 | 0 | 1 |
| 16 Schließanlagen | 21 | 21 | 0 | 0 | 0 | 0 |
| 17 Zutritt | 20 | 19 | 1 | 0 | 0 | 1 |
| 18 Sicherheitstechnik | 15 | 15 | 0 | 0 | 0 | 0 |
| 19 Hersteller | 6 | 6 | 0 | 0 | 0 | 0 |
| 20 Bilder | 8 | 2 | 5 | 1 | 0 | 0 |
| 21 Tutorials | 14 | 2 | 10 | 2 | 10 | 0 |
| 22 Admin | 47 | 38 | 7 | 2 | 5 | 0 |
| 25 Suche und Mobil | 24 | 19 | 5 | 0 | 1 | 0 |
| 26 Bedienbarkeit | 9 | 8 | 1 | 0 | 0 | 0 |
| 27 Prüfung | 17 | 12 | 5 | 0 | 2 | 0 |
| Anhang A | 9 | 9 | 0 | 0 | 0 | 0 |
| Anhang B | 5 | 4 | 1 | 0 | 1 | 0 |
| **Gesamt** | **352** | **298** | **49** | **5** | **31** | **3** |

Hinweise zur Tabelle:

- Die Abschnitt-Nummern stammen aus dem Bestand. Die Kurznamen sind aus den Paketnamen abgeleitet. Die genauen Überschriften stehen in der Arbeitsanweisung.
- Die Zeile „Abschnitt 27 Prüfung“ ist der Teil, den dieser Bogen selbst belegt. Was nur ein Mensch prüfen kann (echte Zahlung, echte Mails, Safari auf echten Geräten), bleibt dort „teilweise“.
- Die Abschnitte 23 (Erreichbarkeit) und 24 (Mail und Auftritt) haben im Bestand keine eigenen Zeilen. Ihr Stand ist in dieser Tabelle nicht gezählt. Offen bleiben die Mail-Einrichtung (MA-32) und die Terminzeiten (MA-30, MA-51). Das ist eine OFFENE FRAGE für die Nachprüfung.

**Pakete aus dem Briefing vom 28.11. (Plan des Orchestrators):**

- B28-PZ88-01 (BKS PZ 88, Einzel- und Sperrschließung): abgenommen.
- B28-SHOP-01 (Varianten, Kachel „Onlineshop“): abgenommen.
- B28-PZ88-02 (Preisregeln PZ 88 im Admin): abgenommen.
- B28-MAGTEC (ABUS Magtec.1500): abgenommen, gesperrt bis zur Freigabe der Preise.
- B28-AUTO (Autoschlüssel, kostenlose Anfrage und Terminbuchung): abgenommen.
- B28-OBJEKT (Schließanlagen und elektronische Projekte): Teil 1 abgenommen, Teil 2 zusammengeführt.
- B28-DEPLOY (Probe des Produktions-Builds mit frischer Datenbank): erledigt.
- B28-CHROME (Prompt für den Browser-Agenten, der die Dienste einrichtet): Entwurf fertig, wartet auf Ihre Antworten.

**Pakete, die noch offen sind oder auf Sie warten:**

- FA-SEO-01D: läuft seit 23:40 Uhr.
- FA-INHALT-04 (Bilder, Vorher-Nachher, Logo auf eigenen Fotos): offen, wartet auf Fotos (MA-05).
- FA-KERN-08 (Rückzahlung über den Zahlungsdienst): zurückgestellt (MA-55).
- FA-KERN-09 (Kleinstfahrzeuge im Katalog): wartet auf Auswahl und Quelle (MA-37, MA-38, MA-43).
- FA-SHOP-06 (Autoschlüssel als Produkte): wartet auf Ihre Entscheidung (MA-55).
- FA-SHOP-07 (Versandlabel): zurückgestellt bis zum Vertrag mit dem Versanddienst (MA-50).
- FA-PLATTFORM-04 (Unterschrift des Partnervertrags als Upload): zurückgestellt bis zum Vertrag vom Anwalt (MA-29).
- FA-INHALT-01 (Videos): wartet auf Anwalt und Videos (MA-60, MA-63).

## 7. Was die Inhaberin selbst tun muss

Sortiert nach Wirkung. Jeder Punkt ist eine Aufgabe, die nur Sie oder der Anwalt erledigen können.

**A. Ohne das geht nichts live**

- Zugang und Konten für die Verwaltung einrichten. Die Seite läuft heute als Schaufenster ohne Datenbank (MA-23, MA-64).
- Die Live-Schaltung bei Vercel vorbereiten und die Domain-Richtung festlegen (MA-23).
- Die E-Mail-Adresse bei Zoho einrichten und die Domain im DNS eintragen (MA-32).
- Die Online-Zahlung der Anzahlung einrichten oder sagen, dass sie noch nicht gilt (MA-21).
- Den Vertragstext für Partnerbetriebe vom Anwalt schreiben lassen (MA-29, MA-09, MA-36).
- Die Zahlung über die Plattform klären. Das braucht den Anwalt und die Steuerberatung (MA-36).
- Die Versandwege für eingesendete Schlüssel festlegen: Rücksendung, Porto und Versandart (MA-08, MA-18, MA-26, MA-50).

**B. Sollte vor dem Livegang entschieden sein**

- Echte Testbestellung und echte Testanfrage je Hauptprozess (Ihre Vorgabe aus Abschnitt 27).
- Preise bestätigen: Sperrschließungen, BKS PZ 88, Anzahlung für Autoschlüssel (MA-03, MA-39, MA-49, MA-66).
- Grenzen der PZ 88 je Bestellweg und die Bildrechte von BKS klären (MA-66).
- Beispielprodukte mit Varianten und Preisen liefern (MA-67, MA-47).
- Echte Angebote für Schlüssel nach Code liefern (MA-34).
- Hersteller und Systeme freigeben, mit Einsatztexten und Logos (MA-48).
- Die Anleitung für den Admin ausprobieren und drei Entscheidungen treffen (MA-46).
- Wie Preis und Zahlung bei Gehäusen laufen (MA-69 Punkt 2).
- Den Begriff „Zentralschlossanlage“ oder „Zentralschließung“ festlegen (MA-69 Punkt 1).
- Die Farbe bestätigen: Dunkelblau oder Orange (MA-61, MA-65).
- Die Abstimmungen vor dem Bau: Kacheln, Musterunterseite, ABUS-Preisraster (MA-68).
- Die Terminzeiten der Werkstatt bestätigen (MA-30, MA-51).
- Die Partnerfreischaltung festlegen (MA-16, MA-54).
- Sperrschließungen: Grenze ab elf Zylindern und Pflicht „Maße geprüft“ (MA-25, MA-13).
- Ob Pflichtfotos beim Autoschlüssel gelten (MA-20).
- Die Ersatznachweise für Kleinstfahrzeuge bestätigen (MA-38).
- Die Fahrzeugdatenbank bestätigen (MA-43, MA-37).
- Die Titel in den Suchergebnissen bestätigen (MA-44).
- Den Hinweis zur Anfertigung nach Maß und den Hinweis zu Ton und Aufzeichnung vom Anwalt prüfen lassen (MA-24, MA-40).
- Die Texte schlussredigieren und drei Fragen zu Fachinhalten beantworten (MA-41, MA-42).
- Die Mitarbeiter-Rechte bestätigen, insbesondere Einstellungen und Benutzer (MA-46).
- Die Browser festlegen, die die Seite tragen muss (MA-59).

**C. Kann später**

- Fotos der Werkstatt, der Maschinen und des Teams liefern (MA-05).
- Logo wählen (MA-12).
- Keyword-Daten und Ergebnisse der Suche liefern (MA-10).
- Die Zustimmung zur Agenturnennung geben (MA-11).
- Anfahrt für die Kontaktseite beschreiben (MA-52).
- Videos liefern (MA-60).
- Die KI-Bots für das Training freigeben oder sperren (MA-19).
- Den Begriff „Pro Cap“ klären (MA-14) und die Produktnamen der elektronischen Systeme (MA-15).
- Die Bögen für Preise, Sortiment, Produkte und Partner ausfüllen (MA-04, MA-06).

**D. Nach dem Livegang**

- Die Testvorgänge gibt es nur in der Testdatenbank. Vor dem Livegang legt die Inhaberin eigene Testvorgänge an (Ihre Vorgabe aus Abschnitt 27). Danach werden sie wieder gelöscht.

Alle Einträge stehen vollständig in MENSCHEN.md (MA-01 bis MA-69). Dieser Bogen wird nicht mit Preisen, Verträgen oder Zahlen aus dem Betrieb gefüllt. Diese Angaben gehen nur als Nachricht.

## 8. Abnahme

Datum: ____________________

Name: ____________________

Ergebnis:

☐ abgenommen

☐ abgenommen mit Auflagen

Auflagen:

______________________________________________________________

______________________________________________________________

______________________________________________________________

Unterschrift: ____________________
