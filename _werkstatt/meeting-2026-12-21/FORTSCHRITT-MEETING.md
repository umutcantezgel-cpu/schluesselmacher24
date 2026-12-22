# Fortschritt · Meeting-Paket 21.12.2026

Branch `claude/meeting-paket-2026-12-21`, abgeleitet von `claude/charming-heisenberg-q4ocfc` (Stand d1d3c386, A-194 Ü3).
Kein Push auf `main`: Das Paket wartet auf die Durchsicht des Nutzers. Anforderungen: `ANFORDERUNGEN.md`, Fragen an den
Inhaber: `OFFEN-FUER-INHABER.md`.

Stand-Werte: `offen` · `in Arbeit` · `erledigt` · `wartet-auf-inhaber` (gebaut, soweit es ohne seine Angabe geht).

## Abschlussbericht (22.12.2026, 04:40)

**Stand:** 56 von 65 Anforderungen erledigt, 9 warten auf den Inhaber (REQ-02, 06, 13, 19, 20, 24, 50, 61, 64) und sind gebaut,
soweit es ohne seine Angabe geht. Letzter Code-Commit `9ae13ad1`. Nichts auf `main`, kein Eingriff in Vercel, Supabase, Stripe,
Resend oder DNS, `scripts/schaufenster.json` unverändert.

**Endlauf** (`tore.sh b --db` auf `9ae13ad1`): Der Container startete nach dem elften von dreizehn Schritten neu. Rundgang und
Onpage sind danach gegen denselben Build nachgeholt.

| Prüfung | Ergebnis |
| --- | --- |
| Typen, ESLint | 0 Fehler, 0 Warnungen |
| Unit-Tests | 9873 grün, 2 übersprungen (593 Dateien) |
| Datenbanktests | 260 grün (41 Dateien) |
| Build, JS-Budget, Kollision | grün; Budget-Grundlinie mit Begründung angehoben |
| Browserblick 390 und 1440 px | 26 Ansichten ohne Mangel |
| Rundgang | 222 Seitenansichten, 0 Konsolen-, Hydration- und Ladefehler, größter CLS 0,008 |
| Onpage | 234 Seiten, 0 rote Befunde |

**Klickprobe** (gebauter Stand mit lokaler Testdatenbank, erfundene Angaben und Attrappen-Bilder, fremde Adressen gesperrt):

- 13 Formularwege je bei 390 und 1440 px bis zur Vorgangsnummer (26 von 26): Autoschlüssel, Gehäuse, Code, Vorlage, Einschicken,
  Schließanlage, Zutritt, Sicherheitscheck, Beratung, Kontakt, Vor-Ort, Partner, Tür- und Schließtechnik. Vier Schlüsselwege
  zusätzlich ohne jede Beschreibung.
- Kauf BKS PZ 88 mit 27/35 einseitig, Stulpschraube und Neuladen dazwischen bis zur Bestellnummer, beide Breiten.
- Magtec: 28 mm außen nur mit Gefahrenfunktion, innen 32, 37, 42, 47. Zylinder 1→10→1→20, bei 25 öffnet der Dialog.
- Schließanlage: neun Schritte, Plan-PDF vor dem Absenden, Vorlage-PDF, alte Adresse leitet um.
- Einwilligung: ohne Zustimmung keine Anfrage an fremde Adressen und keine Cookies. 182 interne Links ohne Fehler.
- Rückfrage beim Verlassen mit gewählter Datei; Statusseite springt zu Ergebnis und Meldung.

**Unabhängiger Endabgleich** aller 65 Anforderungen gegen den Code: eine Lücke (Kopie des Schließplans an den Kunden) und rund 40
Detailfunde; „muss“ und „sollte“ sind mit `b63dc950` behoben oder stehen als Frage in `OFFEN-FUER-INHABER.md`.

**Nicht geprüft:** echte Telefone und Mailprogramme (nur Chromium), echte Zahlung und echter Mailversand (laut Auftrag ausgeschlossen).

