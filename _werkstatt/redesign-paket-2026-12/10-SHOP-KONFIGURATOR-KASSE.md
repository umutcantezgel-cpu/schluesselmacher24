# 10 · Shop, Konfiguratoren und Kasse

**Zweck:** Bauanleitung für das neue Aussehen von Shop-Übersicht, Artikellisten, Artikelseiten, den fünf Konfiguratoren, Warenkorb, Kasse und Bestellseiten (Desktop 1440 px, Mobil 390 px). Dazu die verbindliche Liste dessen, was du **nicht** anfasst, und die Prüfungen, die beweisen, dass Kassenweg und Preise gleich geblieben sind.
**Leser:** CODE.
**Abhängigkeiten:** 02, 03, 04, 05, 06, 07, 09, 11, 12, 17, 20.
**Stand:** 05.12.2026. Belege als `Datei:Zeile`; Pfade ohne Ordner liegen in `src/app/(site)/`, Pfade mit `components/` oder `lib/` in `src/`.

---

## 0. Spielregeln

1. **Nur das Aussehen.** Kasse, Warenkorb, Preise, Preisregeln, Konfigurator-Logik, Anfragen und PDF, Zahlarten, Einwilligungen, Widerrufsbutton und Pflichtangaben bleiben in der Funktion gleich (Festlegung 10, G9). Du änderst Klassen, Abstände, Flächen, Schrift und die Anordnung im Raster. Du änderst keinen Text, keine Bedingung, keinen Handler, keine Reihenfolge von Pflichtschritten.
2. **Erst messen, dann bauen.** Vor dem ersten Gestaltungscommit legst du den Preis-Schnappschuss nach Abschnitt 8.2 an. Jeder spätere Stand muss ihn unverändert bestehen.
3. **Muster vor Masse.** Der Shop folgt nach der Freigabe der Musterseiten (H-6, Dokument 09). Innerhalb dieses Dokuments ist die Reihenfolge: Abschnitt 2, 3, 4, 5, 6, 7.
4. **Ehrlich bebildert (Festlegung 5, 20).** Produktbilder sind nur echte Fotos. Generierte Bilder erscheinen im Shop nur als gekennzeichnete Kategoriebilder (K01 bis K14) oder Symbolbilder (K19 bis K21, K07 im Warenkorb nach F-10-2). Markenprodukte (BKS PZ 88, ABUS Magtec) nur mit Echtfoto E03 bzw. E04.
5. **Keine Abzeichen ohne Beleg** (R4, R5): kein „Bestseller“, „Beliebt“, „Nur noch 3“, keine Sterne, keine Siegel, keine Zahlungslogos über die echten Zahlarten hinaus (Dokument 12, Abschnitt 4).
6. **Preise in Plex Sans:** Alle Beträge in IBM Plex Sans mit `font-variant-numeric: tabular-nums`, nie Mono. Mono nur in Code-, Artikelnummer- und Maßfeldern (Dokument 06, Abschnitt 3; Erlaubnisliste Dokument 06, Abschnitt 14).

---

## 1. Was du nicht anfasst

Für jede Zeile gilt: Wortlaut, Bedingung, Datenfluss und Ereignis bleiben gleich. Erlaubt ist nur, die Klassen des umgebenden Markups zu ändern.

| Bereich | Fundstelle | unverändert |
|---|---|---|
| Preisdaten | `content/bks-pz88.json` (`regeln`, `ausfuehrungen`), `content/cylinder-catalog.json` (`keyPriceCents` `:3`, `basePriceCents` `:45`, `:74`, `:102`, `functions`, `extras`), `content/code-lines.json` (`priceCents`, `bulkPrices`), `content/abus-magtec.json`, `content/service-pricing.json`, `content/pricing-groups.json` | Werte, Felder, Struktur |
| Preisberechnung | `lib/pricing.ts` (`unitPriceForCodeLine` `:128`, `priceCylinderOrder` `:160`, `cartTotals` `:245`, `availableShipping` `:263`), `lib/store/cart.ts`, `lib/versand/*`, `lib/staffel.ts`, `lib/varianten.ts` (`standardPreisdaten` `:282`), `lib/cylinder-rules.ts`, `lib/cylinder-summary.ts`, `lib/bks-pz88/kern.ts`, `lib/abus-magtec/kern.ts`, `lib/konfigurator/preisbestaetigung.ts`, `lib/kasse.ts`, `aktiveStufe`, `preisstufen`, `staffelText` (`lib/artikel.ts`) | Rechenweg, Rundung, Formatierung (`formatCents`, `formatNumber`) |
| Preisangaben | `components/recht/preis-hinweis.tsx` (beide Varianten, Link auf Zahlung und Versand) | Text und Ort direkt am Preis |
| Produktsicherheit | `components/recht/gpsr-angaben.tsx` (`gpsrZeilen`, Bedingung „nur wenn gepflegt“, Titel „Produktsicherheit“, Einleitungssatz) | Text, Bedingung |
| Artikelkauf | `artikel/[slug]/artikel-kauf.tsx`: Variantenwahl (`:194-199`), Staffel (`:221-259`), Menge (`:233`), `PreisHinweis` (`:335`), Knopf „In den Warenkorb“ (`:352`), `aria-live` (`:210`, `:332`, `:371`), Meldung „Im Warenkorb“ mit `role="status"` (`:373`), Sperre für Beispielartikel (`:103`) | Verhalten, Texte |
| Bestellbarkeit | `istBestellbar` (`lib/data/shop.ts:28-29`), Ausschluss der Beispielartikel in der Datenschicht (`artikel/page.tsx:113`, A-046) | Logik |
| Kategoriewege | `shop/kategorie-weg.ts` (`kategorieWeg`, `anzahlJeKategorie`, `SHOP_SEO`), `artikelAnfragePfad`, `HINWEIS_PRODUKTE_FOLGEN` (`lib/data/defaults/kategorien.ts:4`), `content/kategorien.json` (`art`, `ziel`, `sichtbar`, `reihenfolge`, `eltern`) | Ziel, Knopftext, Hinweistext |
| Konfiguratoren | Schrittdefinitionen und Prüfungen (`gleichschliessende-zylinder/konfigurator/konfigurator.tsx:89-120`, `:303-408`, `zusammenfassungBereit`, `herstellerFuehrtBauform`), `components/zylindersystem/*`, `abus-magtec/konfigurator/abschluss.ts`, `schliessanlagen/konfigurator/projekt-konfigurator.tsx:90-150`, `elektronische-zutrittsloesungen/konfigurator/zutritt-konfigurator.tsx:86-146`, Teilen-Link (`konfigurator.tsx:652`), Anfrageweg bei unbestätigtem Preis (`:339`, `:386`, `:488`), Knopftexte `submitLabel` („In den Warenkorb“, „Kostenlos anfragen“) | Logik, Texte, Reihenfolge |
| Anfragen und PDF | alle `…/anfrage`-Formulare, `FlowShell`-Logik (`components/flow/flow-shell.tsx`: `fortschrittText` `:64`, `etappenAus` `:79`, `verlassenGrundAus` `:92`), Uploads, PDF-Erzeugung | Verhalten |
| Warenkorb | `warenkorb/warenkorb-ansicht.tsx`: `passendeVersandarten`, `ABHOLUNG`, Versandart-Abschnitt (`:515-560`) mit Meldung „Keine passende Versandart“, `PreisHinweis variante="mit-versand"` (`:634`), Freigabe „Zur Kasse“ (`:639-685`), `updateQty`, `entfernen`, `maxQty`, mobile Leiste „Gesamtbetrag · Zur Kasse“ | Logik, Texte |
| Kasse | `kasse/kasse-formular.tsx`: `submitOrder` (`:335`), Weiterleitung zum Zahlungsdienst (`:363`), Statistikmessung nur mit Einwilligung (`:355`), Meldung „Bitte wählen Sie im Warenkorb zuerst eine Versandart.“ (`:317`), Bestätigung AGB und Widerrufsbelehrung `agbBestaetigt` (`:648-669`), Bestätigung Anfertigung `mitAnfertigung` mit Infotext (`:672-711`), `bestaetigung-fehler` mit `role="alert"`, `formularFehler`, `hinweise`, `WerkstattZeile`, `ZahlartenZeile` aus `onlineZahlarten()`, Knopf „Zahlungspflichtig bestellen“ mit Sperre ohne Versandart (`:766-768`), Satz „Beim Absenden rechnen wir den Preis noch einmal nach …“, Link „Zurück zum Warenkorb“ | alles außer Klassen |
| Kassenseite | `kasse/page.tsx`: Zustände `korb-leer`, Rechtsabschnitt (`:104-115`) | Text, Links |
| Recht | Widerrufsbutton „Vertrag widerrufen“ (`WIDERRUF_BUTTON`) im Fuß, `/rechtliches/*`, Pflichtangaben, Fristen in Hinweistexten (`settings.retentionDays`) | alles |
| Strukturdaten | `produktJsonLd`, `istIndexierbar`, `robots` je Liste | Logik; Bild nur Echtfoto |

