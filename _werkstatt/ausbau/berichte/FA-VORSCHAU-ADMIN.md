# FA-VORSCHAU-ADMIN · Vorschau mit Verwaltung (Schaufenster mit Datenbank)

Stand 29.11.2026, gegen 13:50 MEZ · Worktree `/home/user/sm24-magtec`, Branch `fa-verwaltungsvorschau` auf 3af3787 · kein Commit, nichts an Vercel geändert, keine echten Mails oder Zahlungen.

Wunsch des Nutzers: „Mach, dass man sich einloggen kann und alles sichtbar ist, auch wenn nur Design.“ Jetzt gilt in der Produktion auf Vercel mit Datenbank und eingeschaltetem Schaufenster-Schalter die neue Betriebsart **Vorschau mit Verwaltung**:
- Das Backend ist voll nutzbar.
- Kundenwege bleiben aus, wie im Schaufenster.
- Suchmaschinen bleiben gesperrt.
- Die Prüfhinweise auf den Rechtsseiten bleiben sichtbar.

## GEÄNDERTE DATEIEN

Neu:
- `src/payload/hooks/dateiablage.ts`: `hochladenMoeglich()`, Hook `dateiablagePruefen` (beforeOperation) und `MELDUNG_OHNE_DATEIABLAGE`.
- `src/payload/hooks/dateiablage.test.ts` (4 Tests).
- `src/lib/actions/kundenbestaetigung.test.ts` (2 Tests).

Geändert, Code:
- `src/lib/umgebung.ts`: neue Funktionen
  - `schaufensterSchalter()`
  - `istVorschauMitVerwaltung()`
  - `istSichtpruefung()`
  - `kundenvorgaengeAnnehmen()`

  `pruefhinweiseZeigen()` und `indexierungErlaubt()` fragen jetzt `istSichtpruefung()`. `istSchaufenster()` und `speichernMoeglich()` verhalten sich wie bisher.
- `next.config.ts`: liest `scripts/schaufenster.json` beim Build und setzt den Wert über `env` als `SM24_SCHAUFENSTER_DATEI` ('1'/'0') in den Server-Code ein. Für `headers()` setzt die Datei denselben Wert in `process.env`.
- `scripts/build.mjs`:
  - neue Funktion `betriebsart()`
  - neuer Hinweis `VORSCHAU_VERWALTUNG_HINWEIS`
  - `pruefeUmgebung` kennt die Vorschau mit Verwaltung. Die alte Warnung „Schalter wirkt nicht mehr“ ist entfallen.
  - Der letzte Satz von `SCHAUFENSTER_HINWEIS` verweist jetzt auf die Vorschau.
- `scripts/schaufenster.json`: nur der Text unter `ende`. `aktiv` bleibt `true`.
- Kundenwege:
  - `src/lib/server/create-record.ts` fragt `kundenvorgaengeAnnehmen()` statt `speichernMoeglich()`.
  - `src/app/(site)/api/kunden-upload/route.ts`: dieselbe Umstellung.
  - `src/lib/actions/widerruf.ts`: `mitDatenbank() && kundenvorgaengeAnnehmen()`.
  - `src/lib/actions/zahlung.ts`, `src/lib/actions/kundenbestaetigung.ts` und `src/lib/einsenden/aktion.ts` lehnen in der Vorschau mit `OHNE_SPEICHER` ab.
- `src/lib/server/ohne-speicher.ts`: nur der Kommentar.
- `src/payload/collections/Medien.ts`, `InterneDateien.ts`, `Kundendateien.ts`: `hooks.beforeOperation: [dateiablagePruefen]`.

Geändert, Doku:
- `docs/LIVEGANG.md`:
  - neuer Abschnitt „Vorschau mit Verwaltung: Backend ansehen vor dem Livegang“
  - im Schaufenster-Abschnitt: Text zum Ende des Schaufensters und zur Indexierung angepasst
  - in Abschnitt 6.1: vor der Abnahme den Schalter ausschalten
- `README.md`: Absatz zum Build ergänzt.

