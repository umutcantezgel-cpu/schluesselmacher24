# Paket B28-SHOP-01 · Onlineshop fertigstellen: Varianten, Kachel „Onlineshop“, Shop-Kategorien

Quelle: Auftrag des Nutzers vom 28.11.2026 („Finalisiere diesen Online-Shop, soweit du kannst“), Briefing der Inhaberin vom 28.11.2026 Abschnitte 1 und 4, WhatsApp der Inhaberin vom 28.11. („Ich möchte selbst Artikel mit Bildern, Varianten und Preisen einstellen können … alle Panikschlösser von BKS, Türgarnituren, Sicherheitsbeschläge und weitere Produkte von BKS, ABUS und Burgwächter“). Rückfragen MA-67, MA-68.
Klasse L · Stufe 3 (Kasse) · EINE Schemaänderung (additive Migration, `sicher.sh --pg` für DB-Tests).
Startcommit: Kopf von `claude/charming-heisenberg-q4ocfc` beim Start.

## Befund vor dem Bau
- Artikel (`src/payload/collections/Produkte.ts`, Admin „Shop → Artikel“) haben Art (Schlüssel nach Code / Standardartikel), Preis, Mengenstaffel, Höchstmenge, Versandklasse, Verfügbarkeit, Eigenschaften, Produktbild plus „Weitere Fotos“, Hersteller, Kategorie, SEO, Produktsicherheit. Es gibt KEINE Varianten mit eigenem Preis.
- Im JSON-Modus gibt es keine `content/standard-articles.json`; die 52 Code-Artikel in `content/code-lines.json` sind alle Beispiele (`example: true`, nicht bestellbar). Echte Produkte liefert nur die Inhaberin (R4): nichts erfinden.
- Die Startseite hat 14 Hub-Kacheln (`content/rubriken.json`, `imHub: true`). Die Inhaberin will genau eine weitere: „Onlineshop“ → Shopübersicht, also 15.

## Teil A · Varianten für Standardartikel (Kern dieses Pakets)
1. **Admin** (Artikel, nur Art „Standardartikel“): neuer Reiter oder Abschnitt „Varianten“, für Laien bedienbar:
   - bis zu drei **Merkmale** mit Namen und Werten (z. B. „Ausführung“: „DIN links“, „DIN rechts“; „Oberfläche“: „Edelstahl matt“, „Messing poliert“; „Dornmaß“: „55 mm“, „65 mm“),
   - **Variantenzeilen**: je Zeile ein Wert je Merkmal, eigene Artikelnummer (optional), **eigener Bruttopreis** (Euro wie im übrigen Admin), Verfügbarkeit (lieferbar / auf Anfrage / nicht lieferbar), optional ein eigenes Bild aus den Medien, optional Höchstmenge.
   - Speichern prüft verständlich: keine doppelte Kombination, jeder Wert gehört zu einem Merkmal, Preis > 0 bei lieferbar. Ohne Variantenzeilen verhält sich ein Artikel exakt wie heute (Preis des Artikels).
   - „Duplizieren“ übernimmt Varianten (Kennungen neu).
   - Liste „Artikel“: Spalte oder Angabe „ab …“ bzw. Zahl der Varianten.
2. **Daten**: Payload-Mapping und JSON-Fallback (`standard-articles.json` darf fehlen; Varianten im selben Format). Typen in `src/lib/types.ts`. Migration nur additiv (G6), mit `payload migrate:create` über `sicher.sh --pg`; `payload-types.ts` neu erzeugen.
3. **Artikelseite** (`src/app/(site)/artikel/[slug]`): Auswahl je Merkmal (Knöpfe oder Auswahlfelder, mobil groß), nur angebotene Kombinationen wählbar; nicht lieferbare Varianten sichtbar, aber nicht bestellbar (mit „auf Anfrage“ → Weg in die bestehende Anfrage, falls im Bestand vorhanden; sonst Hinweis mit Kontakt). Preis, Artikelnummer, Verfügbarkeit und (falls gesetzt) Bild wechseln mit der Wahl. Mehrere Fotos als Galerie (Produktbild + weitere Fotos + Variantenbilder), Tastatur und Screenreader bedienbar. Preisangabe „ab …“ in Listen und Kategorien, wenn Varianten verschiedene Preise haben. Strukturdaten (Product/Offer bzw. AggregateOffer) nur für Sichtbares (R8).
4. **Warenkorb und Kasse**: Position `standard` bekommt die gewählte Variante (Kennung); Anzeige mit Merkmalen. `submitOrder` prüft die Variante gegen den Artikel (vorhanden, lieferbar, Höchstmenge) und nimmt Preis und Bezeichnung nur vom Server. Festgeschriebene Position mit Variantentext in `details` (Merkmale, Artikelnummer); Mail, PDF und Admin zeigen sie über die vorhandene Darstellung.
5. **Tests**: Mapping, Prüfregeln im Admin (Hook), Preisauswahl, Kasse (Variante fehlt / nicht lieferbar / manipulierter Preis / richtige Summe), Artikelseite (Wechsel der Wahl), Warenkorb, DB-Test mit Migration.
6. **Doku**: `docs/betrieb/shop-pflegen.md` um „Artikel mit Varianten anlegen“ ergänzen (Schritt für Schritt, im Stil der Datei).

