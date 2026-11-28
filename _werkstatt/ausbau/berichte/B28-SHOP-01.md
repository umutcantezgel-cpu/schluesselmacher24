# Bericht B28-SHOP-01 · Onlineshop: Varianten, Kachel „Onlineshop“, Shop-Kategorien

Stand: 2026-11-28 · Sitzung 5e517e4d · Auftrag: `pakete/B28-SHOP-01.md` · Quelle: Auftrag des Nutzers (A-086), Briefing und WhatsApp der Inhaberin vom 28.11.2026.

## Ergebnis
- **Varianten für Standardartikel:** Im Admin gibt es unter „Shop → Artikel“ den Reiter „Varianten“. Dort stehen bis zu 3 Merkmale mit Werten und Variantenzeilen. Jede Zeile hat einen eigenen Preis, eine Verfügbarkeit (lieferbar, auf Anfrage, nicht lieferbar), eine Artikelnummer, ein Bild und eine Höchstmenge.
- **Prüfung beim Speichern:** keine doppelten Kombinationen, keine Werte außerhalb eines Merkmals, und lieferbare Varianten brauchen beim Veröffentlichen einen Preis über 0 €.
- **Admin-Liste:** Die Spalte „Varianten“ zeigt zum Beispiel „4 Varianten, ab 49,90 €“. Beim Duplizieren bekommen die Varianten neue Kennungen.
- **Artikelseite:**
  - Auswahl je Merkmal; nicht angebotene Kombinationen springen auf eine angebotene.
  - Preis, Artikelnummer, Verfügbarkeit und Bild wechseln mit der Wahl; dazu eine Galerie.
  - Tabelle „Varianten und Preise“. Strukturdaten nur für Sichtbares: `AggregateOffer` bzw. `Offer`.
  - „Auf Anfrage“ führt in die bestehende Anfrage.
- **Warenkorb und Kasse:**
  - Die Position trägt die Variante. Der Server prüft Variante, Verfügbarkeit und Höchstmenge und rechnet Preis und Bezeichnung neu.
  - Die Bezeichnung lautet zum Beispiel „… (DIN rechts, 55 mm)“.
  - Merkmale und Artikelnummer stehen in den Details für Mail, PDF und Admin.
- **Migration:** `20261128_172432_b28_shop_varianten`, rein additiv: 4 neue Tabellen und 2 Wertelisten.
- **15. Kachel „Onlineshop“:** Platz 7, Ziel `/shop`, Symbol Warenkorb. Die übrigen 14 Kacheln sind unverändert. `/shop` zeigt dazu den Ablauf „So bestellen Sie im Shop“.
- **Kategorien:**
  - Unter „Schließtechnik und Zubehör“ neu: Panikschlösser, Türgarnituren, Sicherheitsbeschläge.
  - Neue Hauptkategorie: Elektronische Zutrittslösungen.
  - Kategorien ohne Artikel bleiben öffentlich unsichtbar.
- **`/elektronische-zutrittsloesungen`:** Abschnitt „Produkte mit Preisen“; er erscheint erst, wenn dort Artikel veröffentlicht sind.
- **Doku:** `docs/betrieb/shop-pflegen.md`, Abschnitte 9 und 10.

## Abnahme durch den Orchestrator (28.11., Stand a467106)
- **Prüfungen:**
  - Typprüfung 0 Fehler, Lint 0.
  - Unit: 297 Dateien, 4947 bestanden, 2 übersprungen.
  - DB (`--pg`, nur localhost): 32 Dateien, 195 bestanden.
  - Build: 194/194.
- **Code gelesen:** Migration (nur `CREATE`), Kassenprüfung `standardPositionPruefen` (Variante fehlt, auf Anfrage, nicht lieferbar, Preis 0, Server-Bezeichnung).
- **Produktionsnahe Probe mit lokaler Datenbank** (Kopie `/home/user/sm24-probe` von a467106, `sicher.sh --pg`, `npm run build`):
  - Migrationen, Seed, erster Backend-Zugang (erfundene Testadresse) und Livegang-Prüfung („keine Platzhalter und keine veröffentlichten Beispiele“) liefen durch, danach `next build` 194/194.
  - Das ist zugleich der erste Teil der Vorbereitung für B28-DEPLOY.
- **Browser** (Playwright gegen `next start` mit Datenbank):
  - Erfundener Prüfartikel mit 2 Merkmalen und 4 Varianten über die Payload-API angelegt.
  - Admin-Anmeldung; der Reiter „Varianten“ ist mit Hilfetexten verständlich.
  - Die Liste zeigt „4 Varianten, ab 49,90 €“.
  - Auf der Artikelseite (Handy) „DIN rechts“ gewählt → Warenkorb „(DIN rechts, 55 mm) 54,90 €“.
  - Keine Seitenfehler.
  - Danach den Prüfartikel aus der lokalen Datenbank entfernt.
- **Ergebnis:** abgenommen. Nicht live.

## Offen
- Echte Artikel, Fotos und Preise liefert die Inhaberin (MA-67). Ohne sie bleiben die neuen Kategorien öffentlich leer.
- Die Texte der vier Kategorien und der Kachel „Onlineshop“ sind vom Baumeister formuliert; die Inhaberin sollte sie durchsehen.
- Nicht gebaut: Herstellerfilter auf `/shop` (im Bestand nicht vorgesehen) und Varianten für Schlüssel nach Code.
- Vermerk: Der Rechercheur der Elektronik-Erhebung versuchte einmal, eine Nachricht an eine andere Sitzung zu senden. Das wurde vom Werkzeugschutz abgelehnt; nichts gesendet.
