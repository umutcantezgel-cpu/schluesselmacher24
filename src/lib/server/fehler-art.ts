/** Fehler für das Protokoll: nur Art und Code. Die Meldungen der Datenbank nennen auch die Werte der Abfrage. */
export function fehlerArt(error: unknown): string {
  if (!(error instanceof Error)) return 'Fehler';
  const { code } = (error.cause ?? error) as { code?: unknown };
  return typeof code === 'string' ? `${error.name} (${code})` : error.name;
}
