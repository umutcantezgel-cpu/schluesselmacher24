# M5 · Command-Morph-Navigation, Suche & Seitenübergänge

## Ziel & Ergebnis
Navigation, Menü, Seitensuche und Akkordeons arbeiten mit der Klarheit einer modernen Command-Oberfläche (`#002`, `#030`, `#070`): Der `SiteHeader` reagiert dynamisch auf Scrollen, das Rechts-Menü (`Menue`) öffnet mit Kaskaden-Stagger und `layoutId`-Kategorie-Übergängen, `Seitensuche` morpht beim Fokussieren und Filtern flüssig wie eine `⌘K`-Palette mit schwebendem Ergebnis-Dropdown, und `Accordion` (FAQ) öffnet Antworten per federnder Höhen-/Opazitäts-Choreografie.

## Betroffene Dateien
- `src/components/layout/site-header.tsx` *(anpassen)*
- `src/components/layout/menue.tsx` *(anpassen)*
- `src/components/suche/seitensuche.tsx` *(anpassen)*
- `src/components/ui/accordion.tsx` *(anpassen)*
- `src/components/layout/breadcrumbs.tsx` *(anpassen: subtiler Einlauf)*

## Wiederverwertete Prompt-Motion-Techniken
- `#002`, `#105`: `⌘K`-Command-Palette-Morph, flüssige Ergebnisliste, sauberes Ein-/Ausblenden ohne Überlagerung.
- `#070`, `#187`: Ruhige, hochwertige Header-/Menü-Transitions ohne ruckelnde Sprünge.
- `#029`: Schnelle, definierte Federkurve beim Öffnen und Schließen von Panels.

## Direkt ausführbarer Prompt (Copy & Paste)

```text
Führe Rapid-Prototyping-Sprint M5 (Command-Morph-Navigation, Suche & Akkordeons) direkt aus. Keine Varianten, keine Gegenprüfung.

BESTAND LESEN
Lies zuerst:
- src/components/layout/site-header.tsx
- src/components/layout/menue.tsx
- src/components/suche/seitensuche.tsx
- src/components/ui/accordion.tsx
- src/components/layout/breadcrumbs.tsx

AUFGABE
1. `src/components/layout/site-header.tsx`:
   - Warenkorb-Badge-Zähler: wenn sich die Artikelanzahl ändert, kurzer Spring-Pop (`scale: 0.7 -> 1.12 -> 1`, `SM24_SPRINGS.snappy`).
   - Symbolknöpfe im Kopf erhalten subtiles Micro-Scale-Feedback (`whileHover={{ scale: 1.05 }}`, `whileTap={{ scale: 0.94 }}` nur wenn `bewegung === 'an'`).

2. `src/components/layout/menue.tsx`:
   - Rechts-Panel gleitet mit `SM24_SPRINGS.glide` von rechts herein (`x: '100%' -> 0%`), Backdrop fadet synchron.
   - Die Rubriken-Liste und Links darin staffeln sich beim Öffnen mit `SM24_CADENCE.micro` (`delayChildren: 0.08`).
   - Auf Mobil-Ebenen: Beim Wechsel zwischen Hauptebene und Unterebene horizontales Ebenen-Gleiten (`±24px`, `AnimatePresence mode="wait"`).
   - Fokusfalle, ESC-Taste und ARIA-Attribute bleiben 100 % erhalten!

3. `src/components/suche/seitensuche.tsx`:
   - Beim Fokussieren des Suchfelds dezenter Fokus-Ring-Aufbau; das Vorschlags-Popover öffnet mit `AnimatePresence` (`opacity: 0 -> 1`, `y: -6 -> 0`, `scale: 0.985 -> 1`, `SM24_SPRINGS.snappy`).
   - Gefundene Vorschläge animieren als kompakte Stagger-Liste (`layout`, `25ms` Versatz).

4. `src/components/ui/accordion.tsx`:
   - FAQ-Antworten öffnen und schließen geschmeidig über `framer-motion` (`height: 0 -> 'auto'`, `opacity: 0 -> 1`, `SM24_EASE`, `0.28s`), während das Plus/Chevron-Icon mit `SM24_SPRINGS.snappy` rotiert.
   - Achte darauf, dass SEO/SSR-Inhalte auch ohne JS oder bei `bewegung === 'ruhig'` zugänglich und lesbar bleiben.

5. `src/components/layout/breadcrumbs.tsx`:
   - Dezenter horizontaler Stagger (`x: -6 -> 0`, `opacity: 0 -> 1`, `SM24_CADENCE.micro`) für eine lebendige Kopfzeile auf Unterseiten.

ABNAHME
- `npm run typecheck && npm run build` grün.
- Tastaturbedienung (`Tab`, `Escape`, Pfeiltasten in Suche/Menü) und bestehende Tests für Header/Menü/Suche bleiben grün.
- Commit als `M5: Lebende Navigation, Command-Suche und Feder-Akkordeons`.
```
