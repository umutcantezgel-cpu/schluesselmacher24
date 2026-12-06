# Motion-Paket SM24 · Rapid-Prototyping Motion System

Dieses Paket strukturiert die gesamte Prompt-Sammlung aus `prompt-motion-prompts` (242 Einträge, 12 Kategorien, 6 Skills) für **SCHLÜSSELMACHER24** (`Next.js 16` + `React 19` + `Framer Motion 12` + `Tailwind CSS` + `SVG/Canvas/WebGL2`) um.

## Leitprinzip: Rapid Prototyping ohne Bremsen

- **Kein Redesign:** Farben (OKLCH-Tokens, `--primary` `#C04606`, `--accent` `#123780`, `.flaeche-dunkel`), Typografie (`IBM Plex Sans` / `IBM Plex Mono`), Layout-Container, Texte, Preise und Rechtshinweise bleiben unverändert.
- **Nur Motion Design & Motion Graphics:** Die Website wird durch Federphysik, Scroll-Choreografie, Morphing-UI, Liquid-Glass-Refraktion, fliegende Hardware-Designelemente, kinetische Typografie und interaktive Mechanik-Canvas lebendig und futuristisch-präzise.
- **Keine unnötigen Prüfrunden:** Keine a/b/c-Varianten, keine Kontaktbögen, keine Jury-Gegenprüfung. Jeder Prompt in `prompts/` ist ein direkter **Single-Shot-Umsetzungsauftrag**: Lesen → Bauen → `npm run typecheck && npm run build` → im Browser erleben.
- **Bewegungsschalter & A11y bleiben sauber:** Alles koppelt sauber an `html[data-bewegung="an"]` (`src/lib/bewegung.ts`) und `<MotionConfig reducedMotion="user">`.

## Inhalt dieses Pakets

| Datei / Ordner | Zweck |
|---|---|
| `00-MASTERPLAN.md` | Gesamtarchitektur, Sprint-Roadmap `M0` bis `M7`, Bestandsabgleich mit `src/` und Rapid-Prototyping-Regeln |
| `01-WIEDERVERWERTUNG-MATRICE.md` | Vollständige Übersetzung aller 242 `prompt-motion-prompts`-Einträge (12 Kategorien + 6 Skills) von Video/Playwright/Remotion auf Live-Web-Motion für SM24 |
| `02-DESIGN-ELEMENTE-SPEC.md` | Spezifikation der eigenen fliegenden Bild-Layer (`design-elemente/`) und prozeduralen SVG/Canvas-Motion-Elemente (`DE-MOTION-01` bis `DE-MOTION-06`) |
| `design-elemente/` | Generierte freigestellte Hardware-Ebenen für Parallax-, Einflug- und Tiefeneffekte auf dunklen Bühnen |
| `prompts/M0-fundament.md` … `prompts/M7-mobil-polish.md` | 8 einzeln und sofort ausführbare Umsetzungs-Prompts in fester Reihenfolge |
| `prompts/ALLE-AUSFUEHRUNGS-PROMPTS.md` | Alle 8 Prompts gebündelt als durchlaufende Sprint-Vorlage |

## Schnellstart (nächster Agent / Umsetzung)

1. `00-MASTERPLAN.md` überfliegen.
2. Prompts `M0` bis `M7` nacheinander ausführen (jeder Prompt ist eigenständig ausführbar).
3. Nach jedem Schritt `npm run typecheck && npm run build` prüfen und das Live-Ergebnis im Browser ansehen.
