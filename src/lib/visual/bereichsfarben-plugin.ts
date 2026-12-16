import plugin from 'tailwindcss/plugin';

import { AREA_THEMES, DEFAULT_AREA_THEME, areaCssVariables } from './area-theme';

/**
 * Bereichsfarben als CSS-Variablen `--area*` (eingebunden mit `@plugin` in
 * `src/app/(site)/tailwind-theme.css`): die Grundfarben in `:root`, je Leistungsbereich unter
 * `[data-area="…"]`. Klassen wie `text-area-strong` oder `bg-area-soft` lesen sie am Element.
 */
export default plugin(({ addBase }) => {
  addBase({
    ':root': areaCssVariables(DEFAULT_AREA_THEME),
    ...Object.fromEntries(
      Object.entries(AREA_THEMES).map(([key, theme]) => [`[data-area="${key}"]`, areaCssVariables(theme)]),
    ),
    /* Tinte der Seite für Zeichnungen in fremden Bereichen, etwa die Hub-Icons (A-025) */
    '[data-area="allgemein"]': areaCssVariables(DEFAULT_AREA_THEME),
  });
});
