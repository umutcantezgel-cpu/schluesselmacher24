/*
 * Verzeichnis der Großstadt-Hubs. Ein Hub wirkt nur, wenn es eine gepflegte, veröffentlichte Ortsseite mit gleicher
 * Adresse und gleichem Gemeindeschlüssel gibt (content/cities.json beziehungsweise Sammlung Einsatzgebiete). Neue Städte
 * kommen nur nach bestandener Prüfung (pruefung.test.ts) und Freigabe einer Welle hinzu (Auftrag „Lokal“).
 */

import type { StadtHub } from '../typen';

import { BERLIN } from './berlin';
import { BONN } from './bonn';
import { DORTMUND } from './dortmund';
import { DRESDEN } from './dresden';
import { NUERNBERG } from './nuernberg';
import { DUESSELDORF } from './duesseldorf';
import { ESSEN } from './essen';
import { FRANKFURT_AM_MAIN } from './frankfurt-am-main';
import { HAMBURG } from './hamburg';
import { KOELN } from './koeln';
import { LEIPZIG } from './leipzig';
import { MAINZ } from './mainz';
import { MUENCHEN } from './muenchen';
import { STUTTGART } from './stuttgart';
import { WIESBADEN } from './wiesbaden';

export const STADT_HUBS: readonly StadtHub[] = [
  KOELN,
  DUESSELDORF,
  BONN,
  FRANKFURT_AM_MAIN,
  MAINZ,
  WIESBADEN,
  BERLIN,
  HAMBURG,
  MUENCHEN,
  STUTTGART,
  DORTMUND,
  DRESDEN,
  NUERNBERG,
  LEIPZIG,
  ESSEN,
];

/** Hub zur Adresse einer Ortsseite, sonst null. */
export function stadtHub(slug: string): StadtHub | null {
  return STADT_HUBS.find((hub) => hub.slug === slug) ?? null;
}

/** Platzhalter im Hub-Text, den die Seite aus den Einstellungen füllt. */
export const WERKSTATT_PLATZHALTER = '{werkstatt}';

/**
 * Setzt den Ort der Werkstatt aus den Einstellungen ein. Ohne bekannten Ort bleibt der Satz lesbar
 * („aus unserer Werkstatt“ statt „aus {werkstatt}“).
 */
export function einsetzen(text: string, werkstattOrt: string | null | undefined): string {
  const ort = werkstattOrt?.trim();
  if (ort) return text.split(WERKSTATT_PLATZHALTER).join(ort);
  return text
    .split(`in unserer Werkstatt in ${WERKSTATT_PLATZHALTER}`).join('in unserer Werkstatt')
    .split(`aus unserer Werkstatt in ${WERKSTATT_PLATZHALTER}`).join('aus unserer Werkstatt')
    .split(`aus ${WERKSTATT_PLATZHALTER}`).join('aus unserer Werkstatt')
    .split(WERKSTATT_PLATZHALTER).join('unserer Werkstatt');
}
