import { pruefen, saetze, type PruefOptionen } from './pruefung';

/* ==========================================================================
   Berater (A-167): Antwort des Modells aufbereiten, bevor sie jemand sieht.

   1. Humanizer (`menschlich`): Das Modell schreibt gern wie ein Chatprogramm, mit Aufzählungen, Fettdruck,
      Gedankenstrichen und Floskeln. Daraus wird Fließtext in kurzen Absätzen: Listen werden zu Sätzen,
      Gedankenstriche zu Kommas, Markdown und Denkblöcke fallen weg. Bindestriche in Wörtern („E-Mail“) bleiben.
   2. Quellenprüfung je Absatz (`pruefung.ts`): Jeder Satz muss sie bestehen, sonst fällt er weg. Die Absätze
      bleiben dabei erhalten. Wiederholte Sätze und Echos der Quellenliste fallen schon im Humanizer weg.
   Während das Modell noch schreibt, gilt dasselbe für alle fertigen Sätze; der angefangene Satz wartet.
   ========================================================================== */

const LISTENPUNKT = /^\s*(?:[-*•–—+]|\d{1,2}[.)]|[a-h][)])\s+/u;
/** Sätze, die nichts sagen und nach Maschine klingen; sie fallen ganz weg. */
const FLOSKEL =
  /^(?:(?:gute|tolle|sehr gute|interessante) frage|als (?:ki|künstliche intelligenz|sprachmodell|ki-assistent)\b|ich hoffe,? (?:das|dies|diese informationen?|meine antwort)\b|zögern sie nicht\b|lassen sie (?:mich|es mich) wissen\b|natürlich[!.]$|gerne?[!.]$|selbstverständlich[!.]$|kurz gesagt[!.:]$)/i;
