# Entscheidungen zur Umsetzung der offenen Punkte (22.12.2026)

Auftrag des Nutzers vom 22.12.2026, 06:16: alles live stellen und alle offenen Punkte so weit wie möglich umsetzen, nach dem, was
Inhaber und Fachberater im Meeting gesagt haben. Diese Liste sagt je Punkt, was gilt, woher es kommt und wie man es zurückdreht.
Preise, die niemand genannt hat, werden nicht erfunden; dort bleibt „Preis auf Anfrage“.

| Nr. | Punkt | Entscheidung | Grundlage |
| --- | --- | --- | --- |
| E-01 | Enthaltene Schlüssel BKS PZ 88 (`REQ-27`) | Drei Schlüssel **je Zylinder**, auch bei der Gleichschließung. Zusatzschlüssel ab 0. Produktseite, Konfigurator, Kasse, Mail, PDF und KI-Berater sagen dasselbe. | Fachberater: „3 Schlüssel pro Zylinder bei gleichschließender Bestellung“, Anzeige „mit Ihren X Zylindern bereits Y Schlüssel inklusive“; die Produktseite versprach es schon |
| E-02 | Höchstzahl im allgemeinen Konfigurator (`REQ-30`) | 20 statt 30, mit demselben Dialog (E-Mail, WhatsApp) | Fachberater: bei 20 abbremsen |
| E-03 | BKS im allgemeinen Konfigurator (`REQ-23`, `REQ-26`) | Bei BKS erscheint ein deutlicher Verweis auf den eigenen Konfigurator BKS PZ 88 mit seinen Preisen | Zwei Preise für dasselbe verwirren; Preis selbst bleibt unverändert |
| E-04 | Begriff „Sperrschließung“ (`REQ-22`) | Nur noch für Zylinder **mit** Sicherungskarte. Ohne Karte: Einzelschließung oder Gleichschließung. Gilt auch für Rubrik und allgemeinen Konfigurator. | Fachberater |
| E-05 | BKS mit 27 mm innen (`REQ-23`) | Im Schließanlagen-Konfigurator gesperrt: 27 mm nur außen, dann nur einseitige Gefahrenfunktion | Fachberater: „27 mm kurze Seite immer außen“ |
| E-06 | Frage nach der Sicherungskarte (`REQ-18`) | Pflichtfrage mit „Ja“, „Nein“, „Weiß ich nicht“. „Ja“ verlangt beide Kartenseiten. | Berechtigungsnachweis in jedem Schlüsselweg (R13) |
| E-07 | Fahrzeugschein nachreichen (`REQ-08`) | Hochladen über den persönlichen Link des Vorgangs; das Team sieht am Vorgang, ob der Nachweis fehlt, vorliegt oder geprüft ist | R13; heute ließe sich eine Datei per Mail nicht ablegen |
| E-08 | Stripe-Testschlüssel in der Produktion (`REQ-50`) | Mit einem Testschlüssel bietet die Produktion keine Online-Zahlung an. Mit dem Live-Schlüssel erscheint sie von selbst. | Schutz der Kunden; Konto und Schlüssel bleiben beim Inhaber |
| E-09 | AGB § 4 Abs. 1 und 3 (`REQ-10`) | Neue Fassung wie in `OFFEN-FUER-INHABER.md`, Stoppliste 1 | Der Ablauf hat sich geändert, die alte Fassung beschrieb Festpreise. **Anwaltliche Prüfung steht aus (R10).** |
| E-10 | DHL in „Zahlung und Versand“ und Datenschutz (`REQ-49`) | „Den Versand übernimmt DHL.“ und DHL als Empfänger von Name und Lieferanschrift | Inhaber: DHL ist Versandpartner. **Anwaltliche Prüfung steht aus (R10).** |
| E-11 | Schließplan als PDF im Datenschutz (`REQ-37`) | Beim Mailversand ergänzt | beschreibt, was die Seite tut. **Anwaltliche Prüfung steht aus (R10).** |
| E-12 | Versandarten in der Verwaltung (`REQ-49`) | Beschreibungen nennen DHL; der Seed zieht sie nach, wo das Team nichts geändert hat | Inhaber |
| E-13 | Aufmaß-Box (`REQ-54`) | Wortlaut des Inhabers: „Vereinbaren Sie sofort einen Termin“ | Inhaber; „sofort“ meint das Vereinbaren, nicht die Anfahrt |
| E-14 | Kunden-Login (`REQ-56`) | Weg B, Stufe 1: Anmeldung per Einmal-Link, Übersicht der eigenen Vorgänge, Abmelden, Konto löschen. Sitzung 14 Tage, Konto ohne Anmeldung nach 12 Monaten gelöscht. Sichtbar nur, wenn Datenbank und Mailversand eingerichtet sind. | Inhaber: „ganz, ganz wichtig“; `KUNDEN-LOGIN-KONZEPT.md` |
| E-15 | Suchmaschinen (`REQ-61`) | Voller Betrieb bleibt, die Seite bleibt auffindbar | Nutzer am 20.12. und 22.12.: alles live |
| E-16 | E-Scooter und Seniorenmobil (`REQ-09`) | Freiwillige Auswahl „Wozu gehört der Schlüssel?“: Zündschloss, Akku, anderes | Angabe ging mit der Pflichtbeschreibung verloren |
| E-17 | Social-Plan 2027 | Beiträge zu Fluchttür-Elektrik, Notausgangsverschluss und Alarmtaster ersetzt, Aussage zu Reserven berichtigt | `REQ-43` (l), `REQ-53` |
| E-18 | Schwebeknöpfe zwischen 1024 und 1366 px | Verdecken keine Links und keine Kaufknöpfe mehr | gemessener Mangel im Bestand |
| E-19 | Bilder zu Code, Zylindern, Schließanlagen, Zubehör (`REQ-06`, `REQ-19`, `REQ-20`, `REQ-33`, `REQ-39`, `REQ-64`) | Eigene 3D-Modelle, gerendert und als „Symbolbild“ gekennzeichnet, ohne Marken und Schrift. Geliefertes Bildmaterial ersetzt sie später an derselben Stelle. | kein Fremdmaterial, keine Rechtefrage |
| E-20 | Preise auf Marken- und Modellseiten (`REQ-10`) | „ab“-Preise bleiben dort; nur der Anfrageweg nennt keinen Preis | Anforderung nennt nur den Anfrageweg |

