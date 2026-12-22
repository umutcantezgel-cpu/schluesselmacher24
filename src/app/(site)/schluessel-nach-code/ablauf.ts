import type { Rubrik, RubrikSchritt } from '@/lib/types';

/**
 * Schritte der Code-Anfrage, solange nichts direkt bestellbar ist: kein „bezahlen“, keine Fertigung,
 * kein Versand (R4). Der erste Schritt „Code finden“ kommt aus den Rubrikdaten; der zweite nennt den
 * Berechtigungsnachweis wie der Leerzustand (R13).
 */
export function anfrageAblauf(rubrik: Rubrik): RubrikSchritt[] {
  const finden = rubrik.ablauf.find((schritt) => schritt.titel === 'Code finden') ?? {
    titel: 'Code finden',
    text: 'Die Nummer steht auf dem Schlüssel oder am Schloss.',
    icon: 'schluessel-nach-code',
  };
  return [
    finden,
    {
      titel: 'Code anfragen',
      text: 'Sie nennen uns den Hersteller, den Code und die Stückzahl, dazu das System, wenn Sie es kennen. Sie bestätigen, dass Sie den Schlüssel nachmachen lassen dürfen.',
      icon: 'dokument',
    },
    {
      titel: 'Angebot oder Rückfrage',
      text: 'Wir prüfen Ihren Code. Mit unserem Angebot entscheiden Sie, ob Sie bestellen.',
      icon: 'pruefung',
    },
  ];
}