Geändert, Tests:
- `scripts/build.test.ts`: ein bestehender Test angepasst (siehe PRÜFUNG), 5 neue Tests.
- `src/lib/umgebung.test.ts`: 6 neue Tests und 3 neue Fälle in der Indexierungs-Tabelle. Die Liste der geleerten Variablen ist um `SM24_SCHAUFENSTER` und `SM24_SCHAUFENSTER_DATEI` ergänzt.
- Je ein neuer Fall in:
  - `src/lib/server/create-record.test.ts` (dazu dieselben zwei Variablen in der Leerliste und `createPayment` als prüfbarer Mock)
  - `src/app/(site)/api/kunden-upload/route.test.ts`
  - `src/lib/actions/widerruf.test.ts`
  - `src/lib/actions/zahlung.test.ts`
  - `src/lib/einsenden/aktion.test.ts`
  - `src/app/robots.test.ts`
  - `src/lib/data/medien.db.test.ts`
- `src/app/kopfzeilen.test.ts`: 2 neue Tests. Ein `beforeEach` stellt die Variablen zurück, die `next.config.ts` setzt.
- `src/test/setup-umgebung.ts`: `SM24_SCHAUFENSTER` und `SM24_SCHAUFENSTER_DATEI` kommen in Tests nie aus der Shell.

Nicht angefasst:
- Preise, Rechtstexte, Firmendaten, Fristen
- Zahl- und Einwilligungsverhalten im vollen Betrieb
- Migrationen, Seed, `payload-types.ts`, `importMap.js`
- der next-dev-Block in `AGENTS.md`

## WAS UND WARUM

1. **Moduswahl.** Es gibt vier Betriebsarten:

   | Umgebung | Betriebsart |
   |---|---|
   | nicht Produktion | außerhalb der Produktion |
   | Produktion ohne Datenbank, Schalter an | Schaufenster (unverändert) |
   | Produktion mit Datenbank, Schalter an | Vorschau mit Verwaltung |
   | Produktion ohne Schalter | voller Betrieb (unverändert) |

   Build (`betriebsart()` in `build.mjs`) und Laufzeit (`istVorschauMitVerwaltung()` in `umgebung.ts`) wenden dieselbe Regel an. `SM24_SCHAUFENSTER=1/0` geht der Datei vor.

2. **Schalter zur Laufzeit.** Geprüft: `scripts/schaufenster.json` liegt nicht im Server-Bundle. Ein statischer JSON-Import in `umgebung.ts` hätte ihn gebündelt. Er hätte aber in allen Tests den Dateiwert erzwungen: Jeder Test „Produktion mit Datenbank“ wäre dann zur Vorschau geworden. Gewählter Weg:
   - `next.config.ts` liest die Datei beim Build. `env: { SM24_SCHAUFENSTER_DATEI }` lässt Next den Ausdruck wörtlich ersetzen, für Client und Server (`next/dist/build/define-env.js`, `getNextConfigEnv`).
   - Nachgewiesen im Probe-Build: Im Server-Chunk von `umgebung.ts` steht der Ausdruck nicht mehr, Turbopack hat `"1"` eingesetzt und vereinfacht. Vercel-Funktionen lesen `next.config.ts` nie und brauchen die Datei deshalb nicht.
   - `SM24_SCHAUFENSTER` wird zur Laufzeit wörtlich gelesen und geht weiter vor.
   - In Tests ist `SM24_SCHAUFENSTER_DATEI` leer, der Schalter also aus: Die bisherigen Tests des vollen Betriebs gelten unverändert.

