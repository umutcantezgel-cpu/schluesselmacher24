# Rechtstexte: alter und neuer Wortlaut (22.12.2026)

Grundlage: Entscheidungen E-09, E-10 und E-11 in `ENTSCHEIDUNGEN-UMSETZUNG.md`. **Für alle Änderungen gilt: Die anwaltliche Prüfung steht aus (`R10`).** Es sind Entwürfe der Entwicklung, keine Rechtsberatung.

Neue Fassungen:

- AGB und übrige eingebaute Rechtstexte: Stand **22.12.2026** (vorher 24.10.2026), `RECHTSTEXTE_FASSUNG` in `src/lib/rechtliches/texte.ts`. Diese Fassung steht auch an jeder neuen Zustimmung und in der Vertragsmail.
- Datenschutzerklärung: **Fassung 3 vom 22.12.2026** (vorher Fassung 2 vom 25.10.2026), `VERARBEITUNGEN_FASSUNG` in `src/lib/rechtliches/verarbeitungen.ts`.

Hat das Team im Verwaltungsbereich einen eigenen Rechtstext gepflegt, ersetzt er den eingebauten. Dann erscheinen die Änderungen unten dort nicht und müssen von Hand übernommen werden.

---

## 1 · AGB § 4 Abs. 1, Autoschlüssel-Termine (E-09, `REQ-10`)

- **Datei:** `src/lib/rechtliches/texte.ts` (Seite `/rechtliches/agb`, voller Wortlaut am Ende der Vertragsmail)
- **Grund:** Der Ablauf hat sich geändert. Die Anfrage ist kostenlos und nennt keinen Preis; den verbindlichen Preis gibt es nach der Prüfung.
- **Status:** umgesetzt, anwaltliche Prüfung steht aus (`R10`)

**Alt:**
> (1) Im Autoschlüssel-Ablauf wählen Sie Fahrzeug, Leistung und Schlüsselart. Wir zeigen Ihnen daraufhin einen Festpreis, einen Preisrahmen oder den Hinweis, dass der Preis erst nach einer Prüfung feststeht, sowie die Höhe der Anzahlung. Anschließend wählen Sie einen Termin.

**Neu:**
> (1) Im Autoschlüssel-Ablauf nennen Sie Fahrzeug, Schlüsselart und gewünschte Leistung und senden uns eine kostenlose, unverbindliche Anfrage. Nach der Prüfung teilen wir Ihnen den verbindlichen Preis und die Höhe der Anzahlung in Textform mit und senden Ihnen einen persönlichen Link. Über diesen Link wählen Sie einen Termin.

## 2 · AGB § 4 Abs. 3, Autoschlüssel-Termine (E-09, `REQ-10`)

- **Datei:** `src/lib/rechtliches/texte.ts`
- **Grund:** Einen Preisrahmen gibt es im neuen Ablauf nicht mehr.
- **Status:** umgesetzt, anwaltliche Prüfung steht aus (`R10`)

**Alt:**
> (3) Haben wir einen Preisrahmen genannt oder steht der Preis erst nach einer Prüfung fest, teilen wir Ihnen den verbindlichen Preis vor Beginn der Arbeiten mit. Liegt er über dem genannten Rahmen, führen wir die Leistung nur mit Ihrer Zustimmung aus.

**Neu:**
> (3) Ergibt sich bei der Arbeit, dass eine andere Leistung nötig ist, führen wir sie nur mit Ihrer Zustimmung zu einem vorher genannten Preis aus.

§ 4 Abs. 2 ist unverändert (siehe Widerspruch A).

## 3 · Vertragsmail, Kurzfassung der AGB bei Terminen (E-09)

- **Datei:** `src/lib/mail/vorlagen/vertragsbestaetigung.ts`
- **Grund:** Der Satz fasst § 4 Abs. 3 zusammen und muss mit ihm übereinstimmen.
- **Status:** umgesetzt, anwaltliche Prüfung steht aus (`R10`)

**Alt:**
> Steht der Preis erst nach einer Prüfung fest oder liegt er über dem genannten Rahmen, führen wir die Leistung nur mit Ihrer Zustimmung aus.

**Neu:**
> Ergibt sich bei der Arbeit, dass eine andere Leistung nötig ist, führen wir sie nur mit Ihrer Zustimmung zu einem vorher genannten Preis aus.

## 4 · Zahlung und Versand, Fließtext (E-10, `REQ-49`)

- **Datei:** `src/app/(site)/rechtliches/versand-und-zahlung/versand-inhalt.tsx`
- **Grund:** DHL ist Versandpartner. Der Satz erscheint nur, wenn es mindestens eine Versandart mit Lieferung gibt.
- **Status:** umgesetzt, anwaltliche Prüfung steht aus (`R10`)

**Alt:**
> Welche Versandart zur Verfügung steht, hängt von den bestellten Artikeln ab. Die Auswahl erfolgt im Warenkorb.

**Neu** (eigener Absatz danach):
> Den Versand übernimmt DHL.

## 5 · Datenschutzerklärung, Empfänger bei Bestellungen und Anfragen (E-10, `REQ-49`)

