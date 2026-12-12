# Mission: Portal, Kundenservice, Branchen und Sortiment
Nordstern: schluesselmacher24.de beantwortet jede Frage rund um Schlüssel, Schließanlagen und Zutritt vollständiger als jede andere deutschsprachige Seite eines Schlüsseldienstes. Es gibt ein Informationsportal mit Anleitungen und Dokumenten zum Selbermachen, einen Kundenservice, der jede Frage vor und nach dem Kauf klärt, eigene Wege für Einrichtungen und Großkunden und das ganze Sortiment mit „Preis auf Anfrage“ an der richtigen Stelle. Keine Seite ist mehr dünn, und alles ist live, geprüft und ehrlich.
Kernabsicht: Mehr qualifizierte Anfragen und Aufträge für den Inhaber. Wichtig sind vor allem Einrichtungen und Großkunden, die mit einem Auftrag Monate füllen. Der Weg dahin: thematische Autorität bei Google und in KI-Antworten, gebaut aus echtem Nutzen statt Masse. Daran misst der Nutzer den Wert seiner Arbeit.

Umfang, drin:
- Informationsportal (/informationsportal) mit Unterseiten, zum Beispiel Ratgeber, Anleitungen, Selbst gemacht, Lexikon, Normen und Sicherheitsklassen, Dokumente zum Herunterladen. Dazu Anleitungen und Selbermach-Dokumente, auch als PDF zum Drucken.
- Kundenservice (/kundenservice) mit Unterseiten: Kontakt und Erreichbarkeit, Bestellung und Lieferung, Zahlung, Widerruf und Rücksendung, Schlüssel einschicken, Berechtigungsnachweis, Reklamation und Gewährleistung, häufige Fragen, Formulare. Alles nur aus vorhandenen Fakten und Rechtstexten (G9, R10).
- Kachel „Zutritt mit Chip“ im Hub heißt „Elektronische Zutrittslösungen“.
- Recherche zu Einrichtungen und Großkunden: Welche Zielgruppen und Leistungen bringen am meisten Umsatz? Daraus Branchenseiten unter /branchen mit eigenem Anfrageweg. Listen möglicher Kunden bleiben intern (G13).
- Thin Content beseitigen: jede indexierbare Seite mit genug echter Substanz für ihre Suchabsicht. Die Länge folgt dem Bedarf, nie einer Füllmenge.
- Schlüssel nach Code: Kacheln wie bei eBay, oben die Hersteller, darunter die Schlüssel, mit Sortieren und Filtern, ehrlich ohne Beispieldaten (A-046).
- Sortiment: alle Artikelarten in der Breite eines Fachhändlers, in eigenen Worten, mit „Preis auf Anfrage“ und in die richtigen Rubriken verteilt. Die eBay-Angebote des Inhabers folgen, sobald der Export vorliegt (MA-34).
- Bilder für Panikschloss (BKS) und Schließanlagen (BKS): vorhandene Bilder binden oder neue Bildaufträge über die Gemini-Strecke des Nutzers.
- Zusammenführung der Städteseiten aus der Sitzung „Lokal“, sobald gemeldet.

Umfang, nicht drin: Städteseiten (baut die Sitzung „Lokal“), Rechtstexte inhaltlich (G9, R10), Preise in ihren Werten (G9), Einrichtung von Vercel, Supabase, Stripe und Resend (G3), Abschalten des Schaufensters (A-087), Kontakt zu möglichen Kunden (G5).

Implizite Anforderungen:
- Jede Aussage belegt oder fachlich gesichert (R4). Normen mit Nummer und Gegenstand.
- Eine Fassung für Mensch und Bot (R1). Strukturdaten nur für Sichtbares, keine Offer-Daten ohne Preis (R8). „Preis auf Anfrage“ nur bei Artikeln ohne Warenkorb (PAngV, MA).
- WCAG 2.2 AA, 320 px ohne seitliches Scrollen, Tastatur, erzwungene Farben.
- Ladezeit wie bisher: LCP lokal ≤ 2,5 s mobil.
- Jede neue Seite in Sitemap, Suche, Menü oder Portal-Navigation, mit Brotkrumen, Canonical und Tests.
- Payload-fähig mit additiven Migrationen und JSON-Fallback (G6).

