# Alle Ausführungs-Prompts (M0 bis M7) — Rapid-Prototyping-Durchlauf

Dieser Sammel-Prompt dient dazu, das gesamte Motion-Paket in einem Zug oder Sprint für Sprint direkt umzusetzen. Die detaillierten Einzelprompts liegen jeweils unter `prompts/M0-fundament.md` bis `prompts/M7-mobil-polish.md`.

## Verbindlicher Rahmen für den ausführenden Agenten

1. **Rapid Prototyping:** Keine Varianten (kein a/b/c), keine Abstimmungsrunden, keine Kontaktbögen. Direkt sauber umsetzen, prüfen (`npm run typecheck && npm run build`) und committen.
2. **Design bewahren:** OKLCH-Farbpalette, Schriften (`IBM Plex Sans` / `IBM Plex Mono`), Containerbreiten, Texte, Preise und Rechtshinweise bleiben 100 % unverändert.
3. **Design-Elemente nutzen:** Die vier vorbereiteten Hardware-Ebenen in `_werkstatt/motion-paket/design-elemente/` (`de-fly-01` bis `de-fly-04`) per `sharp` nach `src/bilder/motion/*.webp` konvertieren und einbinden; dazu die sechs prozeduralen Elemente `DE-MOTION-01` bis `DE-MOTION-06` bauen.
4. **Barrierefreiheit & Schalter:** Alles läuft unter `MotionProvider` (`useBewegung()`) und respektiert `html[data-bewegung="an"]` / `BewegungSchalter`.

## Sprint-Checkliste zum Abhaken

- [ ] **M0** (`prompts/M0-fundament.md`) — `springs.ts`, `MotionProvider`, `KineticMaskText`, `NumberRoll`, `TiltCard`, `MagneticSlot`, `HudReticle` (`DE-MOTION-01`)
- [ ] **M1** (`prompts/M1-hero-einflug.md`) — `StartHeroMotion` + `de-fly-01` & `de-fly-04` + `.sm24-glass-pill` (`DE-MOTION-05`) + 6 `AufgabenKacheln` mit Tilt & Stagger
- [ ] **M2** (`prompts/M2-kacheln-bento.md`) — `KategorieKachel`-Bento-Welle, `Bildkarte`-Clip-Reveal, `Wischleiste`-Scroll-Spur, `ProduktKarte`
- [ ] **M3** (`prompts/M3-mechanik-canvas.md`) — `OscilloscopeCanvas` (`DE-MOTION-03`), `SparksCanvas` (`DE-MOTION-06`), `stiftzuhaltung` (`DE-MOTION-02`), interaktive Fräsbahn/Zylinder/Schließplan/Code
- [ ] **M4** (`prompts/M4-flow-kaufbox.md`) — `SchrittPillen` `layoutId`, `FlowShell` Step-Morph, `MengenWaehler`-Walze, `Kaufbox`, `WarenkorbSchublade`
- [ ] **M5** (`prompts/M5-navigation-suche.md`) — `SiteHeader`-Feedback, `Menue`-Kaskade, `Seitensuche`-Command-Morph, `Accordion`
- [ ] **M6** (`prompts/M6-atmosphaere-themen.md`) — `IrisReveal` (`DE-MOTION-04`), `AmbientParticles`, `BandDunkel` mit `de-fly-02` & `de-fly-03`, `SectionHeading`
- [ ] **M7** (`prompts/M7-mobil-polish.md`) — `ScrollHud`, `MobileActionBar`, `Button`-Taktik, abschließende `1440px`/`390px`-Kontrolle & Build

## Ein-Klick-Startprompt (wenn alles nacheinander in einer Sitzung laufen soll)

```text
Führe das komplette Rapid-Prototyping-Motion-Paket unter `_werkstatt/motion-paket/` auf dem aktuellen Repository-Stand aus.
Lies `_werkstatt/motion-paket/00-MASTERPLAN.md` und `_werkstatt/motion-paket/02-DESIGN-ELEMENTE-SPEC.md` und arbeite anschließend die acht Sprints `prompts/M0-fundament.md` bis `prompts/M7-mobil-polish.md` genau in dieser Reihenfolge ohne Zwischenfragen durch.

Regeln:
- Kein Redesign der Farben, Schriften, Layouts, Preise oder Rechtstexte — ausschließlich Motion Graphics, Motion Design, Einflug-Ebenen und Interaktionsphysik.
- Keine Multi-Varianten-Schleifen und keine unnötigen Gegenprüfungen.
- Nutze die vier Hardware-Assets in `_werkstatt/motion-paket/design-elemente/` und die installierte `framer-motion`-Bibliothek sowie GPU-CSS/Canvas/SVG.
- Führe nach jedem Sprint `npm run typecheck && npm run build` aus und committe jeden Sprint einzeln mit seiner Kennung (`M0:` bis `M7:`).
- Am Ende nach M7 einmal `npm run lint && npm run test:unit && npm run build` plus schnelle Browser-Kontrolle bei 1440 px und 390 px (0 Konsolenfehler, 0 waagerechter Überlauf).
```
