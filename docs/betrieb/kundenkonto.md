# Kundenkonto: „Mein Konto“ im Betrieb

Kunden sehen unter `/konto` alle Vorgänge zu ihrer E-Mail-Adresse. Sie melden sich mit einem Link aus einer E-Mail an, ein Passwort gibt es nicht. Das Konto ist freiwillig: Bestellen ohne Konto, der persönliche Link in jeder Mail und die Statusabfrage bleiben, wie sie sind.

Warum es so gebaut ist, steht im Konzept `_werkstatt/meeting-2026-12-21/KUNDEN-LOGIN-KONZEPT.md`.

## Einschalten und abschalten

Das Konto erscheint von selbst, sobald beides eingerichtet ist:

- die Datenbank (`DATABASE_URL`)
- der Mailversand (`MAIL_PROVIDER`, `MAIL_API_KEY`, `MAIL_FROM_ADDRESS`), siehe [Mail einrichten](mail-einrichten.md)

Fehlt etwas, zeigt `/konto` eine Meldung mit Telefon, Kontakt und Statusabfrage. „Mein Konto“ steht dann nicht in Menü, Fuß, Statusseite und Bestätigungsseite.

Abschalten: in Vercel die Umgebungsvariable `SM24_KUNDENKONTO` auf `aus` setzen und **neu deployen**. Menü, Fuß und Rechtstexte lesen den Wert beim Bauen der Seite. Wieder einschalten: Variable löschen und neu deployen. Links in Mails und die Statusabfrage laufen in jedem Fall weiter.

Ohne zuverlässige Zustellung kann sich niemand anmelden. Prüfen Sie zuerst den Mailversand, wenn Kunden sagen, dass kein Link kommt.

## So läuft die Anmeldung

1. Der Kunde gibt auf `/konto` seine E-Mail-Adresse ein. Die Antwort ist immer gleich, auch wenn es zu der Adresse nichts gibt.
2. Gibt es Vorgänge oder schon ein Konto, bekommt er eine Mail „Mein Konto · Ihr Link zum Anmelden“. Sonst geht keine Mail raus.
3. Der Link gilt 15 Minuten und nur einmal. Erst der Knopf „Jetzt anmelden“ verbraucht ihn. Ein neuer Link ersetzt den alten.
4. Danach bleibt der Kunde 14 Tage angemeldet.

Grenzen gegen Missbrauch: 5 Links je Stunde und Adresse, 10 Anforderungen in 15 Minuten je Anschluss, 20 Einlöseversuche in 15 Minuten je Anschluss.

Der Kunde sieht: Nummer, Art, Stand, Termin, Zahlung, Sendung und die Zusammenfassung seines Vorgangs. Er sieht nie: hochgeladene Dateien, Notizen, Verlauf, Vermittlung, Auszahlung oder das Mail-Protokoll.

## Im Admin

| Ort | Wofür |
|---|---|
| **Aufträge → Kundenkonten** | Adresse, letzte Anmeldung, Sperre. Ein Konto entsteht erst mit der ersten Anmeldung. |
| **Verwaltung → Anmeldelinks** | Wurde ein Link gesendet, und wann läuft er ab? Den Link selbst kann niemand sehen. |
| **Verwaltung → Anmeldungen im Kundenkonto** | Offene Anmeldungen. Eintrag löschen beendet genau diese Anmeldung. |

**Konto sperren:** Kundenkonto öffnen, „Gesperrt“ anhaken, Grund eintragen, speichern. Alle Anmeldungen enden sofort, neue Links gehen nicht mehr raus. Persönliche Links und Statusabfrage bleiben.

**Konto löschen:** macht der Kunde selbst unter „Mein Konto“, oder der Inhaber im Admin. Weg sind Konto, Links und Anmeldungen. Bestellungen, Termine und Anfragen bleiben.

## Fälle aus dem Alltag

- **„Ich bekomme keinen Link.“** Spam-Ordner prüfen lassen. Dann unter **Anmeldelinks** nach der Adresse suchen. Steht dort nichts, gibt es zu dieser Adresse keinen Vorgang, das Konto ist gesperrt oder die Grenze ist erreicht. Steht unter „Versand“ „fehlgeschlagen“, liegt es am Mailversand.
- **„Mein Vorgang fehlt.“** Der Vorgang hat eine andere E-Mail-Adresse. Der Kunde meldet sich mit dieser an oder nutzt die Statusabfrage. Die Adresse am Vorgang ist im Admin heute nur lesbar.
- **Gemeinsames Postfach** (etwa `info@` einer Firma): Alle mit Zugriff auf das Postfach sehen dieselben Vorgänge.
- **Gerät verloren:** Der Kunde wählt „Auf allen Geräten abmelden“. Kommt er nicht mehr hinein, hilft die Sperre.

## Was jede Nacht passiert

Der tägliche Lauf (`/api/cron/taeglich`) löscht abgelaufene Links und Anmeldungen. Konten ohne Anmeldung löscht er nach 12 Monaten. 30 Tage vorher geht einmal eine Erinnerung an den Kunden, je Lauf höchstens 25, der Rest folgt am nächsten Tag. Gesperrte Konten bekommen keine Erinnerung; mit ihrer Löschung endet auch die Sperre. Ist ein Teil gescheitert, zeigt Vercel den Lauf als fehlgeschlagen, und der nächste Lauf versucht es erneut.

## Für Entwickler

- Fristen und Texte der Rückmeldungen: `src/lib/konto/regeln.ts`. Grenzen: `src/lib/server/rate-limit.ts`.
- Datenbankzugriffe: `src/lib/server/konto.ts`. Aktionen aus dem Browser: `src/lib/actions/konto.ts`.
- Was Kunden sehen: `src/lib/server/kunden-ansicht.ts`, abgesichert durch `kunden-ansicht.test.ts`.
- Migration: `src/migrations/*_kundenkonto.ts`. Sie ist wiederholbar und füllt die Vergleichsadresse der vorhandenen Vorgänge.
- Lokal ohne HTTPS heißt das Cookie `sm24-kunde-lokal`, weil der Browser `__Host-sm24-kunde` dort nicht annimmt. Auf Vercel gilt immer die strenge Fassung.
