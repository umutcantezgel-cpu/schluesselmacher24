/*
 * Verzeichnis der Großstadt-Hubs. Ein Hub wirkt nur, wenn es eine gepflegte, veröffentlichte Ortsseite mit gleicher
 * Adresse und gleichem Gemeindeschlüssel gibt (content/cities.json beziehungsweise Sammlung Einsatzgebiete). Neue Städte
 * kommen nur nach bestandener Prüfung (pruefung.test.ts) und Freigabe einer Welle hinzu (Auftrag „Lokal“).
 */

import type { StadtHub } from '../typen';

import { KOELN } from './koeln';

export const STADT_HUBS: readonly StadtHub[] = [KOELN];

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
