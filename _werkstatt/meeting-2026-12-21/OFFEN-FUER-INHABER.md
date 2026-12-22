# Offen für Inhaber & Fachberater (Blocker- & Entscheidungsliste)

Diese Punkte können **nicht** ohne den Inhaber abgeschlossen werden (benötigen reale Dateien, Zugänge, Rechts-/Preisfreigaben oder Dashboard-Schalter). **Kein Grund zum Anhalten:** Claude Code protokolliert sie hier und baut alle übrigen Aufgaben vollständig fertig.

---

## 0 · Stoppliste: vor dem Übernehmen auf `main` klären

Alles hier ist gebaut und ginge mit dem Übernehmen sofort live. Was nicht bestätigt ist, wird vorher geändert oder ausgeblendet.

1. **AGB § 4 Abs. 1 und 3** beschreiben Autoschlüssel-Termine noch mit Festpreis oder Preisrahmen. Die Seite sagt jetzt: kostenlose Anfrage ohne Preis, verbindlicher Preis nach der Prüfung (`REQ-10`). Entwurf für den Anwalt (`R10`): „(1) Im Autoschlüssel-Ablauf nennen Sie Fahrzeug, Schlüsselart und gewünschte Leistung und senden uns eine kostenlose, unverbindliche Anfrage. Nach der Prüfung teilen wir Ihnen den verbindlichen Preis und die Höhe der Anzahlung in Textform mit und senden Ihnen einen persönlichen Link. Über diesen Link wählen Sie einen Termin.“ und „(3) Ergibt sich bei der Arbeit, dass eine andere Leistung nötig ist, führen wir sie nur mit Ihrer Zustimmung zu einem vorher genannten Preis aus.“
2. **Werke BKS und ABUS** (`REQ-46`): Die Aussage zur engen Zusammenarbeit und zur gemeinsamen Planung vor Ort mit Mitarbeitern des Werks steht auf Startseite, Schließanlagen, Branchen und sechs Branchenseiten. Bitte von beiden schriftlich bestätigen lassen, auch ab welcher Projektgröße sie gilt.
3. **BKS PZ 88, Zusatzschlüssel 7,90 €** (`REQ-26`) freigeben.
4. **BKS PZ 88, enthaltene Schlüssel** (`REQ-27`): Zwei Kaufwege versprechen heute Verschiedenes. Beispiel 10 gleichschließende Zylinder: Produktseite 30 Schlüssel (3 je Zylinder), Konfigurator 3 Schlüssel (3 je Schließung). Welche Regel gilt? **Entschieden und umgesetzt (22.12.2026, E-01): 3 Schlüssel je Zylinder, auch gleichschließend.**
5. **Neue Adressen** (`REQ-22`): `/bks-pz-88/gleichschliessend` und `/abus-magtec/sperrschliessung`. Die alten leiten dauerhaft um, das lässt sich kaum zurücknehmen. Begriffe so richtig?
6. **48 Stunden Prüfzeit** (`REQ-34`): Kasse, Vertragsbestätigung und Produktionsliste nennen sie. Hält die Werkstatt sie ein, und ab wann zählt sie?
7. **DHL** (`REQ-49`): „Wir versenden Ihre Bestellung mit DHL.“ gilt für jede Bestellung mit Lieferung? Die Tabelle auf der Rechtsseite „Zahlung und Versand“ nennt DHL bereits, weil sie die Versandarten aus den Einstellungen zeigt; nur ihr Fließtext und die Datenschutzerklärung sind unverändert.
8. **Rechtliche Texte im Entwurf** (`R10`): Briefkasten-Hinweis (`REQ-21`), Satz zur verrosteten Stulpschraube (`REQ-31`), Statistik und Einwilligung (`REQ-57`, erst vor dem Setzen der Mess-ID nötig).

---

## 1 · Fachdaten & Dateien vom Inhaber / Fachberater

