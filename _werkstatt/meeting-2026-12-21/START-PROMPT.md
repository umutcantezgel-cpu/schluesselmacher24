# Autonomer Start-Prompt · SCHLÜSSELMACHER24 · Meeting-Umsetzung (21.12.2026)

> **Für Claude Code (Opus 5.6):** Kopiere diesen gesamten Text als erste Nachricht in Claude Code. Der Auftrag läuft **vollständig autonom im Loop ohne Rückfragen**, bis alle umsetzbaren Anforderungen aus `_werkstatt/meeting-2026-12-21/ANFORDERUNGEN.md` erledigt, getestet, im Browser durchgeklickt, dokumentiert und auf dem Arbeitsbranch gepusht sind.

---

## Auftrag & Betriebsmodus

Du bist der leitende Entwickler für **SCHLÜSSELMACHER24** (`umutcantezgel-cpu/schluesselmacher24`).
Der Nutzer geht schlafen und erwartet beim Aufwachen eine **fertige, fehlerfreie, durchgehend geprüfte Umsetzung** jeder einzelnen umsetzbaren Kleinigkeit aus dem 96-Minuten-Meeting vom 21.12.2026.

**Regel Nr. 1 — Keine Rückfragen, im Loop bis fertig:**
- Stelle **keine** Rückfragen. Triff technisch saubere, risikoarme, konservative Entscheidungen im besten Wissen und Gewissen.
- Wenn eine Aufgabe echte Daten, Dateien, Preise, Rechtsfreigaben oder externe Dashboard-Schalter vom Inhaber braucht, **blockiere nicht**: dokumentiere den Punkt präzise in `_werkstatt/meeting-2026-12-21/OFFEN-FUER-INHABER.md`, baue die saubere Struktur/Validierung/UI vor und arbeite sofort am nächsten Punkt weiter.
- Arbeite **Welle für Welle im Loop**, bis jede umsetzbare ID `REQ-01` bis `REQ-65` entweder `erledigt` oder begründet `wartet-auf-inhaber` ist.

---

## Pflicht-Start (Schritt 0 — vor jeder Code-Änderung)

1. Lies vollständig:
   - `AGENTS.md`
   - `DESIGN.md`
   - `docs/FORTSCHRITT.md`
   - `_werkstatt/ausbau/LEITSTAND.md` (Grenzen `G1`–`G13`, Rote Linien `R1`–`R13`)
   - `_werkstatt/meeting-2026-12-21/ANFORDERUNGEN.md` (`REQ-01`–`REQ-65`)
   - `_werkstatt/meeting-2026-12-21/OFFEN-FUER-INHABER.md`
   - `node_modules/next/dist/docs/` für relevante Next.js-16-APIs (`G12`).
2. Git-Status & Branch-Abgleich:
   ```bash
   git fetch origin
   git status
   git log -n 5 --oneline origin/main
   git log -n 5 --oneline origin/claude/charming-heisenberg-q4ocfc
   git log -n 5 --oneline origin/claude/meeting-paket-2026-12-21
   ```
   - Arbeite auf dem Branch **`claude/meeting-paket-2026-12-21`** (abgeleitet von `origin/claude/charming-heisenberg-q4ocfc`).
   - **Nie** auf `main` pushen, **nie** `--force`, **nie** fremde Branches überschreiben (`G2`). Falls `origin/claude/charming-heisenberg-q4ocfc` neue Commits enthält, sauber prüfen/übernehmen, ohne bestehende Änderungen zu zerstören.
3. Lege `_werkstatt/meeting-2026-12-21/FORTSCHRITT-MEETING.md` an und pflege dort nach **jeder** Welle Status, Commit-Hash, Prüfergebnis und offene Punkte (eine kompakte Tabelle für `REQ-01`–`REQ-65`).

---

## Unverrückbare Grenzen & Schutzregeln

- **Öffentliches Repo (`G13`):** Niemals Einkaufspreise, Margen, Rabatte/Prozente, Hosting-Abokosten, Passwörter, `.env`, API-Keys, Kundendaten, private Namen oder private Fotos committen.
- **Datenweiche:** Jeder Projektbefehl **ausschließlich** über `_werkstatt/ausbau/werkzeuge/sicher.sh --json -- <befehl>`:
  - `_werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx tsc --noEmit`
  - `_werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx eslint .`
  - `_werkstatt/ausbau/werkzeuge/sicher.sh --json -- npx vitest run [pfade]`
  - `SM24_INDEXIERUNG=an _werkstatt/ausbau/werkzeuge/sicher.sh --json -- npm run build`
  - `_werkstatt/ausbau/werkzeuge/server.sh start|stop|status|neu`
