# 00 · Masterplan: Futuristic Precision Motion (Rapid Prototyping)

## 1. Ausgangslage im Repository (Bestandsaufnahme)

`schluesselmacher24` bringt bereits ein starkes technisches Fundament mit, nutzt es auf den neuen Fusion-Seiten aber bislang kaum:

- **Installiert (`package.json`):** `framer-motion` (`^12.43.0`), `next` (`^16.4.6`), `react` (`19.3.1`), `tailwindcss` (`^3.4.19`).
- **Bewegungssteuerung vorhanden:** `src/lib/bewegung.ts` (`STARTSKRIPT`, `bewegungReduziert()`, `zeigerFein()`, `BEWEGUNG_SCHLUESSEL`), `src/components/visual/motion/use-bewegung.ts` (`useBewegung()`), `BewegungSchalter` im Fuß.
- **CSS-Basis vorhanden:** `src/app/(site)/globals.css` definiert `--dauer-*`, `--kurve-*`, `@keyframes sm24-draw`, `sm24-reveal`, `sm24-pop`, `sm24-dash`, `sm24-scrub-*`, `sm24-szene`, `sm24-lesen` sowie `view-transition-group(*)`.
- **Statische Lücke heute:** Die zentralen Erlebnisflächen (`StartHero`, `AufgabenKacheln`, `KategorieKachel`, `Bildkarte`, `Wischleiste`, `BandDunkel`, `SiteHeader`, `Menue`, `Seitensuche`, `WarenkorbSchublade`, `FlowShell`, `Kaufbox`, `MengenWaehler`) sind im Fusionslauf bewusst reduziert geblieben (`200/300 ms` Farb-/Pfeilübergänge, kaum Physik, keine Einflug-Tiefe, kein Morphing, keine lebenden Canvas/HUD-Layer).

---

## 2. Motion-Leitbild: „Futuristic Precision Engineering“

Das visuelle Design der Seite (Schriften, Farben, Abstände, Kartenradien, Texte, Preise, Rechtliches) wird **nicht** verändert. Stattdessen bekommt die Seite eine **mechanisch-futuristische Motion-Identität**, passend zu CNC-Schlüsselfräsen, Stiftzuhaltungen und RFID-Smart-Keys:

1. **Ein kontinuierlicher Fluss statt harter Schnitte** (aus `#002`, `#005`, `#030`, `#058`, `#105`):
   Zustände (Suche → Vorschläge, Schritt → Schritt, Mengenzähler, Tab-Indikatoren, Warenkorb-Schublade) morphen physikalisch mit `framer-motion` `layoutId` und geschlossenen Federkurven (`stiffness` / `damping`), niemals ruckartig.
2. **Taktile Federphysik ohne Gummi-Effekt** (aus `#002`, `#029`, `#030`, `#040`):
   Jede Interaktion fühlt sich an wie ein präziser Schließzylinder: schneller Antritt, sauberer Einrast-Punkt (maximal minimaler Overshoot), keine wabbeligen Bounce-Effekte, kein billiger Neon-Slop.
3. **Mehrdimensionale Einflug- & Tiefen-Ebenen** (aus `#006`, `#033`, `#073`, `#113`):
   Freigestellte Hardware-Elemente (`design-elemente/de-fly-01` bis `de-fly-04`) sowie SVG-Blueprint-Reticles und Partikel-Späne fliegen beim Laden und Scrollen auf Z-Ebenen ein (`translate3d`, `scale`, `rotate`, Scroll-Parallax) und reagieren bei Desktop-Mauszeigern (`zeigerFein()`) subtil auf Perspektive.
4. **Kinetische Typografie mit Maskenlinien** (aus `#005`, `#028`, `#070`, `#108`, `#142`):
   Hero-Headlines und Sektions-Überschriften steigen sauber aus unsichtbaren Clip-Masken (`clip-path: inset(...)` / `overflow-hidden`) empor; Kennzahlen (`tabular-nums`: Anzahlung, Liefertage, Preise, Maße) zählen flüssig hoch oder rasten wie mechanische Ziffernwalzen ein.
5. **Lebende Mechanik- & Signal-Grafiken** (aus `#085`, `#234`, `#238`, `#239`):
   Die vorhandenen Fachgrafiken (`stiftzuhaltung`, `zylinder-mass`, `schliessplan`, `code-fundstelle`, `zutritt-signal`, `profilschnitt`) sowie das dunkle Beratungsband (`BandDunkel`) werden durch echte Canvas/SVG-Oszilloskopwellen, schwebende Mess-HUDs und feine Metallspan-Partikel lebendig.

---

## 3. Rapid-Prototyping-Arbeitsweise (verbindlich für alle Prompts M0–M7)

| Regel | Umsetzung |
|---|---|
| **Kein Variantenzwang** | Keine a/b/c-Entwürfe, keine Abstimmungsschleifen, keine Kontaktbögen. Direkt die beste technische Lösung bauen. |
| **Direkte Umsetzung** | Jeder Prompt nennt exakt die Zieldateien, Motion-Parameter und Abnahmekriterien. |
| **Schlanke Verifikation** | Nach jedem Prompt genau ein Durchlauf `npm run typecheck && npm run build` (plus kurze Sichtprobe im Browser auf `1440px` und `390px`). Bestehende Unit-Tests nicht brechen (`npm run test:unit` bei Änderungen an Kernbausteinen). |
| **Design-Schutz** | Keine Änderung an Preisen, Rechtstexten, Erreichbarkeit, OKLCH-Farbpaletten oder `IBM Plex Sans`/`Mono`. |
| **Bewegungsschalter respektieren** | `MotionProvider` liest `useBewegung()` (`html[data-bewegung="an"]`) und setzt `<MotionConfig reducedMotion={bewegung === 'ruhig' ? 'always' : 'user'}>`. Kein Text darf beim Skalieren `will-change: transform` dauerhaft tragen (verhindert Unschärfe, Lehre aus `#002`). |
| **60fps-Pflicht** | Nur GPU-Properties (`transform`, `opacity`, `clip-path`, `filter`, `Canvas 2D` / `requestAnimationFrame`). Schwere Canvas-Layer pausieren automatisch außerhalb des Viewports (`IntersectionObserver`) und bei `bewegung === 'ruhig'`. |