**Vor dem Übernehmen auf `main`:** Stoppliste in `OFFEN-FUER-INHABER.md`, Abschnitt 0, und die Folgeliste unten.

## Nachtrag M-2112b (22.12.2026): offene Punkte umgesetzt

Auftrag vom 22.12.2026: alles live, offene Punkte so weit wie möglich umsetzen. Was gilt und worauf es beruht, steht in
`ENTSCHEIDUNGEN-UMSETZUNG.md` (E-01 bis E-20). Stand danach: 60 von 65 Anforderungen erledigt, fünf warten auf den Inhaber
(REQ-02 Autobilder, REQ-13 eBay-Export, REQ-24 Preise ABUS 28/xx und Bravus, REQ-50 Stripe-Freischaltung, REQ-64 Autobilder und
Videos). REQ-61 ist entschieden (E-15).

**Gegenprüfung** durch drei unabhängige Prüfer (Sicherheit und Datenschutz, Kaufwege und Zahlung, Texte und Vorlagen), jeder Befund
danach von einem zweiten angegriffen: kein Befund, der den Livegang verhindert hätte. Behoben sind unter anderem die Anmeldung
ohne JavaScript (Verweisregel `strict-origin` statt `no-referrer`), stornierte Vorgänge ohne Online-Zahlung, Texte, die auch ohne
Online-Zahlung stimmen müssen, und eine Vorlage für fehlende Nachweise.

Die Folgeliste unten ist mit Punkt 1, 5, 6 und dem Schwebeknopf-Teil von Punkt 9 abgearbeitet.

## Wellen

| Welle | Inhalt | Stand | Commit | Prüfergebnis |
| --- | --- | --- | --- | --- |
| M1 | Startseite, Autoschlüssel-Anfrage | erledigt | 4ba55ded | tsc 0, ESLint 0, Vitest 9186 grün, Build, 22 Ansichten bei 390/1440 px ohne Mangel, Anfrageweg bis zur Foto-Station ohne Konsolenfehler |
| M2 | Schlüssel nach Code | erledigt | 4ba55ded | zusammen mit M1 geprüft |
| M3 | BKS PZ88, ABUS Magtec/Bravus | erledigt | 2330068b | tsc 0, ESLint 0, Vitest 9329 grün, Datenbanktests 254 grün, Build, 20 Ansichten ohne Mangel, Klickweg (27/35, 28/32, 1→10→1→20, Dialog bei 25, Schnittansicht) ohne Konsolenfehler, 2 Weiterleitungen 308 |
| M4 | Schließanlagen | erledigt | eb5f62e2 | tsc 0, ESLint 0, Vitest 9293 grün, Build, 14 Ansichten ohne Mangel, alle neun Schritte bei 390/1440 px durchgeklickt, Plan-PDF vor dem Absenden und Vorlage-PDF geladen und angesehen, 2 Weiterleitungen 308 |
| M5 | Panikschloss, Sicherheit, Shop, Warenkorb, DHL | erledigt | 5b8756dc | tsc 0, ESLint 0, Vitest 8980 grün (Zeitüberschreitungen nur unter Last, einzeln grün), Build, 22 Ansichten und Klickweg bei 390/1440 px ohne Mangel, 7 Weiterleitungen 308 |
| M6 | Hilfe-Box, E-Mails, Login-Konzept, Tracking, Anrede | erledigt | 0be45168 | tsc 0, ESLint 0, Vitest 9711 grün, Datenbanktests der Welle grün, Mails in 43 Mustern gesichtet |
| M7 | Medien-Plätze | wartet-auf-inhaber | 0be45168 | Plätze und Anleitung fertig, keine ZIP-Lieferung vorhanden |
| M8 | Wettbewerbs-Check | erledigt | 147f4d4b, 0be45168 | nur lesend; Prinzipien 1 bis 5 mit M6 umgesetzt |
| M9 | Vollabnahme und Klicktest | erledigt | 9ae13ad1 | Endlauf komplett grün, siehe Abschlussbericht |

