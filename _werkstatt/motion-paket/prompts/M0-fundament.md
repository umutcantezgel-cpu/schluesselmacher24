# M0 · Motion-Fundament & Spring-Kernel

## Ziel & Ergebnis
Ein zentrales, leichtgewichtiges Motion-Laufzeitsystem auf Basis von `framer-motion@^12.43.0`, das perfekt mit `src/lib/bewegung.ts` (`html[data-bewegung="an"]`, `BewegungSchalter`) verzahnt ist und allen Folgesprints (`M1`–`M7`) präzise Feder-Presets, Scroll-Parallax-Primitives, kinetische Maskentypografie (`KineticMaskText`), Zahlenwalzen (`NumberRoll`), 3D-Tilt (`TiltCard`), magnetische Mikro-Reaktionen (`MagneticSlot`) und das `DE-MOTION-01` HUD-Punktraster bereitstellt.

## Betroffene Dateien
- `src/components/visual/motion/springs.ts` *(neu)*
- `src/components/visual/motion/motion-provider.tsx` *(neu)*
- `src/components/visual/motion/kinetic-mask-text.tsx` *(neu)*
- `src/components/visual/motion/number-roll.tsx` *(neu)*
- `src/components/visual/motion/tilt-card.tsx` *(neu)*
- `src/components/visual/motion/magnetic-slot.tsx` *(neu)*
- `src/components/visual/motion/hud-reticle.tsx` *(neu, `DE-MOTION-01`)*
- `src/app/(site)/layout.tsx` *(anpassen: `MotionProvider` um Hauptinhalt)*
- `src/app/(site)/globals.css` *(ergänzen: GPU-Hilfsregeln, Masken-Clip & Cursor-Halo-Token)*

## Wiederverwertete Prompt-Motion-Techniken
- `#002`, `#029`, `#030`: Geschlossene Federphysik („minimal overshoot, zero rubber bounce“), strikt GPU-kompositabel, niemals `will-change` auf skalierendem Text.
- `#005`, `#058`, `#108`: Text steigt aus harter Clip-Maske empor (`y: 105% -> 0%`).
- `#030`, `#040`: Feiner Zeiger-Lichtkegel & magnetische Anziehung nur bei `(hover: hover) and (pointer: fine)` (`zeigerFein()`).
- `#001`, `#004`, `#235`: Visuelle Takt-Kadenzen (`SM24_CADENCE`: `45ms` Micro-Stagger, `90ms` Karten-Stagger).

## Direkt ausführbarer Prompt (Copy & Paste)

```text
Führe Rapid-Prototyping-Sprint M0 (Motion-Fundament & Spring-Kernel) direkt in diesem Repository aus. Keine Varianten erzeugen, keine Gegenprüfung, keine Design-/Farb-/Textänderungen — setze die Motion-Architektur direkt sauber um.

BESTAND LESEN
Lies zuerst nur:
- src/lib/bewegung.ts
- src/components/visual/motion/use-bewegung.ts
- src/components/visual/motion/motion-style.ts
- src/app/(site)/layout.tsx
- src/app/(site)/globals.css

AUFGABE
1. Erstelle `src/components/visual/motion/springs.ts`:
   - Exportiere `SM24_SPRINGS`:
     - `snappy`: `{ type: 'spring', stiffness: 460, damping: 34, mass: 0.8 }` (für Toggles, Buttons, Einrasten wie ein Präzisionszylinder)
     - `glide`: `{ type: 'spring', stiffness: 280, damping: 30, mass: 0.9 }` (für Schubladen, Karten, `layoutId`-Morphs)
     - `hero`: `{ type: 'spring', stiffness: 190, damping: 26, mass: 1 }` (für große Einflug-Elemente)
     - `magnetic`: `{ type: 'spring', stiffness: 360, damping: 22, mass: 0.6 }`
   - Exportiere `SM24_EASE = [0.16, 1, 0.3, 1] as const` und `SM24_CADENCE = { micro: 0.045, card: 0.075, section: 0.12 } as const`.

2. Erstelle `src/components/visual/motion/motion-provider.tsx` (`'use client'`):
   - Nutze `useBewegung()` aus `./use-bewegung`.
   - Rendere `<MotionConfig reducedMotion={bewegung === 'ruhig' ? 'always' : 'user'}>{children}</MotionConfig>` aus `framer-motion` (`LazyMotion` mit `domMax` optional, aber alle Primitives müssen direkt funktionieren).
   - Binde `MotionProvider` in `src/app/(site)/layout.tsx` sauber um den Seiteninhalt im `<body>` ein.

3. Erstelle `src/components/visual/motion/kinetic-mask-text.tsx` (`'use client'`):
   - Props: `text: string`, `as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'`, `mode?: 'words' | 'lines'`, `delay?: number`, `className?: string`, `id?: string`, `immediate?: boolean` (Standard `false`, nutzt `whileInView` mit `viewport={{ once: true, amount: 0.3 }}`; bei `immediate` für Hero sofort `animate`).
   - Jedes Wort / jede Zeile sitzt in einem `inline-block overflow-hidden align-bottom` Clip-Container und fährt aus `y: '108%'` nach `y: '0%'` mit `SM24_EASE` (`duration: 0.55`, Stagger `SM24_CADENCE.micro`). Kein `will-change` setzen! Bei `useBewegung() === 'ruhig'` sofort sichtbar ohne Transform.

