/*
 * Stilregeln für Fließtext in Daten (werkzeuge/stil.mjs, Auftrag 14), geteilt von den Tests des Portals und der Ratgeber.
 */

/** Stilregeln für Fließtext (werkzeuge/stil.mjs, Auftrag 14), soweit sie sich an Daten prüfen lassen. */
export function stilBefunde(text: string): string[] {
  const befunde: string[] = [];
  if (/[–—]/.test(text) || /\p{L} - \p{L}/u.test(text)) befunde.push('Gedankenstrich');
  if (/!/.test(text)) befunde.push('Ausrufezeichen');
  if (/\?/.test(text)) befunde.push('Fragezeichen');
  if (/\b(?:TODO|TBD|Lorem|XXX)\b|\[\s*\]/i.test(text)) befunde.push('Platzhalter');
  if (/\p{Extended_Pictographic}/u.test(text)) befunde.push('Emoji');
  // Bindestrich zwischen Buchstaben nur nach einer Abkürzung in Großbuchstaben (E-Mail, DIN-Norm) oder mit Ziffern.
  for (const treffer of text.matchAll(/([\p{L}\d]+)-(?=\p{L})/gu)) {
    const vorne = treffer[1];
    if (!/\d/.test(vorne) && !/^\p{Lu}{1,6}\d*$/u.test(vorne)) befunde.push(`Bindestrich: ${vorne}-`);
  }
  for (const floskel of ['Willkommen', 'Entdecken Sie', 'maßgeschneidert', 'innovativ', 'nahtlos', 'Mehrwert', 'rund um die Uhr']) {
    if (text.includes(floskel)) befunde.push(`Floskel: ${floskel}`);
  }
  return befunde;
}