3. **Build-Prüfung in der Vorschau mit Verwaltung.**
   - Wie im vollen Betrieb:
     - Datenbank, `SM24_DATA=json` verboten
     - Verschlüsselung (CA oder `sslmode` in beiden Adressen)
     - `PAYLOAD_SECRET`
     - erster Zugang: `SM24_ADMIN_PFLICHT=1`, weil `VERCEL_ENV=production`
     - Livegang-Prüfung als Pflicht
   - Anbindungen bleiben Warnungen.
   - `NEXT_PUBLIC_SITE_URL` ist nur eine Warnung. Geprüft: `getSiteUrl()` nimmt auf Vercel ersatzweise `VERCEL_PROJECT_PRODUCTION_URL`. Davon hängen ab:
     - die Anmelde-Herkunft (`csrfHerkuenfte`, zusätzlich `VERCEL_URL`/`VERCEL_BRANCH_URL`)
     - Metadaten, Canonical und Sitemap: egal, alles steht auf noindex
     - Links in Mails und Stripe-Rücksprünge: entfallen, es wird nichts gemailt oder bezahlt
     - die Payload-`serverURL`: sie hängt ohnehin an `NEXT_PUBLIC_SERVER_URL` bzw. `VERCEL_PROJECT_PRODUCTION_URL`

     Im vollen Betrieb bleibt `NEXT_PUBLIC_SITE_URL` Pflicht. Ein Test hält das fest.
   - Das Build-Log beginnt mit `⚠ VORSCHAU MIT VERWALTUNG: …` und nennt das Ende: `"aktiv": false` bzw. `SM24_SCHAUFENSTER=0`, dann neu bauen.

4. **Kundenwege geprüft.** Jeder Weg, über den Kunden etwas speichern oder bezahlen:

   | Weg | Ergebnis in der Vorschau |
   |---|---|
   | `createRecord` (über `submitRecord`: Anfragen, Rückruf/Kontakt, Partnerbewerbung, Einsendung, Projekte; über `submitOrder`: Kasse; über `terminBuchen`: Terminbuchung) | Ablehnung mit `OHNE_SPEICHER` vor jedem Zugriff auf Einstellungen, Termine, Nummern oder Zahlung. Die Folgeschreibvorgänge in `records.ts` und `termin-buchung.ts` laufen nur nach `result.ok`. |
   | `/api/kunden-upload` | 503 mit `OHNE_SPEICHER_UPLOAD` |
   | Widerruf | Status „ohne-speicher“ mit der E-Mail-Adresse des Betriebs, nichts gespeichert, keine Mail |
   | „Jetzt bezahlen“ (`zahlungFortsetzen`), Ausführungsbestätigung, Sendungsnummer | `OHNE_SPEICHER`, nichts geändert, keine Zahlung |

   Diese drei Link-Wege prüfen bewusst `istVorschauMitVerwaltung()` statt `kundenvorgaengeAnnehmen()`. So bleibt das Schaufenster exakt wie heute: Dort antworten sie weiter „Link ungültig“, weil es keinen Vorgang gibt.

   Weitere Wege:
   - Die öffentliche Payload-REST-Schnittstelle: Keine Sammlung erlaubt Anlegen ohne Anmeldung (geprüft).
   - Nicht gesperrt sind die Rückmeldungen des Zahlungsdienstes (`/api/zahlung/rueckkehr`, `/api/zahlung/stripe`) und die Crons. In der Vorschau entsteht keine Zahlungssitzung, und ohne `CRON_SECRET` lehnen die Crons ab.

5. **Admin-Upload ohne Dateiablage (Punkt 3).** Geprüft:
   - Ohne `STORAGE_*` legt Payload Dateien unter `staticDir` ab.
   - In `generateFileData` ruft Payload `fs.mkdir(staticPath)` auf. Auf Vercel ist die Festplatte schreibgeschützt, das ergäbe nur einen allgemeinen Fehler.
   - Payload warnt beim Start selbst: „Collections with uploads enabled require a storage adapter when deploying to Vercel“.

   Lösung ohne Umbau: Der Hook `dateiablagePruefen` greift ohne Ablage und ohne beschreibbare Festplatte, also auf Vercel ohne `STORAGE_*`. Er wirft bei jedem Anlegen in einer Upload-Sammlung und bei jeder Änderung mit neuer Datei `APIError(…, 503)`; das ist öffentlich, der Text erscheint im Backend. Änderungen ohne Datei bleiben möglich.

   Die Meldung enthält absichtlich keinen Doppelpunkt. Das Backend zerlegt Meldungen nach einem Doppelpunkt an jedem Komma in Aufzählungspunkte (`@payloadcms/ui/dist/elements/Toasts/fieldErrors.js`). Bei der ersten Fassung im Browser so gesehen, danach umformuliert.

