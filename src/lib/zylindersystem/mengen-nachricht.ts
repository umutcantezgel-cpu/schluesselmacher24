import { formatMillimeter } from '@/lib/format';

import { ausfuehrungsName } from './kern';
import { ausfuehrungVon } from './masse';
import type { SystemZylinder, ZylinderSystemDaten } from './typen';

/** Zeilen je Nachricht: Längere Texte schneiden manche Mailprogramme im Link ab. */
export const NACHRICHT_ZEILEN = 8;

/**
 * Auswahl des Konfigurators für die Nachricht nach dem Dialog „Mehr als 20 Stück?“ (Wettbewerbs-Check, Prinzip 5):
 * je Zeile Stückzahl, Bauform und Maße, Gleiches zusammengefasst. Türnamen, Preise und persönliche Angaben bleiben
 * weg; der Kunde sieht den Text vor dem Senden und kann ihn ändern.
 */
export function auswahlZeilen(daten: Pick<ZylinderSystemDaten, 'ausfuehrungen'>, zylinder: SystemZylinder[]): string[] {
  const mengen = new Map<string, number>();
  for (const z of zylinder) {
    const a = ausfuehrungVon(daten, z.ausfuehrung);
    if (!a) continue;
    const seite = (name: string, mm: number) => `${name} ${mm ? formatMillimeter(mm) : 'noch offen'}`;
    const masse = z.innenMm === undefined ? seite('Schlüsselseite', z.aussenMm) : `${seite('außen', z.aussenMm)}, ${seite('innen', z.innenMm)}`;
    const zeile = `${ausfuehrungsName(a)}, ${masse}`;
    mengen.set(zeile, (mengen.get(zeile) ?? 0) + z.menge);
  }
  const zeilen = [...mengen].map(([zeile, menge]) => `${menge} × ${zeile}`);
  if (zeilen.length <= NACHRICHT_ZEILEN) return zeilen;
  const rest = [...mengen.values()].slice(NACHRICHT_ZEILEN).reduce((summe, menge) => summe + menge, 0);
  return [...zeilen.slice(0, NACHRICHT_ZEILEN), `dazu ${rest} weitere Zylinder mit anderen Maßen`];
}
