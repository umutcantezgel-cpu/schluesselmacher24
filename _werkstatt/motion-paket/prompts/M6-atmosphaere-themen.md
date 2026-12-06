# M6 · Futuristische Themenwelten, Iris-Reveal & Dunkle Bühnen

## Ziel & Ergebnis
Die großen dunklen Bühnen (`BandDunkel`, Themenwelt-Köpfe `DE-H1` bis `DE-H5` in `leistungs-vorlage.tsx` / `hub`) und `Section`-Übergänge werden zu echten Motion-Showpieces: `BandDunkel` bekommt eine lebendige Tiefen-Inszenierung aus dem explodierten Profilzylinder (`de-fly-02-zylinder-explosion.jpg`) bzw. dem CNC-Fräser-Modul (`de-fly-03-fraeser-modul.jpg`), überlagert von `HudReticle` und feinen schwebenden Partikeln; Themenwelt-Bilder öffnen per 6-Blatt-Iris-Blende (`DE-MOTION-04`), und Sektions-Überschriften fahren als kinetische Maskentypografie ein.

## Betroffene Dateien
- `src/bilder/motion/` *(neu: optimierte WebPs aus `_werkstatt/motion-paket/design-elemente/de-fly-02-zylinder-explosion.jpg` und `de-fly-03-fraeser-modul.jpg`)*
- `src/components/visual/motion/iris-reveal.tsx` *(neu, `DE-MOTION-04`: 6-Blatt-Iris / Polygon-Aperture-Reveal)*
- `src/components/visual/motion/ambient-particles.tsx` *(neu: extrem dezentes Tiefen-Partikelfeld für dunkle Bühnen)*
- `src/components/layout/band-dunkel.tsx` *(anpassen)*
- `src/components/layout/section.tsx` *(anpassen: `SectionHeading` mit `KineticMaskText`)*
- `src/components/leistung/leistungs-vorlage.tsx` *(anpassen: Kopfbild mit `IrisReveal` + Scroll-Depth)*

## Wiederverwertete Prompt-Motion-Techniken
- `#005`: 6-Blade Hexagonal Iris Aperture Reveal.
- `#006`, `#033`: Tiefen-Parallax zwischen Hintergrund-Hardware, Text und Vordergrund-Karten.
- `#073`, `#031`, `#162`: Ruhige atmosphärische Tiefe auf dunklen Sektionen ohne lauten Neon-Kitsch.
- `#108`: Architektonischer Aufbau von Sektionsköpfen.

## Direkt ausführbarer Prompt (Copy & Paste)

```text
Führe Rapid-Prototyping-Sprint M6 (Futuristische Themenwelten, Iris-Reveal & Dunkle Bühnen) direkt aus. Keine Varianten, keine Gegenprüfung.

BESTAND LESEN
Lies zuerst:
- src/components/layout/band-dunkel.tsx
- src/components/layout/section.tsx
- src/components/leistung/leistungs-vorlage.tsx
- _werkstatt/motion-paket/02-DESIGN-ELEMENTE-SPEC.md

AUFGABE
1. Bereite die zwei weiteren Designelemente als optimierte WebPs vor:
   - `_werkstatt/motion-paket/design-elemente/de-fly-02-zylinder-explosion.jpg` -> `src/bilder/motion/de-fly-02-zylinder-explosion.webp` (Breite 1280px, Qualität 85, via `sharp`).
   - `_werkstatt/motion-paket/design-elemente/de-fly-03-fraeser-modul.jpg` -> `src/bilder/motion/de-fly-03-fraeser-modul.webp` (Breite 1280px, Qualität 85, via `sharp`).

2. Erstelle `src/components/visual/motion/iris-reveal.tsx` (`'use client'`, `DE-MOTION-04`):
   - Öffnet Kinder beim Eintritt in den Viewport (`once: true, amount: 0.2`) per animierter hexagonaler/oktagonaler Blenden-`clipPath`-Maske (`inset` / `polygon` von kleiner Mitte zu voller Fläche, `duration: 0.65`, `SM24_EASE`) + leichter innerer Bild-Entspannung (`scale: 1.07 -> 1`).
   - Bei `useBewegung() === 'ruhig'` sofort offen.

3. Erstelle `src/components/visual/motion/ambient-particles.tsx` (`'use client'`):
   - Ultra-dezentes `<canvas>` für `.flaeche-dunkel`: ca. 18 langsam driftende Mikro-Lichtpunkte (`oklch` Weiß/Blau, Opazität `0.08–0.28`), stoppt bei `useBewegung() === 'ruhig'` und außerhalb des Viewports.

4. Veredle `src/components/layout/band-dunkel.tsx` (mit kleiner `'use client'`-Motion-Schicht):
   - Lege `<HudReticle />` + `<AmbientParticles />` als leisen Hintergrund-Layer in die dunkle Fläche.
   - Falls kein explizites `bildId`/`foto` übergeben ist (oder als schwebende Tiefen-Ebene hinter der rechten Spalte, bzw. auf Wunsch wählbar über eine neue optionale Prop `dekor?: 'zylinder' | 'fraeser' | 'keiner'`, Standard `'zylinder'` auf dunklen Beratungsbändern ohne eigenes Foto), lasse `de-fly-02-zylinder-explosion.webp` bzw. `de-fly-03-fraeser-modul.webp` mit Scroll-Parallax (`useScroll` + `useTransform`) und `.sm24-fly-mask` weich einfliegen.
   - Auf der Startseite (`src/app/(site)/page.tsx`): Wenn kein Werkstattfoto gepflegt ist, erscheint die schwebende Explosionszeichnung (`de-fly-02`) im Beratungsband; wenn `werkstattFoto` vorhanden ist, erhält `Bildrahmen` darin `<IrisReveal>`.

5. Veredle `src/components/layout/section.tsx` (`SectionHeading`):
   - `title` animiert über `<KineticMaskText>` (mode `"lines"` bzw. `"words"`), `lead` und der Rechts-Link (`Alle … →`) folgen `90 ms` versetzt. Achte darauf, dass bestehende Tests auf `SectionHeading` (IDs, Tag `h2`, Linktext) 100 % bestehen bleiben!

6. Veredle `src/components/leistung/leistungs-vorlage.tsx`:
   - Wickle das Kopfbild einer Themenwelt-/Leistungsseite in `<IrisReveal>` und füge den Schritten der Leistungsseite eine weiche Stagger-Kaskade hinzu.

ABNAHME
- `npm run typecheck && npm run build` grün.
- Alle Layout-/Section-Tests bleiben grün.
- Commit als `M6: Iris-Reveal, schwebende Hardware-Tiefe in BandDunkel und kinetische Sektionen`.
```