const SATZENDE = /[.!?:]["“”»)]*$/;
/** „[2] betont, dass …“: Das Modell redet über seine Quelle statt zu antworten (A-167). */
const QUELLE_ALS_SUBJEKT = /^(?:\[\d+\]\s*)+\p{Ll}/u;
/** Sätze über das Wissen selbst statt über die Sache („im WISSEN steht …“, „(Hinweis: …)“) fallen weg (A-179). */
const UEBER_DAS_WISSEN = /\bWISSEN\b|\bKERN\b|\bQuellen?\b|^\(?Hinweis:/u;
/** Einleitungen, die auf Angaben verweisen, entfallen; der Rest des Satzes bleibt (A-179). */
const VERWEIS_EINLEITUNG = /^(?:laut|gemäß|nach|wie in)\s+(?:unseren|den|meinen|unserer)\s+(?:angaben|informationen|unterlagen|seite|website)(?:\s+beschrieben)?\s*,?\s+/iu;

/** Leere Einleitung kleiner Modelle („Sie haben recht, das ist eine gute Frage, …“); der Rest des Satzes bleibt (A-179). */
const LOB_EINLEITUNG = [
  /^sie haben (?:(?:völlig |genau |absolut |natürlich )?recht|(?:genau )?richtig gefragt|eine (?:sehr )?(?:gut|interessant|wichtig|berechtigt)e frage(?: gestellt)?)\s*[,!.]\s*(?:(?:und|denn)\s+)?/iu,
  /^(?:das|es) ist (?:ja )?eine? (?:sehr )?(?:gut|wichtig|interessant|berechtigt|toll|spannend)er? (?:frage|punkt)\s*[,!.]\s*(?:(?:und|denn)\s+)?/iu,
];

/** Satz ohne verweisende oder leere Einleitung, mit großem Anfang; bleibt nichts übrig, ist er leer. */
function ohneVerweis(satz: string): string {
  const rest = [VERWEIS_EINLEITUNG, ...LOB_EINLEITUNG].reduce((s, muster) => s.replace(muster, ''), satz);
  return rest === satz ? satz : rest.charAt(0).toLocaleUpperCase('de-DE') + rest.slice(1);
}

function inlineMarkdown(zeile: string): string {
  return zeile
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/(^|[^\p{L}\d*])\*(?!\s)([^*\n]+?)\*(?![\p{L}\d*])/gu, '$1$2')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*|__|`/g, '')
    .replace(/^\s*>\s?/, '')
    .replace(/\s*\|\s*/g, ', ');
}

/** Gedankenstriche und Spiegelstriche zu Kommas; Bereiche „9–12“ zu „9 bis 12“; Bindestriche in Wörtern bleiben. */
function striche(text: string): string {
  return text
    .replace(/(\d)\s?[–—]\s?(\d)/g, '$1 bis $2')
    .replace(/\s+[–—-]+\s+/g, ', ')
    .replace(/[–—]+/g, ', ')
    .replace(/,\s*,/g, ',')
    .replace(/\s+([,.!?;:])/g, '$1')
    .replace(/,([.!?;:])/g, '$1')
    .replace(/:\s*,/g, ':')
    .replace(/^\s*[,;:]\s*/, '');
}

function mitPunkt(text: string): string {
  const t = text.trim();
  // „… €. [1]“ ist schon zu Ende; den Verweis rückt `verweise` in den Satz.
  return !t || SATZENDE.test(t.replace(/(?:\s*\[\d+\])+$/, '')) ? t : `${t}.`;
}

/** Listenpunkte, die einen Doppelpunkt fortsetzen, zu einer Aufzählung im Satz; sonst je Punkt ein Satz. */
function listeAlsSatz(einleitung: string | null, punkte: string[]): string {
  const kurz = punkte.map((p) => p.replace(/[.;,]+$/, '').trim()).filter(Boolean);
  // Punkte mit Zahlen bleiben eigene Sätze: Stammen sie aus verschiedenen Karten, fiele der ganze Satz weg (A-169).
  if (einleitung?.trim().endsWith(':') && kurz.length > 1 && kurz.every((p) => p.length <= 80 && !/[.!?\d]/.test(p))) {
    const liste = `${kurz.slice(0, -1).join(', ')} und ${kurz[kurz.length - 1]}`;
    return `${einleitung.trim()} ${liste}.`;
  }
  return [einleitung ? mitPunkt(einleitung) : '', ...punkte.map(mitPunkt)].filter(Boolean).join(' ');
}

function absatzGlaetten(zeilen: string[]): string {
  const teile: string[] = [];
  let einleitung: string | null = null;
  let punkte: string[] = [];
  const abschliessen = () => {
    if (punkte.length) teile.push(listeAlsSatz(einleitung, punkte));
    else if (einleitung) teile.push(mitPunkt(einleitung));
    einleitung = null;
    punkte = [];
  };
  const offen = (zeile: string) => !SATZENDE.test(zeile.trim().replace(/(?:\s*\[\d+\])+$/, ''));
  for (const zeile of zeilen) {
    if (LISTENPUNKT.test(zeile)) punkte.push(zeile.replace(LISTENPUNKT, ''));
    // Ein Zeilenumbruch mitten im Satz („Ich⏎rufe Sie an“) ist kein Satzende; sonst prüfte die Quellenprüfung zwei
    // Bruchstücke, und „Ich rufe Sie an“ bliebe stehen (A-169, Gegenprüfung).
    else if (punkte.length && offen(punkte[punkte.length - 1]) && /^\s*\p{Ll}/u.test(zeile)) {
      punkte[punkte.length - 1] = `${punkte[punkte.length - 1].trim()} ${zeile.trim()}`;
    } else if (!punkte.length && einleitung !== null && offen(einleitung)) einleitung = `${einleitung.trim()} ${zeile.trim()}`;
    else {
      abschliessen();
      einleitung = zeile;
    }
  }
  abschliessen();
  return teile.join(' ');
}

/** Quellenverweise vereinheitlichen: „[1, 2]“, „[1][2]“, „(Quelle 2)“ → „[1] [2]“; Nummern ohne Quelle fallen weg. */
function verweise(text: string, quellen: number): string {
  const gueltig = (n: string) => Number(n) >= 1 && Number(n) <= quellen;
  return text
    .replace(/\(\s*quellen?\s+([\d\s,und]+)\)/gi, (_, n: string) => `[${n.match(/\d+/g)?.join('] [') ?? ''}]`)
    .replace(/\[(\d+(?:\s*(?:,|und)\s*\d+)+)\]/g, (_, n: string) => `[${n.match(/\d+/g)?.join('] [') ?? ''}]`)
    .replace(/\](?=\[)/g, '] ')
    .replace(/\s*\[(\d+)\]/g, (_, n: string) => (gueltig(n) ? ` [${n}]` : ''))
    // „… so. [1]“ → „… so [1].“: Der Verweis gehört in den Satz, den er belegt. Folgt ein klein geschriebenes
    // Wort („[1] betont, dass …“), ist die Quelle Subjekt des nächsten Satzes; der fällt in `menschlich` weg.
    .replace(/([.!?])((?: \[\d+\])+)(?=\s+[^\s\p{Ll}]|\s*$)/gu, '$2$1');
}

/**
 * Humanizer: Fließtext in Absätzen, ohne Listen, Markdown, Gedankenstriche, Emojis, Denkblöcke und Floskeln.
 * `quellen` ist die Zahl der nummerierten Quellen; Verweise darüber hinaus fallen weg.
 */
export function menschlich(roh: string, quellen: number): string {
  const ohneDenken = roh
    .replace(/<think>[\s\S]*?(?:<\/think>|$)/g, '')
    .replace(/<\/?think>/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/^```.*$/gm, '')
    .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '');
  const absaetze = ohneDenken
    .split(/\n\s*\n/)
    .map((block) =>
      block
        .split('\n')
        .filter((z) => z.trim() && !/^\s*#{1,6}\s/.test(z) && !/^\s*\|?[\s:|-]+\|?\s*$/.test(z) && !/^\s*[-*_]{3,}\s*$/.test(z))
        .map(inlineMarkdown),
    )
    .filter((zeilen) => zeilen.length)
    .map((zeilen) => {
      // „[2] betont, dass …“ erst erkennen, dann Verweise entfernen: Ohne Nummern (quellen 0) wäre die Marke schon weg.
      const ohneQuelleAlsSubjekt = saetze(absatzGlaetten(zeilen))
        .filter((s) => !QUELLE_ALS_SUBJEKT.test(s))
        .join(' ');
      const glatt = striche(verweise(ohneQuelleAlsSubjekt, quellen));
      return saetze(glatt)
        .filter((s) => !UEBER_DAS_WISSEN.test(s) && !FLOSKEL.test(s.replace(/\s*\[\d+\]/g, '').trim()))
        .map(ohneVerweis)
        .filter(Boolean)
        .join(' ');
    })
    .filter(Boolean)
    // Ein Absatz nur aus Verweisen („[3].“) gehört an das Ende des Absatzes davor.
    .reduce<string[]>((liste, absatz) => {
      const nurVerweise = /^(?:\[\d+\]\s*)+[.!?]?$/.test(absatz);
      if (nurVerweise && liste.length) {
        const vorher = liste[liste.length - 1];
        const verweis = absatz.replace(/[.!?]$/, '').trim();
        liste[liste.length - 1] = /[.!?]$/.test(vorher) ? `${vorher.slice(0, -1)} ${verweis}${vorher.slice(-1)}` : `${vorher} ${verweis}`;
      } else if (!nurVerweise) liste.push(absatz);
      return liste;
    }, [])
    // Ein späterer Absatz, der mit „[2] …“ beginnt, ist ein Echo der Quellenliste, keine Antwort (A-167).
    .filter((absatz, i) => i === 0 || !/^\[\d+\]/.test(absatz));
  return ohneWiederholung(absaetze).join('\n\n').replace(/[ \t]{2,}/g, ' ');
}

