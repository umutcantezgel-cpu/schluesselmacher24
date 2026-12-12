import {
  agbAbschnitte,
  ausschlussSonderanfertigung,
  erloeschenDienstleistung,
  widerrufsbelehrung,
  type RechtsAbschnitt,
} from '@/lib/rechtliches/texte';
import { verarbeitungen, type Verarbeitung } from '@/lib/rechtliches/verarbeitungen';
import { onlineZahlarten } from '@/lib/rechtliches/zahlarten';
import type { Settings } from '@/lib/types';

/*
 * Rechtsauszüge für den Kundenservice (D-04): wortgleich aus denselben Funktionen, aus denen die Rechtsseiten
 * entstehen. Hat der Inhaber im Backend eine eigene Fassung hinterlegt, ersetzt sie dort den eingebauten
 * Entwurf; dann zitiert der Kundenservice nichts, sondern verweist nur (Rückgabe `null`).
 */

/** Abschnitte der AGB, die der Kundenservice zitieren darf (Kennungen aus `agbAbschnitte`). */
export type AgbAbschnittId =
  | 'vertragsschluss-shop'
  | 'vertragsschluss-termin'
  | 'anfragen'
  | 'preise'
  | 'zahlung'
  | 'anzahlung'
  | 'lieferung'
  | 'anfertigung'
  | 'berechtigung'
  | 'maengel'
  | 'widerruf'
  | 'datenschutz';

type RechtsEinstellungen = Pick<Settings, 'company' | 'shipping' | 'booking' | 'legalTexts'>;

/** Gelten die eingebauten AGB, also keine eigene Fassung im Backend? */
export function eingebauteAgb(settings: Pick<Settings, 'legalTexts'>): boolean {
  return !settings.legalTexts?.terms;
}

/** Gilt die eingebaute Widerrufsbelehrung? */
export function eingebauterWiderruf(settings: Pick<Settings, 'legalTexts'>): boolean {
  return !settings.legalTexts?.withdrawal;
}

/**
 * Die genannten AGB-Abschnitte in der Reihenfolge der Kennungen, wortgleich wie auf /rechtliches/agb.
 * `null`, wenn eine eigene Fassung im Backend die eingebaute ersetzt.
 */
export function agbAuszug(settings: RechtsEinstellungen, kennungen: readonly AgbAbschnittId[]): RechtsAbschnitt[] | null {
  if (!eingebauteAgb(settings)) return null;
  const alle = agbAbschnitte({ settings, zahlarten: onlineZahlarten() });
  return kennungen.map((kennung) => {
    const abschnitt = alle.find((a) => a.id === kennung);
    if (!abschnitt) throw new Error(`AGB-Abschnitt fehlt: ${kennung}`);
    return abschnitt;
  });
}

/**
 * Ausschluss bei Anfertigungen und vorzeitiges Erlöschen bei Dienstleistungen, wortgleich wie auf
 * /rechtliches/widerruf (Abschnitte 3 und 4). `null` bei eigener Fassung im Backend.
 */
export function widerrufAusnahmen(settings: Pick<Settings, 'legalTexts'>): RechtsAbschnitt[] | null {
  if (!eingebauterWiderruf(settings)) return null;
  return [ausschlussSonderanfertigung(), erloeschenDienstleistung()];
}

/** „Folgen des Widerrufs“ für Käufe im Shop, wortgleich aus der Belehrung; `null` bei eigener Fassung. */
export function widerrufFolgenWaren(settings: Pick<Settings, 'legalTexts' | 'company'>): RechtsAbschnitt | null {
  if (!eingebauterWiderruf(settings)) return null;
  const folgen = widerrufsbelehrung('waren', settings.company).find((a) => a.id.startsWith('folgen-'));
  if (!folgen) throw new Error('Abschnitt „Folgen des Widerrufs“ fehlt in der Belehrung für Waren.');
  return folgen;
}

/** Gilt die eingebaute Datenschutzerklärung? */
export function eingebauterDatenschutz(settings: Pick<Settings, 'legalTexts'>): boolean {
  return !settings.legalTexts?.privacy;
}

/** Verarbeitungen, die der Kundenservice zitieren darf (Kennungen aus `verarbeitungen`). */
export type VerarbeitungId = 'vorgaenge' | 'dateien';

/**
 * Die genannten Einträge der Datenschutzerklärung, wortgleich wie auf /rechtliches/datenschutz (Abschnitt 2).
 * `null`, wenn eine eigene Fassung im Backend die eingebaute ersetzt.
 */
export function datenschutzAuszug(
  settings: Pick<Settings, 'legalTexts' | 'retentionDays'>,
  kennungen: readonly VerarbeitungId[],
): Verarbeitung[] | null {
  if (!eingebauterDatenschutz(settings)) return null;
  const alle = verarbeitungen(settings);
  return kennungen.map((kennung) => {
    const eintrag = alle.find((e) => e.id === kennung);
    if (!eintrag) throw new Error(`Verarbeitung fehlt: ${kennung}`);
    return eintrag;
  });
}