- **Kein Live-Eingriff (`G3`):** Keine Änderungen an Vercel, Supabase, Stripe, Resend, DNS, Search Console oder `scripts/schaufenster.json`!
  - **Wichtiger Abgleich (`REQ-61`):** `scripts/schaufenster.json` steht seit `A-192` auf `"aktiv": false` (voller Betrieb). Ändere das **nicht** eigenmächtig — vermerke die Diskrepanz zum Meeting-Wunsch (`noindex` bis Google-Profil) klar in `OFFEN-FUER-INHABER.md`.
- **Keine echten Mails / Zahlungen / Formularsendungen (`G5`):** Nur erfundene Attrappen/Testdaten.
- **Rote Linien:**
  - `R1`: Eine Fassung für Mensch und Bot.
  - `R4`: Nichts erfinden (insbesondere keine erfundenen Normwerte, Preise, Produktdaten).
  - `R9`: Ehrliche Preise, kein „24/7“-Versprechen.
  - `R10`: Rechtstexte (Briefkasten-Disclaimer, 48h-Frist, Tracking/Consent) klar kennzeichnen für anwaltliche Prüfung — bestehende Freigaben nicht unbedacht brechen.
  - `R11`: Nichts von Wettbewerbern (Gräfe24, Sicher24) kopieren — nur UX-Prinzipien prüfen.
  - `R12`: **Kein Matrix-/Warner-Bros.-Bezug, keine geschützten Comicfiguren!** Technische Animationen bleiben 100 % eigenständige Werkstatt-/Schnittzeichnungs-Ästhetik.
  - `R13`: Berechtigungsnachweis in jedem Schlüsselweg.
- **Tabu-Zonen (`REQ-65`):**
  - Lokale Seiten **nicht** ändern (`src/components/lokal`, `src/lib/lokal`, `content/cities.json`, `standorte`).
  - Orchestrator-Akten in `_werkstatt/ausbau/*` **nicht** ändern (nur deine Dateien unter `_werkstatt/meeting-2026-12-21/` und `docs/FORTSCHRITT.md` erst bei Integration!).
  - **„Nicht die ganze Seite tot umbauen!“** Nur gezielte, saubere, getestete Änderungen laut `ANFORDERUNGEN.md`. Bewahre das schlichte, starke Design und die „Erweiterbare Anlage“-Animation.
- **Bewegung & Barrierefreiheit:** Jede neue Animation respektiert `prefers-reduced-motion` und `html[data-bewegung]`. Touch-Ziele ≥ 44 px, Kontrast WCAG ≥ 4,5:1 (auch beim roten Briefkasten-Hinweis!).
- **Verbindliche Prüfkette vor jedem Commit (Skill `verify`):** `tsc`, `eslint`, relevante + am Ende alle `vitest`-Tests, produktiver `build` und Browser-Sichtprüfung (390 px & 1440 px)!
- **Commit-Format:** Deutsch, `[M-2112-W#] …`, nach jeder grünen Welle committen und auf `origin/claude/meeting-paket-2026-12-21` pushen.

---

## Ausführungsplan in Wellen (Loop M1 → M9)

### Welle M1 · Startseite & Autoschlüssel-Anfrage (`REQ-01`, `REQ-03`–`REQ-11`, `REQ-60`)
1. `src/app/(site)/page.tsx`: `Leistungen und Produkte` vor `DirektBestellen` verschieben (`REQ-01`).
2. `content/car-key-services.json` + `src/app/(site)/autoschluessel/anfrage/`:
   - `gehaeuse-reparatur` und `fahrzeugoeffnung` aus dem Neuschlüssel-Flow entfernen (eigene Unterseiten behalten!) (`REQ-04`).
   - Komplettpaket bei „1 funktionierender Schlüssel“ ohne redundante Aufsplittung (`REQ-05`).
   - Fahrzeugsuche nach oben, „Sie finden Ihr Modell nicht?“ darunter (`REQ-03`).
   - `BESCHREIBUNG_MIN` (20 Zeichen) entfernen (`REQ-09`).
   - Keine Festpreise im Anfrage-Flow → „Auf Anfrage · Wir kontaktieren Sie / Wir rufen Sie zurück“ (`REQ-10`).
   - Stummes Blockieren am Weiter-Button prüfen & beheben (`REQ-08`).
   - Einheitliche Foto-Upload-Station mit 3 Blickwinkeln (inkl. **Spitze von vorn**) & Schritt-für-Schritt-Anleitung (`REQ-06`, `REQ-07`).
   - Vorgangsnummer klar sichtbar auf Bestätigung + Statusabruf (`REQ-11`); „out of place“-Bilder korrigieren (`REQ-60`).
