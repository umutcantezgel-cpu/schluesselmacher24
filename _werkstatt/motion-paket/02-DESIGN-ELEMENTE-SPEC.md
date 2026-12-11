# 02 · Design-Elemente für Motion & Einflug-Ebenen

Dieses Dokument spezifiziert alle **eigenen Design-Elemente** für die lebende SM24-Oberfläche:
1. **Generierte Hardware-Ebenen** (`design-elemente/*.png`), die auf dunklen Bühnen (`.flaeche-dunkel`) einfliegen, schweben und per Scroll-/Maus-Parallax Tiefe erzeugen.
2. **Prozedurale Code-Design-Elemente** (`DE-MOTION-01` bis `DE-MOTION-06`) als reine GPU-SVG- und Canvas-Komponenten in den exakt gleichen OKLCH-Markenfarben.

---

## Teil A · Generierte Einflug-Assets (`_werkstatt/motion-paket/design-elemente/`)

Alle vier Assets liegen auf tiefdunklem Studio-Grund (`#0F1626`, passend zu `.flaeche-dunkel`) und werden für den produktiven Einsatz per `next/image` oder statischem Import eingebunden (auf dunklen Flächen nahtlos mit radialem `mask-image: radial-gradient(circle, black 52%, transparent 78%)` bzw. weicher Kante und `mix-blend-mode: lighten` / `screen`, sodass kein harter Rechteckrahmen entsteht).

| Asset-ID | Datei | Motiv | Einsatzort & Einflug-Bewegung |
|---|---|---|---|
| **DE-FLY-01** | `design-elemente/de-fly-01-autoschluessel.jpg` | Moderner Keyless-Smart-Key + gefräster Stahlbart im 3/4-Flugwinkel | **StartHero (`M1`) / Themenwelt Autoschlüssel (`M6`):** Fliegt beim Seitenstart aus `x: +90px, y: +24px, rotate: 6deg, scale: 0.92` per Spring in eine ruhige Schwebe-Position rechts; reagiert bei `zeigerFein()` auf ±10 px Maus-Parallax und wandert beim Runterscrollen leicht nach oben aus. |
| **DE-FLY-02** | `design-elemente/de-fly-02-zylinder-explosion.jpg` | Explosionsdarstellung Profilzylinder (Gehäuse, Kern, 5 Messing-Stifte, 5 Federn schwebend in Achse) | **BandDunkel (`M6`) / Schließanlagen & Zylinder (`M2`):** Gleitet beim Scroll-Eintritt horizontal auseinander/zusammen (Parallax `translateY` + subtiles Zoom-In `0.94 → 1.0`), um feinmechanische Präzision sichtbar zu machen. |
| **DE-FLY-03** | `design-elemente/de-fly-03-fraeser-modul.jpg` | CNC-Rotationsfräser an Schlüsselrohling mit funkelnden Metallspänen | **Werkstatt-Vertrauensband (`M6`) / Schlüssel nach Code (`M3`):** Fliegt von rechts-unten ein; kombiniert sich mit einem echten Canvas-Partikelfeld aus feinen Spänen (`DE-MOTION-06`). |
| **DE-FLY-04** | `design-elemente/de-fly-04-transponder-kern.jpg` | Rauchglas-/Titan-Transponderkern mit konzentrischen kobaltblauen & bernsteinfarbenen Lichtringen | **Elektronische Zutrittslösungen (`M6`) / Hero-Tiefen-Akzent (`M1`):** Rotiert extrem langsam (`360°` in `48s` bzw. Scroll-gekoppelt) hinter schwebenden Glass-Chips; pulsiert bei Interaktion auf Karten. |

> **Hinweis zur Einbindung in `M1` & `M6`:** Bei der Umsetzung durch den Coding-Agenten werden die Assets aus `_werkstatt/motion-paket/design-elemente/*.jpg` als optimierte WebPs nach `src/bilder/motion/` kopiert/konvertiert und statisch über `next/image` geladen. So bleibt das Produktions-Bundle schlank und `next/image` liefert automatisch AVIF/WebP.

---

## Teil B · Prozedurale Code-Design-Elemente (`DE-MOTION-01` bis `DE-MOTION-06`)

Diese sechs Elemente werden direkt als leichte React/SVG/Canvas-Komponenten unter `src/components/visual/motion/` gebaut (inspiriert von `prompt-motion-prompts` `#002`, `#005`, `#028`, `#030`, `#085`, `#113`, `#234`, `#238`, `#239`).