- **Datei:** `src/lib/rechtliches/verarbeitungen.ts`, Eintrag `vorgaenge`
- **Grund:** Der Empfänger von Name und Lieferanschrift ist bekannt und wird beim Namen genannt.
- **Status:** umgesetzt, anwaltliche Prüfung steht aus (`R10`)

**Alt:**
> Hosting- und Datenbankdienstleister (siehe oben); bei Versand das Versandunternehmen (Name und Lieferanschrift).

**Neu:**
> Hosting- und Datenbankdienstleister (siehe oben); bei Versand DHL als Versandunternehmen (Name und Lieferanschrift).

## 6 · Datenschutzerklärung, Versand von E-Mails (E-11, `REQ-37`)

- **Datei:** `src/lib/rechtliches/verarbeitungen.ts`, Eintrag `email`
- **Grund:** Bei Schließanlagen hängt der Schließplan als PDF an der Eingangsbestätigung.
- **Status:** umgesetzt, anwaltliche Prüfung steht aus (`R10`)

**Alt** (Liste der Daten):
> E-Mail-Adresse und Name · Vorgangsnummer und Inhalt der Nachricht · Zustellstatus

**Neu:**
> E-Mail-Adresse und Name · Vorgangsnummer und Inhalt der Nachricht · bei Schließanlagen Ihr Schließplan als PDF · Zustellstatus

---

## Gemeldete Widersprüche (nicht geändert)

Diese Stellen passen nicht oder nicht ganz zum neuen Ablauf. Sie sind bewusst nicht umgeschrieben und gehören zur anwaltlichen Prüfung.

**A · Wann kommt der Vertrag beim Autoschlüssel-Termin zustande?**
- AGB § 4 Abs. 2: „Der Vertrag kommt zustande, wenn wir die Buchung per E-Mail bestätigen.“
- Terminseite: „erst mit der Zahlung wird die Buchung verbindlich“ (`src/app/(site)/autoschluessel/termin-buchen/[id]/page.tsx`).
- Freigabemail: „Verbindlich wird es erst, wenn Sie über diesen Link einen Termin wählen und die Anzahlung leisten.“ (`ERST_MIT_BUCHUNG` in `src/lib/autoschluessel-anfrage.ts`).
- Frage: Zählt unsere Bestätigungsmail oder die Zahlung? Die Mail geht bei Online-Zahlung nach dem Zahlungseingang hinaus, zeitlich liegt beides also dicht beieinander.

**B · § 4 und § 5 beschreiben zwei verschiedene Wege.**
- § 5 Abs. 2: Wir unterbreiten nach der Prüfung ein Angebot in Textform, der Vertrag kommt mit der Annahme durch den Kunden zustande.
- § 4 Abs. 2: Der Kunde gibt mit „Zahlungspflichtig buchen“ das Angebot ab, wir nehmen an.
- Der neue Autoschlüssel-Ablauf (Anfrage, Prüfung, verbindlicher Preis, Annahme über den Link) ähnelt § 5. Frage: Soll § 4 Abs. 2 an § 5 angeglichen werden, und soll § 5 Abs. 1 die Autoschlüssel-Anfrage nennen oder auf § 4 verweisen?

**C · Vertragsmail kennt noch Preisrahmen und „wird nach Prüfung festgelegt“.**
- `src/lib/mail/vorlagen/vertragsbestaetigung.ts` (`terminInhalt`), dazu `src/lib/mail/vorlagen/kunde-eingang.ts` und `src/components/autoschluessel/bestaetigung.tsx`.
- Im neuen Ablauf ist der Preis bei der Buchung immer fest, die Sätze erscheinen dann nicht. Sie gelten nur für ältere oder von Hand angelegte Vorgänge und widersprechen dort dem neuen § 4.

**D · 48 Stunden Prüfzeit und Lieferzeit.**
- Vertragsmail bei Zylindern nach Maß: „Bitte prüfen Sie Ihre Maße innerhalb von 48 Stunden. … Danach beginnen wir mit der Anfertigung.“ (`REQ-34`)
- AGB § 9 Abs. 3: Die Lieferzeit beginnt mit dem Vertragsschluss, bei Online-Zahlung mit dem Eingang der Zahlung.
- Frage: Verlängert die Prüfzeit die Lieferzeit? Die AGB nennen die Prüfzeit nicht.

**E · Online-Zahlung in den Texten, solange sie ausgeschaltet ist (E-08).**
- AGB § 7 Abs. 1 und die Seite „Zahlung und Versand“ richten sich danach und nennen dann „Überweisung nach Rechnung oder vor Ort“.
- § 7 Abs. 2 und § 9 Abs. 3 sagen weiter „bei Online-Zahlung“. Das ist bedingt formuliert und nicht falsch.
- Die Datenschutzerklärung nennt Stripe immer als Zahlungsdienstleister, auch ohne Online-Zahlung. Frage: So lassen, weil die Zahlung bald kommt?

**Ohne Widerspruch geprüft:** AGB § 8 (Anzahlung, wird vor der Buchung angezeigt und verrechnet), § 10 (Anfertigung nach Code oder Vorlage), § 15 und die Widerrufsbelehrung.
