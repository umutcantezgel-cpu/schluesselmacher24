import type { Karte } from './karten';

/* ==========================================================================
   Berater (A-125): Suche im Gedächtnis, ohne Modell und ohne Netz.

   BM25 über Titel, Stichworte und Text der Karten, mit einfacher deutscher Normalisierung (Kleinschrift,
   Umlaute, häufige Endungen, Füllwörter). Läuft im Browser in wenigen Millisekunden und liefert die
   Sofortantwort der Stufe 0 sowie die Quellen, die das Modell bekommt.
   ========================================================================== */

const FUELLWOERTER = new Set(
  (
    'der die das den dem des ein eine einen einem einer eines und oder aber auch nicht kein keine ich du sie er es wir ihr ' +
    'mein meine mir mich sie ihnen ihr ihre ist sind war bin bist hat haben habe kann koennen muss muessen soll wird werden ' +
    'wie was wer wo wann warum welche welcher welches wieviel viel viele gibt geht mit von vom zu zum zur fuer im in an am auf ' +
    'aus bei nach ueber unter um so noch nur schon mal bitte danke hallo gern gerne man sich dass ob wenn dann denn da hier ' +
    'diese dieser dieses jetzt etwas alles ' +
    // Fragegerüst: „Was bedeutet …“, „Was heißt …“, „beim Zylinder“ sagen nichts über das Thema, wären aber
    // seltene Wörter mit hohem Gewicht und würden den Fachbegriff der Frage überstimmen.
    'beim bedeutet bedeuten bedeutung heisst heissen meint meinen gemeint versteht verstehen verstehe ' +
    'erklaer erklaere erklaeren erklaert eigentlich genau ' +
    // „Wie lange …“ und „Was kostet …“ (A-141): zogen eine häufige Frage mit demselben Gerüst im Titel über die
    // Karte zum Gegenstand der Frage (Lieferzeit des PZ88, Versand). „Länge“ bleibt, es wird zu „laenge“ gefaltet.
    'lange kostet kosten ' +
    // „Wie lange dauert …“, „Wie funktioniert …“, „Wie läuft … ab“ (A-141): dasselbe Gerüst, es zog „Lieferzeit“,
    // „Anleitung: Wie funktioniert …“ und „Widerruf“ über die Karte zum Gegenstand der Frage.
    'dauert dauern funktioniert funktionieren laeuft ' +
    // Fragegerüst im Gespräch (A-167): „Wofür brauche ich …“, „Was kann ich tun?“, „Was soll ich machen?“ zogen
    // Karten mit „Wofür ist …“ oder „Diese Angaben brauchen Sie“ vor die Karte zum Gegenstand der Frage.
    'wofuer wozu wieso weshalb womit woran worauf wodurch brauche brauchst braucht brauchen tun mache machen soll sollte ' +
    // „Was ist der Unterschied zwischen … und …?“ (A-179): zog Karten mit „Wo ist der Unterschied?“ im Titel vor
    // die Karten zu den beiden Gegenständen der Frage.
    'unterschied unterschiede unterscheidet unterscheiden zwischen'
  ).split(' '),
);

/**
 * Grundwörter zusammengesetzter Begriffe (A-167): „Haustürschlüssel“ findet so auch Karten zu „Schlüssel“ und
 * „Haustür“, „Rundzylinder“ auch „Zylinder“. Gilt für Frage und Karten gleich.
 */
const GRUNDWOERTER = ['schluessel', 'zylinder', 'schloss', 'schloesser'];
/** Gleiche Sache, andere Wörter: Haus-, Haustür- und Wohnungsschlüssel meinen im Gedächtnis dasselbe. */
const GLEICH: Record<string, string> = { haus: 'wohnung', haustuer: 'wohnung', wohnungstuer: 'wohnung' };

function zerlegt(wort: string): string[] {
  for (const grund of GRUNDWOERTER) {
    const vorn = wort.slice(0, -grund.length);
    // Fugen-s ab („Wohnungs-“), aber nicht das letzte Zeichen eines kurzen Worts („Haus“).
    const bestimmung = vorn.length > 4 && vorn.endsWith('s') ? vorn.slice(0, -1) : vorn;
    if (wort.endsWith(grund) && bestimmung.length >= 4 && !FUELLWOERTER.has(bestimmung)) return [wort, grund, GLEICH[bestimmung] ?? bestimmung];
  }
  return [wort];
}

/** Kleinschrift, Umlaute ausgeschrieben, ß → ss. */
export function falten(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss');
}

/** Sehr einfacher Wortstamm: häufige deutsche Endungen ab, mindestens vier Zeichen bleiben. */
export function stamm(wort: string): string {
  for (const endung of ['ungen', 'ung', 'ern', 'en', 'er', 'es', 'e', 'n', 's']) {
    if (wort.length - endung.length >= 4 && wort.endsWith(endung)) return wort.slice(0, -endung.length);
  }
  return wort;
}