### `DE-MOTION-01` · Precision HUD Reticle & Dot-Grid
- **Quelle aus Prompt-Motion:** `#030` (faint dot grid), `#040` (viewfinder corner brackets), `#028` (mono telemetry crumbs).
- **Aufbau:** Feines radial verblassendes Punktraster (`1px` Punkte im Abstand `24px`, `oklch(var(--accent) / 0.14)`) + vier minimale Ecken-Klammern (`viewfinder brackets`, `12×12 px`, `1px`) + optionale kleine `IBM Plex Mono` Koordinaten-/Maßangabe (`14 px` Mindestschrift oder rein dekoratives SVG ohne Text unter 14 px).
- **Verhalten:** Auf Desktop (`zeigerFein()`) folgt ein sanfter radialer Lichtkegel (`radial-gradient` auf eigenem `pointer-events-none`-Layer, GPU `transform: translate3d`) dem Mauszeiger über Hero und `BandDunkel`.

### `DE-MOTION-02` · Floating Exploded Pin-Layers (SVG-Schichten)
- **Quelle aus Prompt-Motion:** `#006` / `#033` (cards & layers lifting toward camera), `src/components/visual/generators/stiftzuhaltung.tsx`.
- **Aufbau:** Fünf getrennte SVG-Gruppen (`Kernstift`, `Gehäusestift`, `Feder`, `Scherlinie`, `Schlüsselbart`) mit individuellen `useTransform(scrollYProgress, ...)`-Offsets.
- **Verhalten:** Beim Scrollen durch den Abschnitt fährt der Schlüssel ein, jede Stiftbohrung rastet gestaffelt auf die Scherlinie ein, und ein präziser orangefarbener (`--primary`) Laser-Impuls bestätigt die Freigabe.

### `DE-MOTION-03` · Transponder Oscilloscope & Code Scanner
- **Quelle aus Prompt-Motion:** `#234` (Oscilloscope style), `#239` (Canvas pure-time math), `#085` (Terminal reveal).
- **Aufbau:** Leichtgewichtiges `<canvas>` (`devicePixelRatio`-sicher, pausiert außerhalb des Viewports): zwei überlagerte gedämpfte Sinus-/Trägerwellen (Markenblau `--accent` & gedämpftes Weiß) + wandernder Scan-Punkt (`--primary`).
- **Verhalten:** Läuft ruhig im Hintergrund der Fahrzeugprogrammierung / Zutrittssignale (`zutritt-signal.tsx`, `code-fundstelle-interaktiv.tsx`) und beschleunigt kurz beim Hover/Auswählen eines Fahrzeugs oder Codes.

### `DE-MOTION-04` · Hexagonal Iris / Aperture Reveal Mask
- **Quelle aus Prompt-Motion:** `#005` (6 iris blades around a hexagonal aperture).
- **Aufbau:** SVG `<clipPath>` oder animiertes CSS `clip-path: polygon(...)` mit 6 symmetrischen Lamellen.
- **Verhalten:** Öffnet beim Sichtbarwerden (`InView`) das Bild von Themenwelten (`DE-H1` bis `DE-H5`) und der großen Konfigurator-Karte (`C01`) wie eine mechanische Blende in `520 ms` (`cubic-bezier(0.16, 1, 0.3, 1)`).

### `DE-MOTION-05` · Liquid Glass Telemetry Pill
- **Quelle aus Prompt-Motion:** `#005` (iOS 26 liquid glass over photos), `#002` (morphing pill).
- **Aufbau:** Halbtransparente Kapsel über dunklen Bildern (`backdrop-blur-md bg-surface/10 border border-white/15`), optional verstärkt durch einen subtilen SVG-`<feDisplacementMap>`-Lichtsaum an der Kante.
- **Verhalten:** Fliegt über Hero- und Themenwelt-Szenen (z. B. `Wetzlar · Eigene Werkstatt` oder `Zylindermaß Live`) ein und morpht beim Scrollen sanft in die Ruheposition.

### `DE-MOTION-06` · Precision Metal-Shaving Particle Canvas
- **Quelle aus Prompt-Motion:** `#003`, `#047`, `#113` (badge unlock / micro particles), `#085`.
- **Aufbau:** Kleines `<canvas>` mit maximal `28` Partikeln (feine silberne & einzelne orange Mikro-Funken, Größe `1–2.5 px`, weiche Schwerkraft + Luftwiderstand).
- **Verhalten:** Wird gezielt bei der CNC-Fräsbahn (`fraesbahn-bewegung.tsx`), beim Hover über dem Haupt-CTA oder als dezenter Funkenflug an `DE-FLY-03` ausgelöst — niemals dauerhafter Konfetti-Regen!
