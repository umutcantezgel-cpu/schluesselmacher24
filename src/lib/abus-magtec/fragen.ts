import { formatCents } from '@/lib/format';
import { abPreisCents, fuerModell, masseBereich, preiseBestaetigt } from '@/lib/zylindersystem/kern';

import type { AbusMagtecDaten } from './typen';

/*
 * Häufige Fragen und Eckdaten der Seite /abus-magtec, eine Fassung für die Seite und den KI-Berater (R1, A-141).
 * Jede Zahl kommt aus den Daten (`getAbusMagtec`); die Preise stehen so, wie die Seite sie zeigt.
 */

/** Überschrift der Seite ohne gepflegten Text, dieselbe für den KI-Berater. */
export const MAGTEC_TITEL = 'ABUS Magtec 1500 und 2500: Einzelschließung oder Sperrschließung';

/** Eckdaten im Kopf der Seite. */
export function magtecFakten(daten: AbusMagtecDaten): { label: string; value: string }[] {
  const r = daten.regeln;
  const alleMasse = daten.ausfuehrungen.filter((a) => a.innenMm).flatMap((a) => [...a.aussenMm, ...(a.innenMm ?? [])]);
  const abPreis = Math.min(...daten.modelle.flatMap((m) => daten.ausfuehrungen.map((a) => abPreisCents(fuerModell(daten, m.id), a))));
  return [
    { label: 'Modelle', value: daten.modelle.map((m) => m.name.replace('ABUS ', '')).join(' und ') },
    { label: 'Maße je Seite', value: masseBereich(alleMasse) },
    { label: 'Schlüssel', value: `${r.schluesselInklusive} je Zylinder enthalten` },
    { label: 'Zylinder', value: `ab ${formatCents(abPreis)}` },
  ];
}

/**
 * Preis zusätzlicher Schlüssel jetzt und bei einer späteren Nachbestellung (REQ-28): auf der Seite und am Feld
 * „Zusätzliche Schlüssel“ im Konfigurator. Die Beträge sind die gültigen Preise, keine Spanne (R9).
 */
export function nachbestellHinweis(daten: Pick<AbusMagtecDaten, 'nachbestellungSchluesselCents'> & { regeln: Pick<AbusMagtecDaten['regeln'], 'schluesselCents'> }): string {
  return (
    `Erstauslieferung: aktuell ${formatCents(daten.regeln.schluesselCents)} je Schlüssel, wenn Sie ihn gleich mitbestellen. `
    + 'Bei Nachbestellungen (ab dem 6. Monat) gelten höhere Preise. Das ist branchenüblich, je älter eine Anlage ist. '
    + `Zurzeit kostet ein nachbestellter Einzelschlüssel ${formatCents(daten.nachbestellungSchluesselCents)}. `
    + 'Nachbestellungen bearbeiten wir nur nach Prüfung Ihrer Berechtigung.'
  );
}

/** Fragen nur mit Aussagen aus dem Briefing, dem Meeting vom 21.12.2026 und der Vorgabe vom 30.12.2026. */
export function magtecFragen(daten: AbusMagtecDaten): { question: string; answer: string }[] {
  const r = daten.regeln;
  return [
    {
      question: 'Was unterscheidet Magtec 1500 und Magtec 2500?',
      answer:
        `${daten.modelle.map((m) => `${m.name}: ${m.technik}, Doppelzylinder 30/30 mm ${formatCents(m.regeln.doppelzylinderCents)}`).join('. ')}. `
        + 'Maße, Aufpreise und enthaltene Schlüssel sind bei beiden gleich.',
    },
    {
      question: 'Was unterscheidet Einzelschließung und Sperrschließung?',
      answer:
        'Bei der Einzelschließung hat jeder Zylinder seine eigene Schließung: Die Bürotür öffnet nicht mit dem '
        + 'Kellerschlüssel. In der Sperrschließung schließen alle Zylinder mit demselben Schlüssel, etwa Haustür, Garage '
        + 'und Nebentür. Türen, die getrennt bleiben sollen, bestellen Sie als eigene Zusammenstellung.',
    },
    {
      question: 'Wie viele Schlüssel sind dabei?',
      answer:
        `${daten.hinweise.schluessel} Jeder weitere Schlüssel kostet ${formatCents(r.schluesselCents)}, wenn Sie ihn gleich `
        + 'mitbestellen. Zwei Doppelzylinder in einer Sperrschließung bringen so sechs gleiche Schlüssel mit.',
    },
    { question: 'Was kostet ein Schlüssel, den ich später nachbestelle?', answer: nachbestellHinweis(daten) },
    {
      question: 'Ab welcher Länge kostet ein Zylinder mehr?',
      answer: `${daten.hinweise.verlaengerung} Je 5 mm kostet ${formatCents(r.verlaengerungJeStufeUndSeiteCents)}.`,
    },
    {
      question: 'Was kostet die Not- und Gefahrenfunktion?',
      answer: `${daten.hinweise.gefahrenfunktion} Der Aufpreis beträgt ${formatCents(r.gefahrenfunktionAufpreisCents)}.`,
    },
    {
      question: 'Was kostet die Freilaufkupplung?',
      answer: `${daten.hinweise.freilauf} Der Aufpreis beträgt ${formatCents(r.freilaufAufpreisCents ?? 0)}.`,
    },
    {
      question: 'Kann ein Vorhängeschloss mit demselben Schlüssel schließen?',
      answer:
        `Ja, in der Sperrschließung: ${daten.schloesser.map((s) => `${s.titel} (${s.modelle.length === daten.modelle.length ? 'beide Modelle' : daten.modelle.filter((m) => s.modelle.includes(m.id)).map((m) => m.name).join(', ')})`).join(' und ')}. `
        + 'Den Preis nennen wir im Angebot.',
    },
    { question: 'Welches Maß gilt beim Knaufzylinder?', answer: daten.hinweise.knauf },
    { question: 'Welches Maß gilt beim Halbzylinder?', answer: daten.hinweise.halb },
    { question: 'Was passiert, wenn ich falsch gemessen habe?', answer: daten.hinweise.umbau },
    { question: 'Gibt es andere Maße?', answer: daten.hinweise.sondermasse },
    {
      question: 'Bekomme ich eine Sicherungskarte?',
      answer:
        `${daten.lieferumfang} ${daten.hinweise.nachbestellung} Ein Einzelschlüssel bei späterer berechtigter `
        + `Nachbestellung kostet ${formatCents(daten.nachbestellungSchluesselCents)}.`,
    },
    { question: 'Ist ABUS Magtec eine elektronische Schließanlage?', answer: daten.abgrenzung },
    ...(preiseBestaetigt(daten)
      ? []
      : [
          {
            question: 'Warum kann ich noch nicht direkt bestellen?',
            answer:
              'Die Preise sind noch in Abstimmung. Bis dahin schicken Sie Ihre Zusammenstellung über die beiden Wege '
              + 'als kostenlose Anfrage und bekommen ein Angebot.',
          },
        ]),
  ];
}