## Bleibt beim Inhaber

- **Preise:** ABUS 28/32, 28/37, 28/42, 28/47, Bravus, Stulpschraube, Vorhängeschloss, Beratungsgespräch. Bis dahin „Preis auf Anfrage“.
- **eBay-Anzeigen (`REQ-13`):** eBay sperrt den automatischen Abruf; es braucht den Export oder eine Tabelle.
- **Stripe-Freischaltung (`REQ-50`)**, **Postfach** (`REQ-11`), **Google-Unternehmensprofil**.
- **Anwalt:** E-09 bis E-11, Datenschutz zum Kundenkonto (E-14), Briefkasten-Hinweis, Statistik.
- **Bestätigung durch BKS und ABUS** zur gemeinsamen Planung mit Mitarbeitern des Werks (`REQ-46`).
- **Autobilder und Videos (`REQ-02`, `REQ-16`):** Lieferung aus dem Medien-Paket.

## Nachgeprüfte Herstellerangaben (22.12.2026, öffentlich, nur gelesen)

- **BKS PZ 88:** Das kleinste gleichseitige Maß ist 31/31 (Bestellnummer B 8812 0014). „30/30“ aus dem Meeting meint dieses Maß; die
  Seite führt weiter 31.
- **ABUS Magtec:** Datenblatt mit bis zu 32 gefederten Zuhaltungen auf vier Ebenen, Grundlänge 30/30. Eine Quelle zu den verkürzten
  Maßen 28/xx gibt es nicht, ebenso keine zum Knaufzylinder 8896 mit 27 mm auf beiden Seiten. Beides bleibt Frage an den Inhaber.