3. Prüfen, testen (`vitest`, Browser 390/1440 px), committen & pushen.

### Welle M2 · Schlüssel nach Code (`REQ-12`–`REQ-21`)
1. Intro-Texte: „Möbel“ entfernen; **Haustür (PZ-Zylinder), Briefkasten, Vorhangschlösser, Spinde** (`REQ-12`).
2. Vollständiges Hersteller-Dropdown (ABUS → ASSA ABLOY … + „Sonstiger/Unbekannt“) (`REQ-14`).
3. **„Schlossart“** entfernen → Hersteller + **optionales** System (`REQ-15`; auch in `elektronische-zutrittsloesungen` & `schluessel-nach-vorlage` gegenprüfen!).
4. Einheitliche 3-Foto-Station mit Tooltip „Bitte Bild machen“ + Video-Platzhalter (nur aktiv bei vorhandener Datei) (`REQ-16`).
5. Symmetrischer Mengen-Wähler (`src/components/shop/mengen-waehler.tsx`) (`REQ-17`).
6. Sicherungskarte (beidseitig) bei Sperrschließung klar sichtbar (`REQ-18`).
7. Code-Beispielbild + Briefkasten-Hinweis (`REQ-20`) + **deutlich roter Haftungsausschluss** (`REQ-21`, WCAG-Kontrast beachten, `R10`).
8. Importstruktur für die 55 eBay-Anzeigen prüfen & kurz dokumentieren (`REQ-13`).
9. Prüfen, testen, committen & pushen.

### Welle M3 · BKS PZ88 & ABUS Magtec/Bravus — Release-Blocker (`REQ-22`–`REQ-35`)
1. **BKS PZ88 (`content/bks-pz88.json`, `src/lib/bks-pz88/`, `src/app/(site)/bks-pz-88/`):**
   - `doppel-standard` entfernen (immer Gefahrenfunktion anbieten) (`REQ-23`).
   - Verkürzte `27 mm`-Zylinder (`27/xx`): **beidseitige GF STRIKT verbieten** (nur `gf-einseitig-aussen`, 27 mm immer außen!). Beidseitig erst ab `31/31` bzw. `30/30` (Abweichung `30` vs. `31` explizit in `OFFEN-FUER-INHABER.md` dokumentieren — **nicht** blind erfinden!).
   - Zusatzschlüsselpreis `schluesselCents`: `1490` → `790` (`7,90 € inkl. MwSt.`, Gegenprüfung vermerkt) (`REQ-26`).
   - `0` Zusatzschlüssel erlauben; kein Sprung auf 90 Schlüssel beim Erhöhen der Zylinderanzahl; klare Anzeige „Sie haben bereits Y Schlüssel inklusive — möchten Sie weitere?“ (`REQ-27`).
   - Weg 1/Weg 2 bereinigen (`Einzelschließung / Gleichschließung`), „Schließgruppe 2 hinzufügen“ auf Sperrschließung **entfernen** (`REQ-22`, `REQ-29`).
2. **ABUS Magtec & Bravus (`content/abus-magtec.json`, `src/lib/abus-magtec/`, `src/app/(site)/abus-magtec/`):**
   - Weg 2 als „Sperrschließung“ benennen (`REQ-22`).
   - Verkürzte Maße: **NICHT `27/30`**, sondern asymmetrisch **`28/32`, `28/37`, `28/42`, `28/47`** (mit Not- und Gefahrenfunktion!). Falls Preise der 28er Stufen nicht im Briefing belegt sind: **nicht erfinden** (`G9`) → Anfrage-Hinweis oder vorhandenen Preis als vorläufig markieren + in `OFFEN-FUER-INHABER.md`! (`REQ-24`).
   - Modularität & echter Stahlsteg-Ziehschutz klar hervorheben + Rücksende-/Anpass-Hinweis bei Messfehler; Sondermaß auf Anfrage mit Maßeingabe (`REQ-25`).
   - Preishinweis „Erstauslieferung vs. Nachbestellung ab 6. Monat höher“ (`REQ-28`).
