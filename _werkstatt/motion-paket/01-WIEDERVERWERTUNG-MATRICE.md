# 01 · Wiederverwertungs-Matrice: Alle 242 Prompt-Motion-Einträge → SM24 Live-Web

Dieses Dokument stellt sicher, dass **sämtliche 242 Einträge** (12 Kategorien + 6 Skills) aus `prompt-motion-prompts` vollständig ausgewertet, von ihren ursprünglichen Video-/Einmal-Stacks (Remotion, Playwright `seek(t)`, HyperFrames, ffmpeg, Manim, Blender) befreit und in ein einheitliches **Next.js 16 + React 19 + Framer Motion 12 + Canvas/WebGL2 + CSS-Motion-System** für `schluesselmacher24` übersetzt werden.

---

## 1. Methoden-Übersetzung (Alte Stacks → SM24 Live-Web-Stack)

| Ursprüngliche Methode in `prompt-motion-prompts` | Beispiel-Einträge | Problem für SM24 | Neue einheitliche SM24-Methode |
|---|---|---|---|
| **HTML + Playwright `seek(t)` + ffmpeg `tmix`** | `#002`, `#005`, `#016`, `#044`, `#105` | Offline-Video-Renderer (`1440×1440`), kein echtes DOM/Scroll/Hover | **Framer Motion `useSpring` + `useScroll` + `layoutId`** (echte geschlossene Federphysik in Echtzeit bei 60fps) |
| **Remotion (`1920×1080`, `useCurrentFrame`)** | `#026`, `#112`, `#136`, `#142`, `#187`, `#222`, `#223` | Timeline-Export als MP4 statt interaktiver Produktseite | **React-Komponenten-Choreografie** (`variants`, `staggerChildren`, `AnimatePresence`, View-Trigger) |
| **WebGL2 / Three.js 3D-Flyover** | `#006`, `#033`, `#048`, `#162`, `#237` | Schwere Einzel-Kameraflüge über Screenshots | **CSS 3D Perspective (`perspective: 1200px`), `TiltCard`, Scroll-Depth-Parallax & leichtgewichtige 2D/WebGL-Akzent-Layer** |
| **HyperFrames + GSAP** | `#008`, `#070`, `#078`, `#135` | Zusätzliche Laufzeit neben `framer-motion` | **Nativ in `framer-motion` 12 + `SVG strokeDashoffset`** (`DrawOn`), keine zweite Tween-Engine nötig |
| **120/130 BPM Audio-Beat-Sync** | `#001`, `#004`, `#005`, `#029`, `#058`, `#235` | Musik-Abhängigkeit auf einer Handwerker-/Shop-Website unpassend | **Visuelle Takt-Kadenzen:** `125 ms` (Sub-Beat), `250 ms` (Beat), `500 ms` (Bar) als Stagger-Rhythmus; stumm im Web |
| **SVG / Canvas Pure-Time Math** | `#108`, `#239`, `#085`, `#234` | Isolierte Einzeldateien | **Wiederverwendbare Client-Canvas- & SVG-Elemente** (`OscilloscopeWave`, `ParticleField`, `BlueprintReticle`) |
| **Kurze „Showreel / go all out“-One-Liner** | `#001`, `#003`, `#004`, `#007`, `#012`, `#047`, `#216` u. a. (~170 Einträge) | Zu vage ohne Projektbezug | **Konkretisiert in den Rapid-Prototyping-Prompts `M0`–`M7`** anhand realer SM24-Komponenten & -Texte |

---

## 2. Recycling nach allen 12 Kategorien & 6 Skills