1. **55 eBay-Anzeigen (Export / CSV)** (`REQ-13`, Bezug `MA-34`): Für die Spiegelung als Vorlagen unter `/schluessel-nach-code`.
2. **ABUS Eigenprofil — vollständige Typbezeichnungen & Bauformen** (zu `REQ-24`, `REQ-25`, `REQ-43`): Fehlende Zylindertypen/Bauformen für das Dropdown im Schließanlagen-Konfigurator.
3. **Muster-Schließplan als Vorlage** (`REQ-38`): Falls gewünscht, Abgleich für eine eigene, **markenfreie** Nachbildung ohne Hersteller-Logo.
4. **Tutorial-Video „Schlüssel richtig fotografieren“** (`REQ-16`): Drei Blickwinkel (Seite 1, Seite 2, Spitze von vorn).
5. **Echte Studio-Beispielfotos** (`REQ-06`, `REQ-20`): Handy-Perspektive zum Fotografieren eines Schlüssels + Beispiel eines eingeprägten Schlüsselcodes.
6. **Referenz-Beispiele / Herstellerfreigaben** (`REQ-33`, `REQ-64`): Bildrechte bestätigen für modellgetreue ABUS-/BKS-Produktdarstellungen (bis dahin nur lizenzsichere/eigene/KI-generierte Grafiken ohne geschützte Logos!).

## 2 · Preise, Fristen & Rechtliche Gegenprüfung (`G9` / `R10`)

7. **BKS PZ88 — Zusatzschlüsselpreis `7,90 € inkl. MwSt.`** (`REQ-26`): Endgültige Freigabe gegen aktuelle BKS-Preisliste (`content/bks-pz88.json` stand bisher auf `14,90 €`).
8. **BKS PZ88 — Grundmaße `30/30` vs. `31/31`** (`REQ-23`): Im Meeting wurde „beidseitige Gefahrenfunktion ab `30/30`“ genannt; `content/bks-pz88.json` führt auf Basis der BKS-Preisliste `31 mm` statt `30 mm` (`27, 31, 35 …`). Gegen den aktuellen BKS-Leistungskatalog abgleichen!
9. **BKS PZ88 — Inklusivschlüssel-Regel** (`REQ-27`): In `content/bks-pz88.json` steht „3 Schlüssel je Schließung“; im Meeting fiel auch „3 Schlüssel pro Zylinder bei gleichschließender Bestellung gleicher Größe“. Eindeutige Regel für den Webshop bestätigen! **Erledigt mit E-01.**
10. **ABUS Bravus & Magtec — Preise der verkürzten `28/xx`-Zylinder** (`REQ-24`): `28/32`, `28/37`, `28/42`, `28/47` (inkl. Not- und Gefahrenfunktion) final bepreisen.
11. **Kostenpflichtiges Beratungsgespräch (Pauschale)** (`REQ-45`): Betrag festlegen (bis dahin „auf Anfrage“).
12. **Stulpschraube-Zubehörpreis** (`REQ-31`): Preis (oder kostenlos inklusive) festlegen.
13. **Haftungsausschluss Briefkasten-Aufkleber** (`REQ-21`) & **48h-Prüffrist / Bestätigungs-Checkbox** (`REQ-34`) & **Cookie-Consent-/Tracking-Texte** (`REQ-57`): Anwaltliche Endprüfung (`R10`).
14. **Markenrecht „Schlüsselmacher“**: Separate Prüfung durch Inhaber/Anwalt (nicht über Code lösbar).
15. **Lieferzeit-Wortlaut Schließanlagen (`2–4 Wochen`)** (`REQ-43`): Finale Bestätigung (inkl. Saison-/Auslastungs-Disclaimer).
16. **Elektronische Zusatzlösungen — Produktzuordnung** (`REQ-51`): Klare Sortimentsliste für BURG-WÄCHTER (z. B. secuENTRY) und ABUS (HomeTec Pro CFA3100).

## 3 · Infrastruktur, Konten & Livegang (`G3` / `G4`)

