import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';

import {
  AREA_THEMES,
  DEFAULT_AREA_THEME,
  areaCssVariables,
} from './src/lib/visual/area-theme';

/**
 * SCHLÜSSELMACHER24 — Tailwind-Konfiguration
 * Farben werden ausschließlich aus den semantischen CSS-Variablen in
 * `src/app/globals.css` gespeist. Keine Markenfarbe steht fest im Code.
 */
const config = {
  darkMode: ['class'],
  content: ['./src/**/*.{ts,tsx}'],
  /* `hover:` und `group-hover:` nur bei feinem Zeiger (KERN K-007): kein Kleben nach Antippen. */
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      fontFamily: {
        /* IBM Plex Sans für Text und Überschriften, IBM Plex Mono für Zahlen und Kennungen, beide aus
           src/fonts (A-003, KERN 2.0); dahinter der maßgleiche Ersatz aus globals.css (E7-L-43). */
        sans: ['var(--font-sans)', "'SM24 Ersatz Plex Sans'", 'system-ui', 'sans-serif'],
        display: ['var(--font-sans)', "'SM24 Ersatz Plex Sans'", 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', "'SM24 Ersatz Plex Mono'", 'ui-monospace', 'monospace'],
      },
      colors: {
        /* Markenfarbe eines fremden Dienstes, nur am WhatsApp-Knopf (A-166, wie in der Schlüssel Schmiede). */
        whatsapp: '#128c7e',
        background: 'oklch(var(--background) / <alpha-value>)',
        surface: {
          DEFAULT: 'oklch(var(--surface) / <alpha-value>)',
          muted: 'oklch(var(--surface-muted) / <alpha-value>)',
          sunken: 'oklch(var(--surface-sunken) / <alpha-value>)',
          ink: 'oklch(var(--surface-ink) / <alpha-value>)',
        },
        /* helle Fläche unter Herstellerlogos, auch auf der Bühne hell (FA-FARBE-01) */
        plakette: 'oklch(var(--plakette) / <alpha-value>)',
        foreground: {
          DEFAULT: 'oklch(var(--foreground) / <alpha-value>)',
          muted: 'oklch(var(--foreground-muted) / <alpha-value>)',
          subtle: 'oklch(var(--foreground-subtle) / <alpha-value>)',
          inverse: 'oklch(var(--foreground-inverse) / <alpha-value>)',
        },
        border: {
          DEFAULT: 'oklch(var(--border) / <alpha-value>)',
          strong: 'oklch(var(--border-strong) / <alpha-value>)',
        },
        input: 'oklch(var(--input) / <alpha-value>)',
        ring: 'oklch(var(--ring) / <alpha-value>)',
        primary: {
          DEFAULT: 'oklch(var(--primary) / <alpha-value>)',
          hover: 'oklch(var(--primary-hover) / <alpha-value>)',
          soft: 'oklch(var(--primary-soft) / <alpha-value>)',
          foreground: 'oklch(var(--primary-foreground) / <alpha-value>)',
        },
        secondary: {
          DEFAULT: 'oklch(var(--secondary) / <alpha-value>)',
          foreground: 'oklch(var(--secondary-foreground) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'oklch(var(--accent) / <alpha-value>)',
          soft: 'oklch(var(--accent-soft) / <alpha-value>)',
          foreground: 'oklch(var(--accent-foreground) / <alpha-value>)',
        },
        success: {
          DEFAULT: 'oklch(var(--success) / <alpha-value>)',
          soft: 'oklch(var(--success-soft) / <alpha-value>)',
        },
        warning: {
          DEFAULT: 'oklch(var(--warning) / <alpha-value>)',
          soft: 'oklch(var(--warning-soft) / <alpha-value>)',
        },
        danger: {
          DEFAULT: 'oklch(var(--danger) / <alpha-value>)',
          soft: 'oklch(var(--danger-soft) / <alpha-value>)',
        },
        info: {
          DEFAULT: 'oklch(var(--info) / <alpha-value>)',
          soft: 'oklch(var(--info-soft) / <alpha-value>)',
        },
        card: {
          DEFAULT: 'oklch(var(--card) / <alpha-value>)',
          foreground: 'oklch(var(--card-foreground) / <alpha-value>)',
        },
        popover: {
          DEFAULT: 'oklch(var(--popover) / <alpha-value>)',
          foreground: 'oklch(var(--popover-foreground) / <alpha-value>)',
        },
        muted: {
          DEFAULT: 'oklch(var(--muted) / <alpha-value>)',
          foreground: 'oklch(var(--muted-foreground) / <alpha-value>)',
        },
        destructive: {
          DEFAULT: 'oklch(var(--destructive) / <alpha-value>)',
          foreground: 'oklch(var(--destructive-foreground) / <alpha-value>)',
        },
        /* Farbe der „24“ der Wortmarke (Dokument 06, 12.2) */
        'wortmarke-24': 'oklch(var(--wortmarke-24) / <alpha-value>)',
        area: {
          DEFAULT: 'oklch(var(--area) / <alpha-value>)',
          strong: 'oklch(var(--area-strong) / <alpha-value>)',
          soft: 'oklch(var(--area-soft) / <alpha-value>)',
          muted: 'oklch(var(--area-muted) / <alpha-value>)',
          foreground: 'oklch(var(--area-foreground) / <alpha-value>)',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 4px)',
        sm: 'calc(var(--radius) - 6px)',
        /* Fusionslauf (Dokument 06, Abschnitt 5): Karte 16, Bild 12, Knopf 10, Feld 8 */
        karte: 'var(--radius-karte)',
        bild: 'var(--radius-bild)',
        knopf: 'var(--radius-knopf)',
        feld: 'var(--radius-feld)',
      },
      /* Seitenverhältnisse der Bildstellen (ImageSlot.ratio) */
      aspectRatio: {
        '4/3': '4 / 3',
        '3/2': '3 / 2',
        '21/9': '21 / 9',
        /* Hero Desktop, Karten, Hero mobil (Dokument 06, Abschnitt 9) */
        '8/3': '8 / 3',
        '16/10': '16 / 10',
        '15/26': '15 / 26',
      },
      /* Typoskala (KERN K-005): fließend zwischen 390 und 1440 px. */
      fontSize: {
        caption: ['var(--text-caption)', { lineHeight: '1.4' }],
        small: ['var(--text-small)', { lineHeight: '1.5' }],
        body: ['var(--text-body)', { lineHeight: '1.6' }],
        eingabe: ['var(--text-eingabe)', { lineHeight: '1.5' }],
        lead: ['var(--text-lead)', { lineHeight: '1.6' }],
        'title-sm': ['var(--text-title-sm)', { lineHeight: '1.35' }],
        /* Fusionslauf (Dokument 06, Abschnitt 3): große Überschriften, 700, eng */
        title: ['var(--text-title)', { lineHeight: '1.3', letterSpacing: '-0.01em' }],
        headline: ['var(--text-headline)', { lineHeight: '1.15', letterSpacing: '-0.02em' }],
        seitentitel: ['var(--text-seitentitel)', { lineHeight: '1.17', letterSpacing: '-0.02em' }],
        display: ['var(--text-display)', { lineHeight: '1.04', letterSpacing: '-0.025em' }],
        /* Wortmarke: Größe unverändert (G9) */
        wortmarke: ['var(--text-wortmarke)', { lineHeight: '1.3' }],
      },
      borderWidth: {
        /* Haarlinie der Bemaßung */
        strich: 'var(--strich)',
      },
      letterSpacing: {
        /* Großbuchstaben-Zeilen (Augenbraue, Bemaßung); schmal: unter 640 px, damit sie einzeilig bleiben */
        label: '0.12em',
        'label-eng': '0.06em',
      },
      spacing: {
        section: 'var(--space-section)',
        'section-unten': 'var(--space-section-unten)',
        'section-tight': 'var(--space-section-tight)',
        'kopf-kompakt': 'var(--kopf-kompakt)',
        gutter: 'var(--space-gutter)',
        /* Seitenrand (A-171): .shell und Randläufer wie Wischleisten */
        rand: 'var(--rand-seite)',
        /* Abstand zwischen Kacheln am Telefon (A-171); ab lg meist gap-6 */
        kachel: '1.125rem',
        header: 'var(--header-height)',
      },
      minHeight: {
        /* Kleine Knöpfe nur am Desktop neben anderen Bedienelementen */
        'touch-sm': '2.5rem',
        touch: '2.75rem',
        'touch-lg': '3.25rem',
      },
      minWidth: {
        touch: '2.75rem',
        /* Fachgrafik mit Beschriftung: darunter scrollt sie seitlich statt zu schrumpfen */
        zeichnung: '35rem',
      },
      /* Spalten nach verfügbarer Breite (ohne Container-Abfragen): ab 15rem je Spalte nebeneinander. */
      gridTemplateColumns: {
        kacheln: 'repeat(auto-fit, minmax(min(100%, 15rem), 1fr))',
      },
      gridTemplateRows: {
        /* Kopfzeile so hoch wie ihr Inhalt, der Rest nimmt den übrigen Platz (Startseiten-Kopf) */
        kopf: 'min-content 1fr',
      },
      width: {
        /* Aufklappender Hinweis: höchstens 20rem, auf Telefonen 3rem schmaler als das Fenster */
        tipp: 'min(20rem, calc(100vw - 3rem))',
      },
      maxWidth: {
        shell: 'var(--shell-max)',
        'shell-shop': 'var(--shell-max-shop)',
        /* Messbreite für Fließtext: 60–75 Zeichen je Zeile */
        measure: '68ch',
      },
      boxShadow: {
        /* nur Aufgaben-Kachel (Dokument 06, Abschnitt 6) */
        karte: 'var(--schatten-karte)',
        raised: '0 1px 2px oklch(var(--shadow-color) / 0.06), 0 10px 24px -12px oklch(var(--shadow-color) / 0.22)',
        overlay: '0 2px 6px oklch(var(--shadow-color) / 0.08), 0 20px 44px -14px oklch(var(--shadow-color) / 0.3)',
        /* Leuchten der Kacheln und Hauptaktionen bei Hover und Fokus (B-30, Token --leuchten) */
        leuchten: 'var(--leuchten)',
        /* Druck auf eine Kachel (B-34, Token --leuchten-druck) */
        'leuchten-druck': 'var(--leuchten-druck)',
      },
      zIndex: {
        raised: '10',
        sticky: '30',
        header: '40',
        overlay: '50',
        drawer: '60',
        skip: '70',
      },
      /* Bewegung (KERN K-007) */
      transitionDuration: {
        instant: 'var(--dauer-instant)',
        quick: 'var(--dauer-quick)',
        base: 'var(--dauer-base)',
        slow: 'var(--dauer-slow)',
        enter: 'var(--dauer-enter)',
        scene: 'var(--dauer-scene)',
      },
      scale: {
        /* Knopfdruck (B-05) */
        druck: '0.98',
        /* Druck auf eine Hub-Kachel (B-34) */
        kachel: '0.97',
      },
      keyframes: {
        /* Zustandswechsel des Megamenüs (B-08) und des Drawers (B-07) */
        'menue-ein': {
          from: { opacity: '0', transform: 'translateY(-4px)' },
          to: { opacity: '1', transform: 'none' },
        },
        'schublade-ein': {
          from: { transform: 'translateX(100%)' },
          to: { transform: 'none' },
        },
        'schleier-ein': {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
      },
      animation: {
        'menue-ein': 'menue-ein var(--dauer-base) var(--kurve-enter) both',
        'schublade-ein': 'schublade-ein var(--dauer-base) var(--kurve-enter) both',
        'schleier-ein': 'schleier-ein var(--dauer-quick) var(--kurve-standard) both',
        /* Ladeanzeige (B-19): 900 ms je Umdrehung */
        spin: 'spin var(--dauer-scene) linear infinite',
      },
      transitionTimingFunction: {
        standard: 'var(--kurve-standard)',
        enter: 'var(--kurve-enter)',
        exit: 'var(--kurve-exit)',
        draw: 'var(--kurve-draw)',
      },
    },
  },
  plugins: [
    /* Zeiger-Details nur bei feinen Zeigegeräten (KERN K-007, B-06): `zeiger:group-hover:…` */
    plugin(({ addVariant }) => {
      /* Bewegungsschalter (A-007, E3-OPUS-03): `bewegt:` und `ruhig:` folgen html[data-bewegung]
         (Startskript und Schalter) statt nur der Systemeinstellung; ohne JavaScript fehlt das
         Attribut, dann gilt die ruhige Fassung. Tailwinds `motion-safe:`/`motion-reduce:` lassen
         sich nicht umlenken und sind im Projekt gesperrt (bewegung-schalter.test.tsx). */
      addVariant('bewegt', ":where(:root[data-bewegung='an']) &");
      addVariant('ruhig', ":where(:root:not([data-bewegung='an'])) &");
      addVariant('zeiger', '@media (hover: hover) and (pointer: fine)');
      /* Sichtbarer Tastaturfokus für Karten mit verstecktem Eingabefeld (KERN K-009) */
      addVariant('fokus-innen', '&:has(:focus-visible)');
      /* Warenkorb-Seite: Geschwister der Leerkarte, solange der Korb leer ist (Gruppe `group/warenkorb`) */
      addVariant('korb-leer', '.group\\/warenkorb:has(.sm24-leerzustand) &');
    }),
    plugin(({ addBase }) => {
      addBase({
        ':root': areaCssVariables(DEFAULT_AREA_THEME),
        ...Object.fromEntries(
          Object.entries(AREA_THEMES).map(([key, theme]) => [
            `[data-area="${key}"]`,
            areaCssVariables(theme),
          ]),
        ),
        /* Tinte der Seite für Zeichnungen in fremden Bereichen, etwa die Hub-Icons (A-025) */
        '[data-area="allgemein"]': areaCssVariables(DEFAULT_AREA_THEME),
      });
    }),
  ],
} satisfies Config;

export default config;