## Anforderungen

| ID | Welle | Prio | Inhalt | Stand | Beleg oder Rest |
| --- | --- | --- | --- | --- | --- |
| REQ-01 | M1 | P1 | Reihenfolge tauschen | erledigt | „Leistungen und Produkte“ steht direkt nach den Aufgaben-Kacheln, „Direkt bestellen“ danach (Test zur Reihenfolge) |
| REQ-02 | M7 | P1 | Autobilder & Einfahr-Animationen | wartet-auf-inhaber | Zwölf Markenplätze gebunden, zeigen bis zur Lieferung vorhandene Bilder; Einfahr-Animation in `medien-paket/EINLESEN.md` beschrieben, Lieferung L03 und L05 fehlt |
| REQ-03 | M1 | P1 | Fahrzeugsuche nach oben | erledigt | Markenraster und Suche zuerst, Fotos danach |
| REQ-04 | M1 | P0 | Unpassende Optionen aus dem Neuschlüssel-Flow entfernen | erledigt | Gehäuse und Fahrzeugöffnung aus dem Ablauf entfernt; Fahrzeugöffnung führt über den Kontakt |
| REQ-05 | M1 | P1 | Redundante Leistungsauswahl vereinfachen | erledigt | Bei einem funktionierenden Schlüssel nur noch das Komplettpaket Zweitschlüssel |
| REQ-06 | M1 | P1 | Schlüsselspitze von vorn + Beispielbilder | erledigt | Drei Plätze (Seite 1, Seite 2, Spitze von vorn) mit eigenen 3D-Bildern (E-19); echte Fotos ersetzen sie später an derselben Stelle |
| REQ-07 | M1 | P1 | Foto-Upload in einer Station | erledigt | Eine nummerierte Foto-Station in allen Schlüsselwegen (`schluessel-fotos.tsx`) |
| REQ-08 | M1 | P0 | Kontakt-/Weiter-Bug beheben | erledigt | „Weiter“ nennt jede Lücke am Feld; Fahrzeugschein nachreichbar, jetzt auch online über den persönlichen Link (E-07), ohne Nachweis keine Fertigung |
| REQ-09 | M1 | P0 | 20-Zeichen-Minimum entfernen | erledigt | Autoschlüssel, Vorlage, Gehäuse, Fahrzeug-Anfragen: Beschreibung freiwillig; Anfrage, Beratung, Kontakt, Vor-Ort: ein Wort genügt; Browser und Server gleich |
| REQ-10 | M1 | P0 | Keine Festpreise in Autoschlüssel-Anfrage | erledigt | Überall „Auf Anfrage“; Preis laut Regeln nur in der internen Notiz. AGB-Text weicht ab: OFFEN |
| REQ-11 | M1 | P1 | Ziel-E-Mail & Vorgangsnummer | erledigt | Ein Bauteil für die Vorgangsnummer mit „Nummer kopieren“ auf jeder Bestätigung, „Stand ansehen“ springt zum Ergebnis; Zieladresse steht in der Betriebskonfiguration (OFFEN 20) |
| REQ-12 | M2 | P1 | Einstiegs-Untertitel aufräumen | erledigt | Haustür, Briefkasten, Vorhangschloss, Spind, auch sobald Codeprodukte da sind; „Möbel“ entfernt |
| REQ-13 | M2 | P3 | 55 eBay-Anzeigen als Vorlagen spiegeln | wartet-auf-inhaber | Einlese-Vorlage `EBAY-IMPORT.md` fertig, Export der 55 Anzeigen fehlt |
| REQ-14 | M2 | P1 | Vollständiges Hersteller-Dropdown | erledigt | Durchsuchbare Auswahl mit 15 Herstellern und „Anderer Hersteller“ |
| REQ-15 | M2 | P0 | „Schlossart“ entfernen → Hersteller + optionales System | erledigt | „Schlossart“ im Code-Weg entfernt, „System (freiwillig)“ mit Beispiel |
| REQ-16 | M2 | P1 | Code-Eingabe + 3-Foto-Pflicht/Tooltip + Video-Platzhalter | erledigt | Code, Foto-Station, Warnkasten „Bitte Bild machen“ in beiden Wegen; Video erscheint erst mit einer Datei (OFFEN 4) |
| REQ-17 | M2 | P2 | Symmetrischer Mengen-Wähler (`+`/`-`) | erledigt | Plus und Minus mittig in gleich breiten Knöpfen, Rahmen endet am Plus |
| REQ-18 | M2 | P1 | Sicherungskarte (beidseitig) bei Sperrschließung | erledigt | Pflichtfrage mit „Ja“, „Nein“, „Weiß ich nicht“ (E-06); „Ja“ verlangt beide Kartenseiten, „Weiß ich nicht“ steht im Vorgang als offener Nachweis |
| REQ-19 | M7 | P1 | Icons → generierte freigestellte Realbilder | erledigt | Produktbilder auf der Code-Seite aus eigenen 3D-Modellen (E-19), als Symbolbild gekennzeichnet |
| REQ-20 | M2 | P1 | Beispielbild „Wo steht der Code?“ + Briefkasten-Hinweis | erledigt | Abschnitt „Wo steht der Code?“ mit Bild der Prägefläche, Markierung und Bild des offenen Briefkastens (E-19) |
| REQ-21 | M2 | P0 | Roter Haftungsausschluss bei Briefkasten-Aufklebern | erledigt | Roter Hinweis auf Codeseite, in der Anfrage und im Bestellformular; anwaltliche Prüfung OFFEN 13 |
| REQ-22 | M3 | P0 | Weg 1 / Weg 2 & Begriffe entwirren | erledigt | BKS „Einzelschließung / Gleichschließung“, Magtec „Einzelschließung / Sperrschließung“, alte Adressen 308 |
| REQ-23 | M3 | P0 Blocker | BKS PZ88 Gefahrenfunktion (Release-Blocker!) | erledigt | 27 mm beidseitig gesperrt in Auswahl, Pflege und Server; Rückfrage 30/30 oder 31/31: OFFEN 8 |
| REQ-24 | M3 | P0 Blocker | ABUS Bravus & Magtec verkürzte Maße | wartet-auf-inhaber | 28/32 bis 28/47 nur mit Gefahrenfunktion wählbar und anfragbar, im Browser geprüft; ABUS ohne 27 mm auch im allgemeinen Konfigurator; Preise fehlen (OFFEN 10) |
| REQ-25 | M3 | P1 | Modularität & echter Ziehschutz | erledigt | Stahlsteg, Umbau-Hinweis „Falsch gemessen?“, Sondermaße als Anfrage |
| REQ-26 | M3 | P0 | BKS PZ88 Zusatzschlüsselpreis | erledigt | 7,90 € auf Seite, Konfigurator, Warenkorb, Server und Seed; Freigabe OFFEN 7 |
| REQ-27 | M3 | P0 Blocker | Schlüsselanzahl-Bugs beheben | erledigt | Zählung ab 0, 1→10→1 ohne Sprung; Mengenfelder ersetzen die Zahl beim Klick (1 anklicken, 10 tippen ergibt 10), im Browser geprüft |
| REQ-28 | M3 | P1 | ABUS Magtec Preishinweis (Erstauslieferung vs. Nachbestellung) | erledigt | Hinweis zur Nachbestellung am Schlüsselfeld und auf der Seite, Beträge aus den Daten |
| REQ-29 | M3 | P0 | „Schließgruppe 2 hinzufügen“ bei Sperrschließung ENTFERNEN | erledigt | „Weitere Schließgruppe“ entfernt, Server lehnt zwei Gruppen ab |
| REQ-30 | M3 | P1 | Stückzahl-Deckel `20` + Sonderanfrage/WhatsApp-Popup | erledigt | Dialog mit E-Mail und WhatsApp in allen Zylinder-Konfiguratoren, Hinweis im Warenkorb; Höchstzahl aus den Daten (20, allgemein 30) |
| REQ-31 | M3 | P1 | Stulpschraube-Option | erledigt | Als unverbindlicher Wunsch mit Länge; Preis OFFEN 12 |
| REQ-32 | M3 | P1 | Vorhängeschloss mit Profilzylinder-Vorrichtung | erledigt | Beim Halbzylinder mit 30 mm Schlüsselseite als unverbindlicher Wunsch; Preis OFFEN |
| REQ-33 | M3 | P1 | Zylinder-Visuals & X-Ray-Schnittansicht | erledigt | Schnittansicht (Zeigen, Tippen, Tastatur) auf beiden Systemseiten; bei BKS mit eigenen 3D-Bildern, der Schnitt durch Magtec bleibt Zeichnung bis zur Klärung |
| REQ-34 | M3 | P2 | Zusammenfassung & 48h-Prüffrist | erledigt | Maß-Zusammenfassung, Kästchen in der Kasse, 48 Stunden in Mail, PDF und Produktionsliste; Freigabe OFFEN 13 |
| REQ-35 | M3 | P1 | Robustes Autosave / Zwischenspeicher | erledigt | Zwischenstand bleibt nach Neuladen (im Browser nachgestellt); gewählte Dateien gehen beim Folgen eines Verweises nicht mehr ohne Rückfrage verloren |
| REQ-36 | M4 | P0 Blocker | „Schließplan selbst anlegen“ KOMPLETT ENTFERNEN | erledigt | Weg, Editor und Verweise entfernt, 308 auf den Konfigurator, Wächtertest |
| REQ-37 | M4 | P0 | Schließplan-PDF am Einstieg & VOR der Kasse | erledigt | Vorlage zum Ausfüllen am Einstieg, eigener Plan als Tabelle und PDF vor dem Absenden, Kopie als PDF mit der Eingangsmail; hochgeladene Dateien gehen nie zurück |
| REQ-38 | M4 | P1 | Beispiel-Schließanlage als „Vorspeise“ | erledigt | Muster-Anlage mit fünf Türen und vier Schlüsseln, als erfunden gekennzeichnet |
| REQ-39 | M4 | P1 | Die 3 oberen `3×3`-Schlüsselbilder auf `/schliessanlagen` ENTFERNEN | erledigt | 3×3-Bilder ersetzt durch Muster-Anlage und Bild der Schlüssel nach Rang (E-19) |
| REQ-40 | M4 | P2 | Prozess-Überschrift vereinfachen | erledigt | Überschrift „So läuft die Planung ab“ mit vier kurzen Schritten |
| REQ-41 | M4 | P0 | „Die 5 Systeme in einfacher Sprache“ aufräumen | erledigt | Nur HS, GHS und erweiterbare Anlage; Gruppenschlüssel öffnen mindestens zwei Türen |
| REQ-42 | M4 | P1 | Markenwahl (BKS/ABUS) + Werksprofil/Eigenprofil | erledigt | Markenwahl, Hinweis Werksprofil, Ersatz bei Schlüsselverlust; Umschaltung auf Eigenprofil unter Einstellungen › Schließanlagen, Text vom Inhaber offen |
| REQ-43 | M4 | P0 Blocker | Wizard `projekt-konfigurator.tsx` komplett entschlacken & entbuggen | erledigt | Teilpunkte a bis n je mit eigenem Test, alle neun Schritte im Browser durchgeklickt |
| REQ-44 | M4 | P0 Blocker | Sicherungskarte bei Schließanlage KOSTENLOS inklusive | erledigt | „inklusive, 0,00 €“ in Ablauf, Zusammenfassung und PDF |
| REQ-45 | M4 | P1 | Beratungsoptionen & kostenpflichtiges Gespräch | erledigt | Beratungswege ohne Videoanruf; Betrag OFFEN 11, Kartenlink OFFEN 18 |
| REQ-46 | M4 | P1 | B2B / Großprojekte (Hotels, Kliniken, Pflege, Behörden, Gewerbe) | erledigt | Hinweis auf Schließanlagen, Branchen und Startseite; Bestätigung der Werke: OFFEN |
| REQ-47 | M5 | P1 | Button „Position entfernen / löschen“ vergrößern | erledigt | Ein Entfernen-Knopf in Warenkorb, Schublade und Konfiguratoren (`ui/entfernen-knopf.tsx`) |
| REQ-48 | M5 | P0 | Online-Shop vereinfacht „auf Anfrage“ | erledigt | Test: jeder Artikel ohne bestätigten Preis führt in die Anfrage; nur BKS PZ 88 kaufbar |
| REQ-49 | M5 | P1 | DHL als Vertrauenssignal | erledigt | Warenkorb, Kasse, Kundenservice, Artikel, Code, BKS PZ 88, Berater; Bestätigung siehe OFFEN |
| REQ-50 | M5 | P2 | Stripe als Zahlungsabwickler | wartet-auf-inhaber | Zahlarten nur mit Stripe-Konfiguration (Tests); Live-Konto beim Inhaber |
| REQ-51 | M5 | P2 | Elektronische Zusatzlösungen (auf Anfrage) | erledigt | HomeTec → ABUS, secuENTRY → BURG-WÄCHTER per Test; Überschrift „Produkte auf Anfrage“ |
| REQ-52 | M5 | P1 | BKS Panikschloss vereinfachen + Funktionen E/B/D/C + SEO-Ratgeber | erledigt | `/artikel/panikschloss-auf-anfrage`, `/ratgeber/panikschloss-welche-funktion` |
| REQ-53 | M5 | P0 Sicherheit | Elektriker-pflichtige Fluchttür-Elektrik ENTFERNEN (nicht alles Elektronische!) | erledigt | Drei Positionen entfernt, 7 Weiterleitungen; Behaltenes per Test gesichert |
| REQ-54 | M6 | P1 | Wiederkehrende Hilfe-/Aufmaß-Box (Anfang, Mitte, Ende) | erledigt | Sprechblase am Anfang, an den Maßen und am Ende von vier Konfigurator-Arten (`forms/aufmass-hinweis.tsx`) |
| REQ-55 | M6 | P1 | Alle E-Mail-Vorlagen neu gestalten | erledigt | Alle Vorlagen mit Bereich, Nummer, Klartext; Tabellentest über alle, 43 Mustermails bei 320 bis 700 px gesichtet, Rechtsbausteine unverändert |
| REQ-56 | M6 | P1 | Kunden-Login & Dashboard („ganz, ganz wichtig“) | erledigt | Gebaut (E-14): Anmeldung per Einmal-Link, eigene Vorgänge, Abmelden, Konto löschen; `docs/betrieb/kundenkonto.md` |
| REQ-57 | M6 | P1 | DSGVO-konformes Interaktions-/Funnel-Tracking | erledigt | Schritte und Abbrüche nur nach Einwilligung, vorher 0 Anfragen (Test und Browser); Datenschutzabsatz ist Entwurf (R10) |
| REQ-58 | M6 | P2 | Sauberes Anrede-Dropdown | erledigt | Ein Anrede-Feld in 15 Formularen, freiwillig; „Divers“ nie als Namensvorsatz |
| REQ-59 | M6 | P0 | SEO-Dichte, Urheberrecht & R12 | erledigt | Gesamtdiff geprüft: kein Fremdtext, kein Film- oder Comicbezug |
| REQ-60 | M1 | P1 | Bildplatzierungen („out of place“) korrigieren | erledigt | 30 Seiten bei 320, 768, 1024 px und 26 Ansichten bei 390, 1440 px ohne Überlauf und verzerrte Bilder; Kopfbild springt nicht mehr (CLS 0,136 auf höchstens 0,022, gedrosselt gemessen) |
| REQ-61 | M9 | P0 | Status-Abgleich `A-192` vs. Meeting (`noindex`) | erledigt | Voller Betrieb bleibt, die Seite ist auffindbar (E-15); Google-Unternehmensprofil liegt beim Inhaber |
| REQ-62 | M8 | P2 | Wettbewerbs-UX-Check (`Gräfe24` & `Sicher24`) | erledigt | `WETTBEWERB-CHECK.md`; Prinzipien 1 bis 5 im Code: Maße bewusst wählen, Aufpreis an der Option, Karte neben der Schlüsselzahl, 3-mm-Regel, Anfrage nimmt die Auswahl mit |
| REQ-63 | M9 | P0 Blocker | Vollständiger End-to-End-Klicktest | erledigt | Siehe Abschlussbericht: 26 Formularläufe und 2 Käufe am Endstand bis zur Nummer, 0 Konsolenfehler, 182 interne Links ohne Fehler |
| REQ-64 | M7 | P1 | Medien-Integration (`medien-paket/`) | wartet-auf-inhaber | Eigene 3D-Bilder an den Plätzen zu Code, Zylindern und Zubehör (E-19); Autobilder und Videos aus dem Medien-Paket fehlen |
| REQ-65 | M9 | P0 | Minimal-invasiv arbeiten („nicht die ganze Seite tot umbauen“) | erledigt | Lokale Seiten, `_werkstatt/ausbau`, `scripts/schaufenster.json` und die Erweiterbare Anlage unverändert (im Gesamtdiff geprüft) |