17. **`A-192` vs. `noindex`-Wunsch** (`REQ-61`): `scripts/schaufenster.json` steht seit 20.12.2026 auf `"aktiv": false` (voller Betrieb!). Bitte entscheiden, ob `noindex` / Schaufenster vorübergehend wieder aktiviert werden soll, bis alle Meeting-Änderungen fertig sind und das Google-Unternehmensprofil verifiziert ist.
18. **Google-Unternehmensprofil & exakte Maps-Adresse/Koordinaten** (`REQ-45`, `REQ-61`): Für Einbindung bei „Beratungstermin in der Hauptstelle“ und spätere Indexierung.
19. **Stripe-Live-Aktivierung** (`REQ-50`): Pflichtangaben im Stripe-Dashboard ergänzen und Live-Schlüssel in Vercel hinterlegen (siehe `docs/LIVEGANG.md` Abschnitt 7).
20. **Postfach `info@schluesselmacher24.de` (Zoho / MX)** (`REQ-11`): Sicherstellen, dass Mails von außen tatsächlich im Postfach ankommen.
21. **Admin-Zugang für Fachberater** (Meeting 37:26): Im Backend `/admin` ein eigenes Konto mit gewünschter Rolle anlegen (keine Passwörter über GitHub!).
22. **Kunden-Login-Hosting / Budgetentscheidung** (`REQ-56`): Entscheidung über Payload-Auth vs. Supabase-Tarif nach Vorlage des Architekturvorschlags.

