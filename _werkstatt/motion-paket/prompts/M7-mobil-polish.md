# M7 · Mobile-First 390px Tactile Motion & Final Polish

## Ziel & Ergebnis
Abrundung der gesamten Seite auf Smartphones (`360px` / `390px`) und Desktop: Die `MobileActionBar` fährt nach dem ersten Scroll-Impuls elastisch wie eine Dynamic-Island-Leiste ein/aus, eine haarfeine Scroll-Fortschritts-HUD-Linie (`2px`, `--accent` / `--primary`) verankert sich sauber ohne Überlauf, jede Berührungsfläche erhält direktes `whileTap`-Feedback, und ein abschließender `60fps`- & `0px Horizontal-Overflow`-Check macht die gesamte Seite vorzeigbar.

## Betroffene Dateien
- `src/components/layout/mobile-action-bar.tsx` *(anpassen)*
- `src/components/visual/motion/scroll-hud.tsx` *(neu: dezente Scroll-Fortschrittslinie)*
- `src/app/(site)/layout.tsx` *(anpassen: `ScrollHud` einbinden)*
- `src/components/ui/button.tsx` *(anpassen: taktiles Press-/Hover-Feedback verfeinern)*

## Wiederverwertete Prompt-Motion-Techniken
- `#002`, `#005`, `#016`: Dynamic-Island-Leiste, direktes Touch-Feedback, „no dead time“.
- `#006`, `#033`: Durchgängiges Scroll-Raumgefühl vom ersten bis zum letzten Pixel der Seite.
- `#187`: Saubere Abschluss-Politur über das gesamte reale Projekt.

## Direkt ausführbarer Prompt (Copy & Paste)

```text
Führe Rapid-Prototyping-Sprint M7 (Mobile-First 390px Tactile Motion & Final Polish) direkt aus. Keine Varianten, keine Gegenprüfung.

BESTAND LESEN
Lies zuerst:
- src/components/layout/mobile-action-bar.tsx
- src/components/ui/button.tsx
- src/app/(site)/layout.tsx

AUFGABE
1. Erstelle `src/components/visual/motion/scroll-hud.tsx` (`'use client'`):
   - Eine `2px` hohe, `fixed top-0 left-0 right-0 z-50 pointer-events-none`-Fortschrittslinie mit `useScroll()` + `useSpring(scrollYProgress, { stiffness: 300, damping: 35 })` (`scaleX`, `originX: 0`).
   - Farbverlauf nur aus den eigenen Tokens: von `oklch(var(--accent))` nach `oklch(var(--primary))`. Unsichtbar bei `useBewegung() === 'ruhig'`.
   - Binde `<ScrollHud />` in `src/app/(site)/layout.tsx` ein.

2. Veredle `src/components/layout/mobile-action-bar.tsx`:
   - Elastisches Einfahren von unten (`y: 24 -> 0`, `opacity: 0 -> 1`, `SM24_SPRINGS.glide`) nach Hydration, sowie taktiles `active:scale-[0.97]` auf den Aktionsknöpfen.
   - Kein Konflikt mit `body:has(.sm24-ablauf...) [data-aktionsleiste] { display: none; }` in `globals.css`!

3. Veredle `src/components/ui/button.tsx`:
   - Ergänze sauberes CSS-/Motion-Taktilfeedback (`transition-transform duration-instant active:scale-[0.97]`) auf `Button` und `ButtonLink` (reines Tailwind/CSS, damit Server-Komponenten weiterhin `ButtonLink` direkt nutzen können, ohne überall `'use client'` zu erzwingen).

4. Abschluss-Check (Rapid-Prototyping-Verifikation, einmalig):
   - Prüfe per `npm run typecheck && npm run lint && npm run test:unit && npm run build`.
   - Starte die App lokal (`npm run start` oder `npm run dev`) und prüfe Startseite (`/`), Leistungsseite (`/autoschluessel`), Shop (`/artikel`) und Konfigurator (`/gleichschliessende-zylinder/konfigurator`) bei `1440×900` und `390×844`:
     - Kein horizontaler Überlauf (`scrollWidth <= innerWidth`),
     - keine Konsolenfehler,
     - alle Einflug-Ebenen (`de-fly-01` bis `de-fly-04`), Canvas-Effekte (`OscilloscopeCanvas`, `SparksCanvas`, `AmbientParticles`) und `BewegungSchalter` („ruhig“ vs. „an“) funktionieren sauber.
   - Commit als `M7: Mobile-Action-Bar-Motion, Scroll-HUD und Final-Polish`.
```
