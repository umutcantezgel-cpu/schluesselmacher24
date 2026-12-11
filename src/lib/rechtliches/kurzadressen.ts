/**
 * Kurze Adressen der Rechtstexte. Besucher und Prüfdienste tippen `/impressum` oder
 * `/datenschutz` direkt ein; die Texte liegen unter `/rechtliches/…`. `next.config.ts`
 * leitet diese Adressen dauerhaft weiter (308). Die Namen sind für eigene Seiten
 * gesperrt (`RESERVIERTE_NAMEN`), sonst läge eine Seite hinter der Weiterleitung.
 */
export const KURZE_RECHTSADRESSEN: ReadonlyArray<readonly [quelle: string, ziel: string]> = [
  ['/impressum', '/rechtliches/impressum'],
  ['/datenschutz', '/rechtliches/datenschutz'],
  ['/datenschutzerklaerung', '/rechtliches/datenschutz'],
  ['/agb', '/rechtliches/agb'],
  ['/widerruf', '/rechtliches/widerruf'],
  ['/widerrufsbelehrung', '/rechtliches/widerruf'],
  ['/widerrufsrecht', '/rechtliches/widerruf'],
];