---

## 4. Sprint-Roadmap (Ausführungsreihenfolge)

| Sprint | Prompt-Datei | Fokus & sichtbares Ergebnis | Ziel-Module |
|---|---|---|---|
| **M0** | `prompts/M0-fundament.md` | Zentraler `MotionProvider` (`framer-motion`), SM24-Spring-Presets, Velocity-Scroll-Engine, `KineticMaskText`, `MagneticSlot`, `NumberRoll`, `TiltCard`, GPU-Reveal-Wrapper | `src/components/visual/motion/*`, `src/app/(site)/layout.tsx`, `src/app/(site)/globals.css` |
| **M1** | `prompts/M1-hero-einflug.md` | **Erster Bildschirm lebendig:** Mask-Line-Headline-Auftritt, fliegendes Hardware-Designelement (`de-fly-01` / `de-fly-04`) mit Scroll-Parallax & Cursor-Tiefe, HUD-Fadenkreuz-Raster, 6 `AufgabenKacheln` mit gestaffeltem Spring-Einflug & 3D-Tilt | `src/components/start/start-hero.tsx`, `src/components/start/aufgaben-kacheln.tsx`, `src/app/(site)/page.tsx` |
| **M2** | `prompts/M2-kacheln-bento.md` | **Bento-Entfaltung & Karten-Tiefe:** `KategorieKachel` & Fahrzeugklassen mit Stagger-Wave und schwebendem Freisteller-Lift, `Bildkarte` groß/klein/ratgeber mit Clip-Reveal & Fokus-Zoom, `Wischleiste` mit Momentum-Drag & aktiver Mittelpunkt-Skalierung, `ProduktKarte` | `src/components/ui/kategorie-kachel.tsx`, `src/components/ui/bildkarte.tsx`, `src/components/ui/wischleiste.tsx`, `src/components/shop/produkt-karte.tsx` |
| **M3** | `prompts/M3-mechanik-canvas.md` | **Lebende Schlüsseldienst-Mechanik & Partikel:** Interaktive Stiftzuhaltung mit Federphysik & goldenem Scherlinien-Aufblitzen, CNC-Fräsbahn mit Partikel-Spänen (`Canvas`), Transponder-Oszilloskop (`Canvas`), Zylinder-Mess-HUD mit Live-Laserlinien | `src/components/visual/interaktiv/*`, `src/components/visual/inszenierung/*`, neue Canvas-Elemente unter `src/components/visual/motion/` |
| **M4** | `prompts/M4-flow-kaufbox.md` | **Morphing-UI in Shop & Konfigurator:** `SchrittPillen` mit flüssigem `layoutId`-Indikator, `FlowShell` mit richtungsabhängigem Slide-Morph, `Kaufbox` & `MengenWaehler` mit Walzen-Counter & Elastic-Add-To-Cart, `WarenkorbSchublade` mit gestaffelten Zeilen & Feder-Schublade | `src/components/ui/schritt-pillen.tsx`, `src/components/flow/flow-shell.tsx`, `src/components/shop/kaufbox.tsx`, `src/components/shop/mengen-waehler.tsx`, `src/components/warenkorb/warenkorb-schublade.tsx` |
| **M5** | `prompts/M5-navigation-suche.md` | **Command-Morph-Navigation & View Transitions:** `SiteHeader` Scroll-Kompaktierung, `Menue` Kaskaden-Panel mit `layoutId`-Tab-Gleiten, `Seitensuche` als lebendige `⌘K`-Morph-Pill mit flüssigem Dropdown, `Accordion` & Route-Transitions | `src/components/layout/site-header.tsx`, `src/components/layout/menue.tsx`, `src/components/suche/seitensuche.tsx`, `src/components/ui/accordion.tsx` |
| **M6** | `prompts/M6-atmosphaere-themen.md` | **Futuristische Themenwelten & Dunkle Bühnen:** `BandDunkel` mit `de-fly-02`/`de-fly-03`-Tiefenebene, dot-grid HUD & dezentem Partikelfeld; Themenwelt-Köpfe (`DE-H1` bis `DE-H5`) mit 6-Blatt-Iris-Blende & Liquid-Glass-Badge (`feDisplacementMap`); `Section`-Übergänge | `src/components/layout/band-dunkel.tsx`, `src/components/layout/section.tsx`, `src/components/leistung/leistungs-vorlage.tsx` |
| **M7** | `prompts/M7-mobil-polish.md` | **Mobile-First 390px Tactile Motion & Final Polish:** Elastische `MobileActionBar`, Wischgesten-Momentum, Scroll-Fortschritts-HUD-Linie, Haptik-Press-States (`whileTap`), `60fps`- & `0px Overflow`-Kontrolle | `src/components/layout/mobile-action-bar.tsx`, `src/components/visual/motion/*`, globale Feinabstimmung |