## 4 · Neu aus der Umsetzung (22.12.2026)
- **DHL (`REQ-49`):** Gehen alle Shop-Bestellungen mit Lieferung mit DHL raus, auch „Versand verfolgbar“? Sonst muss der Satz „Wir versenden Ihre Bestellung mit DHL.“ geändert werden. Im Verwaltungsbereich (Einstellungen › Versand › Versandarten) bitte die Beschreibungen anpassen: „Versand mit DHL und Sendungsverfolgung. Geeignet für einzelne Schlüssel.“ und „Versicherter Paketversand mit DHL und Sendungsverfolgung.“; dort Gepflegtes gilt vor der Datei.
- **DHL in Rechtstexten (Entwurf, `R10`):** Vorschläge für den Fließtext: „Den Versand übernimmt DHL.“ auf „Zahlung und Versand“ und „DHL als Versandunternehmen (Name und Lieferanschrift)“ in der Datenschutzerklärung; bitte zusammen mit der Versandtabelle (Stoppliste 7) prüfen lassen.
- **Stripe (`REQ-50`):** `PAYMENT_API_KEY` und `PAYMENT_METHODS` in der Produktion erst mit freigeschaltetem Live-Konto setzen: Auch mit einem Testschlüssel zeigt die Seite die Online-Zahlarten an. Soll sie Testschlüssel in der Produktion sperren?
- **Panikschloss (`REQ-52`):** Auch die Serien 18 und 23 sind in „Panikschloss auf Anfrage“ aufgegangen (dieselbe Auswahl B, C, D, E). Bitte bestätigen und die Laiensätze zu E, B, D und C sowie den neuen Ratgeber fachlich freigeben; Grundlage sind die Produktseiten von BKS und ASSA ABLOY und die Aussage des Fachberaters.
- **Fluchttür-Elektrik (`REQ-53`):** Lexikon und zwei Ratgeber sagen jetzt „bieten wir nicht an“. So lassen? Den Eintrag „Panik- und Alarmtaster“ bitte auch in der Verwaltung unter Leistungsseiten abschalten. Soll die Wartung vorhandener mechanischer Notausgangsverschlüsse (DIN EN 179) weiter angeboten werden? Auf der Seite steht jetzt nur noch „Panikschlösser und Paniktürverschlüsse“.
- **Social-Plan Februar 2027:** enthält Beiträge zu Notausgangsverschlüssen und Fluchttüranlagen; vor der Veröffentlichung streichen oder umschreiben.
- **Autoschlüssel (`REQ-05`, `REQ-08`):** Schließt der Preis der Leistung „Zweitschlüssel“ Fräsen und Programmieren ein? Soll es auch ohne funktionierenden Schlüssel nur ein Komplettpaket geben? Fahrzeugöffnung führt jetzt über die Kontaktseite; so lassen?
- **Fahrzeugschein nachreichen (`REQ-08`):** Heute per Antwort auf unsere E-Mail; am Vorgang ablegen lässt sich die Datei dann nicht. Soll der Kunde sie auf seiner Vorgangsseite hochladen, oder bestätigt das Team im Backend „Nachweis liegt vor“?
- **Wortlaute Autoschlüssel und Code (`REQ-08`, `REQ-10`, `REQ-16`, `REQ-18`, `REQ-20`):** „Ohne Fahrzeugschein und Berechtigungsnachweis fertigen wir keinen Schlüssel.“ · „Preis: Auf Anfrage. Wir prüfen Ihre Anfrage einzeln und kontaktieren Sie mit dem Preis.“ · „Bei Briefkästen klebt der Code oft innen im Briefkasten.“ Schlüsselfotos sind im Code-Weg empfohlen, nicht Pflicht (verlorene Schlüssel lassen sich nicht fotografieren). Sicherungskarte ist beidseitig Pflicht; welche Schlüssel im echten Sortiment verlangen eine Karte?
- **Herstellerliste (`REQ-14`):** ABUS, ASSA ABLOY, BKS, BURG-WÄCHTER, CES, DOM, Eurolocks, EVVA, Gera, Huwil, ISEO, KESO, Ronis, WILKA, Winkhaus. Fehlt etwas? Ist das Beispiel „BKS PZ 88 oder WILKA 3600“ richtig?
- **Begriffe und Adressen (`REQ-22`):** BKS „Einzelschließung / Gleichschließung“, Magtec „Einzelschließung / Sperrschließung“. Die alten Adressen leiten dauerhaft um, Browser merken sich das; bitte vor dem Livegang bestätigen. Heißt „Sperrschließung“ künftig nur noch das System mit Sicherungskarte? Dann benennen wir auch Rubrik und allgemeinen Konfigurator um. **Begriff umgesetzt (E-04): Rubrik, Kategorie, Navigation und allgemeiner Konfigurator heißen „Gleichschließende Zylinder“. Die Bestätigung der Adressen bleibt offen.**
- **BKS PZ 88 (`REQ-23`, `REQ-27`):** Keine Ausführung ohne Gefahrenfunktion und keine 27 mm mehr auf der Produktseite, der Ab-Preis steigt dadurch auf 22,90 €. Bleiben 27/31 bis 27/80 mit einseitiger Funktion? Der Knaufzylinder 8896 hat laut Liste 27 mm innen und außen; stimmt das?
- **ABUS (`REQ-24`, `REQ-25`, `REQ-28`):** Gilt 28 mm immer außen, auch als Knaufzylinder oder ohne Gefahrenfunktion? Preisliste für Bravus? Standardlänge bis 70 oder 80 mm, Sondermaß bis 200 mm je Seite? Wer trägt beim Umbau nach Falschmessung Versand und Arbeit, in welcher Frist? Kostet ein nachbestellter Magtec-Schlüssel in den ersten sechs Monaten 9,90 € oder 29,90 €? Gibt es 27 mm im allgemeinen Konfigurator bei ABUS?
- **Zubehör (`REQ-31`, `REQ-32`):** Preise für Stulpschraube und Vorhängeschloss; Empfehlung 40 mm Schraubenlänge richtig? Ist mit 30/0 der Halbzylinder mit 30 mm Schlüsselseite gemeint? Satz zur verrosteten Schraube bitte freigeben.
- **Deckel und Prüfzeit (`REQ-30`, `REQ-34`):** Gilt der Deckel 20 je Zusammenstellung (so gebaut) oder je Bestellung? Wartet die Werkstatt ohne Häkchen wirklich 48 Stunden, und ab wann: Bestellung oder Bestätigungsmail? Die Produktionsliste zeigt den Hinweis, sperrt aber nichts.
- **Schließanlagen (`REQ-37` bis `REQ-46`):** Hauptschlüssel ist vorbelegt und abwählbar, auch bei vermieteten Wohnungen richtig? Maßreihen je Marke? Was umfasst „Ersatz der Schließung bei Schlüsselverlust“? Bieten Sie beschriftete Schlüsselanhänger an? Soll der Schließplan zusätzlich an die Eingangsmail? Sicherungskarte bei gleichschließenden Zylindern weiter 29,00 €? Branchenseiten bitten jetzt um Bauform und Maße statt um Türfotos.
- **Beratung (`REQ-45`):** Heißt der Betrieb in Wetzlar nach außen „Hauptstelle“?
- **Produktion nach dem Livegang:** Der Seed setzt den Schlüsselpreis BKS PZ 88 einmalig von 14,90 € auf 7,90 €; danach unter Shop › Zylindersysteme prüfen. Ratgeber, Tutorials und Seitentexte aus der Datenbank zieht er nur nach, wo das Team nichts geändert hat.

