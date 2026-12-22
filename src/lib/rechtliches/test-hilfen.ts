import { readFileSync } from 'node:fs';
import path from 'node:path';

import { defaults } from '@/lib/data/defaults';
import type { Settings } from '@/lib/types';

/** Die echten Firmendaten aus `content/settings.json` (wie im Notbetrieb ohne Datenbank). */
export function echteEinstellungen(): Settings {
  const datei = path.resolve(__dirname, '../../../content/settings.json');
  return JSON.parse(readFileSync(datei, 'utf8')) as Settings;
}

/** Erfundener zweiter Standort für Tests: eine Werkstatt abseits des Firmensitzes. */
export const ZWEITER_STANDORT = { label: 'Werkstatt und Abholung', street: 'Werkstattweg 7', postalCode: '35576', city: 'Wetzlar' } as const;

/**
 * Die echten Firmendaten mit erfundenem zweitem Standort. Seit der Arbeitsanweisung vom 11.11.2026 liegen
 * Sitz und Werkstatt an einer Anschrift; der Zweig „Werkstatt abseits des Sitzes“ bleibt damit geprüft.
 */
export function einstellungenMitWerkstatt(): Settings {
  const settings = echteEinstellungen();
  return { ...settings, company: { ...settings.company, location: { ...ZWEITER_STANDORT } } };
}

/** Einstellungen mit Platzhalter-Firmendaten (Rückfall ohne gepflegte Daten). */
export function platzhalterEinstellungen(): Settings {
  return defaults.settings();
}

/** REQ-57: die zwei Stellen der Verarbeitungsliste, die Schritte und Abbrüche jetzt nennen (Entwurf, R10): vorher, jetzt. */
const STATISTIK_STELLEN: ReadonlyArray<readonly [string, string]> = [
  [
    'Herkunft der Besuche und abgeschlossene Abläufe wie',
    'Herkunft der Besuche, angezeigte Schritte in Formularen und Konfiguratoren sowie abgeschlossene und abgebrochene Abläufe wie',
  ],
  [
    'Partneranmeldung, Projektanfrage',
    'Partneranmeldung und Projektanfrage, bei manchen dieser Ereignisse mit dem Bereich (etwa Autoschlüssel oder '
      + 'Schließanlagen), sowie angezeigte Schritte und Abbrüche in Formularen und Konfiguratoren',
  ],
];

/** Vorab erfasster Stand mit genau diesen zwei Änderungen; alles andere vergleichen die Tests weiter Zeichen für Zeichen. */
export function mitSchrittenUndAbbruechen(erfasst: string): string {
  return STATISTIK_STELLEN.reduce((text, [vorher, jetzt]) => {
    if (text.split(vorher).length !== 2) throw new Error(`Nicht genau einmal im erfassten Stand: ${vorher}`);
    return text.replace(vorher, jetzt);
  }, erfasst);
}
