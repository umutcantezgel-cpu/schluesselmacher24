# Livegang SCHLÜSSELMACHER24

Der Code ist fertig: Zahlung (Stripe), E-Mails (Resend), Datenbank und Dateiablage (Supabase), Hosting (Vercel), Rechtsseiten, Widerrufsbutton, Löschfristen und täglicher Zahlungsabgleich per Cron. Was bleibt, sind Konten anlegen, Werte eintragen und einmal durchklicken. Diese Anleitung führt in der richtigen Reihenfolge durch.

Alle Variablen mit Erklärung stehen in `.env.example`. Auf Vercel gehören sie **nur in den Scope „Production“**. Vorschau-Deployments bauen ohne Datenbank, Zahlung und Mails und können so nichts kaputt machen.

## Schaufenster: Stand vor dem Livegang

Solange die Konten nicht eingerichtet sind, läuft die Produktion bei Vercel als **Schaufenster**. Der Schalter `scripts/schaufenster.json` (`"aktiv": true`) erlaubt dafür einen Produktions-Build ohne Datenbank. Die Seite zeigt Gestaltung und Inhalte aus `content/*.json`, damit sie sich ansehen und abnehmen lässt. Ohne den Schalter bricht ein Produktions-Build ohne Datenbank ab.

Im Schaufenster gilt:

- Bestellungen, Anfragen, Terminbuchungen und Uploads werden abgelehnt. Es wird nichts gespeichert, keine E-Mail verschickt und keine Zahlung gestartet. Formulare melden nach dem Absenden: „Das Absenden ist auf dieser Website noch nicht freigeschaltet. Bitte rufen Sie uns an oder schreiben Sie uns eine E-Mail.“ Upload-Felder melden entsprechend, dass sich Dateien noch nicht hochladen lassen.
- Der Widerruf verweist auf die E-Mail-Adresse des Betriebs.
- Das Backend (`/admin`) ist nicht nutzbar und zeigt eine Fehlerseite. Die täglichen Crons tun nichts (503 ohne `CRON_SECRET` oder ohne Datenbank, der Zahlungsabgleich wird übersprungen).
- Suchmaschinen nehmen nichts auf: Jede Seite trägt noindex (als Angabe in der Seite und als Kopfzeile `X-Robots-Tag`), wie bei Vorschauen. `robots.txt` sperrt die Seite dabei nicht, sonst könnten Suchmaschinen das noindex gar nicht lesen.
- Die Rechtsseiten zeigen den Kasten „Hinweis für die Redaktion“: Die Texte sind Entwürfe.
- Erreichbar ist das Schaufenster unter der Vercel-Adresse des Projekts (`<projekt>.vercel.app`). Die Domain zeigt es erst, wenn sie im Projekt eingetragen ist (Schritt 5.3).

**Wann die Seite in Suchmaschinen erscheinen darf.** Das entscheidet eine Stelle (`indexierungErlaubt()` in `src/lib/umgebung.ts`), und zwar beim Build:

- Produktion bei Vercel mit Datenbank und ohne Schaufenster-Schalter (voller Betrieb): ja, aber nur unter `schluesselmacher24.de` und `www.schluesselmacher24.de`. Die Vercel-Adresse (`*.vercel.app`) und jede andere Adresse liefern weiter die Kopfzeile `X-Robots-Tag: noindex`.
- Vorschau, Schaufenster und Vorschau mit Verwaltung (siehe unten): nein.
- Eigener Server außerhalb von Vercel: nur mit `SM24_INDEXIERUNG=an`.
- `SM24_INDEXIERUNG=aus` ist die Notbremse: Dann wird nichts aufgenommen, auch nicht die Produktion.

Der Wert muss beim Build gesetzt sein; jede Änderung braucht ein neues Deployment. Im Normalfall bleibt die Variable in Vercel leer.

Sobald in Vercel (Scope Production) eine Datenbank gesetzt ist und der Schalter an bleibt, wird aus dem Schaufenster die **Vorschau mit Verwaltung** (nächster Abschnitt): Das Backend ist nutzbar, Kunden gegenüber bleibt alles aus. Den vollen Betrieb gibt es erst, wenn der Schalter aus ist: in `scripts/schaufenster.json` `"aktiv": false` eintragen oder in Vercel `SM24_SCHAUFENSTER=0` setzen (`=1` schaltet ihn ohne die Datei ein; die Variable geht der Datei vor). Mit ausgeschaltetem Schalter gilt die volle Pflichtprüfung, und eine Produktion ohne Datenbank-Variablen bricht ab, statt still ins Schaufenster zurückzufallen. Schalter und Variable wirken beim Build: Das laufende Deployment bleibt, wie es ist, bis ein neues ausgeliefert wird.

## Vorschau mit Verwaltung: Backend ansehen vor dem Livegang

Für die Zeit, in der der Inhaber sich im Backend anmelden und alle Bereiche mit den Inhalten ansehen will, bevor Zahlung, Mail und Dateiablage eingerichtet sind und bevor echte Bestellungen angenommen werden.