## PRÜFUNG UND ERGEBNIS

Prüfkette im Worktree, alles über `sicher.sh`:

| Prüfung | Ergebnis |
|---|---|
| Typprüfung (`tsc --noEmit`) | 0 Fehler |
| Lint (`eslint .`) | 0 Befunde |
| Unit-Tests | 5679 bestanden, 2 übersprungen (vorher 5651; +28) |
| DB-Tests (`SM24_TEST_PG_PORT=5437`) | 233 bestanden (vorher 232; +1: `medien.db.test.ts`, Upload auf Vercel ohne Ablage) |
| Build (`--json`) | 206/206 Seiten |

Angepasster bestehender Test, er hielt das alte Verhalten „Schalter wirkt mit Datenbank nicht“ fest:
- `scripts/build.test.ts`, Test „lockert nichts, sobald eine Datenbank gesetzt ist“.
- Erwartet hatte er:
  - die Warnung „Schaufenster-Schalter ist noch an“
  - bei Produktion mit Datenbank und Schalter einen Fehler für fehlendes `NEXT_PUBLIC_SITE_URL`
- Jetzt heißt er „mit Datenbank wird daraus die Vorschau mit Verwaltung, ohne die Pflichtprüfung der Datenbank zu lockern“ und prüft:
  - genau den Vorschau-Hinweis
  - dieselben Fehler wie im vollen Betrieb für Geheimnis, CA und `SM24_DATA=json`, auch über `POSTGRES_URL`
  - Pflicht-Zugang und Pflicht-Livegang-Prüfung im Plan

  Die Site-URL prüft ein neuer Test: in der Vorschau eine Warnung, im vollen Betrieb ein Fehler.

Sonst sind bestehende Tests nur ergänzt (Variablen in Leerlisten, ein `SM24_DATA`-Stub), keine Erwartung gelockert.

**Echte Probe (Vercel-Bedingungen):**
- Aufbau:
  - Kopie des Worktrees unter `/home/user/sm24-vorschau-probe`
  - Wegwerf-Datenbank `sm24_vorschau` auf Port 5433
  - `VERCEL=1 VERCEL_ENV=production`
  - `NEXT_PUBLIC_SITE_URL` leer, `VERCEL_PROJECT_PRODUCTION_URL=localhost:3100`
  - `NEXT_PUBLIC_SERVER_URL=http://localhost:3100`: lokal nötig, weil ohne sie `serverURL` auf `https://localhost:3100` zeigte
  - Dateiablage aus (`SM24_STORAGE=lokal` der Datenweiche)
  - Zugang `pruefung@beispiel.test`; Passwort und `PAYLOAD_SECRET` zufällig, nur in einer Umgebungsdatei (0600), nie ausgegeben
- Verschlüsselungsprüfung:
  - `sslmode=require` geht gegen das lokale Postgres nicht, dort war `ssl = off`.
  - Erfüllt ohne `DATABASE_CA_CERT` und ohne Änderung am Code:
    - Für die Probe eine eigene Wegwerf-CA und ein Serverzertifikat (SAN `IP:127.0.0.1`) erzeugt.
    - Auf 5433 vorübergehend `ALTER SYSTEM SET ssl = on` (dazu `ssl_cert_file`/`ssl_key_file`), dann `pg_reload_conf()`. Unverschlüsselte Verbindungen anderer Nutzer gingen weiter.
    - Beide Adressen mit `?sslmode=require`, dazu `NODE_EXTRA_CA_CERTS` auf die Wegwerf-CA.
    - `pg` 8.20 behandelt `require` als `verify-full`. Damit lief derselbe Weg wie mit dem öffentlichen Zertifikat einer Neon-Datenbank, inklusive Prüfung von Zertifikat und Host.
  - Nach der Probe: `ALTER SYSTEM RESET` für alle drei Werte, neu geladen (`show ssl` → off, `postgresql.auto.conf` wieder leer), Zertifikate gelöscht.
