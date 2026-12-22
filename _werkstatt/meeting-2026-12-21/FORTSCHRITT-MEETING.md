# Fortschritt · Meeting-Paket 21.12.2026

Branch `claude/meeting-paket-2026-12-21`, abgeleitet von `claude/charming-heisenberg-q4ocfc` (Stand d1d3c386, A-194 Ü3).
Kein Push auf `main`: Das Paket wartet auf die Durchsicht des Nutzers. Anforderungen: `ANFORDERUNGEN.md`, Fragen an den
Inhaber: `OFFEN-FUER-INHABER.md`.

Stand-Werte: `offen` · `in Arbeit` · `erledigt` · `wartet-auf-inhaber` (gebaut, soweit es ohne seine Angabe geht).

## Wellen

| Welle | Inhalt | Stand | Commit | Prüfergebnis |
| --- | --- | --- | --- | --- |
| M1 | Startseite, Autoschlüssel-Anfrage | offen | | |
| M2 | Schlüssel nach Code | offen | | |
| M3 | BKS PZ88, ABUS Magtec/Bravus | offen | | |
| M4 | Schließanlagen | offen | | |
| M5 | Panikschloss, Sicherheit, Shop, Warenkorb, DHL | erledigt | 5b8756dc | tsc 0, ESLint 0, Vitest 8980 grün (Zeitüberschreitungen nur unter Last, einzeln grün), Build, 22 Ansichten und Klickweg bei 390/1440 px ohne Mangel, 7 Weiterleitungen 308 |
| M6 | Hilfe-Box, E-Mails, Login-Konzept, Tracking, Anrede | offen | | |
| M7 | Medien-Plätze | offen | | |
| M8 | Wettbewerbs-Check | erledigt | dieser Commit | nur lesend, Grenzen im Dokument |
| M9 | Vollabnahme und Klicktest | offen | | |

## Anforderungen

