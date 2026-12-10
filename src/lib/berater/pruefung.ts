/* ==========================================================================
   Berater (A-125): Quellenprüfung der Modellantwort, ohne zweites Modell.

   Nach dem Vorbild der Satzprüfung in KernOS: Jede Zahl, jeder Betrag, jedes Maß und jede Uhrzeit in der
   Antwort muss wörtlich in den Texten stehen, die das Modell bekommen hat (Kern und Quellen). Ein Satz mit
   einer ungedeckten Angabe fällt weg, statt als Behauptung stehen zu bleiben (R4, R9). Dazu fallen Sätze mit
   Adressen ins Netz und Zusagen, die der Betrieb nicht macht.
   ========================================================================== */

/** Angaben, die belegt sein müssen: Beträge, Maße, Uhrzeiten, Telefonnummern und andere Zahlen. */
export function angaben(text: string): string[] {
  const normal = text.replace(/\u00a0/g, ' ');
  const funde = normal.match(/\d+(?:[.,:/]\d+)*/g) ?? [];
  return funde.map((f) => f.replace(/\.(?=\d{3}\b)/g, '').replace(/,00$/, ''));
}

/** Zerlegt in Sätze; Abkürzungen wie „z. B.“ und Beträge mit Komma bleiben ganz. */
export function saetze(text: string): string[] {
  const geschuetzt = text
    .replace(/\b(?:z|u|d)\.\s?(?:b|a|h|u)\./gi, (m) => m.replace(/\./g, '\u2024'))
    .replace(/\b(z|u|d|ca|bzw|inkl|zzgl|ggf|evtl|Nr|Str|mm|vgl|usw)\.\s?/gi, (m) => m.replace(/\./g, '\u2024'))
    .replace(/(\d)\.(\d)/g, '$1\u2024$2');
  return geschuetzt
    .split(/(?<=[.!?])\s+|\n+/)
    .map((s) => s.replace(/\u2024/g, '.').trim())
    .filter(Boolean);
}

const VERBOTENE_ZUSAGEN = /\b(garantier\w*|versprech\w*|kostenlos\w*|gratis|rabatt\w*|sofort\w*|innerhalb von \d+)/i;

/** Nie erlaubt, auch nicht mit Beleg: Die Werkstatt ist kein Ladenlokal mit Öffnungszeiten (FA-23, R9). */
const NIE =
  /öffnungszeit|\b(?:haben|hat|ist|sind)\s+(?:\S+\s+){0,2}geöffnet|geöffnet\s+(?:von|ab|bis|am|an|täglich|montags|werktags)|ladenlokal|\bpartner|vertragshändler/i;

export interface Pruefergebnis {
  /** Die Antwort ohne ungedeckte Sätze. */
  text: string;
  /** Entfernte Sätze (für den Hinweis unter der Antwort, nicht zum Anzeigen gedacht). */
  entfernt: string[];
}

/**
 * Prüft die Antwort gegen die Belegtexte. Zahlen werden normalisiert verglichen (Tausenderpunkt, „,00“);
 * „16,90“ gilt als belegt, wenn „16,90“ in einer Quelle steht. Adressen ins Netz und Zusagen wie „kostenlos“
 * oder „garantiert“ ohne Beleg fallen ebenfalls weg.
 */
export function pruefen(antwort: string, belege: readonly string[]): Pruefergebnis {
  const belegtext = belege.join('\n').replace(/\u00a0/g, ' ');
  const belegt = new Set(angaben(belegtext));
  const belegtKlein = belegtext.toLowerCase();
  const behalten: string[] = [];
  const entfernt: string[] = [];
  for (const satz of saetze(antwort)) {
    // Quellenverweise „[2]“ sind keine Angaben.
    const zahlen = angaben(satz.replace(/\[\d+\]/g, ''));
    const ungedeckt = zahlen.some((z) => !belegt.has(z));
    // Adressen ins Netz nie; eine E-Mail-Adresse nur, wenn sie wörtlich im Kern steht (die eigene).
    const netz =
      /https?:\/\/|www\./i.test(satz) || (satz.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/gi) ?? []).some((m) => !belegtKlein.includes(m.toLowerCase()));
    const zusage = VERBOTENE_ZUSAGEN.exec(satz);
    const zusageUngedeckt = zusage ? !belegtKlein.includes(zusage[0].toLowerCase()) : false;
    if (ungedeckt || netz || zusageUngedeckt || NIE.test(satz)) entfernt.push(satz);
    else behalten.push(satz);
  }
  return { text: behalten.join(' '), entfernt };
}
