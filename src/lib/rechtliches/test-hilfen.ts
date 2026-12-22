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

type Stellen = ReadonlyArray<readonly [vorher: string, jetzt: string]>;

/** Ersetzt jede Stelle; jede muss genau einmal im erfassten Stand stehen. */
function mitStellen(erfasst: string, stellen: Stellen): string {
  return stellen.reduce((text, [vorher, jetzt]) => {
    if (text.split(vorher).length !== 2) throw new Error(`Nicht genau einmal im erfassten Stand: ${vorher}`);
    return text.replace(vorher, jetzt);
  }, erfasst);
}

/** REQ-57: die zwei Stellen der Verarbeitungsliste, die Schritte und Abbrüche jetzt nennen (Entwurf, R10): vorher, jetzt. */
const STATISTIK_STELLEN: Stellen = [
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
  return mitStellen(erfasst, STATISTIK_STELLEN);
}

const DHL_STELLE = ['bei Versand das Versandunternehmen (', 'bei Versand DHL als Versandunternehmen ('] as const;
const SCHLIESSPLAN = 'bei Schließanlagen Ihr Schließplan als PDF';

/** Vorab erfasste Datenschutzerklärung (HTML) mit den Änderungen vom 22.12.2026: DHL, Schließplan und Fassung (E-10, E-11). */
export function mitDhlUndSchliessplan(erfasst: string): string {
  return mitStellen(erfasst, [DHL_STELLE, ['; Zustellstatus', `; ${SCHLIESSPLAN}; Zustellstatus`], ['Fassung 2, Stand 25.10.2026', 'Fassung 3, Stand 22.12.2026']]);
}

/** Dasselbe für die vorab erfasste Verarbeitungsliste. */
export function listeMitDhlUndSchliessplan<T>(erfasst: T): T {
  return JSON.parse(mitStellen(JSON.stringify(erfasst), [DHL_STELLE, ['"Zustellstatus"', `"${SCHLIESSPLAN}","Zustellstatus"`]])) as T;
}