## Folgeliste bei der Integration (nicht in diesem Branch geändert)

Die Akten und Werkzeuge unter `_werkstatt/ausbau` und `docs/FORTSCHRITT.md` sind laut Auftrag unberührt. Beim Übernehmen:

1. Bewegungsregister `KERN.md` K-007: Zeile für die Schnittansicht (`zylindersystem/schnitt-ansicht.tsx`, `clip-path` und
   Deckkraft, 400 ms, nur bei Bewegung „an“), Kennung B-77; danach `data-motion="B-77"` am Bauteil setzen.
2. `pflichttests.mjs`, `funktionsliste.mjs`, `livegang/browser/kaufweg-pz88.cjs`: neue Feldnamen, Pfade und Knopftexte
   (`foto-schluessel-…-gallery`, „Ihr Anliegen (freiwillig)“, „Stand ansehen“ statt „Stand abrufen“, „Bitte wählen“ an den Maßen, `/bks-pz-88/gleichschliessend`,
   `/abus-magtec/sperrschliessung`).
3. `logik-ausnahmen.json` und Fingerabdrücke des Logikwächters neu zeichnen (Konfiguratoren, Autoschlüssel-Assistent, Kasse).
4. `docs/betrieb/fotoliste.md`: Fundstellen im Schließanlagen-Konfigurator liegen jetzt unter `konfigurator/schritte/`.
5. `_werkstatt/redesign-paket-2026-12/auftraege.csv`: vor dem Einlesen der Bilder die Zeilen aus `medien-paket/EINLESEN.md`,
   Abschnitt 6, ergänzen.
6. `src/lib/rechtliches/verarbeitungen.ts`: Fassung 3 nach der anwaltlichen Freigabe, vor dem Setzen der Mess-ID.
7. `src/payload/collections/Benutzer.ts`: Zugriffsregel zusätzlich auf die Sammlung `benutzer` prüfen, bevor je eine zweite
   Anmelde-Sammlung (Kunden-Login) dazukommt.
8. Serverannahme alter Planer-Anfragen (`PLANER_QUELLE` in `records.ts`, Teile von `src/lib/konfigurator`): nach einer
   Übergangszeit entfernen; alte Vorgänge müssen lesbar bleiben.
9. Bestand, nicht aus diesem Paket: Schwebeknöpfe liegen zwischen 1024 und 1366 px Breite zeitweise auf Links; elf ältere
   verwaiste Bauteile (unter anderem `number-roll.tsx`, `bereichskachel.tsx`, `kopf-bildstelle.tsx`).
