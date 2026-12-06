# M3 · Lebende Schlüsseldienst-Mechanik & Interaktive Canvas/SVG-Motion

## Ziel & Ergebnis
Die fachspezifischen Schlüsseldienst-Visualisierungen und interaktiven Tools werden zu echten Motion-Graphics-Highlights: Die Fräsbahn wirft feine GPU-Canvas-Metallspäne (`DE-MOTION-06`), Zutritts- und Transponder-Signale pulsen als lebendes Oszilloskop (`DE-MOTION-03`), die Stiftzuhaltung bekommt echte `framer-motion`-Feder-Kollisionsphysik + Scherlinien-Laser-Aufblitzen (`DE-MOTION-02`), und die Code-Fundstelle & Zylinder-Messhilfe erhalten präzise Scanner-/Bemaßungs-HUD-Animationen.

## Betroffene Dateien
- `src/components/visual/motion/oscilloscope-canvas.tsx` *(neu, `DE-MOTION-03`)*
- `src/components/visual/motion/sparks-canvas.tsx` *(neu, `DE-MOTION-06`)*
- `src/components/visual/interaktiv/fraesbahn-bewegung.tsx` *(anpassen)*
- `src/components/visual/interaktiv/live-schluessel.tsx` *(anpassen)*
- `src/components/visual/interaktiv/zylinder-mass-live.tsx` *(anpassen)*
- `src/components/visual/interaktiv/code-fundstelle-interaktiv.tsx` *(anpassen)*
- `src/components/visual/interaktiv/schliessplan-interaktiv.tsx` *(anpassen)*
- `src/components/visual/generators/stiftzuhaltung.tsx` *(anpassen: `DE-MOTION-02` Schichten & Laserlinie)*
- `src/components/visual/generators/zutritt-signal.tsx` *(anpassen: `DE-MOTION-03` Einbindung)*

## Wiederverwertete Prompt-Motion-Techniken
- `#234` (Oscilloscope-style motion graphic): Reaktive Träger- & Funkwelle als lebendige Echtzeit-Sinuskurve.
- `#085`, `#113`, `#047` (Particles / Sparks): Physikalisch fallende Mikro-Späne bei aktiver Fräsbahn.
- `#135`, `#239`: Präzises technisches Linien-Zeichnen, Token-/Signal-Fluss, mechanische Federphysik.
- `#028`: Mono-Telemetrie-Scannerlinie über Code-/Ziffern-Segmente.

## Direkt ausführbarer Prompt (Copy & Paste)

```text
Führe Rapid-Prototyping-Sprint M3 (Lebende Schlüsseldienst-Mechanik & Canvas/SVG-Motion) direkt aus. Keine Varianten, keine Gegenprüfung.

BESTAND LESEN
Lies zuerst:
- src/components/visual/interaktiv/fraesbahn-bewegung.tsx
- src/components/visual/interaktiv/live-schluessel.tsx
- src/components/visual/interaktiv/zylinder-mass-live.tsx
- src/components/visual/interaktiv/code-fundstelle-interaktiv.tsx
- src/components/visual/interaktiv/schliessplan-interaktiv.tsx
- src/components/visual/generators/stiftzuhaltung.tsx
- src/components/visual/generators/zutritt-signal.tsx

AUFGABE
1. Erstelle `src/components/visual/motion/oscilloscope-canvas.tsx` (`'use client'`, `DE-MOTION-03`):
   - Leichtgewichtiges `<canvas>` (`devicePixelRatio`-sicher, `ResizeObserver`, `IntersectionObserver` pausiert außerhalb des Viewports, stoppt bei `useBewegung() === 'ruhig'`).
   - Props: `active?: boolean`, `frequency?: number`, `amplitude?: number`, `className?: string`.
   - Zeichnet 2 überlagerte gedämpfte Wellen in `oklch` / aufgelöster `getComputedStyle`-Farbe (`--accent` & `--primary`), plus einen weich leuchtenden Scan-Punkt auf der Hauptwelle. Bei `active={true}` (z. B. Hover/Klick) erhöht sich kurz die Modulation.

2. Erstelle `src/components/visual/motion/sparks-canvas.tsx` (`'use client'`, `DE-MOTION-06`):
   - `<canvas>`-Overlay (`pointer-events-none`, max 28 aktive Partikel gleichzeitig).
   - Emittiert winzige silberne & einzelne orange (`#C04606`) Metallspäne mit Gravitation, horizontaler Streuung und Fade-Out, sobald `emitting={true}` (z. B. wenn der Fräser über die Zähne fährt).

3. Veredle die interaktiven Schlüsseldienst-Komponenten mit `framer-motion` + Canvas:
   - `fraesbahn-bewegung.tsx`: Koppelt den Fräslauf an `<SparksCanvas emitting={laeuft} />` am Fräspunkt + federnde Fräskopf-Vibration (`±0.8px`).
   - `live-schluessel.tsx`: Beim Wechsel von Bart/Profil/Rohling morphen die Einschnitt-Punkte mit `SM24_SPRINGS.snappy` und kurzem orangenem Laser-Messblitz entlang des Schlüsselschafts.
   - `zylinder-mass-live.tsx`: Innen- und Außenmaß-Slider bewegen die Zylinderhälften mit echter Federphysik + dynamischen Bemaßungspfeilen und `NumberRoll` auf den Millimeter-Werten.
   - `code-fundstelle-interaktiv.tsx`: Beim Auswählen der Fundstelle fährt eine präzise Scannerlinie über die Markierung, gefolgt von einem schnellen Ziffern-Lock-In (`SM24_SPRINGS.snappy`).
   - `schliessplan-interaktiv.tsx`: Matrix-Kreuzungspunkte setzen sich bei Klick mit einer konzentrischen Wellen-Bestätigung (`scale: 0.6 -> 1.1 -> 1`) und animierten Verbindungspfaden.

4. Veredle die Generatoren:
   - `stiftzuhaltung.tsx`: Füge bei der Scherlinie eine feine Bestätigungslinie in `--primary` hinzu, die am Ende des Scroll-Scrubs bzw. bei Eintritt aufblitzt (`DE-MOTION-02`).
   - `zutritt-signal.tsx`: Integriere optional/dezent die Oszilloskop-Welle (`OscilloscopeCanvas`) hinter den Signalringen (fällt bei Server-Render/ruhig sauber auf reines SVG zurück).

ABNAHME
- `npm run typecheck && npm run build` grün.
- Bestehende SVG-Generator-Tests (`src/components/visual/generators/*.test.tsx`) bleiben vollständig grün (keine verbotenen Textgrößen < 14 px im SVG einführen!).
- Commit als `M3: Lebende Mechanik-Canvas, Frässpäne und Oszilloskop-Motion`.
```