## Teil B · Kachel „Onlineshop“ und Shop-Kategorien
1. **15. Kachel „Onlineshop“** in `content/rubriken.json` (und Payload-Seed/Mapping wie die übrigen Rubriken): Ziel `/shop`, Platz 7 (nach „Fahrradschlüssel“, vor „Schlüssel nach Vorlage“; `reihenfolge` so wählen, dass die übrigen 14 unverändert bleiben), kurze ehrliche Erklärung („Artikel mit Fotos, Varianten und Preisen direkt bestellen“ o. ä., nichts versprechen, was es nicht gibt), passendes vorhandenes Symbol; falls Symbol/Bereich/Navigation einen neuen Select-Wert brauchen, in DIESELBE Migration. Die übrigen 14 Kacheln weder umbenennen noch streichen noch umsortieren. Tests, die „14“ festschreiben, auf 15 anpassen, ohne Prüfungen zu lockern.
2. **Shop-Kategorien** (Daten, nicht erfunden, nur von der Inhaberin genannte Bereiche): unter „Schließtechnik und Zubehör“ Unterkategorien „Panikschlösser“, „Türgarnituren“, „Sicherheitsbeschläge“; neue Hauptkategorie „Elektronische Zutrittslösungen“ (Artikel wie Komponenten von BKS ixalo mit Ausführungen und Preisen folgen von der Inhaberin). Kategorien ohne veröffentlichte Artikel erscheinen öffentlich nicht als leere Regale (Bestand prüfen und ggf. so halten), im Admin aber sofort zum Befüllen.
3. **Shopübersicht `/shop`**: prüfen, dass sie als Ziel der Kachel taugt (Kategorien mit Bild/Symbol, Hersteller BKS, ABUS, BURG-WÄCHTER als Filter, falls im Bestand vorgesehen; die PZ-88-Wege und der Zylinder-Konfigurator als eigene Einstiege). Kein Umbau über das Nötige hinaus.
4. **`/elektronische-zutrittsloesungen`**: Abschnitt „Produkte mit Preisen“, der die veröffentlichten Artikel der Kategorie „Elektronische Zutrittslösungen“ zeigt; ohne Artikel erscheint der Abschnitt nicht. Projekte bleiben Anfrage (keine Gesamtpreise).

## Regeln
- Alle Projektbefehle nur über `_werkstatt/ausbau/werkzeuge/sicher.sh --json|--pg -- <befehl>` (G4). Keine `.env`. Nie committen oder pushen.
- Vor Next-Code `node_modules/next/dist/docs/` lesen (G12). Keine neue Laufzeitbibliothek (G7). Farben nicht ändern.
- Nichts erfinden (R4): keine Beispielprodukte als echte Artikel, keine Preise. Testdaten nur in Tests und klar erfunden.
- Bestehende Wege (Schlüssel nach Code, Gehäuse, PZ 88, Zylinder-Konfigurator) bleiben unverändert grün. Prüfungen nie lockern (G8).

## Abnahme (vom Baumeister selbst)
`sicher.sh --json -- npm run typecheck`, `… lint`, `… test:unit`, `sicher.sh --pg -- npm run test:db`, `sicher.sh --json -- npm run build` jeweils grün. Rückmeldung: Dateien, Migration (Name), Entscheidungen, Zählungen, offene Punkte, was nicht umgesetzt wurde.