/** Ein Satz, der schon einmal dastand, fällt weg; kleine Modelle geraten sonst in Schleifen (A-167). */
function ohneWiederholung(absaetze: string[]): string[] {
  const gesehen = new Set<string>();
  return absaetze
    .map((absatz) =>
      saetze(absatz)
        .filter((satz) => {
          const schluessel = satz.replace(/\s*\[\d+\]/g, '').toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim();
          if (gesehen.has(schluessel)) return false;
          gesehen.add(schluessel);
          return true;
        })
        .join(' '),
    )
    .filter(Boolean);
}

/**
 * Bis zum letzten fertigen Satz oder Absatz; der angefangene Rest wartet auf mehr Text. Ein einfacher Zeilenumbruch
 * zählt nicht: Er kann mitten im Satz oder in einer Liste stehen, die erst vollständig zusammengefasst wird.
 */
export function bisSatzende(roh: string): string {
  let ende = -1;
  for (const m of roh.matchAll(/[.!?]["“”»)\]]*(?=\s)|\n\s*\n/g)) ende = (m.index ?? 0) + m[0].length;
  return ende < 0 ? '' : roh.slice(0, ende);
}

export interface Aufbereitet {
  text: string;
  /** Entfernte Sätze, nur für den Hinweis unter der Antwort. */
  entfernt: string[];
}

/**
 * Humanizer und Quellenprüfung. `fertig: false` für den Zwischenstand während des Schreibens: Dann zählen nur
 * fertige Sätze. Die Prüfung läuft je Absatz mit denselben Belegen, also Satz für Satz wie über die ganze Antwort.
 */
export function aufbereiten(roh: string, belege: readonly string[], optionen: PruefOptionen & { quellen: number; fertig: boolean }): Aufbereitet {
  const text = menschlich(optionen.fertig ? roh : bisSatzende(roh), optionen.quellen);
  const behalten: string[] = [];
  const entfernt: string[] = [];
  for (const absatz of text.split('\n\n')) {
    const p = pruefen(absatz, belege, { wortlaut: optionen.wortlaut });
    if (p.text) behalten.push(p.text);
    entfernt.push(...p.entfernt);
  }
  return { text: behalten.join('\n\n'), entfernt };
}