3. **Gemeinsame Konfigurator-Upgrades:**
   - Stückzahl-Deckel **`20`** + Sonderanfrage-/WhatsApp-Modal (`REQ-30`).
   - Stulpschraube-Option + Haftungshinweis Altschraube (`REQ-31`).
   - Markenneutrales Vorhängeschloss mit Profilzylinder-Vorrichtung — **nur mit `30/0` (`0/30`) Halbzylinder!** (`REQ-32`).
   - Alte Trennlinie/Animation ersetzen durch saubere SVG-Stiftbewegung + barrierefreie Hover-X-Ray-Schnittansicht-Komponente (ohne Matrix-/Warner-Bros.-Look, `R12`!) (`REQ-33`).
   - 48h-Zusammenfassung / „Ich bin sicher“-Checkbox (Entwurfshinweis `R10`) (`REQ-34`) + stabiles Autosave (`REQ-35`).
4. Prüfen, testen (alle neuen Grenzfälle als Vitest-Tests!), committen & pushen.

### Welle M4 · Schließanlagen komplett entschlacken & entbuggen (`REQ-36`–`REQ-46`)
1. **„Schließplan selbst anlegen“ entfernen** (`page.tsx:260`, `konfigurator/page.tsx:102`, Redirect von `schliessplan/page.tsx` auf `/schliessanlagen/konfigurator`) (`REQ-36`).
2. **`/schliessanlagen`:**
   - 3 obere `3×3`-Schlüsselbilder entfernen und durch saubere Platzhalter/Slots für `medien-paket/lose/L02` ersetzen (`REQ-39`).
   - Prozess-Text „Türen und Schlüsselplan“ → „Schließplan erstellen“ (`REQ-40`).
   - `system-erklaerung.tsx` & `content/systemerklaerungen.json`: **`Gleichschließung` und `Zentralschlossanlage` raus**, nur **HS**, **GHS** und **Erweiterbare Anlage** behalten; **GHS-Diagramm** in mindestens 2 Einzelschließungen je Gruppenschlüssel teilen (`REQ-41`).
   - Markenfreie **Beispiel-Schließanlage („Vorspeise“)** (`REQ-38`) + **Blanko-Schließplan-PDF** (druckbar/ausfüllbar) am Einstieg (`REQ-37`).
   - **B2B-/Großprojekt-Hinweis:** enge Zusammenarbeit mit den Werken BKS & ABUS inkl. gemeinsamer Vor-Ort-Planung (ohne Prozente/Rabatte!) (`REQ-46`).
3. **`projekt-konfigurator.tsx` (und `sicherheitscheck.tsx`):**
   - Alle 14 Teilpunkte aus `REQ-43` (a–n) exakt umsetzen — insbesondere:
     - **Schritt 8 (`id: 'schluessel'`) Endlosschleife entfernen!**
     - **Falsche Aussage in Zeilen 120 & 309 korrigieren!**
     - **`Budgetrahmen`**, **`Geplanter Einbautermin`**, **„im laufenden Jahr“**, **„noch offen“**, **„Fotos von Türen und Zylindern“**, **„weitere Immobilien“**, **„Nein, alle Schlüssel öffnen alle Türen“**, **„Noch nicht entschieden“** entfernen!
     - Durchgängig **Dropdowns** (Bauform inkl. **Vorhangschloss**, Maße!), alle Zähler auf **`0`** setzbar, „Tür hinzufügen“ nach oben, Gefahrenfunktion je Doppelzylinder, explizite Weiter/Weitere-Navigation!
     - **Lieferzeit `2–4 Wochen`** (abhängig von System, Größe, Saison, Auslastung)!
   - **Markenwahl (BKS/ABUS) + Werksprofil** (Admin-Vorbereitung Eigenprofil + Verlust-Ersatz-Hinweis) (`REQ-42`).
   - **Sicherungskarte kostenlos inklusive** (0 € / kein Aufpreis!) (`REQ-44`).
   - **Fertigen Schließplan als Grafik UND PDF-Download VOR dem Warenkorb/Checkout** anzeigen (`REQ-37`).
   - **Beratungsoptionen:** Hauptstelle (Google-Maps-Link/Consent), Vor Ort, Telefon **nur bezüglich Systeme** (vorab klar kommunizieren!), **kein Videocall**, optionales kostenpflichtiges Beratungsgespräch („auf Anfrage“) (`REQ-45`).
