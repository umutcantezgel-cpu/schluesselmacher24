# Go-Live-Liste und Vorher/Nachher · Auftrag „10/10“ (13.12.2026)

Stand: 13.12.2026, 23:42 MEZ, nach Livegang 57 (main auf bd3e4e44; Liste zuerst nach Livegang 52, A-164). Die Schritte für die Dienste stehen ausführlich in
[`docs/LIVEGANG.md`](../LIVEGANG.md). Diese Liste nennt nur, was für den vollen Betrieb noch fehlt, in dieser
Reihenfolge.

Nachtrag 13.12.2026, 23:31 MEZ (A-165 bis A-169, Livegang 54 bis 56): Das lokale Modell des Beraters lädt erst nach
Einwilligung (A-165). Der KI-Berater steht auf jeder Seite rechts und antwortet frei im
Gespräch, jeder Satz geprüft (A-167). Die Einwilligung gilt zwölf Monate und fragt dann neu (A-168). Backend-Passwörter
brauchen 12 Zeichen, der Statusabruf ist je Adresse begrenzt, Seiten mit Zugangsschlüssel senden keinen Referer
(A-169). Prüfungen dazu: tsc 0, ESLint 0, Unit 484 Dateien mit 8.404 Tests, Build 393 Seiten, Browser ohne Mangel. Neu
für den Inhaber: MA-92 (WhatsApp-Nummer und Datenschutztext), MA-93 (Stripe-Pflichtangaben), MA-94 (Cookie-Seite),
MA-95 (Beträge im Team, Grenze für Widerrufsmails).

## Vorher/Nachher

„–“ heißt: zu Beginn des Auftrags nicht gemessen. Die Vorher-Werte stammen aus dem letzten Lauf vor dem Auftrag;
die Zeit steht in der Spalte Beleg, wo sie vom Kopf abweicht.

Die Tabelle zeigt den Stand von 17:52; die Prüfzahlen danach stehen im Nachtrag oben.

| Messgröße | Vorher (13.12., 16:42) | Nachher (13.12., 17:52) | Beleg |
|---|---|---|---|
| LCP mobil `/`, simuliert (Lighthouse 12.6.1, lokal über HTTP/1.1) | Median 2.912 ms (5 Läufe) | Median 2.955 ms (3 von 5 Läufen gültig): keine Verbesserung, der Unterschied liegt im Rauschen; Ziel 2,5 s simuliert nicht erreicht | `leistung.mjs`, A-164 H2 |
| LCP mobil `/`, echte Drosselung | nicht gemessen | 1.828 ms (3 Läufe), CLS 0,001 | `leistung.mjs --methode devtools` |
| Bewegungsbühnen bei 390 px | im ersten Paket | 0 Anfragen (Bühnen laden erst ab 1024 px und bei „Bewegung an“) | A-164 H2 |
| Bildregister | 165 Einträge (Runde 9, A-163: 135 → 165) | 165 Einträge; F01a, K31a, K36a offen | `src/bilder/register.ts` |
| Graue Platzhalter außer E01–E08 | 2 Artikel (Querriegelschloss, Feststellanlage) und die Kachel Autoschlüssel bei den Fahrzeugklassen der Startseite (F01) | unverändert, wartet auf F01a, K31a, K36a | `festartikel.test.ts` (`BILD_FOLGT`) |
| Indexierbare Seiten unter 300 Wörtern (Z-04) | 36 von 217 | 25 von 217 | Onpage-Läufe 13.12. 04:48 und 18:18, Ausnahmen wie RECHERCHE.md M2-T01 und M2-T06 |
| Alle Sitemap-Seiten unter 300 Wörtern | 51 von 237 | 40 von 237 | `protokolle/onpage.json` |
| Median der indexierbaren Seiten | 860 Wörter | 857 Wörter | ebenda; 17 Seiten sind gewachsen. 11 längere Seiten im Kundenservice und Informationsportal, darunter die Seite auf dem Median, haben je 3 Wörter verloren. Zwischen beiden Läufen liegen auch die Commits der Sitzung „Lokal“ |
| TypeScript | – | 0 Fehler | `tsc --noEmit` |
| ESLint | – | 0 Befunde | `eslint .` |
| Unit-Tests | – | 477 Dateien, 8.301 bestanden, 2 übersprungen | `vitest run` |
| DB-Tests (Warenkorb → Bestellung, Zahlung, Einsendung, Anfrage → Termin) | nicht gelaufen | 248 von 248, davon 2 veraltete Erwartungen aus A-155 nachgezogen | `vitest -c vitest.db.config.ts` mit lokalem Postgres |
| Produktions-Build | – | Exit 0, 392 Seiten | `npm run build` |
| axe (WCAG 2.2 A/AA) | – | 0 Verstöße auf 23 Ansichten, je 390 und 1440 px | `a11y.mjs` |
| Reflow 320 px | – (zuletzt 12.12. nach A-137: 0 Mängel auf 184 Seiten) | 0 Überlauf auf 24 Ansichten (Hauptseiten und alle in A-164 geänderten Seiten) | eigener Lauf nach dem Muster von A-137 |
| Browser 390 und 1440 px | – | 38 Ansichten, 0 Mängel, 0 Konsolenfehler | Skill `verify` |
| Funktionsliste im Browser (Attrappen, G5) | 19 von 19 (A-138) | 19 von 19 | `funktionsliste.mjs` |

