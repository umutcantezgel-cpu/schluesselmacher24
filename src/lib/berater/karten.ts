/* ==========================================================================
   Berater (A-125): Wissenskarten aus dem Markdown-Gedächtnis.

   Das Gedächtnis hat drei Stufen:
   - Stufe 1 „Kern“: content/berater/kern.md, steht in jeder Anfrage an das Modell;
   - Stufe 2 „Themen“: content/berater/themen/*.md, je Abschnitt eine Karte, per Suche gewählt;
   - Stufe 3 „Daten“: aus den gepflegten Daten erzeugt (Preise, Versand, Zeiten, Artikel), damit Beträge
     und Zeiten nie aus einem Text stammen, der veralten kann.
   Diese Datei ist rein (kein Dateizugriff): Sie zerlegt Markdown in Karten. Das Lesen der Dateien steht in
   `gedaechtnis.ts` (nur Server).
   ========================================================================== */

export type Stufe = 1 | 2 | 3;

export interface Karte {
  /** Eindeutig, z. B. `themen/bks-pz88#2` oder `daten/pz88-31-40`. */
  id: string;
  stufe: Stufe;
  /** Thema (Dateititel) und Abschnitt, für die Quellenliste. */
  titel: string;
  /** Reiner Text ohne Markdown-Auszeichnung, höchstens `KARTE_MAX` Zeichen. */
  text: string;
  /** Interne Seite zum Weiterlesen, immer mit „/“ am Anfang. */
  link: string;
  /** Zusätzliche Suchwörter (kleingeschrieben). */
  stichworte: string[];
}

export const KARTE_MAX = 900;

/** Route, die das ganze Gedächtnis liefert (A-141); der Berater lädt sie einmal je Besuch. */
export const WISSEN_ADRESSE = '/ki-berater/wissen';

interface Kopf {
  titel: string;
  stufe: Stufe;
  link: string;
  stichworte: string[];
}

/** Interne Adresse: beginnt mit genau einem „/“, ohne Schema, ohne Leerzeichen. */
export function istInterneAdresse(link: string): boolean {
  return /^\/(?!\/)[\w\-./#?=&%äöüß]*$/i.test(link);
}

function kopfLesen(roh: string, datei: string): { kopf: Kopf; rumpf: string } {
  const treffer = /^---\n([\s\S]*?)\n---\n?/.exec(roh.replace(/\r\n/g, '\n'));
  if (!treffer) throw new Error(`${datei}: Kopf (---) fehlt`);
  const felder = new Map<string, string>();
  for (const zeile of treffer[1].split('\n')) {
    const m = /^([a-zäöü]+):\s*(.*)$/i.exec(zeile.trim());
    if (m) felder.set(m[1].toLowerCase(), m[2].trim());
  }
  const titel = felder.get('titel') ?? '';
  const stufe = Number(felder.get('stufe'));
  const link = felder.get('link') ?? '';
  if (!titel) throw new Error(`${datei}: titel fehlt`);
  if (stufe !== 1 && stufe !== 2) throw new Error(`${datei}: stufe muss 1 oder 2 sein`);
  if (!istInterneAdresse(link)) throw new Error(`${datei}: link muss eine interne Adresse sein`);
  const stichworte = (felder.get('stichworte') ?? '')
    .split(',')
    .map((w) => w.trim().toLowerCase())
    .filter(Boolean);
  return { kopf: { titel, stufe: stufe as Stufe, link, stichworte }, rumpf: roh.replace(/\r\n/g, '\n').slice(treffer[0].length) };
}

/** Markdown-Auszeichnung entfernen: Kommentare, Hervorhebung, Links (Text bleibt), Listenpunkte. */
export function klartext(md: string): string {
  return md
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]+/g, '')
    .replace(/^\s*[-+]\s+/gm, '')
    .replace(/^\s*>\s?/gm, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{2,}/g, '\n')
    .trim();
}

/**
 * Zerlegt eine Gedächtnisdatei in Karten: je Abschnitt `## …` eine Karte; Text vor dem ersten Abschnitt
 * gehört zur ersten Karte mit dem Dateititel. Wirft bei fehlendem Kopf, zu langen Abschnitten oder externen Links.
 */
export function dateiZuKarten(roh: string, datei: string): Karte[] {
  const { kopf, rumpf } = kopfLesen(roh, datei);
  const basis = datei.replace(/\.md$/, '');
  const teile = rumpf.split(/^##\s+/m);
  const karten: Karte[] = [];
  const vorspann = klartext(teile[0] ?? '');
  if (vorspann) karten.push({ id: `${basis}#0`, stufe: kopf.stufe, titel: kopf.titel, text: vorspann, link: kopf.link, stichworte: kopf.stichworte });
  teile.slice(1).forEach((teil, i) => {
    const [ueberschrift, ...rest] = teil.split('\n');
    const text = klartext(rest.join('\n'));
    if (!text) return;
    karten.push({
      id: `${basis}#${i + 1}`,
      stufe: kopf.stufe,
      titel: `${kopf.titel}: ${klartext(ueberschrift)}`,
      text,
      link: kopf.link,
      stichworte: kopf.stichworte,
    });
  });
  for (const k of karten) {
    if (k.text.length > KARTE_MAX) throw new Error(`${datei}: Abschnitt „${k.titel}“ ist länger als ${KARTE_MAX} Zeichen`);
    if (/https?:\/\//i.test(k.text)) throw new Error(`${datei}: Abschnitt „${k.titel}“ enthält eine externe Adresse`);
  }
  if (karten.length === 0) throw new Error(`${datei}: keine Abschnitte`);
  return karten;
}

/**
 * Karten aus der Antwort der Route lesen (A-141). Nimmt nur vollständige Karten mit interner Adresse an; was nicht
 * passt, fällt weg. Ohne eine einzige brauchbare Karte gilt das Laden als fehlgeschlagen.
 */
export function kartenAusJson(daten: unknown): Karte[] {
  const liste = (daten as { karten?: unknown } | null)?.karten;
  if (!Array.isArray(liste)) throw new Error('Antwort ohne Karten');
  const karten = liste.filter((k): k is Karte => {
    if (!k || typeof k !== 'object') return false;
    const karte = k as Record<string, unknown>;
    return (
      typeof karte.id === 'string' &&
      (karte.stufe === 1 || karte.stufe === 2 || karte.stufe === 3) &&
      typeof karte.titel === 'string' &&
      typeof karte.text === 'string' &&
      typeof karte.link === 'string' &&
      istInterneAdresse(karte.link) &&
      Array.isArray(karte.stichworte) &&
      karte.stichworte.every((s) => typeof s === 'string')
    );
  });
  if (karten.length === 0) throw new Error('Keine gültige Karte');
  return karten;
}
