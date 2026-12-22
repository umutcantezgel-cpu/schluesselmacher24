# Fortschritt · Meeting-Paket 21.12.2026

Branch `claude/meeting-paket-2026-12-21`, abgeleitet von `claude/charming-heisenberg-q4ocfc` (Stand d1d3c386, A-194 Ü3).
Kein Push auf `main`: Das Paket wartet auf die Durchsicht des Nutzers. Anforderungen: `ANFORDERUNGEN.md`, Fragen an den
Inhaber: `OFFEN-FUER-INHABER.md`.

Stand-Werte: `offen` · `in Arbeit` · `erledigt` · `wartet-auf-inhaber` (gebaut, soweit es ohne seine Angabe geht).

## Wellen

| Welle | Inhalt | Stand | Commit | Prüfergebnis |
| --- | --- | --- | --- | --- |
| M1 | Startseite, Autoschlüssel-Anfrage | erledigt | 4ba55ded | tsc 0, ESLint 0, Vitest 9186 grün, Build, 22 Ansichten bei 390/1440 px ohne Mangel, Anfrageweg bis zur Foto-Station ohne Konsolenfehler |
| M2 | Schlüssel nach Code | erledigt | 4ba55ded | zusammen mit M1 geprüft |
| M3 | BKS PZ88, ABUS Magtec/Bravus | erledigt | 2330068b | tsc 0, ESLint 0, Vitest 9329 grün, Datenbanktests 254 grün, Build, 20 Ansichten ohne Mangel, Klickweg (27/35, 28/32, 1→10→1→20, Dialog bei 25, Schnittansicht) ohne Konsolenfehler, 2 Weiterleitungen 308 |
| M4 | Schließanlagen | erledigt | eb5f62e2 | tsc 0, ESLint 0, Vitest 9293 grün, Build, 14 Ansichten ohne Mangel, alle neun Schritte bei 390/1440 px durchgeklickt, Plan-PDF vor dem Absenden und Vorlage-PDF geladen und angesehen, 2 Weiterleitungen 308 |
| M5 | Panikschloss, Sicherheit, Shop, Warenkorb, DHL | erledigt | 5b8756dc | tsc 0, ESLint 0, Vitest 8980 grün (Zeitüberschreitungen nur unter Last, einzeln grün), Build, 22 Ansichten und Klickweg bei 390/1440 px ohne Mangel, 7 Weiterleitungen 308 |
| M6 | Hilfe-Box, E-Mails, Login-Konzept, Tracking, Anrede | in Arbeit |  |  |
| M7 | Medien-Plätze | in Arbeit |  | keine ZIP-Lieferung vorhanden, Bildplätze werden vorbereitet |
| M8 | Wettbewerbs-Check | erledigt | dieser Commit | nur lesend, Grenzen im Dokument |
| M9 | Vollabnahme und Klicktest | offen | | |

## Anforderungen