4. Prüfen, testen (Endlosschleife & PDF-Download im Browser verifizieren!), committen & pushen.

### Welle M5 · Panikschloss, Sicherheit, Shop, Warenkorb & DHL (`REQ-47`–`REQ-53`)
1. **Sicherheits-Entfernung (`REQ-53`):** `elektrisch-gesteuerte-fluchttueranlage`, `notausgangsverschluss` und `panik-und-alarmtaster` sauber aus `content/festartikel.json`, `src/app/(site)/sicherheitstechnik/page.tsx`, `[slug]/page.tsx`, `src/lib/leistungen/wissen.ts`, `content/lexikon.json`-Querverweisen entfernen (0 tote Links/404!). **Elektronische Türschließer, 12V/Code-Tastatur, Videoüberwachung und Türöffner UNBEDINGT BEHALTEN!**
2. **Panikschloss (`REQ-52`):** `bks-panikschloss-serie-19` & `21` (sowie `18`/`23` abgleichen) zu **„Panikschloss auf Anfrage“** mit **Panikfunktionen `E`, `B`, `D`, `C`** (`C` = Schließzwang, als „sehr selten“ markiert!) vereinfachen + neuen belegten SEO-Ratgeberartikel erstellen (`R4`).
3. **Shop „auf Anfrage“ (`REQ-48`)**, **BURG-WÄCHTER / ABUS HomeTec Pro** sauber zuordnen (`REQ-51`).
4. **Warenkorb:** „Position entfernen / löschen“-Button deutlich größer (≥ 44 px) (`REQ-47`).
5. **DHL** als Versandpartner überall sachlich einbinden (`REQ-49`); Stripe-Zahlarten prüfen ohne Live-Keys anzufassen (`REQ-50`).
6. Prüfen, testen, committen & pushen.

### Welle M6 · Globale UX, E-Mails, Tracking, Login & Anrede (`REQ-54`–`REQ-59`)
1. **Wiederkehrende Hilfe-/Aufmaß-Box** (Anfang, Mitte, Ende der Konfiguratoren, eigene Sprechblase ohne Comic-Lizenzproblem!) (`REQ-54`).
2. **Alle E-Mail-Vorlagen** (`src/lib/mail/html.ts` & `src/lib/mail/vorlagen/*.ts`) sauber und einheitlich neu gestalten — Formular-Herkunft + Vorgangsnummer auf den ersten Blick erkennbar (`REQ-55`).
3. **Kunden-Login-Architekturkonzept** in `_werkstatt/meeting-2026-12-21/KUNDEN-LOGIN-KONZEPT.md` (Payload Auth vs. Supabase, niedrigste Profikosten, kein Tarifwechsel!) (`REQ-56`).
4. **DSGVO-Tracking-Hook (strict Opt-in!)** + Datenschutz-/Cookie-Textentwurf (`R10`, 0 Requests vor Consent!) (`REQ-57`).
5. **Anrede-Dropdown** überall auf `Herr` / `Frau` / `Divers` (optional) vereinheitlichen (`REQ-58`).
6. **R11/R12-Audit** auf eigenem Diff + bestehenden Easter-Egg-Komponenten (`REQ-59`).
7. Prüfen, testen, committen & pushen.

### Welle M7 · Medien-Vorbereitung & ZIP-Library-Anbindung (`REQ-02`, `REQ-19`, `REQ-64`)
1. Prüfe `_werkstatt/meeting-2026-12-21/medien-paket/` — liegen bereits fertige ZIPs vor (z. B. `medien-L01.zip` …)? Falls ja: prüfen, konvertieren, in `src/bilder/` + `src/bilder/register.ts` mit Alt-Texten & `ImageObject` einbinden.
2. Falls noch keine ZIPs vorliegen: saubere Einlese-Checkliste und stabile Bild-Slots mit `aspect-ratio` (CLS = 0) sicherstellen, damit die spätere Übernahme sofort per Drop-in gelingt.