## 5 · Neu aus Welle M6 und M7 (22.12.2026)
- **Statistik (`REQ-57`, `R10`):** Die Datenschutzerklärung hat einen neuen Absatz zu Schritten und Abbrüchen in Formularen, auch der Einwilligungshinweis und die Cookie-Einstellungen nennen sie. Beides ist ein Entwurf: bitte anwaltlich prüfen lassen, bevor die Mess-ID von Google Analytics gesetzt wird. Ohne Mess-ID misst die Seite nichts und zeigt den Absatz nicht. Nach der Freigabe setzt die Entwicklung die Fassung der Erklärung auf 3 mit dem Datum der Freigabe (`docs/LIVEGANG.md`, „Google Analytics 4“).
- **Einwilligung (`REQ-57`):** Weil neue Messdaten dazukommen, gilt keine frühere Zustimmung und keine frühere Ablehnung mehr: Der Hinweis fragt jeden Besucher einmal neu. Bitte mit dem Anwalt bestätigen.
- **Kunden-Login (`REQ-56`):** `KUNDEN-LOGIN-KONZEPT.md` empfiehlt die Anmeldung per Einmal-Link ohne neuen Dienst (Weg B). Bitte Weg und Stufe 1 freigeben und die sechs Fragen in Abschnitt 11 beantworten.
- **Eigenprofil (`REQ-42`):** Die Umschaltung steht unter Einstellungen › Schließanlagen, voreingestellt ist das Werksprofil. Wann liefern Sie im Eigenprofil, und was soll der Kunde dazu lesen (ein bis zwei Sätze)? Vor dem Umstellen bitte der Entwicklung Bescheid geben, der KI-Berater nennt das Werksprofil in einem festen Text.
- **Aufmaß vor Ort (`REQ-54`):** Die Konfiguratoren bieten jetzt an drei Stellen an: „Wir kommen vorbei, nehmen das Aufmaß und beraten Sie.“ In welchem Gebiet gilt das, und was kostet der Termin? Bis dahin nennt der Hinweis weder Gebiet noch Kosten.
- **Medien-Paket (`REQ-64`):** Der Schnitt durch ABUS Magtec (`Z02-X`) soll laut Prompt Stifte und Federn zeigen, Magtec arbeitet aber mit Magnettechnik. Bitte bestätigen, was zu sehen sein darf; vorher wird das Bild nicht eingelesen.
- **E-Scooter und Seniorenmobil (`REQ-09`):** Ob der Schlüssel zum Zündschloss oder zum Akku gehört, stand bisher nur in der Beschreibung, die jetzt freiwillig ist. Soll es dafür eine eigene Auswahl geben?
- **Kasten „Fahrzeug nicht gefunden?“ (`REQ-09`):** Der Satz aus der Arbeitsanweisung vom 11.11. heißt jetzt „… drei Fotos Ihres Schlüssels und, wenn Sie möchten, eine kurze Beschreibung“. Passt das?
- **Medien-Lieferung (`REQ-02`, `REQ-19`, `REQ-64`):** Die ZIP-Dateien L01 bis L05 fehlen. Plätze und Anleitung (`medien-paket/EINLESEN.md`) sind fertig; bis dahin zeigt die Seite vorhandene Bilder und Zeichnungen, auf den zwölf Markenseiten, bei den vier Schlössern der Code-Seite und in den Foto-Anleitungen. Soll die Einfahr-Animation der Autos (V01) über dem Fahrzeugbild der Markenseiten laufen? Die Stelle dafür bauen wir nach der Lieferung.
- **Wortlaut der Aufmaß-Box (`REQ-54`):** „Vereinbaren Sie **sofort** einen Termin“ heißt auf der Seite „Vereinbaren Sie einen Termin“, weil „sofort“ wie eine Zusage klingt. So lassen?
- **Preise auf Marken- und Modellseiten (`REQ-10`):** In der Anfrage steht „Auf Anfrage“, auf den Marken- und Modellseiten der Autoschlüssel stehen weiter „ab“-Preise. Sollen sie dort bleiben?
- **BKS im allgemeinen Konfigurator (`REQ-23`, `REQ-26`):** Unter „Gleichschließende Zylinder“ lässt sich BKS als Hersteller angeben; dort kostet ein Zusatzschlüssel 14,90 €, und die Gefahrenfunktion ist wählbar. Beim BKS PZ 88 kostet er 7,90 €, und sie ist immer dabei. Soll das so bleiben, oder verweisen wir bei BKS auf den eigenen Konfigurator? **Umgesetzt (E-03): Bei BKS steht dort ein Verweis mit Ab-Preis und Knopf auf den Konfigurator für BKS PZ 88. Die Wahl bleibt möglich, die Preise beider Konfiguratoren sind unverändert.**
- **Höchstzahl im allgemeinen Konfigurator (`REQ-30`):** bleibt bei 30 (im Admin pflegbar), bei BKS PZ 88 und ABUS Magtec sind es 20. Angleichen? **Umgesetzt (E-02): 20, mit demselben Dialog. Steht im Admin noch 30, setzt das nächste Update den Wert einmal auf 20.**
- **ABUS mit 27 mm (`REQ-24`):** im allgemeinen Konfigurator jetzt gesperrt, wie vom Fachberater gesagt. Bitte die Maßreihen je Marke für Schließanlagen nennen.
- **Frage nach der Sicherungskarte (`REQ-18`):** Bei Schlüsseln ohne Kartenpflicht darf der Kunde sie unbeantwortet lassen. Dann steht im Vorgang und in der Produktionsliste „nicht beantwortet, bitte prüfen“. Soll die Antwort Pflicht werden?
- **Schließplan an den Kunden (`REQ-37`):** Mit der Eingangsbestätigung geht der eingetragene Plan als PDF hinaus. Wer nur „siehe Plan“ einträgt, bekommt ein fast leeres Blatt; seine hochgeladene Datei schicken wir aus Sicherheitsgründen nicht zurück. Reicht das so? In der Datenschutzerklärung könnte beim Mailversand „bei Schließanlagen Ihr Schließplan als PDF“ stehen (`R10`).
- **BKS mit 27 mm innen (`REQ-23`):** Der Schließanlagen-Konfigurator sagt, dass die kurze Seite außen liegt, lässt die Angabe aber zu. Ganz sperren?
- **Social-Plan 2027:** Der Beitrag vom 1. März wirbt für Panik- und Alarmtaster, mehrere Beiträge zu Schließanlagen nennen die Aussage zu Reserven, die das Meeting korrigiert hat. Vor der Veröffentlichung anpassen oder streichen?