Zur Ladezeit: Lokal und über HTTP/1.1 erreicht die Simulation die 2,5 s nicht, weil React und Router im ersten Paket
liegen. Über HTTP/2, wie in der Produktion, rechnet dieselbe Simulation 2,48 s. Ob sie in der Produktion unter 2,5 s
bleibt, entscheidet MA-91.

## Go-Live-Liste

### 1. Echtfotos E01 bis E08 (Inhaber)

Hochladen im Backend unter Medien und an der Bildstelle setzen, wie in [`docs/betrieb/bilder-pflegen.md`](../betrieb/bilder-pflegen.md).
Bis dahin bleiben diese Plätze ohne Bild. Ein KI-Bild ersetzt sie nicht: Dokument 12 führt sie in Abschnitt 7 als
Echtfotos des Inhabers und in Anhang A mit „nicht generieren“.

| ID | Motiv | Wo |
|---|---|---|
| E01 | Eingang und Fassade des Betriebs | Kontakt |
| E02 | Inhaber oder Team (optional, nur mit Einwilligung) | Beratungsband der Startseite |
| E03 | BKS PZ 88 (Herstellerbild mit Nutzungsrecht oder eigenes Foto) | Produktseite BKS PZ 88 |
| E04 | ABUS Magtec.1500 (dto.) | Produktseite ABUS Magtec |
| E05 | Herstellerlogos BKS, ABUS, BURG-WÄCHTER (nur mit Freigabe nach Markenrichtlinie) | Herstellerbereich |
| E06 | Vorher und Nachher Customizing (nur echte Aufträge mit Einwilligung) | `/autoschluessel/customizing` |
| E07 | Beispielfotos für Formulare | Upload-Felder |
| E08 | Werkstattfotos je Fahrzeugmarke (nur echt) | Markenseiten |

Achtung, gleicher Name: Die Register-Einträge `E01` bis `E06` in `src/bilder/beispiele` sind Schrittbilder der
Anleitungen, keine Echtfotos.

### 2. Sortiment: Codelinien und eBay-Export (MA-34)

Die 52 Einträge in `content/code-lines.json` sind Beispieldaten für Tests (A-046). Sie erscheinen nie öffentlich,
ihre Adressen antworten mit 404, und eine neue Datenbank bekommt sie nicht. Sie werden also nicht ergänzt. Echte
Angebote kommen aus dem eBay-Export des Inhabers über die Vorlage, Schritt für Schritt in
[`docs/betrieb/shop-pflegen.md`](../betrieb/shop-pflegen.md) („Vom eBay-Export zur Tabelle“):
`scripts/sortiment-import.mjs` legt sie als Entwurf an, sichtbar erst nach Freigabe der Preise mit `--oeffentlich`.
Zu jedem Angebot gehören Hersteller und GPSR-Herstellerangaben (Backend: Produkte → GPSR). Ohne diese Daten bleibt
„Schlüssel nach Code“ eine Anfrage.

