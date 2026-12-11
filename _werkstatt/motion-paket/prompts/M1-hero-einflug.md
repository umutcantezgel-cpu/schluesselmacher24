# M1 · Hero-Inszenierung & Einflug-Elemente (Erster Bildschirm)

## Ziel & Ergebnis
Der erste Bildschirm (`/`) erwacht sofort beim Laden zum Leben: Die Hauptfrage fährt als kinetische Maskentypografie (`KineticMaskText`) ein, das fliegende Keyless-Hardware-Element (`de-fly-01-autoschluessel.jpg`) sowie der rotierende Transponder-Kern (`de-fly-04-transponder-kern.jpg`) gleiten auf eigenen Tiefen-Ebenen ein und reagieren auf Scrollen & Maus-Parallax, das `HudReticle` legt präzise Telemetrie-Tiefe auf die dunkle Fläche, und die 6 überlappenden `AufgabenKacheln` fliegen gestaffelt mit 3D-Tilt (`TiltCard`) und elastischem Pfeil ein.

## Betroffene Dateien
- `src/bilder/motion/` *(neu: optimierte WebPs aus `_werkstatt/motion-paket/design-elemente/de-fly-01-autoschluessel.jpg` und `de-fly-04-transponder-kern.jpg`)*
- `src/components/start/start-hero-motion.tsx` *(neu: Client-Motion-Layer für Hero-Einflug, Parallax, Glass-Telemetry-Pill)*
- `src/components/start/start-hero.tsx` *(anpassen)*
- `src/components/start/aufgaben-kacheln.tsx` *(anpassen: Stagger-Wave + `TiltCard` + `MagneticSlot` auf Pfeil)*
- `src/app/(site)/page.tsx` *(anpassen: `MagneticSlot` um Hero-CTA)*

## Wiederverwertete Prompt-Motion-Techniken
- `#005`, `#058`, `#108`: Mask-Line Rising Headline, schwebende Liquid-Glass-Kapsel (`DE-MOTION-05`).
- `#006`, `#033`: Tiefen-Schichtung und leichtes Abheben von Elementen relativ zur Scroll-Bewegung.
- `#028`, `#030`: Subtiles Punktraster + kurze `IBM Plex Mono`-Telemetrie-Crumbs (`WETZLAR · CNC · RFID`) ohne aufdringlichen Slop.
- `#113`, `#073`: Präzise gerahmte dunkle Bühne mit radialem Licht-Edge.

## Direkt ausführbarer Prompt (Copy & Paste)