- Build 1 (leere Datenbank):
  - Hinweis „VORSCHAU MIT VERWALTUNG“ plus Warnungen zu Site-URL, Cron, Ablage, Mail und Zahlung
  - Migrationen und Seed liefen, „Zugang pruefung@beispiel.test angelegt“
  - Livegang-Prüfung: „keine Platzhalter und keine veröffentlichten Beispiele“
  - `next build` 206/206
- Build 2 (nach der Umformulierung der Meldung, gleiche Datenbank): Seed „bereits übernommen“, „Es gibt bereits 1 Zugang/Zugänge — nichts angelegt.“, 206/206.
- `next start -p 3100` mit Playwright (Chromium aus `/opt/pw-browsers`): 20/20 Prüfungen bestanden.
  - Anmeldung und Bereiche:
    - `/admin` leitet auf die Anmeldung, mit `X-Robots-Tag: noindex`.
    - Anmelden mit dem Prüfzugang gelingt; `/api/benutzer/me` nennt ihn.
    - Sichtbar, je HTTP 200 ohne Fehleransicht:
      - Shop › Artikel: leer, der Seed legt keine Produkte an (A-046)
      - Aufträge › Vorgänge: leer
      - Einstellungen: 51 Felder
      - Zylindersysteme: 81 Felder
      - Bildstellen
      - Inhalte › Seiten: 10 Zeilen auf der ersten Seite, 39 in der Datenbank
      - Medien
  - Upload im Backend (Medien › Neu, Testbild): HTTP 503, im Backend die Meldung als ein Satz (Bildschirmfoto `10-medien-upload-ohne-ablage.png`).
  - noindex: `/`, `/service-und-termin/kontakt`, `/rechtliches/impressum` und `/schluessel-nach-code` tragen noindex in Meta und Kopfzeile. `robots.txt` nennt keine Sitemap und sperrt nicht alles.
  - Das Impressum zeigt „Hinweis für die Redaktion“.
  - Kontaktformular über alle drei Schritte abgesendet: „Das Absenden ist auf dieser Website noch nicht freigeschaltet. Bitte rufen Sie uns an oder schreiben Sie uns eine E-Mail.“
  - Widerruf: „Online-Widerruf gerade nicht verfügbar“ mit der E-Mail-Adresse.
  - `POST /api/kunden-upload`: 503 „Dateien lassen sich auf dieser Website noch nicht hochladen …“.
  - Einziger Konsolenfehler: der erwartete 503 des Upload-Versuchs.
- Danach in der Datenbank:
  - 0 Vorgänge, 0 Widerrufe, 0 Kundendateien, 0 Medien
  - 1 Benutzer (der Prüfzugang)
  - 3 technische Zähler in `sm24_ratenbegrenzung` (siehe OFFENE FRAGEN)
- Aufgeräumt: Server beendet, `DROP DATABASE sm24_vorschau`, SSL zurückgesetzt, Kopie und Zertifikate gelöscht. Bildschirmfotos und Build-Logs liegen nur im Scratchpad der Sitzung, nicht im Repo.

## OFFENE FRAGEN

1. **Welche Datenbank für die Vorschau?**
   - Am einfachsten ist Neon über Vercel → Storage (kostenlos). Die Vercel-Doku bestätigt den Namen `DATABASE_URL`. Sie bestätigt auch, dass die Verbindung standardmäßig in Production, Preview und Development landet: Preview und Development müssen abgewählt werden. Dass die Neon-Adressen `sslmode=require` tragen, ist Erfahrungswissen und am echten Konto nicht geprüft. Fehlt es, bricht der Build mit „Datenbankverbindung wäre unverschlüsselt“ ab.
   - Der Livegang plant Supabase Pro (`docs/LIVEGANG.md`). Was die Inhaberin in einer Neon-Vorschau pflegt, müsste beim Wechsel übertragen werden, mit `pg_dump`/`pg_restore` oder von Hand. Wenn Supabase ohnehin kommt, lieber gleich Supabase mit `DATABASE_CA_CERT` (Abschnitt 2). Ohne CA lehnt `pg` das Supabase-Zertifikat ab.
   - Entscheidung beim Inhaber.
