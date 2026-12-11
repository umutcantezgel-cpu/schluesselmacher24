# Paket B28-AUTO-01 · Autoschlüssel: erst kostenlos anfragen, später verbindlich buchen (Anzahlung 49,90 €)

Quelle: Briefing der Inhaberin vom 28.11.2026, Abschnitt 3 (Seite 4): „Erst kostenlos anfragen, später verbindlich buchen“; „Die 49,90 € gehören nur zur Terminbuchung. Bitte die kostenlose Erstanfrage und die kostenpflichtige verbindliche Buchung räumlich und technisch deutlich trennen.“ G9: Zahlverhalten und Anzahlungsbetrag ändern sich, weil die Inhaberin es ausdrücklich so verlangt (A-085, A-086). Vorrang vor A-049 nur, soweit sie widersprechen; der Partnerweg (vermittelter Termin, Gesamtbetrag vorab) bleibt.
Klasse L · Stufe 3 (Zahlweg) · EINE additive Migration (`sicher.sh --pg`).

## Befund vor dem Bau
- `src/app/(site)/autoschluessel/anfrage/assistent.tsx` (rund 2.100 Zeilen): ein Ablauf in fünf Etappen und 13 Schritten mit Fahrzeug, vorhandenen Schlüsseln, Leistung, Schlüsselfotos, Fahrzeugschein, Kontakt, Preis, Anzahlung und Termin. Er endet direkt in Terminwahl und Online-Anzahlung (Standard 69,90 € aus `content/settings.json` `booking.depositCents`, Grenzen `depositMinCents` 5000 und `depositMaxCents` 8000).
- Ein Muster für „prüfen, dann freigeben mit persönlichem Link“ gibt es bei Schlüssel nach Vorlage: Gruppe `freigabe` in `src/payload/collections/Vorgaenge.ts` (Preis eintragen, Status „Freigegeben“, Mail mit Zahlungslink), dazu `src/lib/server/access-token.ts`, `src/lib/actions/zahlung.ts`, Termin-Bausteine `src/components/autoschluessel/termin-auswahl.tsx`, `src/lib/actions/booking.ts` (fetchSlots), `src/lib/scheduling.ts`, Auftragsweg `src/lib/auftragsweg.ts`.

## Ziel: vier Schritte, sauber getrennt
1. **Kostenlose Anfrage** (`/autoschluessel/anfrage`): Fahrzeug (Hersteller, Modell, **Baujahr**), Schlüsselzustand und vorhandene Schlüssel, Art des Anliegens (Leistung), freiwillige Fotos, Kontaktdaten. Der Berechtigungsnachweis (R13) bleibt im Weg so streng wie heute (gleiche Regel wie im Bestand; nichts lockern). Ein Preis aus den Preisregeln darf erscheinen, dann ausdrücklich als unverbindliche Orientierung („Den verbindlichen Preis nennen wir nach Prüfung.“), nie als Zusage (Briefing: keine Garantie aus einer Liste). KEINE Terminwahl, KEINE Zahlung, kein Zahlungsauftrag, keine Zustimmung zu AGB-Zahlungsbedingungen in diesem Schritt. Absenden legt einen Vorgang der Art „Anfrage“ an; Bestätigungsseite und Mail sagen klar: kostenlos, unverbindlich, wir prüfen und melden uns mit Preis und Terminmöglichkeit.
2. **Prüfung durch das Team** (Admin, Vorgang): neue Gruppe „Terminbuchung freigeben“ (nur bei Autoschlüssel-Anfragen): verbindlicher Gesamtpreis (Cent, wie im Bestand), Anzahlung (Vorschlag aus den Einstellungen, 4990), Hinweis an den Kunden, optional „frühestens ab“. Aktion wie bei der Foto-Freigabe: Status „Freigegeben“ bzw. Knopf → Mail mit persönlichem Link (Einmal-Schlüssel, nur Hash gespeichert, wie `access-token.ts`). „Nicht möglich“ mit Begründung bleibt möglich.
3. **Verbindliche Terminbuchung** (neue Seite, z. B. `/autoschluessel/termin-buchen/[id]?k=…`, noindex, kein Referrer): zeigt Fahrzeug, Leistung, verbindlichen Gesamtpreis, Anzahlung 49,90 €, Restbetrag und Terminort (Auftragsweg wie heute); Terminwahl mit den vorhandenen Bausteinen; die Zustimmungen exakt so, wie sie heute im Schritt „Anzahlung“ stehen (Wortlaut unverändert, G9); dann Zahlung über den vorhandenen Zahlungsweg. Erst jetzt entsteht die Zahlungspflicht. Reservierung des Zeitfensters wie heute (30 Minuten ohne Zahlung). Partnerweg: wie heute Gesamtbetrag vorab.
4. **Bestätigung**: Mail und Seite mit Termin, Ort, Leistung, Anzahlung, Restzahlung und Zahlart des Rests; Kalenderdatei wie im Bestand.
- Telefonischer Termin (Admin „Telefontermin“) bleibt unverändert.
- Anzahlung: `content/settings.json` `booking.depositCents` 4990 und `depositMinCents` so, dass 4990 zulässig ist (z. B. 4990); Admin-Einstellungen entsprechend. Keine weiteren Preise ändern.

## Weitere Punkte aus dem Briefing (soweit im Bestand fehlend)
- Baujahr als Feld (Pflicht oder „weiß ich nicht“), im Vorgang, in Mail und PDF.
- „Fahrzeug nicht gefunden“ bleibt der allgemeine Anfrageweg.
- Motorrad, Roller und Kleinstfahrzeuge, Seniorenmobile, Fahrradschlüssel: prüfen, dass keiner dieser Wege eine Zahlung auslöst; falls doch, gleiche Trennung.

## Regeln
- Alle Projektbefehle nur über `_werkstatt/ausbau/werkzeuge/sicher.sh --json|--pg -- …`. Keine `.env`. Nie committen. Next-Docs vor Next-Code lesen. Keine neue Laufzeitbibliothek. Farben unverändert.
- Keine echten Zahlungen oder Mails (G5): Zahlungsdienst und Mail nur mit den vorhandenen Attrappen/Testmodi.
- Tests, die den alten Ablauf (Anzahlung im Assistenten) festschreiben, auf den neuen Ablauf umstellen; Sicherheits- und Rechtsprüfungen (Nachweis, Zustimmungen, Token, Serverpreis) bleiben mindestens so streng.
- Doku: `docs/betrieb/admin-alltag.md` um „Autoschlüssel-Anfrage prüfen und Termin freigeben“ ergänzen.

## Abnahme (vom Baumeister selbst)
typecheck, lint, test:unit (`--json`), test:db (`--pg`), build (`--json`) grün; Rückmeldung mit Dateien, Migration, Entscheidungen, Zählungen, offenen Punkten.