```text
Führe Rapid-Prototyping-Sprint M1 (Hero-Inszenierung & Einflug-Elemente) auf Basis von M0 direkt aus. Keine Varianten, keine unnötigen Prüfrunden.

BESTAND LESEN
Lies zuerst nur:
- src/components/start/start-hero.tsx
- src/components/start/aufgaben-kacheln.tsx
- src/app/(site)/page.tsx
- src/components/visual/motion/springs.ts
- _werkstatt/motion-paket/02-DESIGN-ELEMENTE-SPEC.md

AUFGABE
1. Bereite die zwei Hero-Designelemente als optimierte WebP-Dateien vor:
   - Erzeuge aus `_werkstatt/motion-paket/design-elemente/de-fly-01-autoschluessel.jpg` -> `src/bilder/motion/de-fly-01-autoschluessel.webp` (Breite 1280px, Qualität 85, via `sharp`).
   - Erzeuge aus `_werkstatt/motion-paket/design-elemente/de-fly-04-transponder-kern.jpg` -> `src/bilder/motion/de-fly-04-transponder-kern.webp` (Breite 800px, Qualität 85, via `sharp`).

2. Erstelle `src/components/start/start-hero-motion.tsx` (`'use client'`):
   - Nutze `useScroll` + `useTransform` auf einer Ref des Hero-Containers sowie `useMotionValue` + `useSpring` bei `zeigerFein()`:
   - **Hintergrund-Layer:** `<HudReticle />` (`DE-MOTION-01`) über die dunkle Hero-Fläche.
   - **Tiefe 1 (Transponder-Ring, `de-fly-04`):** Rechts oben/mitte hinter dem Vordergrund, weich maskiert (`.sm24-fly-mask` + `mix-blend-lighten opacity-65`), extrem langsame Eigenrotation (`rotate: 360`, 50s linear repeat bei `bewegung === 'an'`) + Scroll-Drift (`y: [0, -48]`).
   - **Tiefe 2 (Smart-Key-Einflug, `de-fly-01`):** Rechts im freien Drittel (`hidden md:block`, mobil kompakt unterhalb der Textzone ohne Text zu überdecken!). Startet beim ersten Render (`immediate`) aus `{ opacity: 0, x: 96, y: 28, rotate: 7, scale: 0.9 }` in `{ opacity: 1, x: 0, y: 0, rotate: -2, scale: 1 }` mit `SM24_SPRINGS.hero`. Danach sanftes Schwebe-Atmen (`y: [-4, 4]`, 5.5s `easeInOut` mirror) + Maus-Parallax (`±12px`) + Scroll-Parallax (`y: [0, -70]`, `scale: [1, 1.04]`).
   - **Liquid-Glass-Telemetrie-Pill (`DE-MOTION-05`):** Eine schmale `.sm24-glass-pill` rechts unten über der Kachel-Grenze (nur Desktop `lg:inline-flex`), z. B. mit feinem pulsierendem `--primary`-Punkt und Text `Eigene Fertigung · Wetzlar` (14 px Mono, keine erfundenen Zahlen/Siegel).
   - Alle Bild-Overlays sind `aria-hidden="true"` und `pointer-events-none`, damit die Lesbarkeit des weißen H1-Textes links (`max-w-[695px]`) 100 % kontraststark bleibt.

3. Aktualisiere `src/components/start/start-hero.tsx`:
   - Integriere `StartHeroMotion` neben `HeroBild` in den Hintergrund/Stage-Layer (so funktioniert der Hero sowohl wenn `H01` im Bildregister liegt als auch mit den fliegenden Hardware-Layern davor/darüber).
   - Ersetze den statischen `<h1>`-Text durch `<KineticMaskText as="h1" id={titelId} text={titel} mode="words" immediate className="text-balance text-display font-bold text-foreground" />`.
   - Lead-Absatz und Aktionen erhalten einen gestaffelten `motion.div`-Auftritt (`delay: 0.18` bzw. `0.28`, `SM24_EASE`), bei `bewegung === 'ruhig'` sofort sichtbar.

4. Aktualisiere `src/components/start/aufgaben-kacheln.tsx`:
   - Wandle `AufgabenKacheln` in eine Client-Komponente (oder lagere die animierte Liste in `aufgaben-kacheln-motion.tsx` aus, damit `AufgabenKacheln` als Server-Export kompatibel bleibt!).
   - Jede der 6 Kacheln fliegt gestaffelt ein (`delay: 0.08 + index * 0.055`, `y: 28 -> 0`, `scale: 0.96 -> 1`, `opacity: 0 -> 1`, `SM24_SPRINGS.glide`), sitzt in `<TiltCard>` (`±3.5deg` auf Desktop) und hebt beim Hover leicht ab (`whileHover={{ y: -4 }}`).
   - Der orange `GlyphPfeilRechts` zieht bei Karten-Hover diagonal/rechts vor und hat Feder-Rückstoß.

5. In `src/app/(site)/page.tsx`:
   - Umfasse den Hauptknopf im Hero (`Autoschlüssel-Termin anfragen`) mit `<MagneticSlot>`.

ABNAHME
- `npm run typecheck && npm run build` grün.
- Alle bestehenden Startseiten-Tests (`npm run test:unit -- src/app/\(site\)/page` oder relevante Tests) laufen grün.
- Commit als `M1: Hero-Inszenierung, Einflug-Hardware und Aufgaben-Kacheln Motion`.
```