`docs/LIVEGANG.md` nennt im Abschnitt „Was nicht technisch ist“ noch „Hersteller der 52 Codelinien“. Gemeint sind
seit A-046 die echten Angebote aus diesem Schritt.

### 3. Variablen in Vercel, Scope Production

In dieser Reihenfolge nach `docs/LIVEGANG.md`, Abschnitte 2 bis 5. Werte nie in Code, Commits oder Chat.

Vorher klären, in welchem Projekt: Jeder Push baut derzeit in zwei Vercel-Projekten namens `schluesselmacher24`
(Commit-Status bei GitHub). Das Projekt im Team aus `docs/LIVEGANG.md` lehnt seit dem 13.12. mit „Deployment rate
limited“ ab, die Domain liefert am 13.12. das Projekt im zweiten Konto aus (Livegang 52). Die Variablen gehören in das
Projekt, das die Domain ausliefert. Das andere sollte von der Git-Verbindung gelöst werden, sonst zählt jeder Push
doppelt gegen das Build-Limit.

- Datenbank (Supabase Pro, Frankfurt): `DATABASE_URL`, `DATABASE_URL_UNPOOLED` und `DATABASE_CA_CERT`. Ohne das
  Zertifikat bricht der Produktions-Build ab. Nur der Neon-Weg kommt ohne aus.