**Wann sie gilt:** Produktion bei Vercel, Datenbank gesetzt **und** Schaufenster-Schalter an (`scripts/schaufenster.json` mit `"aktiv": true`, so wie jetzt, oder `SM24_SCHAUFENSTER=1` in Vercel). Ohne Datenbank bleibt es beim Schaufenster, ohne Schalter gilt der volle Betrieb.

**Einrichten in Vercel (Projekt `schluesselmacher24`, alle Variablen nur im Scope Production):**

1. **Datenbank:** Am schnellsten über **Storage → Create Database → Neon** (Postgres, kostenloser Tarif, Region Frankfurt). Beim Verbinden mit dem Projekt nur die Umgebung **Production** anhaken, nicht Preview und nicht Development, und kein eigenes Präfix eintragen. Neon setzt die Verbindungen selbst: `DATABASE_URL` bzw. `POSTGRES_URL` (gepoolt) und `DATABASE_URL_UNPOOLED` bzw. `POSTGRES_URL_NON_POOLING` (direkt, für die Migrationen). Beide enthalten `sslmode=require` und sind damit verschlüsselt, `DATABASE_CA_CERT` braucht es dann nicht.
   Alternative: die Supabase-Datenbank aus Abschnitt 2 mit `DATABASE_URL`, `DATABASE_URL_UNPOOLED` und `DATABASE_CA_CERT`. Ohne `DATABASE_CA_CERT` lehnt `pg` das Zertifikat von Supabase ab.
2. **`PAYLOAD_SECRET`:** mindestens 32 zufällige Zeichen, z. B. `openssl rand -hex 32`. Es bleibt auch für den Livegang dasselbe.
3. **`SEED_ADMIN_EMAIL`** und **`SEED_ADMIN_PASSWORD`** (mindestens 12 Zeichen): Daraus legt der erste Build den Zugang des Inhabers an. Ohne sie bricht der Build ab, solange es noch keinen Zugang gibt.
4. **`NEXT_PUBLIC_SITE_URL`** und **`NEXT_PUBLIC_SERVER_URL`** leer lassen. Die Seite nimmt dann die Produktionsadresse von Vercel (`VERCEL_PROJECT_PRODUCTION_URL`): ohne eigene Domain `<projekt>.vercel.app`, mit eigenen Domains die kürzeste, hier also `schluesselmacher24.de`. Der Build warnt nur. Im vollen Betrieb ist `NEXT_PUBLIC_SITE_URL` Pflicht.
   **Domainrichtung:** Leitet `schluesselmacher24.de` auf `www.schluesselmacher24.de` um (Stand 05.12.2026), zeigen Canonical und Backend auf eine Adresse, die nur umleitet. Die Anmeldung geht trotzdem (Payload ruft sie relativ auf), aber einzelne Aktionen im Backend (endgültig löschen, wiederherstellen, Veröffentlichung zurücknehmen) rufen die feste Adresse auf und scheitern an der Content-Security-Policy (`connect-src 'self'`). Deshalb vorher die Richtung festlegen: entweder wie in Schritt 5.3 `schluesselmacher24.de` als Hauptadresse und `www` leitet darauf um (empfohlen), oder bei `www` bleiben und `NEXT_PUBLIC_SERVER_URL=https://www.schluesselmacher24.de` setzen.
5. Nicht nötig: `PAYMENT_*`, `MAIL_*` und `CRON_SECRET`. Der Build nennt sie als Warnung. `STORAGE_*` (Abschnitt 2) nur, wenn im Backend schon Bilder hochgeladen werden sollen.
6. **Deployments →** neuestes Production-Deployment **→ Redeploy**. Im Build-Log steht zuerst `⚠ VORSCHAU MIT VERWALTUNG: …`, danach laufen Migrationen, Seed (Inhalte aus `content/*.json`), die Anlage des Zugangs („Zugang … angelegt“), die Livegang-Prüfung und `next build`. Bricht die Livegang-Prüfung ab, stehen die Fundstellen im Log (wie in Abschnitt 6).
7. `https://<Produktionsadresse>/admin` öffnen und mit `SEED_ADMIN_EMAIL` und `SEED_ADMIN_PASSWORD` anmelden. Die Produktionsadresse steht in Vercel unter **Settings → Domains**, ohne eigene Domain ist es `<projekt>.vercel.app`. Nicht die Adresse eines einzelnen Deployments nehmen (`…-<kennung>.vercel.app`): Dort steht oft der Deployment-Schutz von Vercel davor, und ältere Deployments fehlen in der CSRF-Liste, sodass die Anmeldung nicht hält. Nach der ersten Anmeldung das Passwort ändern (oben rechts **Konto**) und es gut notieren. Ohne Mail-Anbindung kommt „Passwort vergessen“ nicht an. `SEED_ADMIN_PASSWORD` danach in Vercel löschen.

**Was dann geht:**

