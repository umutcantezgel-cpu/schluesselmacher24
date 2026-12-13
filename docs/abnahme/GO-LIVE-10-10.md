# Go-Live-Liste und Vorher/Nachher · Auftrag „10/10“ (13.12.2026)

Stand: 13.12.2026, 17:55 MEZ, Arbeitsbranch nach A-164. Die Schritte für die Dienste stehen ausführlich in
[`docs/LIVEGANG.md`](../LIVEGANG.md). Diese Liste nennt nur, was für den vollen Betrieb noch fehlt, in dieser
Reihenfolge.

## Vorher/Nachher

„–“ heißt: zu Beginn des Auftrags nicht gemessen.

| Messgröße | Vorher (13.12., 16:42) | Nachher (13.12., 17:52) | Beleg |
|---|---|---|---|
| LCP mobil `/`, simuliert (Lighthouse 12.6.1, lokal über HTTP/1.1) | Median 2.912 ms (5 Läufe) | Median 2.955 ms (3 von 5 Läufen gültig) | `leistung.mjs`, A-164 H2 |
| LCP mobil `/`, echte Drosselung | nicht gemessen | 1.828 ms (3 Läufe), CLS 0,001 | `leistung.mjs --methode devtools` |
| Bewegungsbühnen bei 390 px | im ersten Paket | 0 Anfragen (Bühnen laden erst ab 1024 px und bei „Bewegung an“) | A-164 H2 |
| Bildregister | 165 Einträge (Runde 9, A-163: 135 → 165) | 165 Einträge; F01a, K31a, K36a offen | `src/bilder/register.ts` |
| Graue Platzhalter außer E01–E08 | 2 Artikel (Querriegelschloss, Feststellanlage) und die Kachel Autoschlüssel bei den Fahrzeugklassen der Startseite (F01) | unverändert, wartet auf F01a, K31a, K36a | `festartikel.test.ts` (`BILD_FOLGT`) |
| Indexierbare Seiten unter 300 Wörtern (Z-04) | 36 | 27 | Onpage-Lauf, Ausnahmen wie RECHERCHE.md M2-T01 |
| Alle Sitemap-Seiten unter 300 Wörtern | 51 von 237 | 42 von 237 | `protokolle/onpage.json` |
| Median der indexierbaren Seiten | 860 Wörter | 857 Wörter (Seiten unter dem Median sind gewachsen) | ebenda |
| TypeScript | – | 0 Fehler | `tsc --noEmit` |
| ESLint | – | 0 Befunde | `eslint .` |
| Unit-Tests | – | 477 Dateien, 8.301 bestanden, 2 übersprungen | `vitest run` |
| DB-Tests (Warenkorb → Bestellung, Zahlung, Einsendung, Anfrage → Termin) | nicht gelaufen | 248 von 248, davon 2 veraltete Erwartungen aus A-155 nachgezogen | `vitest -c vitest.db.config.ts` mit lokalem Postgres |
| Produktions-Build | – | Exit 0, 392 Seiten | `npm run build` |
| axe (WCAG 2.2 A/AA) | – | 0 Verstöße auf 23 Ansichten, je 390 und 1440 px | `a11y.mjs` |
| Reflow 320 px | 0 Überlauf (A-137) | 24 Ansichten ohne seitliches Scrollen | eigener Lauf (A-137) |
| Browser 390 und 1440 px | – | 38 Ansichten, 0 Mängel, 0 Konsolenfehler | Skill `verify` |
| Funktionsliste im Browser (Attrappen, G5) | 19 von 19 (A-138) | 19 von 19 | `funktionsliste.mjs` |

Zur Ladezeit: Lokal und über HTTP/1.1 erreicht die Simulation die 2,5 s nicht, weil React und Router im ersten Paket
liegen. Über HTTP/2, wie in der Produktion, rechnet dieselbe Simulation 2,48 s. Ob sie in der Produktion unter 2,5 s
bleibt, entscheidet MA-91.

## Go-Live-Liste

### 1. Echtfotos E01 bis E08 (Inhaber)