| ID | Welle | Prio | Inhalt | Stand | Beleg oder Rest |
| --- | --- | --- | --- | --- | --- |
| REQ-01 | M1 | P1 | Reihenfolge tauschen | erledigt | „Leistungen und Produkte“ steht direkt nach den Aufgaben-Kacheln, „Direkt bestellen“ danach (Test zur Reihenfolge) |
| REQ-02 | M7 | P1 | Autobilder & Einfahr-Animationen | in Arbeit |  |
| REQ-03 | M1 | P1 | Fahrzeugsuche nach oben | erledigt | Markenraster und Suche zuerst, Fotos danach |
| REQ-04 | M1 | P0 | Unpassende Optionen aus dem Neuschlüssel-Flow entfernen | erledigt | Gehäuse und Fahrzeugöffnung aus dem Ablauf entfernt; Fahrzeugöffnung führt über den Kontakt |
| REQ-05 | M1 | P1 | Redundante Leistungsauswahl vereinfachen | erledigt | Bei einem funktionierenden Schlüssel nur noch das Komplettpaket Zweitschlüssel |
| REQ-06 | M1 | P1 | Schlüsselspitze von vorn + Beispielbilder | wartet-auf-inhaber | Drei Plätze (Seite 1, Seite 2, Spitze) mit Zeichnung gebaut; echte Beispielfotos fehlen (OFFEN) |
| REQ-07 | M1 | P1 | Foto-Upload in einer Station | erledigt | Eine nummerierte Foto-Station in allen Schlüsselwegen (`schluessel-fotos.tsx`) |
| REQ-08 | M1 | P0 | Kontakt-/Weiter-Bug beheben | erledigt | „Weiter“ nennt jede Lücke am Feld; Fahrzeugschein nachreichbar, ohne Nachweis keine Fertigung. Ablage per E-Mail nachgereichter Dateien: OFFEN |
| REQ-09 | M1 | P0 | 20-Zeichen-Minimum entfernen | erledigt | Anliegen freiwillig, keine Mindestlänge |
| REQ-10 | M1 | P0 | Keine Festpreise in Autoschlüssel-Anfrage | erledigt | Überall „Auf Anfrage“; Preis laut Regeln nur in der internen Notiz. AGB-Text weicht ab: OFFEN |
| REQ-11 | M1 | P1 | Ziel-E-Mail & Vorgangsnummer | erledigt | Vorgangsnummer groß mit Kopieren-Knopf und „Stand ansehen“; Zieladresse steht in der Betriebskonfiguration (OFFEN 20) |
| REQ-12 | M2 | P1 | Einstiegs-Untertitel aufräumen | erledigt | Haustür, Briefkasten, Vorhangschloss, Spind; „Möbel“ entfernt |
| REQ-13 | M2 | P3 | 55 eBay-Anzeigen als Vorlagen spiegeln | wartet-auf-inhaber | Einlese-Vorlage `EBAY-IMPORT.md` fertig, Export der 55 Anzeigen fehlt |
| REQ-14 | M2 | P1 | Vollständiges Hersteller-Dropdown | erledigt | Durchsuchbare Auswahl mit 15 Herstellern und „Anderer Hersteller“ |
| REQ-15 | M2 | P0 | „Schlossart“ entfernen → Hersteller + optionales System | erledigt | „Schlossart“ im Code-Weg entfernt, „System (freiwillig)“ mit Beispiel |
| REQ-16 | M2 | P1 | Code-Eingabe + 3-Foto-Pflicht/Tooltip + Video-Platzhalter | erledigt | Code, Foto-Station und Hinweis; Video erscheint erst mit einer Datei (OFFEN 4) |
| REQ-17 | M2 | P2 | Symmetrischer Mengen-Wähler (`+`/`-`) | erledigt | Plus und Minus mittig in gleich breiten Knöpfen, Rahmen endet am Plus |
| REQ-18 | M2 | P1 | Sicherungskarte (beidseitig) bei Sperrschließung | erledigt | Vorder- und Rückseite Pflicht, im Browser und am Server geprüft |
| REQ-19 | M7 | P1 | Icons → generierte freigestellte Realbilder | in Arbeit |  |
| REQ-20 | M2 | P1 | Beispielbild „Wo steht der Code?“ + Briefkasten-Hinweis | wartet-auf-inhaber | Abschnitt „Wo steht der Code?“ mit Zeichnung und Briefkasten-Satz; Beispielfoto fehlt (OFFEN 5) |
| REQ-21 | M2 | P0 | Roter Haftungsausschluss bei Briefkasten-Aufklebern | erledigt | Roter Hinweis auf Codeseite, in der Anfrage und im Bestellformular; anwaltliche Prüfung OFFEN 13 |
| REQ-22 | M3 | P0 | Weg 1 / Weg 2 & Begriffe entwirren | erledigt | BKS „Einzelschließung / Gleichschließung“, Magtec „Einzelschließung / Sperrschließung“, alte Adressen 308 |
| REQ-23 | M3 | P0 Blocker | BKS PZ88 Gefahrenfunktion (Release-Blocker!) | erledigt | 27 mm beidseitig gesperrt in Auswahl, Pflege und Server; Rückfrage 30/30 oder 31/31: OFFEN 8 |
| REQ-24 | M3 | P0 Blocker | ABUS Bravus & Magtec verkürzte Maße | wartet-auf-inhaber | 28/32 bis 28/47 wählbar und anfragbar; Preise fehlen (OFFEN 10) |
| REQ-25 | M3 | P1 | Modularität & echter Ziehschutz | erledigt | Stahlsteg, Umbau-Hinweis „Falsch gemessen?“, Sondermaße als Anfrage |
| REQ-26 | M3 | P0 | BKS PZ88 Zusatzschlüsselpreis | erledigt | 7,90 € auf Seite, Konfigurator, Warenkorb, Server und Seed; Freigabe OFFEN 7 |
| REQ-27 | M3 | P0 Blocker | Schlüsselanzahl-Bugs beheben | erledigt | Zählung ab 0, 1→10→1 Zylinder ohne Sprung (3, 30, 3), im Browser nachgestellt |
| REQ-28 | M3 | P1 | ABUS Magtec Preishinweis (Erstauslieferung vs. Nachbestellung) | erledigt | Hinweis zur Nachbestellung am Schlüsselfeld und auf der Seite, Beträge aus den Daten |
| REQ-29 | M3 | P0 | „Schließgruppe 2 hinzufügen“ bei Sperrschließung ENTFERNEN | erledigt | „Weitere Schließgruppe“ entfernt, Server lehnt zwei Gruppen ab |
| REQ-30 | M3 | P1 | Stückzahl-Deckel `20` + Sonderanfrage/WhatsApp-Popup | erledigt | Deckel 20 mit Dialog, E-Mail und WhatsApp; Eingabe 25 nachgestellt |
| REQ-31 | M3 | P1 | Stulpschraube-Option | erledigt | Als unverbindlicher Wunsch mit Länge; Preis OFFEN 12 |
| REQ-32 | M3 | P1 | Vorhängeschloss mit Profilzylinder-Vorrichtung | erledigt | Beim Halbzylinder mit 30 mm Schlüsselseite als unverbindlicher Wunsch; Preis OFFEN |
| REQ-33 | M3 | P1 | Zylinder-Visuals & X-Ray-Schnittansicht | erledigt | Schnittansicht (Zeigen, Tippen, Tastatur) auf beiden Systemseiten, Trennlinie weg; Fotos folgen mit L02 |
| REQ-34 | M3 | P2 | Zusammenfassung & 48h-Prüffrist | erledigt | Maß-Zusammenfassung, Kästchen in der Kasse, 48 Stunden in Mail, PDF und Produktionsliste; Freigabe OFFEN 13 |
| REQ-35 | M3 | P1 | Robustes Autosave / Zwischenspeicher | erledigt | Zwischenstand bleibt nach Neuladen, alte Fassungen werden verworfen, Hinweis „wiederhergestellt“ |
| REQ-36 | M4 | P0 Blocker | „Schließplan selbst anlegen“ KOMPLETT ENTFERNEN | erledigt | Weg, Editor und Verweise entfernt, 308 auf den Konfigurator, Wächtertest |
| REQ-37 | M4 | P0 | Schließplan-PDF am Einstieg & VOR der Kasse | erledigt | Vorlage zum Ausfüllen am Einstieg, eigener Plan als Tabelle und PDF vor dem Absenden, ohne Speicherung |
| REQ-38 | M4 | P1 | Beispiel-Schließanlage als „Vorspeise“ | erledigt | Muster-Anlage mit fünf Türen und vier Schlüsseln, als erfunden gekennzeichnet |
| REQ-39 | M4 | P1 | Die 3 oberen `3×3`-Schlüsselbilder auf `/schliessanlagen` ENTFERNEN | erledigt | 3×3-Bilder ersetzt durch Muster-Anlage und Rangzeichnung; Fotos folgen mit L02 |
| REQ-40 | M4 | P2 | Prozess-Überschrift vereinfachen | erledigt | Überschrift „So läuft die Planung ab“ mit vier kurzen Schritten |
| REQ-41 | M4 | P0 | „Die 5 Systeme in einfacher Sprache“ aufräumen | erledigt | Nur HS, GHS und erweiterbare Anlage; Gruppenschlüssel öffnen mindestens zwei Türen |
| REQ-42 | M4 | P1 | Markenwahl (BKS/ABUS) + Werksprofil/Eigenprofil | in Arbeit | Stufe 1 fertig (Markenwahl, Hinweis Werksprofil, Ersatz bei Schlüsselverlust); Einstellung im Admin folgt mit M6 |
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
| REQ-54 | M6 | P1 | Wiederkehrende Hilfe-/Aufmaß-Box (Anfang, Mitte, Ende) | in Arbeit |  |
| REQ-55 | M6 | P1 | Alle E-Mail-Vorlagen neu gestalten | in Arbeit |  |
| REQ-56 | M6 | P1 | Kunden-Login & Dashboard („ganz, ganz wichtig“) | in Arbeit |  |
| REQ-57 | M6 | P1 | DSGVO-konformes Interaktions-/Funnel-Tracking | in Arbeit |  |
| REQ-58 | M6 | P2 | Sauberes Anrede-Dropdown | in Arbeit |  |
| REQ-59 | M6 | P0 | SEO-Dichte, Urheberrecht & R12 | in Arbeit |  |
| REQ-60 | M1 | P1 | Bildplatzierungen („out of place“) korrigieren | offen | |
| REQ-61 | M9 | P0 | Status-Abgleich `A-192` vs. Meeting (`noindex`) | offen | |
| REQ-62 | M8 | P2 | Wettbewerbs-UX-Check (`Gräfe24` & `Sicher24`) | erledigt | `WETTBEWERB-CHECK.md`; Prinzipien 1 bis 5 folgen im Code nach M3 |
| REQ-63 | M9 | P0 Blocker | Vollständiger End-to-End-Klicktest | offen | |
| REQ-64 | M7 | P1 | Medien-Integration (`medien-paket/`) | in Arbeit |  |
| REQ-65 | M9 | P0 | Minimal-invasiv arbeiten („nicht die ganze Seite tot umbauen“) | offen | |