/** Suchwörter eines Textes: Maße wie „31/40“ bleiben ganz, Zahlen bleiben, Füllwörter fallen weg. */
export function woerter(text: string): string[] {
  const gefaltet = falten(text);
  const masse = gefaltet.match(/\d{2}\s*\/\s*\d{2}/g)?.map((m) => m.replace(/\s+/g, '')) ?? [];
  const rest = gefaltet
    .split(/[^a-z0-9]+/)
    .filter((w) => w.length >= 2 && !FUELLWOERTER.has(w))
    .flatMap(zerlegt)
    .map(stamm);
  return [...masse, ...rest];
}

export interface Suchindex {
  karten: Karte[];
  /** Je Karte: Wort → Häufigkeit. */
  haeufigkeit: Map<string, number>[];
  laengen: number[];
  mittel: number;
  /** Wort → Zahl der Karten, die es enthalten. */
  df: Map<string, number>;
}

/** Index über alle Karten; Titel und Stichworte zählen doppelt. */
export function indexBauen(karten: readonly Karte[]): Suchindex {
  const haeufigkeit: Map<string, number>[] = [];
  const laengen: number[] = [];
  const df = new Map<string, number>();
  for (const k of karten) {
    const liste = [...woerter(k.text), ...woerter(k.titel), ...woerter(k.titel), ...k.stichworte.flatMap((s) => [...woerter(s), ...woerter(s)])];
    const tf = new Map<string, number>();
    for (const w of liste) tf.set(w, (tf.get(w) ?? 0) + 1);
    for (const w of tf.keys()) df.set(w, (df.get(w) ?? 0) + 1);
    haeufigkeit.push(tf);
    laengen.push(liste.length);
  }
  const mittel = laengen.reduce((a, b) => a + b, 0) / Math.max(1, laengen.length);
  return { karten: [...karten], haeufigkeit, laengen, mittel, df };
}

export interface Treffer {
  karte: Karte;
  punkte: number;
}

/**
 * Vorrang der Themenkarten (Stufe 2, A-141): Sie sind für den Berater geschrieben und erklären ein Thema ganz.
 * Seit alle Seiten im Gedächtnis sind, erklären Lexikon, Anleitung oder Seitenfrage oft dasselbe mit fast gleicher
 * Punktzahl; liegt die Themenkarte höchstens zehn Prozent dahinter, steht sie vorn. Ein klar besserer Treffer
 * (etwa die Preisliste zum PZ88) bleibt vorn. Die Tests zu Livegang 30 und A-129 halten beides fest.
 */
export const THEMEN_VORRANG = 1.1;

/**
 * Höchstens so viele Abschnitte derselben Quelle (Karten-ID ohne Abschnitt) gehen in die Auswahl (A-141). Drei
 * Abschnitte eines Textes verdrängten sonst die Seite, nach der eigentlich gefragt war; zwei halten Preis und
 * Ablauf zusammen.
 */
export const JE_QUELLE = 2;

/**
 * Die besten Karten zur Frage (BM25, k1 = 1,2, b = 0,75). Stufe 1 (Kern) ist ausgenommen, weil sie immer
 * mitgeht; Stufe 2 hat {@link THEMEN_VORRANG}. Ohne passendes Wort ist das Ergebnis leer.
 */
export function suchen(index: Suchindex, frage: string, anzahl = 3): Treffer[] {
  const anfrage = [...new Set(woerter(frage))];
  if (anfrage.length === 0) return [];
  const n = index.karten.length;
  const k1 = 1.2;
  const b = 0.75;
  const treffer: Treffer[] = [];
  index.karten.forEach((karte, i) => {
    if (karte.stufe === 1) return;
    const tf = index.haeufigkeit[i];
    let punkte = 0;
    for (const w of anfrage) {
      const f = tf.get(w);
      if (!f) continue;
      const df = index.df.get(w) ?? 0;
      const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
      punkte += (idf * f * (k1 + 1)) / (f + k1 * (1 - b + (b * index.laengen[i]) / index.mittel));
    }
    if (punkte > 0) treffer.push({ karte, punkte: karte.stufe === 2 ? punkte * THEMEN_VORRANG : punkte });
  });
  treffer.sort((a, b2) => b2.punkte - a.punkte || a.karte.id.localeCompare(b2.karte.id));
  const jeQuelle = new Map<string, number>();
  return treffer
    .filter(({ karte }) => {
      const quelle = karte.id.split('#')[0];
      const zahl = (jeQuelle.get(quelle) ?? 0) + 1;
      jeQuelle.set(quelle, zahl);
      return zahl <= JE_QUELLE;
    })
    .slice(0, anzahl);
}

/**
 * Suchtext für eine Frage im Gespräch (A-167): Eine kurze Nachfrage wie „Und was kostet das?“ hat kaum eigene
 * Suchwörter und fände sonst nichts Passendes. Hat sie weniger als zwei Begriffe (Maße und Zahlen zählen nicht), sucht
 * der Berater mit der vorigen Frage zusammen.
 */
export function suchanfrage(frage: string, vorige?: string): string {
  const begriffe = woerter(frage).filter((w) => /[a-z]/.test(w));
  return vorige && begriffe.length < 2 ? `${vorige} ${frage}` : frage;
}
