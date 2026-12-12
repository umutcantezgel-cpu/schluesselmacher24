/*
 * Umland und Entfernungen eines Hubs aus dem amtlichen Ortsstamm (content/orte, Destatis und GeoNames). Luftlinie
 * zwischen Gemeindemittelpunkten beziehungsweise dem Mittelpunkt der Postleitzahl der Werkstatt, keine Fahrstrecke und
 * keine Fahrzeit (die wären nicht belegt). Reine Funktionen, nur relative Importe.
 */

import { grosskreisKm, type Koordinate } from '../orte/entfernung';
import type { OrtsstammIndex } from '../orte/index-stamm';
import type { Gemeinde } from '../orte/typen';

import type { UmlandKreis, UmlandOrt } from './typen';

/** Koordinate einer Gemeinde aus dem Stamm, null ohne Mittelpunkt. */
export function gemeindeKoordinate(gemeinde: Pick<Gemeinde, 'breite' | 'laenge'> | undefined): Koordinate | null {
  return gemeinde && gemeinde.breite !== null && gemeinde.laenge !== null ? { breite: gemeinde.breite, laenge: gemeinde.laenge } : null;
}

/** Luftlinie in ganzen Kilometern, null wenn ein Punkt fehlt. */
export function luftlinieKm(a: Koordinate | null, b: Koordinate | null): number | null {
  return a && b ? Math.round(grosskreisKm(a, b)) : null;
}

/** Mittelpunkt der Postleitzahl der Werkstatt (Anschrift aus den Einstellungen), null wenn unbekannt. */
export function werkstattKoordinate(stamm: Pick<OrtsstammIndex, 'postleitzahl'>, plz: string | null | undefined): Koordinate | null {
  const eintrag = stamm.postleitzahl(plz ?? '');
  return eintrag && eintrag.breite !== null && eintrag.laenge !== null ? { breite: eintrag.breite, laenge: eintrag.laenge } : null;
}

const KREIS_BEZEICHNUNG: Readonly<Record<string, string>> = {
  'kreisfreie-stadt': 'Kreisfreie Stadt',
  stadtkreis: 'Stadtkreis',
  kreis: 'Kreis',
  landkreis: 'Landkreis',
  regionalverband: 'Regionalverband',
};

/**
 * Orte im Umland: Gemeinden ab `mindestEinwohner` Einwohnern im Umkreis von `radiusKm` um den Mittelpunkt der Stadt,
 * ohne die Stadt selbst, nach Kreis gruppiert. Gruppen nach der nächsten Entfernung, Orte darin nach Entfernung.
 * Daraus entsteht nie eine Seite und kein Link (R2, R6); der Hub zeigt sie als Abschnitt mit Zuständigkeiten.
 */
export function umlandBerechnen(
  stamm: Pick<OrtsstammIndex, 'gemeinden' | 'kreis'>,
  zentrum: Gemeinde,
  werkstatt: Koordinate | null,
  radiusKm: number,
  mindestEinwohner: number,
): UmlandKreis[] {
  const mitte = gemeindeKoordinate(zentrum);
  if (!mitte) return [];
  const orte: Array<UmlandOrt & { kreis: string }> = [];
  for (const gemeinde of stamm.gemeinden) {
    const punkt = gemeindeKoordinate(gemeinde);
    if (gemeinde.schluessel === zentrum.schluessel || !punkt || (gemeinde.einwohner ?? 0) < mindestEinwohner) continue;
    const km = grosskreisKm(mitte, punkt);
    if (km > radiusKm) continue;
    orte.push({
      schluessel: gemeinde.schluessel,
      name: gemeinde.name,
      einwohner: gemeinde.einwohner ?? 0,
      kmZurStadt: Math.round(km),
      kmZurWerkstatt: luftlinieKm(werkstatt, punkt),
      breite: punkt.breite,
      laenge: punkt.laenge,
      kreis: gemeinde.kreis,
    });
  }
  orte.sort((a, b) => a.kmZurStadt - b.kmZurStadt || a.name.localeCompare(b.name, 'de'));

  const gruppen = new Map<string, UmlandKreis>();
  for (const { kreis: schluessel, ...ort } of orte) {
    let gruppe = gruppen.get(schluessel);
    if (!gruppe) {
      const kreis = stamm.kreis(schluessel);
      const kreisfrei = kreis?.art === 'kreisfreie-stadt' || kreis?.art === 'stadtkreis';
      gruppe = {
        schluessel,
        name: (kreis?.name ?? ort.name).split(',')[0].trim(),
        bezeichnung: KREIS_BEZEICHNUNG[kreis?.art ?? ''] ?? 'Kreis',
        kreisfrei,
        orte: [],
      };
      gruppen.set(schluessel, gruppe);
    }
    gruppe.orte.push(ort);
  }
  return [...gruppen.values()];
}

/** Spanne der Luftlinien zur Werkstatt in einer Gruppe, etwa „122 bis 139 km“; null ohne Werte. */
export function werkstattSpanne(orte: readonly Pick<UmlandOrt, 'kmZurWerkstatt'>[]): string | null {
  const werte = orte.map((o) => o.kmZurWerkstatt).filter((km): km is number => km !== null);
  if (werte.length === 0) return null;
  const min = Math.min(...werte);
  const max = Math.max(...werte);
  return min === max ? `${min} km` : `${min} bis ${max} km`;
}
