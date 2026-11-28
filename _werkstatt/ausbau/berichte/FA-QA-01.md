# Bericht FA-QA-01 · Pflichttests je Hauptprozess bis in den Admin

Stand: 28.11.2026 · Prüfer · Auftrag `pakete/FA-QA-01.md` mit Nachtrag vom 28.11.2026 (P-14 bis P-18) · Prüfstand d665e82. Abnahmebogen: [FA-QA-01-abnahme.md](FA-QA-01-abnahme.md).

## Ergebnis
- 18 Läufe P-01 bis P-18 als Browserläufe gegen den Produktions-Build mit frischer lokaler Datenbank, vom ersten Klick bis zum Vorgang im Admin (Browser, angemeldet). Kundenstrecken auf Chromium Desktop sowie mit den Profilen iPhone 13, iPad (gen 7) und Pixel 7. WebKit ist nicht installiert (nicht nachinstalliert).
- Stand: 13 bestanden, 3 teilweise (P-04 E-Mail, P-05 Label, P-06 Produkt und Zahlung, jeweils Grenzen der Testumgebung oder fehlende Artikel), 2 mit Befund am Produkt (P-11, P-13). P-12 bestanden mit Rechtetabelle für Mitarbeiter und Inhaber.
- Befund B1: Partnerbetrieb freischalten ohne Voraussetzungen zeigt im Admin nur „Something went wrong.“ (`partner-pruefung.ts` wirft einfache `Error`).
- Befund B2: `/schluessel-nach-code` hat auf Telefonen 49 bis 71 px seitliche Überbreite, sobald ein Codeartikel mit Codebereich da ist (`linien-zeile.tsx` Zeile 53, `whitespace-nowrap`).
- `reste.mjs` (vorhanden aus FA-QA-03A): 10 Funde, alle Anwaltsplatzhalter im Partnervertrag-PDF (bekannt, R10).

## Wege der Testumgebung
- Build in einer Prüfkopie `/home/user/sm24-pflicht` (git archive d665e82, node_modules der Probe-Kopie mit Platzhalter `server-only`), Datenbank `sm24_pflicht` auf dem lokalen Postgres, alles über `sicher.sh --pg`. Das Repository blieb dabei unberührt.
- Absenderadresse je Browserkontext aus den Dokumentationsnetzen (RFC 5737) im Kopf `x-forwarded-for`: Die Ratenbegrenzung des Servers bleibt unverändert, trifft aber nicht alle Läufe gemeinsam.
- Mail-Attrappe für die Autoschlüssel-Freigabe (`werkzeuge/pflicht-link.ts`): Ohne Mailanbieter entsteht beim Freigeben kein Link; das Skript bildet ihn genau wie der Freigabe-Hook (neuer Schlüssel, nur Hash am Vorgang). Status, Preis und Anzahlung setzt der Lauf im Admin-Browser.
- Zahlung: Testweg des Bestands (Vorgang „offen“, im Admin von Hand „Bezahlt“).

## Beobachtungen ohne Befund
- Die Bestellung eines Standardartikels (Türgarnitur, P-14) steht im Admin unter Bereich „schluessel-nach-code“ (OFFENE FRAGE, ob gewollt).
- Gehäuse-Anfragen haben im Admin keinen Reiter „Freigabe“ (P-06): Wie Preis und Zahlung nach der Prüfung laufen, ist offen (OFFENE FRAGE an die Inhaberin).
- Ohne Mailanbieter hat der Kunde nach einer kostenlosen Anfrage keinen Link zu seiner Vorgangsseite; die Statusseite sagt „finden Sie … in unserer E-Mail“. In der Produktion mit Mail unkritisch.
- In der Erkundung (gesperrte Uploads durch Ratenbegrenzung) blieb „Weiter“ trotz nicht hochgeladener Datei bedienbar; erst das Absenden meldet klar, was fehlt.

## Abnahme durch den Orchestrator (28.11.2026, 23:10 MEZ)
- Lauf, Protokolle und Kontaktbögen gesichtet (P-01: Anfrage, Freigabe, Buchung bis „Termin bestätigt“ mit SM24-T-2026-0001; damit ist die verbindliche Buchung jetzt auch im Browser belegt, nicht mehr nur in DB-Tests). Abgenommen.
- **B1 behoben (FA-QA-01-FIX):** `partner-pruefung.ts` wirft `APIError(…, 400)`. Payload blendet nur Fehler mit Status 500 aus (`isErrorPublic`: Status ungleich 500 gilt als öffentlich), der Admin zeigt damit den deutschen Grund. Test `src/payload/hooks/partner-pruefung.test.ts`.
- **B2 behoben:** `whitespace-nowrap` am Codebereich entfernt (Text aus dem Admin muss umbrechen dürfen, A-068); Test in `shop-seiten.test.tsx`.
- **Offene Frage Bereich der Shop-Bestellung entschieden:** Reine Shop-Artikel laufen unter „Tür- und Schließtechnik“, mit Codeschlüssel unter „Schlüssel nach Code“, mit Zylindern unter „Gleichschließende Zylinder“ (`bestellBereich` in `src/lib/kasse.ts`, Test `kasse.test.ts`). Der Versand-Reiter hängt nur an der Art „Bestellung“ und bleibt.
- Gehäuse-Freigabe: wartet auf die angekündigten Unterlagen der Inhaberin zum Gehäuseumbau (MA-68).
- „Weiter“ bei gescheitertem Upload: Absenden meldet klar, was fehlt; kein Datenverlust. Bleibt als Verbesserung vorgemerkt, kein Befund.
- Prüfkette nach den Korrekturen: Typprüfung, Lint, Unit 5440, DB 206 grün.

## Nachlauf P-11 und P-13 (28.11.2026, gegen 23:45 MEZ)
- Prüfkopie `/home/user/sm24-pflicht` auf Stand 6d705ee gebracht (`git archive`), Build mit `sm24_pflicht` (Migration systemerklaerungen, Livegang-Prüfung 24152 Texte ohne Fund, 210/210 Seiten).
- `pflichttests.mjs --nur P-11,P-13`: beide **bestanden** auf Desktop, iPhone, iPad, Android. B1: Meldung im Admin „Von „eingegangen“ nach „freigeschaltet“ geht es nicht direkt.“ und „Vor der Freischaltung fehlt (12): …“. B2: `/schluessel-nach-code` auf iPhone 13 und Pixel 7 mit 0 px Überbreite.
- Protokolle P-11.json und P-13.json sowie der Kontaktbogen P-11 sind damit auf dem neuen Stand.