Overkill-Vision:
- Das Portal hat mindestens 40 Fachbeiträge, ein Lexikon mit über 120 Begriffen und eine Normenübersicht (DIN EN 1303, DIN 18252, DIN EN 179, DIN EN 1125, DIN EN 1627, DIN EN 12209, DIN EN 15684, DIN 14677).
- Dazu 12 druckbare Selbermach-Dokumente als PDF, zum Beispiel Zylinder messen, Zylinder tauschen, Code am Schlüssel finden, Sicherungskarte, Schließplan-Vorlage, Prüfliste Fluchttür.
- Jede Branchenseite nennt Pflichten, typische Türen, Normen, Projektablauf und Unterlagen. Dazu kommen eine Prüfliste zum Herunterladen und ein eigener Projektanfrageweg mit PDF.
- Schlüssel nach Code zeigt alle Hersteller als Kacheln, je Hersteller eine eigene Seite: wo der Code steht, welche Systeme es gibt, wie man bestellt.
- Das Sortiment deckt Zylinder, Schließanlagen, Panik- und Fluchttürtechnik, Beschläge, Zusatzschlösser, Schlüsseltresore, Vorhangschlösser, elektronische Zylinder und Leser, Türschließer und Feststellanlagen ab. Jede Rubrik hat eine Einleitung, die die Auswahl erklärt.

Nebelkarte:
- Gesichert: Bestand und Werkzeuge (onpage, a11y, lighthouse, slopscan, textabzug), Schaufenster-Modus, A-046 (keine öffentlichen Beispielcodes), eBay nur per Export (MA-34), 16 Festartikel (15 ohne Preis).
- Angenommen: Pfade /informationsportal, /kundenservice und /branchen. „Preis auf Anfrage“ ist ein Anfrageweg ohne Warenkorb. B2B-Leistungen nur so, wie die Seite sie heute schon nennt.
- Unbekannt: Exportdaten der eBay-Angebote, das genaue BKS-Sortiment des Inhabers bei Panikschlössern, Kapazität und Einsatzradius für Projekte vor Ort.
- Riskant: fachliche Fehler bei vielen Texten, Massenware-Eindruck, PAngV bei „Preis auf Anfrage“, Zusammenführungskonflikte mit „Lokal“.

Risiken mit Gegenmaßnahme:
1. Fachfehler: Jede Behauptung mit Quelle. Eine Opus-Jury prüft die Fakten vor jedem Livegang.
2. Massenware oder Thin Content: Informationsgewinn-Probe, slopscan und Textgleichheit je Welle. Wörter zählen nur als Anzeichen, nie als Ziel.
3. Recht (PAngV, UWG, Rechtstexte): keine neuen Rechtsaussagen, Kundenservice verweist auf die geprüften Texte, offene Punkte als MA zur anwaltlichen Prüfung.
4. Umfang sprengt die Sitzung: Stufen L1, dann L2, dann L3. Nach jedem Meilenstein Livegang und Herzschlag, Übergabe in UEBERGABE.md.
5. Konflikte mit „Lokal“: Besitzgrenzen laut Prompt. Geteilte Dateien nur additiv. Zusammenführung nur durch den Orchestrator.

Rahmen: Next.js 16.5, React 19.3, Payload 3 mit JSON-Fallback, Tailwind 3.4, vitest. Befehle nur über die Datenweiche `_werkstatt/ausbau/werkzeuge/sicher.sh`. Es gelten G1–G13 und R1–R13 aus `_werkstatt/ausbau/AUFTRAG.md`. Live per Fast-Forward von main nach grüner Prüfkette (Anweisung des Nutzers vom 12.12.).

Einstellungen: MODUS autonom (Anweisung des Nutzers: ohne Rückfragen, Fragen gesammelt als MA). Mission Control läuft ohne `mc.py install`: keine Hooks, kein CLAUDE.md-Block, keine `.claude`-Einstellungen (G10, und Schutz der Parallelsitzung). Die Statuszeile von mc.py steht zusätzlich zur Statuszeile des LEITSTAND. Unteragenten: haiku als Regel, opus für Jury und Abschlussabnahme (LEITSTAND).