- Anmelden und jeden Bereich ansehen und bearbeiten, zum Beispiel Shop › Artikel und Zylindersysteme, Aufträge › Vorgänge (leer), Inhalte › Seiten, Ratgeber und Bildstellen, Verwaltung › Einstellungen. Die Seite liest ihre Inhalte jetzt aus der Datenbank, Änderungen sind dort sofort zu sehen.
- Ab jetzt gilt der Stand im Backend. Änderungen an `content/*.json` wirken nicht mehr.

**Was nicht geht (wie im Schaufenster):**

- Bestellungen, Anfragen, Rückrufwünsche, Partnerbewerbungen, Terminbuchungen, Widerrufe, Uploads und „Jetzt bezahlen“ werden mit derselben ehrlichen Meldung abgelehnt. Es wird kein Vorgang angelegt, keine E-Mail verschickt und keine Zahlung gestartet.
- Bilder und Dateien im Backend hochladen geht nur mit Dateiablage (`STORAGE_*`, Abschnitt 2). Ohne sie meldet das Backend „Hochladen ist hier noch nicht möglich. Für Dateien ist noch keine Dateiablage eingerichtet …“. Alles andere lässt sich trotzdem speichern.
- Suchmaschinen: Jede Seite trägt noindex. Die Rechtsseiten zeigen den Kasten „Hinweis für die Redaktion“.
- Die täglichen Crons tun ohne `CRON_SECRET` nichts.