- Dateiablage: `STORAGE_ENDPOINT`, `STORAGE_REGION`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`.
- Backend: `PAYLOAD_SECRET`, zum ersten Start `SEED_ADMIN_EMAIL` und `SEED_ADMIN_PASSWORD`.
- E-Mail (Resend): `MAIL_PROVIDER=resend`, `MAIL_API_KEY`, `MAIL_FROM_ADDRESS`, `MAIL_REPLY_TO`, `MAIL_TEAM_ADDRESS`.
  Ohne `MAIL_PROVIDER` und `MAIL_FROM_ADDRESS` gehen keine Mails an Kunden und Betrieb.
- Zahlung (Stripe, zuerst Testmodus): `PAYMENT_PROVIDER=stripe`, `PAYMENT_API_KEY`, `PAYMENT_WEBHOOK_SECRET`,
  `PAYMENT_METHODS`. Ohne `PAYMENT_PROVIDER` bleibt die Zahlung aus.
- Betrieb: `NEXT_PUBLIC_SITE_URL` und `NEXT_PUBLIC_SERVER_URL` (beide auf die Hauptadresse, Domainrichtung wie in
  `docs/LIVEGANG.md` Abschnitt 1), `CRON_SECRET`, Domain im Projekt (Schritt 5.3).
- Optional, erst nach Freigabe (leer lassen ändert nichts): `NEXT_PUBLIC_GA_MEASUREMENT_ID` (Statistik; erst dann
  erscheint der Cookie-Hinweis, Texte MA-94; mit erfundener Mess-ID am 13.12. bei 390 und 1440 px belegt, 46 von 46
  Prüfpunkten: kein Google-Abruf vor der Einwilligung, Ablehnen bleibt, Seitenaufruf ohne Query, private Pfade ohne
  Messung, Widerruf löscht die Cookies, keine CSP-Verletzung. Nach dem Setzen mit
  `_werkstatt/ausbau/werkzeuge/livegang/einwilligung.cjs` gegen die Produktion wiederholen), `GOOGLE_SITE_VERIFICATION` (Search Console per Meta-Tag),
  `PARTNERMODELL_B=aktiv` (Partnerweg, MA-36), `SM24_VIDEOS=an` (Videos, MA-63). Alle stehen in `.env.example`.

### 4. Freigaben des Inhabers

- Lieferzeit im Zylinder-Konfigurator (Kaufweg AK-04): Ohne Angabe nennt der Konfigurator keine Lieferzeit.
- Preise, Terminlängen, Anzahlung, Erreichbarkeit im eigenen Wortlaut, Lieferzeiten.
- Rechtstexte anwaltlich prüfen lassen; Auftragsverarbeitungsverträge; Verpackungsregister LUCID
  (`docs/LIVEGANG.md`, „Was nicht technisch ist“).
- Entwürfe zur Prüfung in `_werkstatt/ausbau/MENSCHEN.md`: MA-80 (KI-Berater und Modell-Download), MA-92 (WhatsApp),
  MA-94 (Cookie-Seite: Liste der Speicher, zwölf Monate, Schalter), MA-95 (Beträge im Team, Widerrufsmails).
- Stripe: Das Konto nimmt noch keine Zahlungen an, weil Pflichtangaben im Dashboard fehlen (MA-93); im Code fehlt nichts.
- Einwilligung zum Modell-Download: Der Satz „Beide Anbieter sitzen in den USA“ ist ungenau (MA-80, Nachtrag A-165);
  den Wortlaut legt der Inhaber fest, bis dahin bleibt er.

### 5. Schalter und erster Deploy

1. Schaufenster aus: `SM24_SCHAUFENSTER=0` in Vercel (oder `"aktiv": false` in `scripts/schaufenster.json`).
2. `SM24_INDEXIERUNG` in Vercel leer lassen: Mit Datenbank und ohne Schaufenster schaltet die Produktion unter
   `schluesselmacher24.de` die Aufnahme selbst frei. `SM24_INDEXIERUNG=an` braucht nur ein eigener Server außerhalb
   von Vercel, `=aus` ist die Notbremse.
3. Redeploy von `main` ohne Build-Cache, dann Abnahme nach Abschnitt 6 und Stripe live nach Abschnitt 7.
4. Search Console verifizieren und `sitemap.xml` einreichen.

### 6. Offen und nur mit dem Inhaber lösbar

- Bilder F01a, K31a, K36a: Startblatt `_werkstatt/redesign-paket-2026-12/gemini-json/runde9/START-CHROME-REST.md`.
  Selbst erzeugen ging nicht: Die Bildmodelle der Vercel AI Gateway antworten im kostenlosen Tarif mit 403
  (`_werkstatt/ausbau/ENTSCHEIDUNGEN.md`, A-163). Guthaben kauft der Lauf nur mit deinem OK.
- Z-04, 25 dünne Seiten (Stand 18:18):
  - MA-88, Leistungstexte (8): Außenhautsicherung, Videoüberwachung, Panik- und Alarmtaster, Alarmtechnik,
    Montage und Anpassung, smarte Funktionen, technische Beratung, Türzusatzschlösser.
  - MA-89, Praxis der Anleitungen (4 der 5 dort genannten; „HS und GHS“ liegt inzwischen darüber):
    Autoschlüssel fotografieren, Schlüssel einschicken, gleichschließend, Not- und Gefahrenfunktion.
  - MA-90, ABUS-Datenblätter (7): EC550, EC660, FTS88, FTS96, 65, HomeTec Pro CFA3100, KeyGarage 787.
  - Ohne eigene Rückfrage (6): die Kategorien Vorhängeschlösser, Schlüsseltresore und Zusatzschlösser, die
    BURG-WÄCHTER-Artikel Key Safe 30 SB und WinSafe WS 22 und die Übersicht `/branchen`. Die zweite Runde (A-164 H4b)
    hat die Anleitung „So funktioniert Schlüssel nach Code“ und den secuENTRY home 5000 über 300 Wörter gebracht.
    Für Vorhängeschlösser, Schlüsseltresore und den Key Safe führen `content/lexikon.json` und
    `content/normen.json` keinen passenden Eintrag. Diese Seiten brauchen eigene Fachtexte des Inhabers.
- Z-09 Ladezeit: MA-91 (Messung in der Produktion über HTTP/2).
- Z-12 Städteseiten: Bereit-Meldung der Sitzung „Lokal“.