Wer etwas aus dieser Tabelle ändern muss, hält an und fragt über den Nutzer den Inhaber (Haltepunkt nach Dokument 02).

---

## 2. Gemeinsame Bausteine im Shop

| Baustein | Quelle | im Shop |
|---|---|---|
| Kategorie-Kachel | Dokument 07, Abschnitt 8 | Shop-Übersicht, Unterkategorien |
| Produktkarte | Dokument 07, Abschnitt 11 | Listen |
| Statusabzeichen | Dokument 07, Abschnitt 12 | Verfügbarkeit nur aus Daten |
| Schrittpillen | Dokument 07, Abschnitt 10 | Ablauf, Konfiguratoren (Variante `schrittfuehrung`, Abschnitt 6.1) |
| Option-Karte, Felder, Hinweiskasten (RL R13) | Dokument 07, Abschnitt 21 | Kaufbox, Konfiguratoren, Kasse |
| Brotkrumen | Dokument 07, Abschnitt 23 | alle Seiten |
| Kopf ohne Bild | Dokument 09, Abschnitt 2.3 | Arbeitsseiten |

- **Raster:** Listen in `.shell-shop` (`--shell-max-shop` 1440 px), alles andere in `.shell` (1280 px). Spaltenabstand 24 px, mobil 12 px (Dokument 06, Abschnitt 4).
- **Kaufknopf:** immer `--primary` (Variante B #123780, Variante A #C04606), 48 px hoch, Text 17 px 600. Nie Grün (Dokument 03, Abschnitt 4.21).
- **Betrag groß:** 36/40 px, 700, `tabular-nums`, `--foreground` #192133 (Kaufbox); 24/32 px in Karten und Summenzeilen; mobil 28/32 px bzw. 20/28 px. Pflichtzusatz direkt darunter mit `PreisHinweis` (unverändert), 15/22 px `--foreground-muted` #4F5A6D.

---

## 3. Shop-Übersicht `/shop`

### 3.1 Heute

`shop/page.tsx` (165 Zeilen): Kopf mit Augenbraue „Shop“, H1 „Was möchten Sie bestellen?“, Lead „Hier sehen Sie alle Kategorien. Manches bestellen Sie direkt, anderes fragen Sie bei uns an.“ (Bestand). Abschnitt „Alle Kategorien“ mit Nummer „01“ als `<ol>`-Zeilen mit Mono-Index „01“ (`:87-88`), Bild nur bei gepflegtem `kategorie.bild` (`:83`, `:91`), Anzahl in Mono (`:95-97`), Hinweis mit `GlyphInfo`, Systemeinstiege PZ 88 und Magtec, Unterkategorien der Codeprodukte als Links (`:20`, `:61-63`), Knopf je `kategorieWeg`. Hinweis zum Autoschlüssel-Termin (`:149-159`). Ablauf „So bestellen Sie im Shop“ mit Nummer „02“.

### 3.2 Neu

1. **Brotkrumen, Kopf ohne Bild** (Dokument 09, Abschnitt 2.3): H1 und Lead Bestand, keine Augenbraue. Rechts in der Bildspalte statt eines Bildes die **Kontaktkarte** (Muster Dokument 03, Abschnitt 4.20): 387 px, `--surface-muted`, `--radius-karte` 16 px, Innenabstand 20 px; Glyphe `telefon` 20 px `--accent`; Kernaussage „24 Stunden erreichbar“ 17/24 px 700; die zwei Zeilen „Notdienst rund um die Uhr“ und „Werkstatt und persönliche Beratung nach Terminvereinbarung“ 15/22 px; Telefonlink aus den Einstellungen 18/28 px 600. Mobil unter dem Lead, volle Breite.
2. **Kategorieraster** aus Kategorie-Kacheln (Dokument 07, Abschnitt 8): `--surface-muted`, `--radius-bild` 12 px (S5, F-07-6), Desktop 6 Spalten à 181 px, Bild 149 px, Name 17/24 px 700; mobil 2 Spalten à 165 px, Bild 141 px. Bild `contain` auf der Kachel (Freisteller mit Alpha oder `mix-blend-mode: multiply`), KI-Zeile Form b „KI-generiert“ im Kachelfuß, 14 px, echter Text (Bild unter 240 px Breite; Schwelle nach Klärung K-09, Dokument 20; Dokument 07, Abschnitt 19). Die Kachel ist kein Kaufweg (kein Preis, keine Auswahl, kein Warenkorbknopf; Dokument 05, Abschnitt 4.5 c), darum ohne „Symbolbild“. Ganze Kachel ist ein Link auf das Ziel aus `kategorieWeg` (unverändert).

| Reihenfolge (`reihenfolge`) | Kategorie (`slug`) | `art` | Bild |
|---|---|---|---|
| 10 | `schluessel-nach-code` | codeprodukte | K01 |
| 20 | `schluessel-nach-vorlage` | anfrage | K02 |
| 30 | `autoschluessel-produkte` | anfrage | K03 |
| 40 | `autoschluesselgehaeuse` | anfrage | K04 |
| 50 | `gehaeuseumbau-und-reparaturservice` | anfrage | K05 |
| 60 | `customizing-und-modifikation` | anfrage | K06 |
| 70 | `gleichschliessende-zylinder` | konfigurator | K07 |
| 80 | `schliesstechnik-und-zubehoer` | artikel | K13 |
| 81 | `panikschloesser` (Eltern 80) | artikel | K10 |
| 82 | `tuergarnituren` (Eltern 80) | artikel | K11 |
| 83 | `sicherheitsbeschlaege` (Eltern 80) | artikel | K12 |
| 85 | `elektronische-zutrittsloesungen` | artikel | K09 |
| 90 | `weitere-sicherheitstechnik` | anfrage | K14, aber `sichtbar: false`: erscheint nicht |

   Zwölf sichtbare Kacheln ergeben am Desktop zwei volle Reihen zu sechs. Die drei Unterkategorien stehen heute nicht als eigene Zeile in der Übersicht; als Kacheln zeigst du sie nur nach D-KATEGORIEN (F-10-1). Ohne Antwort gilt die Empfehlung aus Dokument 12 (F-12-1): zeigen. Werden sie ausgeblendet, bleiben neun Kacheln (6 + 3, linksbündig).
   Unter dem Namen steht bei Kategorien, deren Weg eine Anfrage ist (`kategorieWeg` liefert „Anfragen“, „Code anfragen“ oder „Individuelle Anfrage“), die Zeile „Auf Anfrage“ (Entwurf, Freigabe Inhaber, F-04-4) 14/20 px `--foreground-muted`. Die Anzahl in Mono (`:95-97`) entfällt; sie steht auf der Liste.
3. **Systeme:** BKS PZ 88 und ABUS Magtec als zwei Bildkarten klein (Dokument 07, Abschnitt 9), Bild nur E03 bzw. E04; ohne Echtfoto Textkarte ohne Bild. Ziel wie `SYSTEM_EINSTIEGE` heute.
4. **Schlüssel nach Code nach Anwendung:** die Unterkategorien der Codeprodukte als Textlinks 18/28 px mit Pfeil, zwei Spalten, mobil eine.
5. **Autoschlüssel-Termin:** Hinweisleiste (Aufbau wie Messhilfe, Dokument 07, Abschnitt 21) mit Text Bestand (`:149-159`) und Kontur-Knopf zu `/autoschluessel/anfrage`.
6. **Ablauf:** Schrittpillen der Rubrik `onlineshop` (Kategorie wählen · Artikel und Ausführung wählen · Warenkorb und Kasse · Versand oder Abholung), H2 Bestand „So bestellen Sie im Shop“, ohne Nummer.
7. `PreisHinweis alle` unter dem Raster, unverändert.

**Tests:** `shop/page.test.tsx` und `shop/kategorie-weg.test.ts`. Die Logiktests (`kategorie-weg.test.ts`) bleiben unverändert grün. In `page.test.tsx` ersetzt du Erwartungen an Mono-Index und Zeilenmarkup durch Erwartungen an Kacheln (Name als Linkname, Ziel aus `kategorieWeg`, Bild-ID, Alt-Text mit „(KI-generiert)“, keine Kachel für `sichtbar: false`).

---

## 4. Artikellisten (Muster sicher24, Dokument 03, Abschnitt 4.20)

**Routen:** `/artikel` (erste Artikelkategorie), `/artikel/kategorie/[slug]`, `/autoschluessel/gehaeuse/teile`, `/schluessel-nach-code` mit `/kategorie/[kategorie]` und `/hersteller/[hersteller]`.

### 4.1 Aufbau

1. **Brotkrumen** wie heute (`artikel/kategorie/[slug]/page.tsx:90-94`).
2. **Kopf:** links H1 48/56 px (Name der Kategorie, Bestand), Einleitung 17/27 px `--foreground-muted`, höchstens 609 px; rechts die Kontaktkarte aus 3.2. Kein Bild, keine Augenbraue (heute Augenbraue und Nummer „01“, `artikel/page.tsx:157-160`).
3. **Hinweiskasten Berechtigungsnachweis (Rote Linie R13)** (Dokument 07, Abschnitt 21), nur in Schlüsselwegen: Codeprodukte (Rubrik `schluessel-nach-code`, Nachweis Sicherungskarte bei geschützten Profilen; Text Bestand der Seite) und Gehäuse-Teile (Rubrik `autoschluessel-gehaeuse`, Nachweis Fahrzeugschein; Text Bestand der Seite). Steht vor Suche und Filtern.
4. **Unterkategorien** (`UnterkategorienListe`): als Kategorie-Kacheln (3.2) mit K10 bis K12, sonst Textkacheln.
5. **Suche und Filter** (nur vorhandene, Dokument 04, Abschnitt 10.12):
   - Codeprodukte (`schluessel-nach-code/shop-liste.tsx`): Suchfeld (`:177`) volle Breite, darunter vier Auswahlfelder Hersteller, System, Schlüsseltyp, Anwendung (`:226-303`) als 4 Spalten am Desktop. Felder 48 px, `--input`, `--radius-feld`, Label 15/22 px 600 (Dokument 07, Abschnitt 21). Mono nur im Suchfeld, wenn ein Code eingegeben wird. Mobil: Knopf „Filter anzeigen“ (Bestand, `:210-213`) öffnet die Felder als 2 × 2.
   - Artikel (`artikel/artikel-liste.tsx`): Suchfeld (Hinweis Bestand „Zum Beispiel Schlüsselkasten, Briefkasten oder Pflege.“) und Schlagwort-Kästchen (24 px in 44 px Trefferfläche, gewählt `--accent`). Filter wie heute nur, wenn mehr als ein Artikel da ist.
   - Zähler: 15/22 px Plex Sans `tabular-nums` statt Mono (`shop-liste.tsx:195`), `aria-live="polite"` bleibt; die Animation `sm24-pop` entfällt (Dokument 06, Abschnitt 8). „Filter zurücksetzen“ als Textknopf, nur bei aktivem Filter (Bestand).
   - Keine Sortierung, kein Preisfilter, keine Ansichtsumschaltung: gibt es heute nicht.
6. **Raster** in `.shell-shop`: 4 Spalten ab 1280 px, 2 Spalten von 768 bis 1279 px, 1 Spalte mobil (342 px). Spaltenabstand 24 px, mobil 12 px. Inhalt jeder Karte nach Dokument 07, Abschnitt 11.
7. **Pflichtzusatz:** `PreisHinweis alle` einmal über dem Raster (heute `artikel/page.tsx:179`).
8. **Weiter:** Abschnitt „Passende Bereiche und Hinweise“ (`artikel/page.tsx:208-215`) als Textlinks, ohne Nummer „02“ und Augenbraue.

### 4.2 Produktkarte im Bestand

| Feld der Karte (Dokument 07, Abschnitt 11) | Artikel (`ListenArtikel`) | Codelinie (`linien-zeile.tsx`) |
|---|---|---|
| Bild 1:1 | echtes Artikelfoto, sonst „Foto folgt“ | `productImage.bild`, sonst „Foto folgt“ |
| Hersteller 14/20 px | `herstellerVon`, Platzhalter in eckigen Klammern ausgeblendet | `gepflegt(manufacturer)` (`lib/codelinie.ts:81`) |
| Titel 18/28 px 700, Link | `name` | `codelinienTitel` |
| Kennung 14/20 px Mono | Artikelnummer, falls gepflegt | wie heute in der Zeile (unsicher, welches Feld; nichts ergänzen) |
| Preis 24/32 px 700 | `preisAbText` mit „je Stück“ (Bestand) | Preis wie heute in der Zeile |
| Verfügbarkeit | `VERFUEGBARKEIT_LABEL` als Statusabzeichen | `verfuegbarkeitVon` als Statusabzeichen |
| Lieferangabe | nur mit gepflegtem Lieferzeitfeld | nur mit Daten |

„Foto folgt“ ist ein Entwurf (Freigabe Inhaber, Dokument 07, Abschnitt 11). Kein Kategoriebild und kein Symbolbild in einer Produktkarte. Kein Warenkorbknopf in der Karte. Die Staffel- und Variantenzeile der heutigen Liste („Staffel“, Varianten) steht als eine Zeile 15/22 px unter dem Preis, Text Bestand.

### 4.3 Solange Artikel fehlen

Heute gibt es keine echten Artikel und keine echten Codelinien: Die acht Startwerte in `content/startwerte/2026-10-25/standard-articles.json` und alle 52 Einträge in `content/code-lines.json` tragen `example: true` und Hersteller-Platzhalter, und die öffentliche Datenschicht lässt Beispiele weg (A-046, `lib/data/index.ts:55-66`, `lib/beispiele.ts:31-36`; nur mit `SM24_BEISPIELE=1` in Tests sichtbar). Daraus folgt:

- **Kein leeres Raster, keine Attrappenkarten, keine Zahl „0 Artikel“, keine Filter.** Suche und Filter erscheinen erst ab zwei echten Einträgen (Bestand).
- **Leerzustand** (heute `artikel/page.tsx:184-205`): Fläche 797 px, `--surface-muted`, `--radius-karte`, Innenabstand 44 × 48 px (mobil 20 px), linksbündig. H2 Bestand „Hier gibt es gerade keine Artikel.“, Text Bestand („Suchen Sie Zubehör oder ein Ersatzteil …“). Hauptknopf „Individuelle Anfrage“ zu `artikelAnfragePfad(name)` (Bestand), daneben Textlink „Zur Beratung“ zu `/beratung`. Damit gibt es einen Hauptknopf; heute sind es zwei gleich große Knöpfe mit „Zur Beratung“ vorn.
- **Hinweis der Kategorie:** Wo `kategorieWeg` den Hinweis `HINWEIS_PRODUKTE_FOLGEN` setzt („Direkt bestellen können Sie hier derzeit nicht. Bitte fragen Sie bei uns an.“), steht er als Satz 17/27 px über dem Leerzustand, unverändert.
- **Unterkategorien** zeigen weiter ihre Kacheln, auch wenn sie leer sind, solange D-KATEGORIEN nicht „ausblenden“ sagt.
- **Indexierung** bleibt wie heute (`istIndexierbar`, `robots`), Strukturdaten `ItemList` nur mit Einträgen.

---

## 5. Artikelseite (Muster sicher24, Dokument 03, Abschnitt 4.21)

**Routen:** `/artikel/[slug]` und `/schluessel-nach-code/[slug]`.

### 5.0 Raster

- **Desktop:** `.shell`, zwei Spalten: links Galerie 584 px, Abstand 40 px, rechts Kaufspalte 584 px; die Kaufbox ist ab 1024 px `position: sticky; top: 112px` (heute `lg:top-28`, `schluessel-nach-code/[slug]/page.tsx:280`). Darunter einspaltig 797 px die Abschnitte aus 5.3.
- **Mobil:** gestapelt: Brotkrumen, Galerie 342 × 342 px, Kopfzeilen, Kaufbox, Abschnitte. Feste Kaufleiste nach 5.4.

### 5.1 Galerie

- Nur echte Fotos (`ArtikelGalerie`, heute 7 Spalten mit `ImagePlaceholder`). Hauptbild 1:1, 584 × 584 px, Grund `--surface`, Rand 1 px `--border`, `--radius-bild`, `object-fit: contain` mit 32 px Innenrand. Darunter Vorschaubilder 80 × 80 px, Abstand 8 px, nur ab zwei Fotos; gewählt Rand 2 px `--accent`. Erstes Foto mit `fetchPriority="high"`.
- **Ohne Foto:** Fläche 584 × 365 px (16:10), `--surface-muted`, `--radius-bild`, Text „Foto folgt“ 14 px mittig. Kein Kategoriebild, kein Generator-Rückfall.
- **Codeprodukte:** heute Kopfbild über `ImagePlaceholder` (`[slug]/page.tsx:196-205`, `:231-244`). Neu: `productImage` nur als Echtfoto in der Galerie. Die Live-Zeichnung des Schlüsselprofils zum eingegebenen Code (`LiveSchluessel`, `bestell-formular.tsx:231`) bleibt als Funktion in der Kaufbox direkt am Codefeld.

### 5.2 Kaufspalte

Reihenfolge nach Dokument 04, Abschnitt 10.9:

1. Hersteller 15/22 px 500 `--foreground-muted` (nur gepflegt, ohne Logo, Rote Linie R12).
2. H1 48/56 px (mobil 32/38 px), Name Bestand.
3. Artikelnummer 14/20 px Mono `--foreground-muted` (heute `artikel-kauf.tsx:164`), nur wenn gepflegt.
4. Bis drei Merkmale aus den Daten (Schlagworte als Statusabzeichen neutral, heute Badges im Kopf).
5. **Preis** 36/40 px 700 `tabular-nums` (heute Mono `artikel-kauf.tsx:146` mit Animation `animate-schleier-ein`; die Animation entfällt). Direkt darunter `PreisHinweis` unverändert.
6. **Optionsbox:** `--surface-muted`, `--radius-karte` 16 px, Innenabstand 24 px. Darin Varianten als Option-Karten (`:194`, Dokument 07, Abschnitt 21), Staffeltabelle (`:283-292`) als `<table>` mit Zeilen ab 40 px, Beträge Plex `tabular-nums`, Mengenfeld als Stepper 44 × 44 px mit Feld 64 px (Dokument 04, Abschnitt 10.8; `QuantityInput` `:233`, Grenzen `maxQty` unverändert), Summe „Stückpreis“ und „Menge“ (`:312-325`) in Plex.
7. **Kaufknopf** „In den Warenkorb“ (`:352`), volle Breite der Optionsbox, 48 px, `--primary`.
8. **Verfügbarkeit und Lieferzeit:** Statusabzeichen aus `VERFUEGBARKEIT_LABEL`; Lieferzeit nur mit `deliveryTime` und nur bei bestellbaren Artikeln (`page.tsx:153-154`).
9. **Nachweis (Rote Linie R13):** bei Codeprodukten mit geschütztem Profil der Hinweiskasten mit dem Bestandstext der Seite.
10. Meldung „Im Warenkorb“ (`:373`) unverändert als Statusabzeichen Erfolg mit `role="status"`.

Nicht bestellbar (`VerfuegbarkeitHinweis`, `page.tsx:276`): Kaufbox zeigt statt Knopf den Hinweis Bestand und den Hauptknopf „Artikel anfragen“ (Bestand). Beispielartikel erscheinen nicht; der Hinweis „Beispielartikel, nicht bestellbar“ (`page.tsx:224`) bleibt als Sicherung im Code.

**Codeprodukte:** Die Kaufbox ist `BestellFormular` (`[slug]/bestell-formular.tsx`). Codefeld 48 px in Mono (erlaubt), Hilfetext Bestand, darunter `LiveSchluessel`, dann Preis, Menge, Knopf. Logik und Texte unverändert.

### 5.3 Abschnitte unter dem Kaufbereich

Einspaltig 797 px, Abstände 56 px, ohne Nummern und Augenbrauen (heute `nummer` in allen `SectionHeading`, zum Beispiel `schluessel-nach-code/[slug]/page.tsx:313`, `:355`, `:400`, `:409`, `:420`):

- Beschreibung; Varianten (`VariantenTabelle`, `page.tsx:492-493`) als `<table>`; Passung (Fahrzeugteil, Link `GEHAEUSE_ANFRAGE_PFAD`); Eigenschaften (heute `dl` mit Mono-Begriffen `page.tsx:324`) als `<table>` mit zwei Spalten, Begriff 15/22 px 600, Wert 17/27 px, Zahlen `tabular-nums` (`EigenschaftWert` `:434-439` ohne Mono); Lieferumfang; Versand (Liste der Versandarten mit Preisen aus den Daten, Fach-Icon `IconLieferung` entfällt, Link auf `/rechtliches/versand-und-zahlung`); Produktsicherheit (`GpsrAngaben`, nur Aussehen).
- Codeprodukte zusätzlich: „Wo steht der Code?“ mit `codeLocationImage` (nur Echtfoto) und `CodeFundstelleInteraktiv` (`:327`, Funktion); FAQ als Akkordeon (Dokument 07, Abschnitt 16).
- „Weiter im Shop“ mit Fach-Icons (`IconVersandPaket`, `IconRueckgabe`, `IconWarenkorb`) wird eine Liste von Textlinks mit Glyphe 20 px (S4).
- Keine Reiter: Alle Inhalte stehen offen untereinander (sicher24 nutzt Reiter; hier nicht, damit nichts versteckt ist).

### 5.4 Feste Kaufleiste mobil

- Erscheint, sobald der Kaufknopf aus dem Bild scrollt (`IntersectionObserver` auf den Knopf); verschwindet, wenn er sichtbar ist. Solange sie sichtbar ist, ist die mobile Aktionsleiste ausgeblendet (Dokument 07, Abschnitt 25).
- 64 px plus `env(safe-area-inset-bottom)`, Grund `--background`, Linie oben 1 px `--border`, kein Schatten. Links Preis 20/28 px 700 `tabular-nums`, darunter 14/20 px der Pflichtzusatz als Link (Wortlaut `PreisHinweis`, unverändert); rechts Knopf 48 px `--primary`.
- **Der Knopf der Leiste legt nichts selbst in den Warenkorb.** Er springt zur Kaufbox (Anker) und setzt den Fokus auf den Kaufknopf. So entsteht keine zweite Kauflogik. Text des Leistenknopfs: „Zur Auswahl“ (Entwurf, Freigabe Inhaber).

### 5.5 Strukturdaten

`produktJsonLd(article)` bleibt. `image` nur mit Echtfoto; nie K-, C- oder L-Bilder (Dokument 05).

---

## 6. Konfiguratoren

### 6.1 Gemeinsame Schrittführung (`FlowShell`)

`components/flow/flow-shell.tsx` trägt alle geführten Wege (Zylinder, Schließanlage, Zutritt, Sicherheitscheck, Autoschlüssel-Assistent, alle Anfrage-, Kontakt-, Einsende-, Partner- und Beratungsformulare). Die Schrittliste ist heute ein `<ol>`, am Desktop sichtbar, mobil ausgeblendet (`flow-shell.tsx:259`, Klassen `mt-3 hidden … md:flex`), mit Haken für erledigte Schritte (`:253`).

- **Neu, Variante `schrittfuehrung` der Schrittpillen** (Erweiterung von Dokument 07, Abschnitt 10): gleiche Maße (36 px, Zahlkreis 28 px, Text 14/20 px 600), Text aus `short` des Schritts (Bestand). Zustände: erledigt = Zahlkreis wird Glyphe `haken` auf `--accent`, Pille ist ein Knopf zurück zu diesem Schritt (wie heute, falls heute anspringbar; sonst nicht bedienbar, unsicher); aktuell = Rand 2 px `--accent`, Grund `--accent-soft`, `aria-current="step"`; offen = Text `--foreground-muted`, nicht bedienbar. Trefferfläche bedienbarer Pillen 44 px (unsichtbarer Rand).
- **Mobil** bleibt die Liste ausgeblendet; sichtbar ist wie heute `fortschrittText` (`:64`), 15/22 px 600, darunter ein Fortschrittsbalken 4 px `--accent` auf `--border` (Breite = erledigte Schritte durch alle, aus vorhandenen Werten `stepIndex`, `stepCount`).
- **Laufende Summe** (Zylinder `konfigurator.tsx:712-745`): rechte Spalte 387 px, `position: sticky`, `--surface-muted`, `--radius-karte`, Innenabstand 24 px; Begriffe 14/20 px 600 normal geschrieben (heute Mono-Versalien), Beträge Plex `tabular-nums`, Gesamt 24/32 px 700. Animation `animate-schleier-ein` entfällt. Mobil bleibt die Summe an ihrer heutigen Stelle im Ablauf (unsicher, ob oben oder unten; nicht verschieben).
- **Felder und Option-Karten** nach Dokument 07, Abschnitt 21. Hilfe (`HilfeBlock`) als Hinweisleiste.
- **Weiter- und Absendeknopf:** 48 px `--primary`, Text `submitLabel` Bestand. Zurück als Textknopf.

Für den Autoschlüssel-Assistenten gilt zusätzlich Dokument 18, Abschnitt 7.

### 6.2 Zylinder `/gleichschliessende-zylinder/konfigurator`

- Kopf ohne Bild (Arbeitsseite, `konfigurator/page.tsx`). Kein Nachweiskasten (Rote Linie R13): Neue Zylinder mit neuen Schlüsseln brauchen keinen Nachweis (Rubrik `sperrschliessung`, `nachweis` `keiner`); der Hinweis zur Sicherungskarte steht auf `/gleichschliessende-zylinder` im Abschnitt Nachbestellen (Dokument 09, Abschnitt 3.8).
- Schritte (Bestand `konfigurator.tsx:89-120`): Hersteller (nur wenn der Katalog Hersteller führt, `:329`), Zylinder, Schlüssel, Optionen, Erweiterung, Zusammenfassung („Prüfen und in den Warenkorb legen“).
- **Bauformwahl:** Option-Karten mit Bild 4:3 oben aus `forms[].figure` (`content/cylinder-catalog.json:38`, `:67`, `:95`) = K19 Doppelzylinder, K20 Knaufzylinder, K21 Halbzylinder. Am Desktop 3 Karten à etwa 250 px; Bild mit Etikett Form a „KI-generiert · Symbolbild“, solange es mit mindestens 240 px Breite und mindestens 160 px Höhe dargestellt wird (am Desktop etwa 250 × 188 px), sonst als Zeile „KI-generiert · Symbolbild“ im Kachelfuß, 14 px, echter Text (Klärung K-09, Dokument 20; Kaufweg nach Dokument 05, Abschnitt 4.5 c); Alt-Text endet mit „(KI-generiert, Symbolbild)“ (Dokument 05, Abschnitt 4). Heute rendert der Konfigurator `forms[].figure` nicht sichtbar (Suche nach `.figure` findet nur `info-tip.tsx:82-84` und `konfigurator.tsx:1216`; unsicher): Du ergänzt das Bild in der vorhandenen Bauformwahl, ohne ihre Logik zu ändern. Bei gewähltem Hersteller bleibt das neutrale Bauformbild mit „KI-generiert · Symbolbild“; es zeigt nie ein Herstellermodell. Der Satz „Abbildung ähnlich, Ausführung je Hersteller“ erscheint nur nach Freigabe (F-10-3) (Entwurf, Freigabe Inhaber, F-10-3).
- **Bleibt als Funktion:** Live-Maßzeichnung `ZylinderMassLive` (`konfigurator.tsx:1141`, `:1342`; Linien `--area`, Beschriftung Plex 14 px, Maße Mono, Dokument 06, Abschnitt 11), Messzeichnung `measureFigure` (`:1216`, aus `measuringInfo.figure` oder `measuringFigure`) in einer Hinweisleiste Messhilfe mit Link zu `/tutorials/profilzylinder-messen`, Schemata der Bauformen im Infotipp (`forms[].info.figure`, `cylinder-catalog.json:33`, `:62`, `:90`; `components/ui/info-tip.tsx:82-84`).
- Positionen je Tür als Karten `--surface`, Rand 1 px `--border`, `--radius-karte`, Innenabstand 20 px; Mono-Etiketten „Ihre Zylinder“ (`:1134`, `:1138`) werden Plex 15/22 px 600.
- Teilen-Link (`:652`), Anfrageweg `AnfrageWeg` (`teile.tsx:93`) und der Hinweis auf unbestätigte Preise bleiben unverändert.

### 6.3 BKS PZ 88: Einzelschließung und Sperrschließung

- Seiten `/bks-pz-88/einzelschliessung` und `/bks-pz-88/sperrschliessung` (je 91 Zeilen) mit `bks-pz-88/konfigurator/einzel.tsx` und `sperr.tsx` auf `components/zylindersystem/einzel-konfigurator.tsx` bzw. `gruppen-konfigurator.tsx`. Zwei Schritte: zusammenstellen, dann vollständige Übersicht und erst danach „In den Warenkorb“ (`einzel.tsx:13`, `sperr.tsx:15`). Schrittpillen: zwei Pillen mit den Bestandsbegriffen.
- **Bild:** nur E03 (Bildstelle `bks-pz-88-produkt`); ohne E03 kein Bild, die Spalte entfällt. Nie K19 bis K21 als Abbild des PZ 88.
- **Bleibt als Funktion:** `ZylinderMassLive` in `components/zylindersystem/teile.tsx:345`, `:464`; Schema der Schließung `components/zylindersystem/schliessung-schema.tsx` (zeigt, welcher Schlüssel welchen Zylinder schließt; unsicher, ob Funktion oder Zierde: bleibt, wenn der Text darauf Bezug nimmt).
- Preisregeln `content/bks-pz88.json` und `lib/bks-pz88/kern.ts` unangetastet; der Hinweis „Ohne Sicherungskarte“ (`bks-pz-88/page.tsx:425`) steht als Nachweiskasten (Rote Linie R13) auf der Produktseite (Dokument 09, Abschnitt 3.8).

### 6.4 ABUS Magtec: Einzelschließung und gleichschließend

- Seiten `/abus-magtec/einzelschliessung`, `/abus-magtec/gleichschliessend` (je 94 Zeilen), `abus-magtec/konfigurator/einzel.tsx`, `gleich.tsx`, `abschluss.ts` (Abschlusslogik unverändert). Gleiche Gestaltung wie 6.3. Bild nur E04 (`abus-magtec-produkt`). Sicherungskarte und Nachbestellung: Text Bestand (`abus-magtec/page.tsx:471`).

### 6.5 Schließanlage mit Schließplan

- `/schliessanlagen/konfigurator` (`projekt-konfigurator.tsx`, 1822 Zeilen) und `/schliessanlagen/konfigurator/schliessplan`. Elf Schritte (`:90-150`): Kundentyp, Objekt, Nutzer, Bestand, Erweiterung, Türen, Berechtigungen, Schlüssel, Unterlagen, Service, Abschluss. Am Desktop brechen die Pillen in zwei Reihen um; das ist gewollt.
- **Bleibt als Funktion:** Schließplan-Planer `components/konfigurator/schliessplan-planer.tsx` (`<figure>` `:479-484`). Neu: Tabellenkopf `--surface-muted`, Zellen mindestens 44 × 44 px, Kreuz als Glyphe 20 px `--accent`, Tür- und Schlüsselnamen Plex 15/22 px, Schlüsselnummern Mono 14 px (Kennung). Erklärzeichnungen `schliessanlagen-konfigurator-rechte` und `-hauptschluessel` (`lib/data/bildstellen-liste.ts:80-81`) im Infotipp.
- **Rote Linie R13:** Im Schritt Unterlagen (Hinweis Bestand `:1492`: vorhandener Schließplan, Sicherungskarte, Fotos der Schlüssel) steht der Hinweiskasten Sicherungskarte vor den Upload-Feldern.
- Ergebnis „Bestellen oder Angebot“ (Rubrik `schliessanlage`) und die Liste nächster Schritte `SCHRITTE_SCHLIESSANLAGE` (`:31`, `:511`) als statische Schrittpillen. Karte C01 führt von `/schliessanlagen` hierher (Dokument 09, Abschnitt 3.9).

### 6.6 Zutritt `/elektronische-zutrittsloesungen/konfigurator`

- `zutritt-konfigurator.tsx` (1097 Zeilen), elf Schritte (`:86-146`): Objekt, Umfang, Lösung, Verwaltung, Nutzung, Standorte, Bestand, Türen, Ablauf, Unterlagen, Absenden. Gestaltung wie 6.1 und 6.5. Liste `SCHRITTE_ZUTRITT` (`:24`, `:335`) nach dem Absenden als statische Pillen. Kein Nachweiskasten (Rote Linie R13; Rubrik `nachweis` `keiner`). Test `vorbelegung.test.tsx` bleibt unverändert grün. Karte C03 führt hierher.

### 6.7 Sicherheitscheck und übrige Abläufe

`sicherheitstechnik/sicherheitscheck/sicherheitscheck.tsx` und alle anderen `FlowShell`-Formulare bekommen die Schrittführung aus 6.1 ohne weitere Änderung. Die Zeichnung `sicherheitscheck-oeffnungen` (`:187`) bleibt als Funktion im Infotipp.

---

## 7. Warenkorb, Kasse, Bestellung

### 7.1 Warenkorb `/warenkorb`

- **Kopf:** Arbeitsseite ohne Bild; H1 „Warenkorb“ und Lead „Prüfen Sie Ihre Positionen, wählen Sie die Versandart und gehen Sie anschließend zur Kasse.“ (Bestand, `warenkorb/page.tsx:45-49`).
- **Desktop:** `.shell`, zwei Spalten: links 797 px Positionen und Versandart, rechts 387 px Summenkasten `position: sticky`, `--surface-muted`, `--radius-karte`, Innenabstand 24 px. DOM-Reihenfolge bleibt: Positionen, Versandart, Summe, „Zur Kasse“.
- **Position:** Zeile mit Linie unten 1 px `--border`, Innenabstand 24 px oben und unten. Links Bild 96 × 96 px, `--radius-bild`, Grund `--surface`:
  - Codeposition: `CodeProfilBild` (`warenkorb/code-profil-bild.tsx`, Funktion: Profil zum Code; Markup gleich lassen, `code-profil-bild.test.tsx` vergleicht es).
  - Gleichschließender Satz: Bildstelle `warenkorb-gleichschliessend` (`warenkorb-ansicht.tsx:440`) = K07, Kennzeichnung nach F-10-2. Bei 96 × 96 px liegt das Bild unter der Schwelle aus Klärung K-09 (240 × 160 px): kein Etikett im Bild, sondern die Zeile „KI-generiert · Symbolbild“ unter dem Bild, 14 px, echter Text (der Warenkorb ist ein Kaufweg, Dokument 05, Abschnitt 4.5 c).
  - PZ 88 und Magtec: E03 bzw. E04 (Bildstellen `bks-pz-88-produkt`, `abus-magtec-produkt`, `warenkorb-ansicht.tsx` etwa `:714-724`), sonst kein Bild; die Textspalte rückt nach links.
  - Artikel: echtes Foto oder kein Bild.
  - Mitte: Titel 17/24 px 700 (heute `text-title-sm`), Abzeichen „Zusammenstellung“ als Statusabzeichen neutral, Aufstellung 15/22 px `--foreground-muted`. Rechts: Mengenstepper 44 × 44 px (Logik `updateQty`, `maxQty`), Betrag 20/28 px 700 `tabular-nums` rechtsbündig, darunter Textknopf „Entfernen“ (Bestand) mit 44 px Trefferfläche.
- **Versandart** (`:515-560`): Option-Karten 56 px, gewählt Rand 2 px `--accent`; Preise aus den Daten; die Meldung „Keine passende Versandart“ als Hinweiskasten Warnung (`--warning` #894F08 auf `--warning-soft`).
- **Summenkasten:** Zeilen 15/22 px mit Beträgen `tabular-nums`, Gesamtbetrag 24/32 px 700, `PreisHinweis variante="mit-versand"` (`:634`) direkt darunter, Knopf „Zur Kasse“ volle Breite 48 px `--primary` mit unveränderter Freigabebedingung (`:639-685`).
- **Mobil:** gestapelt; die feste Leiste „Gesamtbetrag · Zur Kasse“ bleibt (Bestand), neu gestaltet wie 5.4 (64 px plus sicherer Bereich, Betrag 20/28 px, Knopf 48 px). Mobile Aktionsleiste ausgeblendet, solange sie sichtbar ist.
- Alle `font-mono` an Beträgen werden Plex `tabular-nums`. Leerer Warenkorb: Text Bestand, Hauptknopf zum Shop.
- Tests `warenkorb/magtec-position.test.tsx`, `pz88-position.test.tsx`, `code-profil-bild.test.tsx` bleiben grün; angepasst wird nur, was an Klassen geprüft wird.

### 7.2 Kasse `/kasse`

- **Kopf:** H1 „Kasse“ (Bestand, `kasse/page.tsx:80-83`), ohne Bild.
- **Desktop:** links 797 px Formular (Kontakt, Anschrift, Bestätigungen), rechts 387 px Zusammenfassung sticky (`SummaryList variante="schriftfeld"` wird ruhige Liste: Begriff 15/22 px, Betrag `tabular-nums`, Gesamt 24/32 px 700, ohne Mono und Haarlinien-Schriftfeld), darunter `WerkstattZeile` und `ZahlartenZeile` (Text, keine Logos), dann der Knopf.
- **Felder:** 48 px, Label 15/22 px 600, Fehler nach Dokument 07, Abschnitt 21 (`role="alert"` bleibt).
- **Erforderliche Bestätigungen** (`:641-717`): eigene Fläche `--surface-muted`, `--radius-karte`, Innenabstand 24 px; die Nummer `sm24-nummer` (`:644`) entfällt; Kästchen 24 px in 44 px Trefferfläche; Texte, Links und der Infotipp zur Anfertigung unverändert; Fehlermeldung `bestaetigung-fehler` darunter in `--danger` #A72B2B mit Glyphe `warnung`.
- **Knopf** „Zahlungspflichtig bestellen“ (`:766-768`): volle Breite der rechten Spalte, 48 px, `--primary`; gesperrt ohne Versandart wie heute, Sperrdarstellung nach Dokument 07, Abschnitt 5 (lesbar, nicht nur blass). Darunter die Sätze „Beim Absenden …“ und „Zurück zum Warenkorb“ unverändert.
- **Mobil:** Reihenfolge des DOM: Felder, Bestätigungen, Zusammenfassung, Knopf; Gesamtbetrag (heute Mono) in Plex `tabular-nums`.
- Keine Siegel, keine Bewertungen, keine Countdown- oder Knappheitshinweise, keine zusätzlichen Zahlungslogos.

### 7.3 Bestell- und Auftragsseiten

`/bestellung/[id]` und `/auftrag-bestaetigen/[id]`: Kopf ohne Bild, Status nur aus Daten als Statusabzeichen, Beträge Plex `tabular-nums`, Zahlungslink-Knopf (falls vorhanden) 48 px `--primary`. Inhalt, Texte, Fristen und Abläufe unverändert.

---

## 8. Tests und Abnahme

### 8.1 Kassenweg bleibt grün

Diese Tests laufen vor und nach jedem Paket **ohne Änderung** grün (Logik):
`lib/kasse.test.ts`, `lib/store/cart.test.ts`, `lib/pricing.test.ts`, `lib/staffel.test.ts`, `lib/cylinder-rules.test.ts`, `lib/cylinder-summary.test.ts`, `lib/bks-pz88/preisliste.test.ts`, `lib/bks-pz88/kern.test.ts`, `lib/abus-magtec/preisraster.test.ts`, `lib/abus-magtec/kern.test.ts`, `lib/konfigurator/preisbestaetigung.test.ts`, `lib/actions/bks-pz88-bestellung.test.ts`, `lib/actions/varianten-bestellung.test.ts`, `lib/actions/zahlung.test.ts`, `lib/codelinie.test.ts`, `lib/data/shop.test.ts`, `lib/versand/versand.test.ts`, `lib/rechtliches/zahlarten.test.ts`, `app/(site)/api/zahlung/stripe/route.test.ts`, `gleichschliessende-zylinder/konfigurator/kern.test.ts`, `shop/kategorie-weg.test.ts`.

Darstellungstests passt du nur fachlich an (G8): Erwartungen an Mono-Klassen, Augenbrauen und Nummern werden Erwartungen an das neue Markup. Erwartungen an Texte, Rollen (`role="status"`, `role="alert"`), `aria-live`, Ziele, Beträge und Sperrzustände bleiben wörtlich. Betroffen: `shop/page.test.tsx`, `artikel/page.test.tsx`, `artikel/kategorie/[slug]/page.test.tsx`, `artikel/[slug]/varianten.test.tsx`, `schluessel-nach-code/page.test.tsx`, `schluessel-nach-code/shop-seiten.test.tsx`, `schluessel-nach-code/[slug]/page.test.tsx`, `bks-pz-88/page.test.tsx`, `bks-pz-88/konfigurator/konfigurator.test.tsx`, `abus-magtec/konfigurator/konfigurator.test.tsx`, `gleichschliessende-zylinder/page.test.tsx`, `gleichschliessende-zylinder/konfigurator/teile.test.tsx`, `gleichschliessende-zylinder/konfigurator/kompakt-bild.test.tsx`, `warenkorb/*.test.tsx`, `components/flow/flow-shell*.test.tsx`, `components/vertrauen/zahlarten-zeile.test.tsx`.

### 8.2 Preis-Schnappschuss

- **Neue Datei** `src/lib/preis-schnappschuss.test.ts`, angelegt und committet **vor** dem ersten Gestaltungscommit. Sie rechnet mit den vorhandenen Funktionen eine feste Liste von Fällen auf den Beispieldaten (`SM24_BEISPIELE=1`, erfundene Werte) und vergleicht mit `src/lib/__snapshots__/preis-schnappschuss.json`:
  - jede Codelinie mit Menge 1 und mit der ersten Staffelgrenze (`unitPriceForCodeLine`);
  - je Bauform des Zylinderkatalogs drei Zusammenstellungen (Grundmaß, längstes Maß, mit jeder Funktion und jedem Extra) über `priceCylinderOrder` (`lib/pricing.ts:160`) und `lib/cylinder-summary.ts`;
  - BKS PZ 88: je `ausfuehrung` ein Einzel- und ein Sperrfall über `lib/bks-pz88/kern.ts`;
  - ABUS Magtec: je Preisraster ein Fall über `lib/abus-magtec/kern.ts`;
  - Warenkorbsumme je Versandart für einen gemischten Korb über `cartTotals` und `availableShipping` (`lib/pricing.ts:245`, `:263`).
- **Gerenderte Beträge:** Ein zweiter Test rendert im Schaufenstermodus `/shop`, eine Codeprodukt-Seite, den Zylinder-Konfigurator mit Vorbelegung und den Warenkorb mit dem Testkorb und sammelt alle Beträge nach dem Muster „Zahl, Komma, zwei Ziffern, Euro“. Die Menge der Beträge muss vor und nach dem Umbau gleich sein.
- Nur erfundene Testdaten (G4), keine echten Bestellungen, keine Zahlungen (G5). Der Schnappschuss wird nie aktualisiert, um einen roten Test grün zu machen; ein Unterschied ist ein Haltepunkt.

### 8.3 Sichtprüfung durch CHROME

Auf 390, 768, 1024, 1280 und 1440 px: `/shop`, eine leere Kategorie, `/schluessel-nach-code`, eine Codeprodukt-Seite, alle fünf Konfiguratoren bis zur Zusammenfassung, Warenkorb mit drei Positionsarten, Kasse bis vor den Knopf „Zahlungspflichtig bestellen“ (nicht absenden, G5). Prüfpunkte: kein Mono an Beträgen, `PreisHinweis` direkt am Preis, Nachweiskasten (Rote Linie R13) vor der Auswahl, KI-Kennzeichnung an K-Bildern (Etikett im Bild ab 240 × 160 px Darstellung, sonst Zeile; in Kaufwegen „KI-generiert · Symbolbild“, Klärung K-09), kein generiertes Bild als Produktbild, Kaufleiste mobil verdeckt nichts, Trefferflächen ab 44 px, Kontraste nach Dokument 06, Abschnitt 2.6.

---

## 9. Offene Fragen an den Inhaber

- **F-10-1 (D-KATEGORIEN):** Sollen die drei Unterkategorien Panikschlösser, Türgarnituren und Sicherheitsbeschläge als eigene Kacheln in der Shop-Übersicht stehen, obwohl es dort noch keine Artikel gibt (Weg „Individuelle Anfrage“)? **Empfehlung:** ja, wie Dokument 12 (F-12-1); das Angebot gibt es, und zwölf Kacheln ergeben zwei ruhige Reihen. **Folge ohne Antwort:** zeigen.
- **F-10-2:** Das Bild K07 (Satz gleichschließender Zylinder, KI-generiert) steht im Warenkorb an einer Kaufposition. Soll es dort „KI-generiert · Symbolbild“ heißen wie K19 bis K21, oder soll die Position ohne Bild bleiben, bis ein echtes Foto vorliegt? **Empfehlung:** „KI-generiert · Symbolbild“, weil der Kunde sonst ein Produktfoto vermuten könnte. **Folge ohne Antwort:** Etikett „KI-generiert · Symbolbild“. (Wortlaut in Kaufwegen bestätigt durch Klärung K-09, Dokument 20; offen bleibt nur, ob die Position bis zum Echtfoto ohne Bild bleibt.)
- **F-10-3 (D-TEXTE):** Satz an den Bauformbildern im Zylinder-Konfigurator, wenn ein Hersteller gewählt ist: „Abbildung ähnlich, Ausführung je Hersteller“ (Entwurf). Freigabe? **Empfehlung:** ja. **Folge ohne Antwort:** Satz entfällt, das Etikett „KI-generiert · Symbolbild“ bleibt.
- **F-10-4 (D-TEXTE):** Neue Kurztexte im Shop: „Auf Anfrage“ (Kachelzeile), „Foto folgt“ (Produktkarte, Galerie), „Zur Auswahl“ (mobile Kaufleiste). Freigabe? **Empfehlung:** ja, sie beschreiben nur den Zustand. **Folge ohne Antwort:** Vorschau mit den Entwürfen, live nichts ohne Freigabe.
- **F-10-5:** Im Leerzustand einer Kategorie wird „Individuelle Anfrage“ der Hauptknopf und „Zur Beratung“ ein Textlink (heute zwei gleich große Knöpfe, Beratung vorn). Einverstanden? **Empfehlung:** ja, die Anfrage ist der passende Weg für ein konkretes Teil. **Folge ohne Antwort:** wie empfohlen.
- **F-10-6 (D-ECHTFOTOS):** Bis wann kommen echte Fotos für BKS PZ 88 (E03), ABUS Magtec (E04) und die ersten Artikel? **Empfehlung:** vor der Musterrunde des Shops, sonst zeigen Systemkarten und Warenkorb dort keine Bilder. **Folge ohne Antwort:** ohne Bild, nie ein generiertes Markenbild.

---

## 10. Prüfliste

- [ ] Preis-Schnappschuss (8.2) vor dem ersten Gestaltungscommit angelegt; nach jedem Paket unverändert grün.
- [ ] Alle Logiktests aus 8.1 ohne Änderung grün; Darstellungstests nur fachlich angepasst, nichts gelockert (G8).
- [ ] Nichts aus Abschnitt 1 geändert: Texte, Bedingungen, Handler, Reihenfolge der Pflichtschritte, Zahlarten, Einwilligungen.
- [ ] `PreisHinweis` steht unverändert direkt an jedem Preis; Kaufknopf nie grün.
- [ ] Shop-Übersicht mit Kategorie-Kacheln K01 bis K13 nach Tabelle 3.2; `sichtbar: false` erscheint nicht.
- [ ] Listen: keine Beispielartikel, kein leeres Raster, Leerzustand mit „Individuelle Anfrage“; Filter nur, wo es sie gibt.
- [ ] Produktkarten und Galerie nur mit echten Fotos; sonst „Foto folgt“.
- [ ] BKS PZ 88 und ABUS Magtec nur mit E03/E04, sonst ohne Bild.
- [ ] K19 bis K21 (und K07 im Warenkorb nach F-10-2) mit „KI-generiert · Symbolbild“; Etikett im Bild nur ab 240 × 160 px Darstellung, sonst Zeile 14 px (Klärung K-09).
- [ ] Live-Maßzeichnung, Messzeichnung, Schließplan-Planer, Code-Fundstelle und Profilbild bleiben als Funktion.
- [ ] Schrittführung (6.1) aus `FlowShell` für alle Abläufe; mobil `fortschrittText` mit Balken.
- [ ] Nachweiskasten (Rote Linie R13) in Codeprodukten, Gehäuse-Teilen und im Schritt Unterlagen der Schließanlage vor der Auswahl.
- [ ] Mobile Kaufleiste und Warenkorbleiste: ein Hauptknopf, Aktionsleiste solange ausgeblendet; Leistenknopf legt nichts in den Warenkorb.
- [ ] Kein Mono an Beträgen; Mono nur in Code-, Artikelnummer- und Maßfeldern.
- [ ] Keine Siegel, Sterne, Knappheits- oder Bestsellerabzeichen, keine zusätzlichen Zahlungslogos.
- [ ] Sichtprüfung 8.3 auf fünf Breiten; Kasse nie abgesendet.
- [ ] Offene Fragen F-10-1 bis F-10-6 an Dokument 20 übergeben.
