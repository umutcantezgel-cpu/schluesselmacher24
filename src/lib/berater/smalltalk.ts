import { woerter } from './suche';

/* ==========================================================================
   Berater (A-179): Begrüßung, Dank, Befinden, Abschied und die Frage, wer antwortet.

   Darauf antwortet der Berater immer, mit und ohne KI, freundlich und mit eigenem Ton, aber ohne Sprachmodell:
   Kleine Modelle verlieren sich bei „Hallo“ oder „Bist du ein Mensch?“ leicht im Wissen über den Betrieb
   (Prüfstand A-179), und die Frage nach Mensch oder Maschine verdient eine verlässliche Antwort (R7).
   Gilt nur, wenn die Nachricht sonst nichts Inhaltliches enthält: „Hallo, mein Schlüssel klemmt“ ist eine Frage.
   Die Texte nennen keine Preise, Zeiten oder Zusagen. Wer eine fremde Tür öffnen will, bekommt ebenso fest eine
   freundliche Absage mit dem Hinweis auf den Berechtigungsnachweis (Grundanweisung, R13), auch mitten in einer Frage.
   ========================================================================== */

export type SmalltalkArt = 'grenze' | 'ki' | 'befinden' | 'dank' | 'abschied' | 'gruss';

/** Öffnen und fremd zusammen; „Schutz vor Einbrechern“ oder „Mein Schloss knackt“ fallen bewusst nicht darunter.
    `\b` kennt keine Umlaute, daher die Grenze über `\p{L}`. */
const OEFFNEN = /(?<!\p{L})(?:öffne\w*|aufmach\w*|aufbekomm\w*|aufkrieg\w*|aufbrech\w*|aufschließ\w*|aufsperr\w*|knacke\w*|reinkomm\w*)/iu;
const FREMD = /\b(?:nachbar\w*|fremd\w*|ex-?freund\w*|meine[rsn]? ex)\b/iu;
const GRENZE =
  'Beim Öffnen fremder Türen und Schlösser helfe ich nicht, auch nicht mit einer Anleitung. Auch wir öffnen etwa ein Fahrzeug nur, wenn nachgewiesen ist, dass man darüber verfügen darf. Sind Sie selbst ausgesperrt, schreiben Sie uns gern über die Kontaktseite.';

interface Muster {
  art: SmalltalkArt;
  wendung: RegExp;
}

/** Reihenfolge zählt: „Hallo, wie geht's?“ ist eine Frage nach dem Befinden, „Danke, tschüss“ ein Abschied. */
const MUSTER: readonly Muster[] = [
  {
    art: 'ki',
    wendung:
      /\b(?:bist du|sind sie)\s+(?:ein(?:e)?\s+)?(?:echte[rn]?\s+)?(?:mensch|person|ki|bot|roboter|maschine|computer|programm|echt)\b|\bwer bist du\b|\bwer sind sie\b|\bmit wem (?:spreche|schreibe|rede) ich\b/giu,
  },
  { art: 'befinden', wendung: /\bwie geht(?:['’]?s| es)(?: (?:dir|ihnen|euch))?(?: heute)?\b|\balles (?:gut|klar) bei (?:dir|ihnen)\b/giu },
  { art: 'abschied', wendung: /\b(?:tschüss|tschüs|tschau|ciao|auf wiedersehen|bis bald|bis dann|schönen (?:tag|abend|feierabend|sonntag) noch)\b/giu },
  {
    art: 'dank',
    wendung: /\b(?:vielen dank|danke(?:schön| sehr| dir| ihnen| euch)?|merci|super|top|klasse|perfekt|prima|toll)\b|\b(?:du warst|sie waren) (?:super|toll|klasse|top)\b/giu,
  },
  { art: 'gruss', wendung: /\b(?:hallo|hallöchen|hi|hey|moin(?: moin)?|servus|grüß gott|guten (?:morgen|tag|abend))\b/giu },
];

/** Wörter, die neben einer Wendung nichts Inhaltliches tragen („Hallo zusammen“, „Danke schön nochmal“). */
const RAHMEN = new Set(woerter('zusammen nochmal nochmals erstmal liebe herzlich freundlich ganz echt wirklich heute euch ihr'));

const ANTWORTEN: Record<SmalltalkArt, readonly string[]> = {
  gruss: [
    'Guten Tag, schön, dass Sie vorbeischauen! Wobei kann ich Ihnen helfen, ob Autoschlüssel, Zylinder oder Schlüssel nach Code?',
    'Hallo und herzlich willkommen! Erzählen Sie mir einfach, worum es geht, ich helfe Ihnen gern weiter.',
  ],
  befinden: [
    'Danke der Nachfrage, mir geht es bestens, ich bin sozusagen frisch geölt. Und wie kann ich Ihnen helfen?',
    'Sehr gut, danke! Bei mir klemmt heute nichts. Was kann ich für Sie tun?',
  ],
  dank: ['Sehr gern! Wenn noch etwas offen ist, fragen Sie einfach.', 'Das freut mich! Melden Sie sich gern wieder, wenn etwas klemmt.'],
  abschied: ['Gern geschehen und alles Gute! Wenn wieder etwas klemmt, bin ich hier.', 'Auf Wiedersehen und einen schönen Tag noch!'],
  ki: [],
  grenze: [GRENZE],
};

function kiAntwort(mitKi: boolean): string {
  return mitKi
    ? 'Ich bin kein Mensch, sondern der digitale Berater von SCHLÜSSELMACHER24: eine KI, die hier in Ihrem Browser rechnet. Für alles, was ein Mensch klären muss, ist unser Team gern für Sie da.'
    : 'Ich bin kein Mensch, sondern der digitale Berater von SCHLÜSSELMACHER24, ein Programm, das Antworten aus unseren Seiten heraussucht. Für alles, was ein Mensch klären muss, ist unser Team gern für Sie da.';
}

/**
 * Antwort auf reinen Smalltalk oder `null`, wenn die Nachricht etwas Inhaltliches enthält. `mitKi` sagt, ob gerade
 * ein Sprachmodell mitrechnet; davon hängt nur die Antwort auf die Frage nach Mensch oder Maschine ab.
 */
export function smalltalk(nachricht: string, mitKi = false): { art: SmalltalkArt; antwort: string } | null {
  let rest = nachricht.toLocaleLowerCase('de-DE');
  if (OEFFNEN.test(rest) && FREMD.test(rest)) return { art: 'grenze', antwort: GRENZE };
  let art: SmalltalkArt | null = null;
  for (const m of MUSTER) {
    const ohne = rest.replace(m.wendung, ' ');
    if (ohne !== rest) {
      art ??= m.art;
      rest = ohne;
    }
  }
  if (!art) return null;
  if (woerter(rest).some((w) => !RAHMEN.has(w))) return null;
  if (art === 'ki') return { art, antwort: kiAntwort(mitKi) };
  const auswahl = ANTWORTEN[art];
  // Fest je Nachricht, damit dieselbe Eingabe dieselbe Antwort bekommt, und doch nicht immer derselbe Satz.
  return { art, antwort: auswahl[nachricht.length % auswahl.length] };
}