Hochladen im Backend unter Medien und an der Bildstelle setzen, wie in [`docs/betrieb/bilder-pflegen.md`](../betrieb/bilder-pflegen.md).
Bis dahin bleiben diese Plätze ohne Bild. Ein KI-Bild ersetzt sie nicht (Dokument 12, Abschnitt 7).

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

Die 52 Codelinien brauchen Hersteller und GPSR-Herstellerangaben (Backend: Produkte → GPSR). Echte Angebote kommen
aus dem eBay-Export über die Vorlage, Schritt für Schritt in [`docs/betrieb/shop-pflegen.md`](../betrieb/shop-pflegen.md)
(„Vom eBay-Export zur Tabelle“). Ohne diese Daten bleibt „Schlüssel nach Code“ eine Anfrage.

### 3. Variablen in Vercel, Scope Production

In dieser Reihenfolge nach `docs/LIVEGANG.md`, Abschnitte 2 bis 5. Werte nie in Code, Commits oder Chat.

- Datenbank (Supabase Pro, Frankfurt): `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, falls nötig `DATABASE_CA_CERT`.
- Dateiablage: `STORAGE_ENDPOINT`, `STORAGE_REGION`, `STORAGE_BUCKET`, `STORAGE_ACCESS_KEY`, `STORAGE_SECRET_KEY`.
- Backend: `PAYLOAD_SECRET`, zum ersten Start `SEED_ADMIN_EMAIL` und `SEED_ADMIN_PASSWORD`.
- E-Mail (Resend): `MAIL_API_KEY`.
- Zahlung (Stripe, zuerst Testmodus): `PAYMENT_API_KEY`, `PAYMENT_WEBHOOK_SECRET`, `PAYMENT_METHODS`.
- Betrieb: `NEXT_PUBLIC_SITE_URL`, `CRON_SECRET`, Domain im Projekt (Schritt 5.3).

### 4. Freigaben des Inhabers

- Lieferzeit im Zylinder-Konfigurator (Kaufweg AK-04): Ohne Angabe nennt der Konfigurator keine Lieferzeit.
- Preise, Terminlängen, Anzahlung, Erreichbarkeit im eigenen Wortlaut, Lieferzeiten.
- Rechtstexte anwaltlich prüfen lassen; Auftragsverarbeitungsverträge; Verpackungsregister LUCID
  (`docs/LIVEGANG.md`, „Was nicht technisch ist“).

### 5. Schalter und erster Deploy

1. Schaufenster aus: `SM24_SCHAUFENSTER=0` in Vercel (oder `"aktiv": false` in `scripts/schaufenster.json`).
2. `SM24_INDEXIERUNG` in Vercel leer lassen: Mit Datenbank und ohne Schaufenster schaltet die Produktion unter
   `schluesselmacher24.de` die Aufnahme selbst frei. `SM24_INDEXIERUNG=an` braucht nur ein eigener Server außerhalb
   von Vercel, `=aus` ist die Notbremse.
3. Redeploy von `main` ohne Build-Cache, dann Abnahme nach Abschnitt 6 und Stripe live nach Abschnitt 7.
4. Search Console verifizieren und `sitemap.xml` einreichen.

### 6. Offen und nur mit dem Inhaber lösbar

- Bilder F01a, K31a, K36a: Startblatt `_werkstatt/redesign-paket-2026-12/gemini-json/runde9/START-CHROME-REST.md`.
  Die Bildmodelle der Vercel AI Gateway sind im kostenlosen Tarif gesperrt.
- Z-04, 27 dünne Seiten: MA-88 (Leistungstexte), MA-89 (Praxis der Anleitungen), MA-90 (ABUS-Datenblätter).
  Vorhängeschlösser und Schlüsseltresore brauchen eigene Fachtexte, weil Lexikon und Normen dazu nichts führen.
- Z-09 Ladezeit: MA-91 (Messung in der Produktion über HTTP/2).
- Z-12 Städteseiten: Bereit-Meldung der Sitzung „Lokal“.
