# M2 · Kacheln, Bento-Entfaltung & Karten-Tiefe

## Ziel & Ergebnis
Alle Produkt-, Kategorie-, Fahrzeug- und Ratgeber-Raster entfalten sich beim Scrollen wie ein präzises Bento-System aus der Mitte/Sequenz heraus (`#005`), Freisteller in `KategorieKachel` schweben beim Hover leicht nach vorn (`scale` + `translateY`), `Bildkarte` erhält einen weichen Clip-Reveal + Fokus-Zoom, `Wischleiste` bekommt geschmeidiges Momentum-Dragging mit Fokus-Tiefe, und `ProduktKarte` im Shop reagiert spürbar taktil.

## Betroffene Dateien
- `src/components/ui/kategorie-kachel.tsx` *(anpassen)*
- `src/components/ui/bildkarte.tsx` *(anpassen)*
- `src/components/ui/wischleiste.tsx` *(anpassen)*
- `src/components/ui/bildrahmen.tsx` *(optional: `reveal`-Prop für weiches Clip-Opening)*
- `src/components/shop/produkt-karte.tsx` *(anpassen)*
- `src/app/(site)/page.tsx` *(anpassen: Stagger-Index für `START_KATEGORIEN` und `FAHRZEUGKLASSEN`)*

## Wiederverwertete Prompt-Motion-Techniken
- `#005`: Bento-Unfold (Karten entfalten sich geordnet ins Raster statt hart aufzupoppen).
- `#006`, `#033`: Karten heben sich leicht aus der Ebene ab und Bilder neigen sich subtil zum Betrachter.
- `#016`: Elastisches horizontal-Wischen mit leichtem Focus-Pull auf die aktive Karte.

## Direkt ausführbarer Prompt (Copy & Paste)

```text
Führe Rapid-Prototyping-Sprint M2 (Kacheln, Bento-Entfaltung & Karten-Tiefe) auf Basis von M0/M1 direkt aus. Keine Varianten, keine unnötigen Prüfrunden.

BESTAND LESEN
Lies zuerst nur:
- src/components/ui/kategorie-kachel.tsx
- src/components/ui/bildkarte.tsx
- src/components/ui/wischleiste.tsx
- src/components/ui/bildrahmen.tsx
- src/components/shop/produkt-karte.tsx

AUFGABE
1. Erweitere `src/components/ui/kategorie-kachel.tsx` (mit kleiner `'use client'`-Wrapper-Komponente, um Server-Imports sauber zu halten):
   - Optionale Prop `index?: number` für den Bento-Stagger (`delay: Math.min(index, 11) * 0.035`).
   - Eintritt per `whileInView` (`once: true, amount: 0.15`): `opacity: 0 -> 1`, `y: 18 -> 0`, `scale: 0.97 -> 1` mit `SM24_SPRINGS.glide`.
   - Bei Desktop-Hover (`zeigerFein()`): Der Freisteller im `Bildrahmen` hebt sich um `translateY(-5px) scale(1.06)` aus der Kachel ab (`transition: transform 280ms cubic-bezier(0.16, 1, 0.3, 1)`), während die Kachel sanft einrastet (`whileTap={{ scale: 0.985 }}`).

2. Erweitere `src/components/ui/bildkarte.tsx`:
   - `variante="gross"` (`C01` Schließanlage planen): Bild-Container öffnet per sanftem `clipPath: inset(0 0 100% 0 round 12px) -> inset(0 0 0% 0 round 12px)` (`SM24_EASE`, `0.6s`) + subtiler innerer Image-Scale (`1.06 -> 1.0`). Text-Seite erscheint 120 ms versetzt.
   - `variante="klein"` & `"ratgeber"`: Eintritt mit gestaffeltem Rise + `TiltCard`-Micro-Neigung (`±2.5deg` auf Desktop) + beim Hover sanfter `scale(1.04)` des Fotos innerhalb von `overflow-hidden`.

3. Verbessere `src/components/ui/wischleiste.tsx`:
   - Behalte native Touch-Scrollbarkeit (`overflow-x-auto snap-x`) vollständig bei (keine Brüche bei `390px`), ergänze aber:
     - Scroll-Fortschrittsbalken darunter (sehr schmale `2px` Spur in `bg-border` mit `bg-accent`-Fortschritt über `useScroll({ container })`), damit mobil sofort sichtbar ist, dass gescrollt werden kann.
     - Gestaffelter Stagger-Einflug der Kinder beim ersten Sichtbarwerden (`once: true`).

4. Erweitere `src/components/shop/produkt-karte.tsx`:
   - Eintritt per `whileInView` (`y: 14 -> 0`, `opacity: 0 -> 1`), bei Hover subtiler Bild-Lift (`scale(1.04)`) und federndes Pfeil-/Badge-Feedback (`whileTap={{ scale: 0.985 }}`).

5. In `src/app/(site)/page.tsx`:
   - Übergib den `index` an die gemappten `<KategorieKachel>`-Aufrufe in `START_KATEGORIEN` und `fahrzeuge`, sodass beide Raster in sauberer Bento-Welle einfliegen.

ABNAHME
- `npm run typecheck && npm run build` grün.
- Alle relevanten UI-Tests (`bildkarte.test.tsx`, `bildrahmen.test.tsx`) bleiben grün.
- Commit als `M2: Bento-Entfaltung, Kachel-Lift und Wischleisten-Motion`.
```