### Kategorie 1 · Product UI (109 Einträge, u. a. `#002`, `#005`, `#006`, `#011`, `#013`, `#014`, `#019`, `#026`, `#030`, `#033`, `#040`, `#058`, `#070`, `#073`, `#085`, `#105`, `#112`, `#187`)
- **Extrahierte Kern-Techniken:**
  - *Single-Shape State Morphing* (`#002`, `#105`): Ein Element morpht nahtlos Größe, Radius und Inhalt (Button → Ladezustand → Bestätigt; Suchleiste → Command-Dropdown). → **Genutzt in `M4` & `M5`.**
  - *Liquid Tab / Toggle Two-Edge Spring* (`#002`, `#029`, `#030`): Vorlaufende Kante zieht leicht vor der nachlaufenden Kante her (`layoutId` mit asymmetrischem Feder-Gefühl). → **Genutzt in `M4` (`SchrittPillen`, `Menue`).**
  - *Bento Unfold* (`#005`): Aus der Mitte heraus auffaltende Karten-Raster (Zentrum → Kreuz → Ecken). → **Genutzt in `M2` (`AufgabenKacheln`, `START_KATEGORIEN`).**
  - *Floating Cards & Depth Lift* (`#006`, `#033`): Kacheln und Chips heben sich beim Scrollen und Hover leicht aus der Fläche ab (`translateY`, `shadow`). → **Genutzt in `M1` & `M2`.**
  - *Real-Code-First / Brand-Truth* (`#112`, `#136`, `#142`, `#187`): Motion arbeitet ausschließlich mit echten Markenfarben, echten Schriften und realen Komponenten der Codebase. → **Grundregel in `00-MASTERPLAN.md`.**

### Kategorie 2 · Phone (23 Einträge, u. a. `#005`, `#008`, `#016`, `#017`, `#085`, `#113`, `#197`, `#231`, `#240`)
- **Extrahierte Kern-Techniken:**
  - *Dynamic-Island / Bottom-Pill Morph* (`#002`, `#005`): Schmale Aktionsleiste am Telefon (`MobileActionBar`, `FlowShell`-Fußleiste) fährt federnd ein und dehnt sich kontextabhängig. → **Genutzt in `M4` & `M7`.**
  - *Momentum Swipe & Edge-Peek* (`#005`, `#016`): Horizontale Wischleisten (`Wischleiste`) mit elastischem Nachlauf und subtiler Fokus-Skalierung der sichtbaren Karte. → **Genutzt in `M2` & `M7`.**

### Kategorie 3 · Charts (34 Einträge, u. a. `#002`, `#013`, `#029`, `#085`, `#092`, `#112`, `#135`, `#234`, `#239`, `#240`)
- **Extrahierte Kern-Techniken:**
  - *Spring-Response-Kurve & Live-Callout* (`#029`): Messwerte und Kennzahlen zeichnen sich als Linie und zählen `tabular-nums` sauber bis zum Zielwert hoch (`NumberRoll`). → **Genutzt in `M0`, `M1`, `M4`.**
  - *Oscilloscope Wave* (`#234`): Reaktive Sinus-/Funk-Wellenform im Takt von Signal/Interaktion. → **Genutzt in `M3` (`zutritt-signal`, Transponder-Programmierung) & `M6` (`BandDunkel`).**
  - *Token-Bucket / Flow-Meter* (`#239`): Deterministische Canvas-Fluss-Animation für Prozess- und Auftragsstatus. → **Genutzt in `M3` & `M4`.**

### Kategorie 4 · Diagrams (31 Einträge, u. a. `#007`, `#010`, `#021`, `#086`, `#093`, `#104`, `#135`, `#155`, `#227`, `#232`, `#233`, `#239`)
- **Extrahierte Kern-Techniken:**
  - *5-Szenen-Erklärbogen* (`#021`): Problem → Lösung → Ablauf → Ergebnis als sequenzielle Step-Choreografie. → **Genutzt in `M3` & `M4` (`AblaufGrafik`, `FlowShell`).**
  - *Marker / Technical Draw-On Physics* (`#135`): Technische Striche zeichnen sich mit `pathLength` + Bemaßungspfeilen und rasten mechanisch ein. → **Genutzt in `M3` (`zylinder-mass-live`, `profilschnitt`, `schliessplan-interaktiv`).**

