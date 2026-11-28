# Bericht B28-DEPLOY · Livegang-Probe (Teil 1, Stand 1502335)

Stand: 2026-11-28 · Sitzung 5e517e4d · Plan: `B28-PLAN.md` Nr. 7.

## Build wie beim ersten echten Deploy (leere Datenbank)
- Kopie von 1502335 unter `/home/user/sm24-probe`, frische Datenbank `sm24_frisch_1` auf dem lokalen Postgres (Port 5433), `sicher.sh --pg`, `npm run build` mit erfundenem Erstzugang (`pruefer@example.test`).
- **Migrationen:** alle von Null an, auch `20261128_172432_b28_shop_varianten`, `20261128_182710_b28_auto_terminfreigabe` und `20261128_193139_b28_zylindersysteme`.
- **Seed:**
  - Mengen: 13 Kategorien, 21 Rubriken, 2914 Fahrzeugreihen, 24 Preisregeln, 3 Hersteller.
  - Globals: Einstellungen, Zylinderkatalog und Zylindersysteme.
- **Ergebnis des Builds:** erster Backend-Zugang angelegt; Livegang-Prüfung „keine Platzhalter und keine veröffentlichten Beispiele“; `next build` 198/198.

## Laufender Server auf dieser Datenbank
- **Startseite:** alle 15 Hub-Ziele vorhanden (mit „Onlineshop“ → `/shop`).
- **Admin** (Anmeldung mit dem Erstzugang):
  - Menü vollständig, mit „Zylindersysteme (PZ 88, Magtec)“.
  - Das Formular der Zylindersysteme zeigt Startwerte und Hilfetexte; Bildschirmfoto nur im Arbeitsordner der Sitzung.
  - Einstellungen › Termine › Anzahlung 49,90 €, Minimum 49,90 €, Maximum 80 €.
  - Die Liste der Vorgänge öffnet sich.
  - Keine Seitenfehler.
- **Crons:** `/api/cron/taeglich` und `/api/cron/zahlungen` antworten ohne Geheimnis mit 401, mit Geheimnis mit 200 und Zählern. Der Zahlungsabgleich wird ohne Zahlungsdienst übersprungen.
- **Zahlungs-Webhook** `/api/zahlung/stripe`: ohne eingerichteten Zahlungsdienst 503.

## Anleitung
- `docs/LIVEGANG.md` Abschnitt 6 ergänzt:
  - Abnahmeschritte für die kostenlose Autoschlüssel-Anfrage mit Freigabe und Buchung, für den Shop mit Varianten, PZ 88, Magtec (Anfrage bis zur Freigabe) und die Projektanfragen.
  - Prüfung der Anzahlung 49,90 € und der Zylindersysteme in den Einstellungen.

## Noch offen in B28-DEPLOY
- Dieselbe Probe nach der Zusammenführung von B28-OBJEKT-02 wiederholen.
- Schalter `scripts/schaufenster.json` auf `"aktiv": false`. Erst wenn der Nutzer den Livegang anweist und die Datenbank in Vercel gesetzt ist (Anleitung, Abschnitt „Schaufenster“).
- Was nur mit echten Konten geht (Stripe-Testkarte, Mails, Dateiablage), deckt der Chrome-Prompt ab.

## Teil 2 (Endstand 2851c6c, 28.11. gegen 21:20 MEZ)
- **Build mit neuer, leerer Datenbank** `sm24_frisch_2`: alle Migrationen, Seed (13 Kategorien, 21 Rubriken, Global Zylindersysteme), erster Zugang, Livegang-Prüfung ohne Befund, `next build` 206/206.
- **Browser** (iPhone 13 und Desktop 1366 px): 15 Seiten, je 200, ohne Konsolenfehler und ohne seitliches Überlaufen.
  - Seiten: Startseite, `/shop`, `/elektronische-zutrittsloesungen`, die vier Objektseiten, Konfigurator mit `?objekt=hotel`, `/schliessanlagen`, `/schliessanlagen/konfigurator`, `/abus-magtec`, `/abus-magtec/gleichschliessend`, `/bks-pz-88`, `/autoschluessel/anfrage`, `/artikel`.
- **Startseite:** 15 Kacheln, „Onlineshop“ an Platz 7.
- **Nachzug B28-AUTO-01C** (f430755): Die Startseite und `/autoschluessel` zeigten neben der kostenlosen Anfrage „Anzahlung 49,90 €“; jetzt heißt es „Anzahlung bei Buchung“.
- **Ergebnis:** Der Code ist „Deploy Ready“, soweit er ohne Konten prüfbar ist. Offen sind nur Schritte, die Konten oder Freigaben brauchen: Dienste nach `docs/LIVEGANG.md` (Chrome-Prompt), Schaufenster-Schalter aus nach dem ersten grünen Deploy, Livegang auf Anweisung des Nutzers, Freigaben der Inhaberin.