2. **Ratenbegrenzung schreibt auch in der Vorschau.** Sie zählt technische Zähler mit gehashtem Absenderschlüssel in die Datenbank, in der Probe 3 Zeilen; keine Kundendaten. Sie läuft vor der Ablehnung, wie im vollen Betrieb. Ohne `CRON_SECRET` räumt sie niemand täglich ab. Soll die Ablehnung vor der Zählung stehen? Das hieße, alle Aktionen umzustellen; hier bewusst nicht gemacht.
3. **Text der Fehlermeldung im Formular.** `AbsendeFehler` ergänzt unter der ehrlichen Meldung „Ihre Angaben bleiben erhalten. Versuchen Sie es noch einmal oder rufen Sie uns an“. Das ist im Schaufenster schon so und hier unverändert. „Noch einmal versuchen“ hilft in Schaufenster und Vorschau nicht. Wortlaut anpassen?
4. **Mails aus dem Backend.** Statuswechsel mit „Kunden informieren“ oder „Testmail an mich“ sind Verwaltung und bleiben möglich. Ohne `MAIL_*` geht nichts raus. Würde Resend schon während der Vorschau eingetragen, gingen solche vom Team ausgelösten Mails echt raus. Kundenvorgänge gibt es in der Vorschau aber nicht.
5. **Backend nur unter der Produktionsadresse.** Payload ruft seine Schnittstelle unter `serverURL` auf: `https://` + `VERCEL_PROJECT_PRODUCTION_URL`, oder `NEXT_PUBLIC_SERVER_URL`. Unter der Adresse eines einzelnen Deployments scheitert die Anmeldung, weil die CSP nur `connect-src 'self'` erlaubt. Das gilt schon für den vollen Betrieb und steht jetzt in der Doku. Ist in Vercel bereits `NEXT_PUBLIC_SERVER_URL=https://schluesselmacher24.de` gesetzt, ohne dass die Domain im Projekt hängt, funktioniert das Backend nicht. Bitte prüfen.

## FÜR MENSCHEN (Schritte in Vercel)

Voraussetzung: Dieser Stand ist auf `main` (Orchestrator). `scripts/schaufenster.json` bleibt `"aktiv": true`.

1. Vercel → Projekt `schluesselmacher24` → **Storage** → **Create Database** → **Neon** (Postgres), Tarif **Free**, Region **Frankfurt**.
   - Beim Verbinden mit dem Projekt nur **Production** anhaken, Preview und Development abwählen.
   - Kein Präfix eintragen.
   - Alternative: Supabase aus `docs/LIVEGANG.md` Abschnitt 2 mit `DATABASE_URL`, `DATABASE_URL_UNPOOLED` und `DATABASE_CA_CERT`.
2. **Settings → Environment Variables**, nur **Production**:
   - `PAYLOAD_SECRET`: 64 zufällige Zeichen (`openssl rand -hex 32`). Es bleibt auch für den Livegang.
   - `SEED_ADMIN_EMAIL`: Mailadresse der Inhaberin für das Backend.
   - `SEED_ADMIN_PASSWORD`: mindestens 12 Zeichen.
   - `NEXT_PUBLIC_SITE_URL` und `NEXT_PUBLIC_SERVER_URL` leer lassen bzw. entfernen, solange die Domain nicht im Projekt eingetragen ist.
   - `SM24_SCHAUFENSTER` nicht auf `0` setzen.
   - `PAYMENT_*`, `MAIL_*` und `CRON_SECRET` sind nicht nötig. `STORAGE_*` nur, wenn schon Bilder hochgeladen werden sollen.
3. **Deployments** → neuestes Production-Deployment → **Redeploy**. Im Build-Log muss zuerst `⚠ VORSCHAU MIT VERWALTUNG` stehen, dann:
   - Migrationen
   - Seed
   - „Zugang … angelegt“
   - Livegang-Prüfung
   - `next build`