### Welle M8 · Wettbewerbs-UX-Benchmark (read-only) (`REQ-62`)
1. Besuche lesend (`G1`, ≤ 1 Abruf/s, **keine** Bestellungen/Formularsendungen!) **Gräfe24** und **Sicher24**.
2. Vergleiche Zylinder-, Sperrschließungs- und Schließanlagen-Flows bis vor die Zahlung.
3. Schreibe sachliche UX-Beobachtungen (ohne Text-/Bildübernahme, `R11`) in `_werkstatt/meeting-2026-12-21/WETTBEWERB-CHECK.md`. Setze nur offensichtliche, risikoarme Usability-Verbesserungen innerhalb unseres Scopes um.

### Welle M9 · Vollabnahme & End-to-End-Klicktest (`REQ-63`, `REQ-65`)
1. Vollständige Prüfkette über `sicher.sh`:
   - `npx tsc --noEmit` → **0 Fehler**
   - `npx eslint .` → **0 Fehler, 0 Warnungen**
   - `npx vitest run` → **alle Tests grün**
   - `SM24_INDEXIERUNG=an _werkstatt/ausbau/werkzeuge/sicher.sh --json -- npm run build` → **grün**
2. Produktionsnahen Server starten (`_werkstatt/ausbau/werkzeuge/server.sh start`) und **jeden Flow wirklich durchklicken** (Desktop 1440×900 & Mobil 390×844):
   - Startseite (Reihenfolge + Links)
   - Autoschlüssel-Anfrage (alle Zweige, Uploads, 0 Zeichen Beschreibung, kein Festpreis, Bestätigung + Vorgangsnummer)
   - Schlüssel nach Code (Hersteller-Dropdown, kein „Schlossart“, 3-Foto-Station, roter Briefkasten-Disclaimer, Sicherungskarte, symmetrischer Mengen-Wähler)
   - BKS PZ88 (kein Standard ohne GF, `27/35` nur einseitig, `7,90 €` Zusatzschlüssel, `0` Zusatzschlüssel, 10 Zylinder ≠ 90 Schlüssel, keine Schließgruppe 2, Deckel `20` + Popup, Stulpschraube, Vorhängeschloss nur `30/0`)
   - ABUS Magtec/Bravus (Weg 2 Sperrschließung, `28/32`–`28/47`, kein `27/30`, modular, Erstauslieferung/6-Monats-Hinweis)
   - Schließanlagen (kein „Schließplan selbst anlegen“, Redirect funktioniert, Blanko-PDF, nur HS/GHS/Erweiterbar, GHS mit ≥ 2 Türen, Wizard ohne Step 8/Budget/Einbautermin/Fotos von Türen, Dropdowns, `0` Türen, `2–4 Wochen`, kostenlose Sicherungskarte, PDF vor Warenkorb, Beratungsoptionen ohne Videocall)
   - Warenkorb (großer Löschen-Button, DHL) + Sicherheitstechnik (Panikschloss E/B/D/C, keine Fluchttüranlage/Notausgangsverschluss/Panik-Alarmtaster, Türschließer/Video/Zutritt noch da!)
   - Cookie-Banner (0 Tracking vor Einwilligung) + Statusabruf („Stand ansehen“, keine verschobenen Bilder).
3. Server stoppen (`server.sh stop`).
4. Abschlussbericht in `_werkstatt/meeting-2026-12-21/FORTSCHRITT-MEETING.md` (mit Übersicht: `erledigt`, `wartet-auf-inhaber`, Prüfergebnisse, Commit-Liste) final committen & auf `origin/claude/meeting-paket-2026-12-21` pushen.

---

## Stopp-Bedingung (Definition of Done)

Beende den Loop **erst**, wenn:
- Alle umsetzbaren `REQ-01`–`REQ-65` abgeschlossen oder sauber als `wartet-auf-inhaber` in `OFFEN-FUER-INHABER.md` belegt sind,
- `tsc`, `eslint`, `vitest` und `build` **komplett grün** sind,
- alle Kern-Flows im Browser real durchgeklickt wurden,
- kein `G13`-Verstoß im `git diff origin/claude/charming-heisenberg-q4ocfc...HEAD` steckt,
- alle Änderungen auf `origin/claude/meeting-paket-2026-12-21` gepusht sind.

Danach eine knappe, klare deutsche Abschluss-Zusammenfassung für den Nutzer beim Aufwachen ausgeben (Branch, Commit, Tests, erledigte Wellen, offene Inhaber-Punkte).