| ID | Welle | Prio | Inhalt | Stand | Beleg oder Rest |
| --- | --- | --- | --- | --- | --- |
| REQ-01 | M1 | P1 | Reihenfolge tauschen | offen | |
| REQ-02 | M7 | P1 | Autobilder & Einfahr-Animationen | offen | |
| REQ-03 | M1 | P1 | Fahrzeugsuche nach oben | offen | |
| REQ-04 | M1 | P0 | Unpassende Optionen aus dem Neuschlüssel-Flow entfernen | offen | |
| REQ-05 | M1 | P1 | Redundante Leistungsauswahl vereinfachen | offen | |
| REQ-06 | M1 | P1 | Schlüsselspitze von vorn + Beispielbilder | offen | |
| REQ-07 | M1 | P1 | Foto-Upload in einer Station | offen | |
| REQ-08 | M1 | P0 | Kontakt-/Weiter-Bug beheben | offen | |
| REQ-09 | M1 | P0 | 20-Zeichen-Minimum entfernen | offen | |
| REQ-10 | M1 | P0 | Keine Festpreise in Autoschlüssel-Anfrage | offen | |
| REQ-11 | M1 | P1 | Ziel-E-Mail & Vorgangsnummer | offen | |
| REQ-12 | M2 | P1 | Einstiegs-Untertitel aufräumen | offen | |
| REQ-13 | M2 | P3 | 55 eBay-Anzeigen als Vorlagen spiegeln | offen | |
| REQ-14 | M2 | P1 | Vollständiges Hersteller-Dropdown | offen | |
| REQ-15 | M2 | P0 | „Schlossart“ entfernen → Hersteller + optionales System | offen | |
| REQ-16 | M2 | P1 | Code-Eingabe + 3-Foto-Pflicht/Tooltip + Video-Platzhalter | offen | |
| REQ-17 | M2 | P2 | Symmetrischer Mengen-Wähler (`+`/`-`) | offen | |
| REQ-18 | M2 | P1 | Sicherungskarte (beidseitig) bei Sperrschließung | offen | |
| REQ-19 | M7 | P1 | Icons → generierte freigestellte Realbilder | offen | |
| REQ-20 | M2 | P1 | Beispielbild „Wo steht der Code?“ + Briefkasten-Hinweis | offen | |
| REQ-21 | M2 | P0 | Roter Haftungsausschluss bei Briefkasten-Aufklebern | offen | |
| REQ-22 | M3 | P0 | Weg 1 / Weg 2 & Begriffe entwirren | offen | |
| REQ-23 | M3 | P0 Blocker | BKS PZ88 Gefahrenfunktion (Release-Blocker!) | offen | |
| REQ-24 | M3 | P0 Blocker | ABUS Bravus & Magtec verkürzte Maße | offen | |
| REQ-25 | M3 | P1 | Modularität & echter Ziehschutz | offen | |
| REQ-26 | M3 | P0 | BKS PZ88 Zusatzschlüsselpreis | offen | |
| REQ-27 | M3 | P0 Blocker | Schlüsselanzahl-Bugs beheben | offen | |
| REQ-28 | M3 | P1 | ABUS Magtec Preishinweis (Erstauslieferung vs. Nachbestellung) | offen | |
| REQ-29 | M3 | P0 | „Schließgruppe 2 hinzufügen“ bei Sperrschließung ENTFERNEN | offen | |
| REQ-30 | M3 | P1 | Stückzahl-Deckel `20` + Sonderanfrage/WhatsApp-Popup | offen | |
| REQ-31 | M3 | P1 | Stulpschraube-Option | offen | |
| REQ-32 | M3 | P1 | Vorhängeschloss mit Profilzylinder-Vorrichtung | offen | |
| REQ-33 | M3 | P1 | Zylinder-Visuals & X-Ray-Schnittansicht | offen | |
| REQ-34 | M3 | P2 | Zusammenfassung & 48h-Prüffrist | offen | |
| REQ-35 | M3 | P1 | Robustes Autosave / Zwischenspeicher | offen | |
| REQ-36 | M4 | P0 Blocker | „Schließplan selbst anlegen“ KOMPLETT ENTFERNEN | offen | |
| REQ-37 | M4 | P0 | Schließplan-PDF am Einstieg & VOR der Kasse | offen | |
| REQ-38 | M4 | P1 | Beispiel-Schließanlage als „Vorspeise“ | offen | |
| REQ-39 | M4 | P1 | Die 3 oberen `3×3`-Schlüsselbilder auf `/schliessanlagen` ENTFERNEN | offen | |
| REQ-40 | M4 | P2 | Prozess-Überschrift vereinfachen | offen | |
| REQ-41 | M4 | P0 | „Die 5 Systeme in einfacher Sprache“ aufräumen | offen | |
| REQ-42 | M4 | P1 | Markenwahl (BKS/ABUS) + Werksprofil/Eigenprofil | offen | |
| REQ-43 | M4 | P0 Blocker | Wizard `projekt-konfigurator.tsx` komplett entschlacken & entbuggen | offen | |
| REQ-44 | M4 | P0 Blocker | Sicherungskarte bei Schließanlage KOSTENLOS inklusive | offen | |
| REQ-45 | M4 | P1 | Beratungsoptionen & kostenpflichtiges Gespräch | offen | |
| REQ-46 | M4 | P1 | B2B / Großprojekte (Hotels, Kliniken, Pflege, Behörden, Gewerbe) | offen | |
| REQ-47 | M5 | P1 | Button „Position entfernen / löschen“ vergrößern | teilweise | Warenkorb und Schublade fertig (`ui/entfernen-knopf.tsx`), Konfiguratoren folgen mit M3/M4 |
| REQ-48 | M5 | P0 | Online-Shop vereinfacht „auf Anfrage“ | erledigt | Test: jeder Artikel ohne bestätigten Preis führt in die Anfrage; nur BKS PZ 88 kaufbar |
| REQ-49 | M5 | P1 | DHL als Vertrauenssignal | erledigt | Warenkorb, Kasse, Kundenservice, Artikel, Code, BKS PZ 88, Berater; Bestätigung siehe OFFEN |
| REQ-50 | M5 | P2 | Stripe als Zahlungsabwickler | wartet-auf-inhaber | Zahlarten nur mit Stripe-Konfiguration (Tests); Live-Konto beim Inhaber |
| REQ-51 | M5 | P2 | Elektronische Zusatzlösungen (auf Anfrage) | erledigt | HomeTec → ABUS, secuENTRY → BURG-WÄCHTER per Test; Überschrift „Produkte auf Anfrage“ |
| REQ-52 | M5 | P1 | BKS Panikschloss vereinfachen + Funktionen E/B/D/C + SEO-Ratgeber | erledigt | `/artikel/panikschloss-auf-anfrage`, `/ratgeber/panikschloss-welche-funktion` |
| REQ-53 | M5 | P0 Sicherheit | Elektriker-pflichtige Fluchttür-Elektrik ENTFERNEN (nicht alles Elektronische!) | erledigt | Drei Positionen entfernt, 7 Weiterleitungen; Behaltenes per Test gesichert |
| REQ-54 | M6 | P1 | Wiederkehrende Hilfe-/Aufmaß-Box (Anfang, Mitte, Ende) | offen | |
| REQ-55 | M6 | P1 | Alle E-Mail-Vorlagen neu gestalten | offen | |
| REQ-56 | M6 | P1 | Kunden-Login & Dashboard („ganz, ganz wichtig“) | offen | |
| REQ-57 | M6 | P1 | DSGVO-konformes Interaktions-/Funnel-Tracking | offen | |
| REQ-58 | M6 | P2 | Sauberes Anrede-Dropdown | offen | |
| REQ-59 | M6 | P0 | SEO-Dichte, Urheberrecht & R12 | offen | |
| REQ-60 | M1 | P1 | Bildplatzierungen („out of place“) korrigieren | offen | |
| REQ-61 | M9 | P0 | Status-Abgleich `A-192` vs. Meeting (`noindex`) | offen | |
| REQ-62 | M8 | P2 | Wettbewerbs-UX-Check (`Gräfe24` & `Sicher24`) | erledigt | `WETTBEWERB-CHECK.md`; Prinzipien 1 bis 5 folgen im Code nach M3 |
| REQ-63 | M9 | P0 Blocker | Vollständiger End-to-End-Klicktest | offen | |
| REQ-64 | M7 | P1 | Medien-Integration (`medien-paket/`) | offen | |
| REQ-65 | M9 | P0 | Minimal-invasiv arbeiten („nicht die ganze Seite tot umbauen“) | offen | |