4. `https://<Produktionsadresse>/admin` öffnen: die Adresse aus Settings → Domains, ohne eigene Domain `<projekt>.vercel.app`, nicht die Adresse eines einzelnen Deployments.
   - Mit `SEED_ADMIN_EMAIL` und `SEED_ADMIN_PASSWORD` anmelden.
   - Passwort sofort ändern und gut notieren; ohne Mail kommt „Passwort vergessen“ nicht an.
   - Danach `SEED_ADMIN_PASSWORD` in Vercel löschen.
5. Ansehen und bearbeiten, zum Beispiel Shop › Artikel und Zylindersysteme, Aufträge › Vorgänge, Inhalte, Bildstellen, Einstellungen. Kunden können in dieser Zeit nichts bestellen, anfragen, buchen, hochladen oder bezahlen.
6. Für den Livegang:
   - Abschnitte 2 bis 5 in `docs/LIVEGANG.md` vervollständigen.
   - Dann `scripts/schaufenster.json` auf `"aktiv": false` stellen (Commit auf `main`) oder in Vercel `SM24_SCHAUFENSTER=0` setzen.
   - Neu deployen. Ab dann gilt die volle Pflichtprüfung, mit `NEXT_PUBLIC_SITE_URL` als Pflicht.

## Nachtrag 05.12.2026: Erster Build mit Neon, Dauer und Domainrichtung

**Messung der Dauer.** Die Vercel-Builds laufen vermutlich nicht in Frankfurt, die Neon-Datenbank schon. Deshalb wurde lokal über einen TCP-Proxy mit 45 ms je Richtung gemessen (90 ms Umlaufzeit, etwa Washington–Frankfurt), auf einer frischen Datenbank mit dem Stand von `main` (a5127f8, Code unverändert bis 71bec32):

| Schritt | Dauer |
|---|---|
| Migrationen (frisch) | 36 s |
| Seed (frisch), davon Fahrzeugreihen 2.914 einzeln angelegt | 1.293 s (≈ 21,5 min), davon ≈ 18,8 min |
| Rest des Builds auf der geseedeten Datenbank: Migrationen und Seed als Abgleich, Zugang, Livegang-Prüfung, `next build` (206 Seiten) | 146 s |

Der erste Build braucht damit etwa 25 Minuten plus die Installation bei Vercel. Das liegt unter der Grenze von 45 Minuten, und alle späteren Builds sind schnell.

Die Produktionsprüfung „Datenbankverbindung wäre unverschlüsselt“ greift lokal, weil die Testdatenbank kein SSL hat. Gemessen wurde deshalb ohne Produktionsmodus, mit denselben Schritten. Die URLs von Neon enthalten `sslmode=require` und bestehen die Prüfung.

**Abbruch wegen Zeitüberschreitung.** Nach einem Abbruch macht der Seed beim nächsten Redeploy weiter. Für die Fahrzeugreihen gibt es keinen Eintrag im Schnappschuss `content/startwerte/2026-10-25/`. Bei einem Wiederanlauf gelten deshalb nur die schon vorhandenen Reihen als bekannt, die fehlenden werden angelegt (`bekannteSchluessel` in `src/payload/seed.ts`).

**Domainrichtung.** `schluesselmacher24.de` leitet per 308 auf `www` um. `VERCEL_PROJECT_PRODUCTION_URL` ist laut Vercel die kürzeste eigene Domain, also die Adresse ohne `www`. Das Canonical der Live-Seite zeigt ebenfalls `https://schluesselmacher24.de`.

Geprüft im Quelltext von Payload 3.92.1:
- Anmeldung und Token-Erneuerung rufen relative Adressen auf (`LoginForm`, `providers/Auth`). Die Anmeldung unter `www` geht also.
- Endgültig löschen, Wiederherstellen und „Veröffentlichung zurücknehmen“ nutzen `formatAdminURL` mit `serverURL` und damit die Adresse ohne `www`. Daran scheitern sie unter `www` wegen `connect-src 'self'`.

Abhilfe ohne Codeänderung: die Domainrichtung festlegen, wie in `docs/LIVEGANG.md` (Vorschau mit Verwaltung, Schritt 4) und im Chrome-Prompt A1 beschrieben.
