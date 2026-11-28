import { MARKENZUSATZ, TITEL_MAX_PX, fertigerTitel, titelBreitePx } from '../../lib/titelbreite';

/* ==========================================================================
   Länge und Breite der SEO-Texte im Admin (FA-25-00, FA-SEO-01D)
   Reine Rechnung ohne Client-Baustein: Die Anzeige unter den Feldern
   (SeoLaenge.tsx) und die Tests lesen hier. Nur Hinweis, kein Speicherverbot.
   - Titel: Breite samt Zusatz „| SCHLÜSSELMACHER24“, gemessen wie in
     src/lib/titelbreite.ts; gelb über 580 px.
   - Beschreibung: Zeichen; gelb unter 120 und über 160.
   ========================================================================== */

/** Kürzeste und längste gute Beschreibung in Zeichen. */
export const BESCHREIBUNG_MIN = 120;
export const BESCHREIBUNG_MAX = 160;

/** Was unter dem Feld steht. */
export interface LaengenAnzeige {
  zeichen: number;
  /** Breite in Pixel (nur beim Titel). */
  px?: number;
  /** Gelb anzeigen. */
  warnung: boolean;
  text: string;
}

const MARKE = MARKENZUSATZ.replace(/^\s*\|\s*/, '');

/** Der Titel, wie er im Suchergebnis steht: Steht die Marke schon drin (Startseite), so wie eingetragen. */
export function titelImSuchergebnis(titel: string): string {
  const text = titel.trim();
  return text.includes(MARKE) ? text : fertigerTitel(text);
}

/** Anzeige zum Seitentitel; leer ergibt keine Anzeige. */
export function titelAnzeige(titel: unknown): LaengenAnzeige | null {
  if (typeof titel !== 'string' || !titel.trim()) return null;
  const fertig = titelImSuchergebnis(titel);
  const zeichen = [...fertig].length;
  const px = Math.round(titelBreitePx(fertig));
  const warnung = px > TITEL_MAX_PX;
  const text = `Mit Zusatz ${zeichen} Zeichen, etwa ${px} von höchstens ${TITEL_MAX_PX} px.`
    + (warnung ? ' Zu breit: Google kürzt den Titel wahrscheinlich. Bitte kürzer fassen.' : '');
  return { zeichen, px, warnung, text };
}

/** Anzeige zur Beschreibung; leer ergibt keine Anzeige. */
export function beschreibungAnzeige(beschreibung: unknown): LaengenAnzeige | null {
  if (typeof beschreibung !== 'string' || !beschreibung.trim()) return null;
  const zeichen = [...beschreibung.trim()].length;
  const zuKurz = zeichen < BESCHREIBUNG_MIN;
  const zuLang = zeichen > BESCHREIBUNG_MAX;
  const text = `${zeichen} Zeichen, gut sind ${BESCHREIBUNG_MIN} bis ${BESCHREIBUNG_MAX}.`
    + (zuKurz ? ' Etwas kurz: Ein Satz mehr zur Seite hilft.' : '')
    + (zuLang ? ' Zu lang: Google kürzt den Text wahrscheinlich.' : '');
  return { zeichen, warnung: zuKurz || zuLang, text };
}