### Kategorie 5 · Kinetic Type (102 Einträge, u. a. `#001`, `#003`, `#009`, `#028`, `#047`, `#070`, `#108`, `#118`, `#142`, `#145`, `#224`, `#225`, `#226`, `#235`, `#236`)
- **Extrahierte Kern-Techniken:**
  - *Mask-Line Rising* (`#005`, `#058`): Zeilen und Wörter fahren vertikal aus einer sauberen `overflow-hidden`-Clip-Kante (`y: '105%' → '0%'`), kein verschwommenes Einblenden. → **Genutzt in `M0` (`KineticMaskText`) & `M1` (`StartHero`).**
  - *Architectural Type Roles* (`#108` „BUILD THE FLOOR“): Überschrift, Unterzeile und tragende Kennzahl agieren räumlich zueinander (Stützlinie wächst darunter, Text setzt sich auf die Linie). → **Genutzt in `M1` & `M6`.**
  - *Colorama Wipe & Mono Crumbs* (`#028`, `#070`): Kurze `IBM Plex Mono`-Status-/Maß-Chips (`35/45 mm` · `CNC` · `WETZLAR`) gleiten als präzise Telemetrie-Crumbs ein, ohne den Lesefluss zu stören. → **Genutzt in `M1` & `M3`.**

### Kategorie 6 · Shapes (43 Einträge, u. a. `#001`, `#002`, `#003`, `#004`, `#029`, `#047`, `#055`, `#236`, `#238`)
- **Extrahierte Kern-Techniken:**
  - *6-Blade Hexagonal Iris Aperture* (`#005`): Sechseckige Blende öffnet Hero-/Themenwelt-Flächen radial wie ein Kamera- oder Tresorverschluss. → **Genutzt in `M6` (`DE-MOTION-04`).**
  - *Orbital Rings & Precision Geometry* (`#238`): Konzentrische Ringe (ideal für RFID/Transponder-Erkennung & Schließkern-Rotation). → **Genutzt in `M1`, `M3`, `M6`.**
  - *Dot/Ball Guide Connector* (`#029`, `#030`): Ein kleiner Akzent-Punkt (`--primary` / `--accent`) führt das Auge über Schrittpillen und Diagrammlinien. → **Genutzt in `M4`.**

### Kategorie 7 · Particles (43 Einträge, u. a. `#003`, `#007`, `#030`, `#047`, `#055`, `#085`, `#113`, `#159`, `#220`, `#224`)
- **Extrahierte Kern-Techniken:**
  - *Faint Dot-Grid & Atmospheric Depth* (`#030`, `#073`): Sehr subtiles Koordinaten-Punktraster auf dunklen Flächen mit sanfter Maus-Nähe-Aufhellung. → **Genutzt in `M1` & `M6`.**
  - *Precision Sparks / Metal Shavings & Badge Unlock* (`#113`, `#085`): Beim Fräsen eines Schlüssels (`fraesbahn-bewegung.tsx`) oder bei Abschluss einer Konfiguration (`CheckDraw`) lösen sich feine, physikalisch fallende Funken/Späne in Markenfarben. → **Genutzt in `M3` & `M4`.**

### Kategorie 8 · Characters (28 Einträge, u. a. `#018`, `#026`, `#078`, `#177`, `#184`, `#206`, `#220`, `#229`, `#237`, `#242`)
- **Extrahierte Kern-Techniken:**
  - *Expressive Pointer / Magnetic Micro-Response* (`#002`, `#030`, `#040`): Auf Desktop (`zeigerFein()`) ziehen Hauptknöpfe, Pfeile und Kacheln den Cursor-Impuls subtil an („magnetisch“ bis max. `4–6 px`) und federn beim Verlassen zurück. → **Genutzt in `M0` (`MagneticSlot`) & `M1`/`M4`.**

