import 'server-only';

import { partnerwegAktiv } from '@/lib/auftragsweg';
import { getRubriken } from '@/lib/data';
import { ortsstamm } from '@/lib/orte/stamm';
import { werkstattAnschrift } from '@/lib/orte/ortsseiten';
import type { Koordinate } from '@/lib/orte/entfernung';
import type { CityPage, CompanyLocation, Rubrik, Settings, ShippingOption } from '@/lib/types';

import {
  ABLAUF_RUBRIKEN,
  hubWege,
  vorOrtWege,
  VERSAND_RUBRIKEN,
  VOR_ORT_RUBRIK,
  WERKSTATT_RUBRIKEN,
  type HubWeg,
  type VorOrtWeg,
} from './leistungsgebiet';
import type { StadtHub, UmlandKreis } from './typen';
import { gemeindeKoordinate, luftlinieKm, umlandBerechnen, werkstattKoordinate } from './umland';

/*
 * Daten eines Großstadt-Hubs auf dem Server: Wege aus dem Rubriken-Modell, Vor-Ort-Wege aus den Auftragswegen,
 * Werkstatt aus den Einstellungen, Entfernung und Umland aus dem Ortsstamm. Nichts davon steht im Hub-Text selbst.
 */

export interface HubDaten {
  hub: StadtHub;
  werkstatt: CompanyLocation | undefined;
  /** Bundesweite Wege (Versand, Einsenden, Anfrage, Beratung). */
  versandWege: HubWeg[];
  /** Wege mit Termin in der Werkstatt (Anreise). */
  werkstattWege: HubWeg[];
  /** Weg vor Ort, nur wenn die Auftragswege einen ausweisen. */
  vorOrtWeg: HubWeg | null;
  vorOrt: VorOrtWeg[];
  /** Live-Rubriken, deren Ablauf der Abschnitt „Versand“ zeigt. */
  ablaeufe: Rubrik[];
  /** Versandarten aus den Einstellungen (Bezeichnung und Beschreibung; Preise zeigt die Kasse). */
  versandarten: Pick<ShippingOption, 'id' | 'label' | 'description'>[];
  /** Luftlinie Werkstatt zum Mittelpunkt der Stadt in km, null ohne Koordinaten. */
  entfernungKm: number | null;
  stadtKoordinate: Koordinate | null;
  werkstattKoordinate: Koordinate | null;
  umland: UmlandKreis[];
  /** Postleitzahlen der Stadt aus dem Stamm (Anzahl, erste und letzte). */
  postleitzahlen: { anzahl: number; erste: string | null; letzte: string | null };
}

/** Lädt alles, was die Hub-Seite über den Hub-Text hinaus braucht. Ohne lesbaren Stamm bleiben Entfernung und Umland leer. */
export async function hubDatenLaden(hub: StadtHub, city: CityPage, settings: Settings): Promise<HubDaten> {
  const [rubriken, stamm] = await Promise.all([getRubriken(), ortsstamm().catch(() => null)]);
  const werkstatt = werkstattAnschrift(settings.company);
  const vorOrt = vorOrtWege(city, settings.booking.ownArea, partnerwegAktiv());

  const gemeinde = stamm?.gemeinde(hub.gemeindeschluessel);
  const stadtPunkt = gemeindeKoordinate(gemeinde);
  const werkstattPunkt = stamm ? werkstattKoordinate(stamm, werkstatt?.postalCode) : null;
  const plz = city.lage?.postleitzahlen ?? [];

  return {
    hub,
    werkstatt,
    versandWege: hubWege(rubriken, VERSAND_RUBRIKEN),
    werkstattWege: hubWege(rubriken, WERKSTATT_RUBRIKEN),
    vorOrtWeg: vorOrt.length > 0 ? (hubWege(rubriken, [VOR_ORT_RUBRIK])[0] ?? null) : null,
    vorOrt,
    ablaeufe: ABLAUF_RUBRIKEN.flatMap((id) => rubriken.filter((rubrik) => rubrik.id === id && rubrik.status === 'live' && rubrik.ablauf.length > 0)),
    versandarten: settings.shipping.map(({ id, label, description }) => ({ id, label, description })),
    entfernungKm: luftlinieKm(werkstattPunkt, stadtPunkt),
    stadtKoordinate: stadtPunkt,
    werkstattKoordinate: werkstattPunkt,
    umland: stamm && gemeinde ? umlandBerechnen(stamm, gemeinde, werkstattPunkt, hub.umland.radiusKm, hub.umland.mindestEinwohner) : [],
    postleitzahlen: { anzahl: plz.length, erste: plz[0] ?? null, letzte: plz.at(-1) ?? null },
  };
}