**Ende der Vorschau:** Abschnitte 2 bis 5 vervollständigen (Zahlung, Mail, Dateiablage, `NEXT_PUBLIC_SITE_URL`, `CRON_SECRET`, Domain), dann in `scripts/schaufenster.json` `"aktiv": false` eintragen (Commit auf `main`) oder in Vercel `SM24_SCHAUFENSTER=0` setzen und neu deployen. Ab diesem Build gilt der volle Betrieb mit voller Pflichtprüfung: Die Seite nimmt Bestellungen an, und unter der Domain dürfen Suchmaschinen sie aufnehmen. Bleibt es bei derselben Datenbank, bleibt alles erhalten, was im Backend gepflegt wurde. Kommt für den Livegang eine andere Datenbank (etwa Supabase Pro statt der kostenlosen Neon-Datenbank), beginnt sie wieder mit dem Seed. Gepflegte Inhalte dann vorher übertragen (`pg_dump`/`pg_restore`, siehe [Wiederherstellung](#wiederherstellung)) oder von Hand nachtragen.

## Überblick

| Dienst | Wofür | Tarif |
|---|---|---|
| Domain-/Mailhoster | Domain `schluesselmacher24.de`, Postfach `info@schluesselmacher24.de` | vorhanden bzw. beim Hoster |
| Supabase (Region Frankfurt) | Postgres-Datenbank und privater Speicher für Fotos und Unterlagen | **Pro** (Free pausiert nach Inaktivität und hat keine Backups) |
| Vercel | Hosting, Region Frankfurt (`vercel.json`), tägliche Crons | **Pro** (laut Vercel-Bedingungen für gewerbliche Seiten vorgeschrieben) |
| Stripe | Online-Zahlung (Anzahlung Termin, Shop) | Gebühren je Zahlung |
| Resend | Versand der E-Mails | Free genügt für den Start (100 Mails/Tag), sonst Pro |

Reihenfolge: **1 Postfach → 2 Supabase → 3 Resend → 4 Stripe (Testmodus) → 5 Vercel → 6 Erster Deploy und Abnahme → 7 Stripe live**.

---

## 1. Postfach

`info@schluesselmacher24.de` als echtes Postfach einrichten, bei Zoho Mail (Schritt für Schritt mit SPF, DKIM und DMARC: `docs/betrieb/mail-einrichten.md`). Hier landen Antworten der Kunden und die Betriebsmails: neuer Vorgang, Zahlung eingegangen, Widerruf eingegangen.

## 2. Supabase: Datenbank und Dateiablage

1. Neues Projekt anlegen: Region **Frankfurt (eu-central-1)**, sicheres Datenbank-Passwort notieren. Tarif Pro.
2. **Connect** öffnen und die Verbindungen kopieren (Passwort einsetzen):
   - **Transaction pooler** (Port **6543**) → `DATABASE_URL`
   - **Session pooler** (Port **5432**, Host `…pooler.supabase.com`) → `DATABASE_URL_UNPOOLED`

   Nicht die „Direct connection“ (`db.<ref>.supabase.co`) nehmen, sie ist nur per IPv6 erreichbar und funktioniert aus Vercel nicht.
3. **Database → Settings → SSL Configuration → Download certificate**: Den Inhalt der Datei nach `DATABASE_CA_CERT` kopieren. Ohne Zertifikat bricht der Produktions-Build ab (sonst liefe die Verbindung unverschlüsselt).
   Im selben Abschnitt **Database → Settings → Enforce SSL on incoming connections** einschalten: Dann nimmt die Datenbank keine unverschlüsselte Verbindung mehr an.
4. **Storage → New bucket**: Name `sm24-dateien`, **Public aus**. Dort liegen Fahrzeugscheine, Schlüsselfotos und Grundrisse, sie dürfen nie öffentlich sein.
5. **Storage → S3 Connection**:
   - Endpoint → `STORAGE_ENDPOINT` (`https://<ref>.storage.supabase.co/storage/v1/s3`)
   - Region → `STORAGE_REGION` (`eu-central-1`)
   - **New access key** → `STORAGE_ACCESS_KEY` und `STORAGE_SECRET_KEY`
   - `STORAGE_BUCKET=sm24-dateien`
6. **Vor dem ersten Build mit Datenbank: Project Settings → Data API → Daten-API ausschalten** (gibt es den Schalter nicht: unter „Exposed schemas“ alle Schemata entfernen). Die Seite nutzt die Daten-API von Supabase nicht; ihre Tabellen sollen nur über das eigene Backend erreichbar sein. Dazu **Authentication → Sign In / Providers → „Allow new users to sign up“ aus**, die Seite nutzt Supabase Auth nicht.
7. Tabellen müssen nicht von Hand angelegt werden, das erledigt der erste Produktions-Build über die Migrationen.

## 3. Resend: E-Mail-Versand

1. Konto anlegen, **Domains → Add domain** `schluesselmacher24.de`, Region **EU (Frankfurt)**, falls angeboten.
2. Die angezeigten DNS-Einträge beim Domainhoster setzen (Zusammenspiel mit Zoho und SPF: `docs/betrieb/mail-einrichten.md`):
   - DKIM (TXT)
   - SPF (MX + TXT auf der Unterdomain `send`)
   - zusätzlich DMARC: TXT auf `_dmarc` mit `v=DMARC1; p=none; rua=mailto:info@schluesselmacher24.de`
3. Warten, bis die Domain „Verified“ zeigt.
4. **API Keys → Create** (Berechtigung „Sending access“, nur diese Domain) → `MAIL_API_KEY`.
5. Weitere Werte:
   - `MAIL_PROVIDER=resend`
   - `MAIL_FROM_ADDRESS=info@schluesselmacher24.de`
   - `MAIL_REPLY_TO=info@schluesselmacher24.de`
   - `MAIL_TEAM_ADDRESS=info@schluesselmacher24.de` (mehrere Empfänger kommagetrennt)

## 4. Stripe: Online-Zahlung (zuerst im Testmodus)

1. Konto anlegen und aktivieren:
   - Einzelunternehmen, Inhaber Mina Saad, Langgasse 61, 35576 Wetzlar
   - USt-IdNr. DE282140471, Bankkonto für Auszahlungen
2. **Settings → Business → Public details**:
   - Öffentlicher Name `SCHLÜSSELMACHER24`
   - Kontoauszugstext `SCHLUESSELMACHER24`
   - Support-Telefon und -Mail wie im Impressum
   - Links zu AGB (`/rechtliches/agb`), Widerruf und Datenschutz
3. **Settings → Branding**: Logo und Farben, damit die Bezahlseite nach SCHLÜSSELMACHER24 aussieht.
4. **Settings → Payment methods**: Karte (inkl. Apple Pay und Google Pay) aktivieren; optional PayPal. Was aktiv ist, muss in `PAYMENT_METHODS` stehen, z. B. `card` oder `card,paypal`. Die Liste gilt für **alle** Zahlungen, also für Bestellungen und für Anzahlungen auf Termine. Deshalb **keine verzögerten Zahlarten wie SEPA-Lastschrift** eintragen: Die Bestätigung kommt erst nach Tagen, ein Termin bleibt aber nur 30 Minuten reserviert.
5. **Settings → Customer emails → „Successful payments“ aus**: Die Website schickt selbst eine Zahlungsbestätigung, sonst kommt sie doppelt.
6. **Developers → Webhooks → Add endpoint**: Ereignisse aus **dem eigenen Konto** (nicht von verbundenen Konten), API-Version **`2026-08-26.dahlia`** (wie `STRIPE_API_VERSION` in `src/lib/integrations/stripe.ts`), URL `https://www.schluesselmacher24.de/api/zahlung/stripe` (mit www: ohne www leitet die Seite per 308 um, und Stripe folgt bei Webhooks keiner Umleitung), genau diese 6 Ereignisse:
   - `checkout.session.completed`
   - `checkout.session.async_payment_succeeded`
   - `checkout.session.async_payment_failed`
   - `checkout.session.expired`
   - `charge.refunded`
   - `charge.dispute.created`

   Signing secret → `PAYMENT_WEBHOOK_SECRET`.
7. **Developers → API keys**: Secret key → `PAYMENT_API_KEY` (im Testmodus `sk_test_…`). Dazu `PAYMENT_PROVIDER=stripe`. In der Produktion schaltet ein Testschlüssel die Online-Zahlung nicht ein (E-08): Vorgänge bleiben „offen“, der Webhook antwortet mit 503, Build und Backend (Einstellungen → Anbindungen) nennen den Grund. Testzahlungen laufen in einer Vorschau-Umgebung.
8. Optional: `PAYMENT_INVOICES=1`, wenn Stripe zu jeder Zahlung eine Rechnung erzeugen soll (kostenpflichtige Stripe-Funktion). Sonst kommen Rechnungen wie gewohnt aus der Buchhaltungssoftware, mit dem CSV-Export im Backend als Grundlage.

Erstattungen löst ihr im Stripe-Dashboard aus. Der Stand am Vorgang folgt automatisch.

## 5. Vercel: Hosting

Das Projekt `schluesselmacher24` ist bereits mit dem GitHub-Repo verbunden (Team `team-1d0c`) und baut Vorschauen.

1. Tarif **Pro** (laut Vercel-Bedingungen für gewerbliche Seiten vorgeschrieben; das Team ist derzeit auf Hobby). Mit Pro kann der Zahlungsabgleich in `vercel.json` stündlich laufen (`"schedule": "7 * * * *"`); täglich genügt aber, weil Stripe abgebrochene Zahlungen sofort meldet.
2. **Settings → Environment Variables**, Scope **nur Production**:

| Variable | Wert |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://schluesselmacher24.de` |
| `NEXT_PUBLIC_SERVER_URL` | `https://schluesselmacher24.de` |
| `PAYLOAD_SECRET` | `openssl rand -hex 32` (oder 64 zufällige Zeichen) |
| `CRON_SECRET` | `openssl rand -hex 32` |
| `SEED_ADMIN_EMAIL` | E-Mail für den ersten Backend-Zugang |
| `SEED_ADMIN_PASSWORD` | mindestens 12 Zeichen, nach der ersten Anmeldung ändern |
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `DATABASE_CA_CERT` | aus Schritt 2 |
| `STORAGE_ENDPOINT`, `STORAGE_REGION`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY` | aus Schritt 2 |
| `MAIL_*` | aus Schritt 3 |
| `PAYMENT_*` | aus Schritt 4 |

3. **Settings → Domains**: `schluesselmacher24.de` hinzufügen, `www.schluesselmacher24.de` auf die Hauptdomain umleiten, die angezeigten DNS-Einträge beim Hoster setzen.
4. Die Region (Frankfurt, `fra1`) und die beiden täglichen Crons (Löschfristen, Zahlungsabgleich) kommen aus `vercel.json`. Dafür ist nichts zu tun.

## 6. Erster Deploy und Abnahme

1. Vorher den Schaufenster-Schalter ausschalten (`scripts/schaufenster.json` `"aktiv": false` oder `SM24_SCHAUFENSTER=0`), sonst läuft die Vorschau mit Verwaltung und lehnt jede Testbestellung ab. Dann **Deployments → Redeploy** auf `main`, ohne Build-Cache. Im Build-Log läuft:
   - Prüfung der Pflichtvariablen (bricht mit klarer Meldung ab, wenn etwas fehlt; ganz ohne Datenbank baut nur das Schaufenster, siehe oben)
   - Migrationen, Seed (Firmendaten, Preise, Inhalte)
   - Anlage des ersten Backend-Zugangs
   - Livegang-Prüfung (bricht ab, wenn Firmendaten oder Rechtsseiten noch Platzhalter enthalten oder gepflegte Inhalte Test-, Alt- oder fremde Kontaktdaten tragen; jede Fundstelle steht mit Pfad im Admin im Build-Log, siehe `docs/betrieb/admin-alltag.md`, Abschnitt 13)
   - `next build`
2. `https://schluesselmacher24.de/admin` mit `SEED_ADMIN_EMAIL` und `SEED_ADMIN_PASSWORD` anmelden und **sofort das Passwort ändern**.
3. **Verwaltung → Einstellungen**:
   - **Firma**: Daten prüfen (Inhaber, Anschrift Langgasse 61, Telefon, E-Mail, Kammer).
   - **Erreichbarkeit** und **Termine**: Aussage zur Erreichbarkeit prüfen, darunter die Terminzeiten der Werkstatt eintragen (sie steuern nur die buchbaren Termine); unter Termine das Bundesland für die gesetzlichen Feiertage (Standard Hessen).
   - **Versand**: Lieferzeiten je Versandart eintragen.
   - **Anbindungen**: Zahlung, E-Mail und Dateiablage müssen „eingerichtet“ zeigen. **Testmail an mich** senden.
   - **Termine › Anzahlung**: 49,90 € (Vorgabe des Inhabers vom 28.11.2026). Der Seed übernimmt sie nur in eine leere Datenbank; steht hier ein anderer Wert, von Hand setzen.
   - **Shop → Zylindersysteme (PZ 88, Magtec)**: Preise mit der Preisliste des Inhabers vergleichen. Der Haken „Preise bestätigt (bestellbar)“ bei Magtec steht seit A-121 im Bestand (Anweisung des Nutzers vom 09.12.2026); eine schon befüllte Datenbank, deren Zylindersysteme nie gespeichert wurden, zieht ihn beim Build einmal nach (A-122), sonst einmal im Admin setzen (MA-76); stimmt der Abgleich des Inhabers nicht (MA-75), den Haken entfernen, dann endet Magtec wieder als kostenlose Anfrage.

   Wichtig: Änderungen an `content/settings.json` wirken nach dem ersten Build nicht mehr, ab dann nur noch im Backend pflegen.
4. Durchklicken mit der Stripe-Testkarte `4242 4242 4242 4242` (beliebiges Datum in der Zukunft, beliebige Prüfziffer). Das geht nur in einer Vorschau-Umgebung mit eigener Datenbank; in der Produktion bietet die Seite mit einem Testschlüssel keine Online-Zahlung an (Abschnitt 4, Punkt 7):
   - **Autoschlüssel: kostenlose Anfrage, Freigabe, Buchung** (Briefing des Inhabers vom 28.11.2026):
     1. `/autoschluessel/anfrage` bis „Kostenlos anfragen“ durchgehen (mit Testfotos und Fahrzeugschein-Testbild). Es darf keine Zahlung und keine Terminwahl geben; Kunde und Betrieb bekommen die Eingangsmail.
     2. Im Backend den Vorgang öffnen, Reiter **Terminbuchung freigeben**: Gesamtpreis eintragen, Status „Freigegeben“, speichern. Der Kunde bekommt die Mail mit seinem persönlichen Link.
     3. Link öffnen: Preis, Anzahlung (Standard 49,90 €), Rest, Terminort; Termin wählen, Zustimmungen, **Zahlungspflichtig buchen** → Stripe → zurück mit „bezahlt“. Der Termin ist ein eigener Vorgang (T-…), der auf die Anfrage verweist.
     4. Denselben Link noch einmal öffnen: Er zeigt „Ihr Termin ist gebucht“, eine zweite Buchung ist nicht möglich.
   - **Termin abbrechen**: Auf der Stripe-Seite zurück. Die Bestellseite zeigt „abgebrochen“ mit „Erneut bezahlen“. Nach 30 Minuten ist der Termin wieder frei; „Neu buchen“ führt zurück auf den Link der Freigabe.
   - **Shop mit Varianten**: Unter Shop → Artikel einen Testartikel mit zwei Merkmalen und Varianten anlegen und veröffentlichen, auf der Artikelseite eine Variante wählen, bestellen, bezahlen. Der Vorgang nennt die Variante (z. B. „DIN rechts, 55 mm“). Danach den Testartikel in den Papierkorb.
   - **BKS PZ 88**: Einzelschließung und Gleichschließung je einmal bis zur Zahlung. **ABUS Magtec**: Einzelschließung und Sperrschließung je einmal bis zur Zahlung (bestellbar seit A-121); ohne den Haken „Preise bestätigt (bestellbar)“ unter Shop → Zylindersysteme endet Magtec als kostenlose Anfrage.
   - **Projektanfragen**: `/schliessanlagen/konfigurator` und `/elektronische-zutrittsloesungen/konfigurator` je einmal mit Testdaten absenden; Vorgang, PDF und Mails enthalten alle Angaben.
   - **Schlüssel nach Code bestellen**: Warenkorb → Kasse → Stripe → bezahlt.
   - **Foto hochladen** (Schlüssel nach Vorlage): Die Datei liegt danach in Supabase unter `sm24-dateien/kundendateien/`.
   - **Widerrufsformular** (Fußzeile „Vertrag widerrufen“): Eingangsbestätigung per Mail, Eintrag unter Aufträge → Widerrufe.
   - **Vercel → Settings → Cron Jobs**: beide Crons einmal per „Run“ auslösen, im Log steht eine Antwort mit Zählern.
5. Testvorgänge im Backend stornieren. Die Vorgangsnummern sind fortlaufend; wenn möglich vorher in einer Vorschau-Umgebung mit eigener Datenbank testen (`SM24_PREVIEW_MIGRATE=1`, Scope Preview).

## 7. Stripe live schalten

1. In Stripe auf **Live** wechseln, den Webhook-Endpunkt dort erneut anlegen (gleiche URL, gleiche 6 Ereignisse, gleiche API-Version).
2. In Vercel `PAYMENT_API_KEY` (`sk_live_…`) und `PAYMENT_WEBHOOK_SECRET` (Live-Endpunkt) ersetzen und **neu deployen**.
3. Eine echte Zahlung mit kleinem Betrag machen und in Stripe erstatten. Der Vorgang zeigt danach „erstattet“.

---

## Was nicht technisch ist (vor dem Livegang)

- **Rechtstexte prüfen lassen.** AGB, Widerrufsbelehrung, Datenschutz und Impressum sind vollständige Entwürfe auf Basis eurer Daten, aber keine Rechtsberatung. Ein Anwalt oder ein Rechtstexte-Dienst muss sie freigeben. Eigene Texte lassen sich unter Einstellungen → Rechtstexte einfügen und ersetzen dann den Entwurf. Zu bestätigen sind u. a.:
  - Rücksendekosten
  - Gerichtsstand Wetzlar für Kaufleute
  - Regeln zur Anzahlung bei Absage
  - Kammerangabe im Impressum
- **Auftragsverarbeitungsverträge** mit Vercel, Supabase, Stripe und Resend abschließen (jeweils im Dashboard bzw. in deren DPA).
- **Verpackungsgesetz**: vor dem ersten Versand Registrierung im Register LUCID und Systembeteiligung für Versandverpackungen.
- **Freigeben bzw. pflegen**:
  - Preise, Terminlängen, Anzahlung und Fahrzeug-Preisgruppen
  - Aussage zur Erreichbarkeit und Terminzeiten der Werkstatt
  - Hersteller der 52 Codelinien inkl. GPSR-Herstellerangaben (Produkte → GPSR)
  - Lieferzeiten
- **Standortseiten** (`/standorte/*`): Wetzlar ist mit belegten Angaben online. Weitere Orte nur mit echten örtlichen Texten; Seiten mit Platzhaltern bleiben automatisch auf noindex (Erg. Leitfaden §5).
- **Barrierefreiheit (BFSG)**: Gilt die Ausnahme für Kleinstunternehmen (unter 10 Beschäftigte, höchstens 2 Mio. € Umsatz)? Bitte festhalten.
- **Google Search Console** per DNS verifizieren oder den Code aus der Search Console als `GOOGLE_SITE_VERIFICATION` in Vercel eintragen und neu deployen. Danach `https://schluesselmacher24.de/sitemap.xml` einreichen.
- **Google Analytics 4 (optional, nur nach Einwilligung):**
  1. Mess-ID (`G-…`) als `NEXT_PUBLIC_GA_MEASUREMENT_ID` in Vercel eintragen und neu deployen. Ohne ID lädt nichts von Google, und es erscheint kein Einwilligungshinweis.
  2. In GA4 die Aufbewahrungsdauer festlegen, Google-Signale und Werbefunktionen aus lassen und die Auftragsverarbeitungsbedingungen akzeptieren. Unter „Optimierte Analysen“ die Option „Seitenänderungen basierend auf Browserverlaufsereignissen“ ausschalten: Die Seite meldet Seitenaufrufe selbst, immer ohne Adressparameter, und auf Vorgangsseiten (`/bestellung/…`) gar nicht. Dort auch „Formularinteraktionen“ und „Ausgehende Klicks“ ausschalten: Schritte und Abbrüche meldet die Seite selbst, ohne Eingaben; ein Klick auf WhatsApp enthielte den vorbereiteten Nachrichtentext.
  3. Die Ereignisse `bestellung`, `fotoanfrage`, `terminanfrage`, `partneranmeldung` und `projektanfrage` als Schlüsselereignisse markieren. Für `ablauf_schritt` und `ablauf_abbruch` die Parameter `ablauf`, `schritt`, `nummer` und `anzahl` als benutzerdefinierte Dimensionen anlegen, sonst fehlen sie in den Berichten.
  4. Datenschutzerklärung und Cookie-Seite schalten den GA4-Abschnitt automatisch ein. Beides vor dem Einschalten juristisch prüfen lassen. Nach der Freigabe und vor dem Setzen der Mess-ID `VERARBEITUNGEN_FASSUNG` in `src/lib/rechtliches/verarbeitungen.ts` um eins hochzählen (Stand 22.12.2026: Nummer 3) und das Datum der Freigabe eintragen.

## Betrieb

- **Backups**: Supabase Pro sichert die Datenbank täglich, die Dateien sichert wöchentlich `scripts/sicherung.mjs` (siehe [Sicherung und Wiederherstellung](#sicherung-und-wiederherstellung)). Vor größeren Updates zusätzlich einen manuellen Backup anlegen.
- **Termin-Erinnerungen** verschickt der tägliche Cron an Termine in „Tage vorher“ Tagen (Einstellungen → Buchung, 0 = aus), mit Kalendereintrag. Die Zähler stehen in der Antwort des Crons (Vercel → Logs).
- **Updates**: Dependabot schlägt Paket-Updates vor, die CI prüft jeden PR. Migrationen nur additiv; ein Rollback auf Vercel stellt den Code zurück, nicht die Datenbank.
- **Fehler finden**: Vercel → Logs (Funktionen, Crons). Scheitert ein Mailversand, steht das im Mail-Protokoll am Vorgang.
- **Löschfristen** laufen automatisch (täglicher Cron). Die Fristen stehen unter Einstellungen → Aufbewahrung.
- **Erstattungen** im Stripe-Dashboard; **Statusmails** gehen beim Statuswechsel im Backend automatisch raus (Häkchen „Kunden informieren“).

## Sicherung und Wiederherstellung

Leitfaden Kap. 18 verlangt ein Backup- und Wiederherstellungskonzept. Es besteht aus zwei Teilen, ohne zusätzliche Dienste:

| Was | Wie | Wie oft |
|---|---|---|
| Datenbank (Vorgänge, Einstellungen, Inhalte, Benutzer) | Supabase Pro: automatische Backups (**Database → Backups**), zusätzlich ein Abzug mit `pg_dump` durch das Skript | täglich automatisch, wöchentlich Skript |
| Dateiablage (Fahrzeugscheine, Schlüsselfotos, Grundrisse, Medien) | `scripts/sicherung.mjs` lädt alle Objekte des Buckets herunter | wöchentlich |

Die Datenbank-Backups von Supabase enthalten **nicht** die Dateien im Storage — deshalb das Skript.

### Wöchentlich: Sicherung ausführen

1. Einmalig auf dem Rechner, der sichert, im Projektordner die Datei `.env.sicherung` anlegen (wird wie alle `.env*` nicht eingecheckt):
   - `STORAGE_ENDPOINT`, `STORAGE_REGION`, `STORAGE_BUCKET` wie in Vercel
   - `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`: am besten einen **eigenen Zugangsschlüssel** für die Sicherung anlegen (Supabase → Storage → S3 Connection → New access key), damit er sich getrennt widerrufen lässt
   - `DATABASE_URL_UNPOOLED` (Session-Pooler, Port 5432) und `DATABASE_CA_CERT` wie in Vercel
2. `npm install` (einmalig; das S3-Paket kommt mit der Dateiablage-Anbindung von Payload mit).
3. Sicherung starten:
   ```bash
   node --env-file=.env.sicherung scripts/sicherung.mjs
   ```
   Ergebnis im Ordner `sicherung/<Datum>/` (anderer Ort: `SICHERUNG_ZIEL=/pfad/zum/ziel`):
   - `dateien/` — alle Objekte mit ihren Pfaden im Bucket (z. B. `kundendateien/…`, `medien/…`)
   - `dateien.json` — Verzeichnis mit Größe, Änderungsdatum und ETag je Objekt
   - `datenbank.dump` — nur, wenn `pg_dump` installiert ist (PostgreSQL-Clientprogramme, Version 17 oder neuer; `pg_dump --version`). Fehlt es, überspringt das Skript die Datenbank — die täglichen Supabase-Backups bleiben.
   Ein abgebrochener Lauf in denselben Ordner lädt nur fehlende Dateien nach. Bei Fehlern endet das Skript mit Code 1.
4. Den Ordner auf ein **verschlüsseltes** Laufwerk verschieben — er enthält Fahrzeugscheine und Kundendaten. Ältere Sicherungen nicht unbegrenzt aufheben: Was nach den Löschfristen (Einstellungen → Aufbewahrung) gelöscht wurde, soll auch in Sicherungen nicht dauerhaft liegen bleiben. Wie viele Stände aufbewahrt werden, legt der Inhaber fest.

### Wiederherstellung

Erst die Datenbank, dann die Dateien — die Einträge der Sammlungen „Kundendateien“, „Interne Dateien“ und „Medien“ verweisen auf die Objekte im Bucket.

1. **Datenbank**
   - Bevorzugt: Supabase → **Database → Backups** → gewünschten Stand wiederherstellen. Die Seite ist währenddessen nicht erreichbar.
   - Aus dem Abzug des Skripts (z. B. wenn der Supabase-Stand zu alt ist):
     ```bash
     pg_restore --clean --if-exists --no-owner --no-privileges --dbname "$DATABASE_URL_UNPOOLED" sicherung/<Datum>/datenbank.dump
     ```
     Der Abzug enthält auch die Tabelle der Migrationen; danach auf Vercel neu deployen, damit spätere Migrationen laufen.
2. **Dateiablage**: Den Inhalt von `sicherung/<Datum>/dateien/` mit unveränderten Pfaden in den Bucket zurückspielen, z. B. mit der kostenlosen AWS-CLI und dem Zugangsschlüssel aus `.env.sicherung`:
   ```bash
   aws s3 sync sicherung/<Datum>/dateien "s3://$STORAGE_BUCKET" --endpoint-url "$STORAGE_ENDPOINT" --region "$STORAGE_REGION"
   ```
   Einzelne Dateien lassen sich auch im Supabase-Dashboard (Storage) in den passenden Ordner hochladen.
3. Im Backend einen Vorgang mit Upload öffnen und eine Datei aufrufen — erscheint sie, passt die Zuordnung.

**Probe**: Einmal nach dem Livegang den Abzug in die lokale Entwicklungsdatenbank einspielen (`npm run db:start`, dann `pg_restore … --dbname postgres://postgres:postgres@127.0.0.1:5433/schluesselmacher24`), um zu sehen, dass die Sicherung vollständig ist.