### Kategorie 9 · Photos (23 Einträge, u. a. `#005`, `#009`, `#011`, `#012`, `#016`, `#017`, `#044`, `#058`, `#222`)
- **Extrahierte Kern-Techniken:**
  - *Clip-Path Image Reveal & Focus Parallax* (`#005`, `#006`, `#033`): Bilder von `Bildrahmen` und `Bildkarte` öffnen sich per weichem `inset`-Reveal und gleiten beim Scrollen mit sanftem Innen-Parallax (`scale(1.06)` → `scale(1)`). → **Genutzt in `M2` & `M6`.**
  - *Liquid Glass Refraction Lens* (`#005`): Schwebende gläserne Info-/Maß-Plakette über dunklem Fotomaterial mit SVG-`feDisplacementMap` bzw. Backdrop-Blur + Rim-Border. → **Genutzt in `M1` & `M6`.**

### Kategorie 10 · Music (51 Einträge, u. a. `#001`, `#002`, `#004`, `#005`, `#011`, `#029`, `#030`, `#033`, `#040`, `#058`, `#073`, `#135`, `#136`, `#142`, `#145`, `#187`, `#235`, `#238`)
- **Extrahierte Kern-Techniken:**
  - *Strenge Beat-Timing-Disziplin ohne Audio:* Jede Stagger-Kaskade folgt einem präzisen metrischen Raster (`45 ms` – `65 ms` je Element, Gesamteintritt unter `650 ms`), keine zähen Verzögerungen, keine toten Pausen („no dead time“ aus `#002`/`#005`). → **Verankert in `M0` (`SM24_CADENCE`).**

### Kategorie 11 · Code (21 Einträge, u. a. `#018`, `#019`, `#038`, `#060`, `#085`, `#093`, `#183`, `#197`, `#221`, `#230`)
- **Extrahierte Kern-Techniken:**
  - *Deterministic / Pure-Function Motion & HUD Telemetry* (`#002`, `#085`, `#239`): Live-Code-Segment-Visualisierung beim Schlüssel-Code-Check (`code-fundstelle-interaktiv.tsx`) mit präzisem Mono-Scannerbalken. → **Genutzt in `M3` & `M5`.**

### Kategorie 12 · Ohne Tag (4 Einträge: `#031`, `#048`, `#162`, `#166`)
- **Extrahierte Kern-Techniken:**
  - *Atmosphärische Tiefe & Zeit-Fortschritt* (`#031` Wandelnde Ebenen, `#048` Web3D-Bewegung, `#162` Interaktives HTML+Canvas+WebGL2, `#166` Narrative Kontinuität): Inspiration für sanfte Scroll-Übergänge zwischen hellen (Werkstatt/Papier) und dunklen Sektionen (`.flaeche-dunkel`). → **Genutzt in `M6`.**

### Die 6 Skills (`02_SKILLS.md`: `#013`, `#014`, `#019`, `#026`, `#078`, `#155`)
- **Wie sie genutzt werden:**
  - `#013 TasteSkill` & `#014 HTML App Demo`: Prinzipien (eine zentrale Zeit-/Scroll-Quelle, echte Produktdaten, keine generischen KI-Glitzer-Templates) sind direkt in `M0`–`M7` eingebaut.
  - `#019 Cinetic`, `#026 Product Film`, `#078 Session Story`, `#155 Generative Film`: Ihre Szenen-Choreografie (Hook → Interaktion → Beweis → Abschluss) strukturiert den Scroll-Fluss der Startseite (`M1` → `M2` → `M3` → `M6`).

---

## 3. Bilanz der Wiederverwertung

- **242 / 242 Einträge** aus `prompt-motion-prompts` sind vollständig kategorisiert und über ihre jeweiligen Technik-Familien in die Sprints `M0` bis `M7` überführt.
- **0 verworfene Techniken** ohne Ersatz; alle Video-spezifischen Teile (`ffmpeg`, `Playwright seek(t)`, `ElevenLabs`, `MP4-Render`) sind sauber auf **Echtzeit-React + Framer Motion + GPU-CSS + Canvas/SVG** portiert.