4. Erstelle `src/components/visual/motion/number-roll.tsx` (`'use client'`):
   - Animiert Zahlenwerte oder Beträge (`value: number`, `format?: (n: number) => string`, `className?: string`) mit `tabular-nums` und `useSpring` beim Sichtbarwerden (`once: true`) oder bei Wertänderung (für Live-Summen im Konfigurator/Kaufbox).

5. Erstelle `src/components/visual/motion/tilt-card.tsx` (`'use client'`):
   - 3D-Neigung (`perspective(1100px)`, max `±4deg` `rotateX`/`rotateY`) + subtiler innerer Lichtglanz-Reflex über Mausposition (`useMotionValue` + `useSpring`), aktiv NUR wenn `zeigerFein()` true ist und `useBewegung() === 'an'`. Auf Touch-Geräten pass-through ohne Overhead.

6. Erstelle `src/components/visual/motion/magnetic-slot.tsx` (`'use client'`):
   - Zieht Kinder (Buttons/CTAs) bei Desktop-Hover (`zeigerFein()` && `bewegung === 'an'`) weich bis max `5px` zum Cursor und federt beim Verlassen mit `SM24_SPRINGS.magnetic` zurück.

7. Erstelle `src/components/visual/motion/hud-reticle.tsx` (`'use client'`, `DE-MOTION-01`):
   - `pointer-events-none`-Overlay für dunkle Flächen (`.flaeche-dunkel`): feines radial maskiertes Dot-Grid (`24px` Raster, `oklch(var(--accent) / 0.18)`), 4 dezente Ecken-Klammern (`12px`) und bei `zeigerFein()` ein weicher radialer Lichtkegel (`280px`), der dem Cursor über `transform: translate3d` folgt. Paused/statisch bei `bewegung === 'ruhig'`.

8. Ergänze `src/app/(site)/globals.css` (nur am Ende des Motion-Blocks):
   - Hilfsklasse `.sm24-glass-pill` für schwebende Liquid-Glass-Chips über dunklen Flächen (`backdrop-filter: blur(12px)`) und `.sm24-fly-mask` (`mask-image: radial-gradient(ellipse 68% 68% at 50% 50%, #000 52%, transparent 96%)`) zum nahtlosen Einblenden der fliegenden Hardware-Ebenen.

ABNAHME
- Keine Änderungen an Farben, Schriften, Texten, Preisen oder bestehenden Tests brechen.
- Führe aus: `npm run typecheck && npm run build`.
- Falls alles grün ist, committe als `M0: Motion-Fundament, Spring-Kernel und HUD-Primitives`.
```
