import type { BusinessRecord } from '@/lib/types';
import type { CollectionName, Collections } from '../adapter';
import type { Bildstellenfotos } from '@/lib/types';

import { settings } from './settings';
import { carKeyServices, pricingGroups, pricingRules } from './pricing';
import { vehicleMakes } from './vehicles';
import { codeLines } from './code-lines';
import { standardArticles } from './standard-articles';
import { cylinderCatalog } from './cylinders';
import { servicePages } from './service-pages';
import { cities, guides, pages } from './content';
import { blockedDays } from './schedule';
import { rubriken } from './rubriken';
import { fahrzeugkatalog } from './fahrzeugkatalog';
import { kategorien } from './kategorien';
import { hersteller } from './hersteller';
import { bauformen, umbauBeispiele } from './fahrzeugteile';
import { tutorials } from './tutorials';
import { bksPz88 } from './bks-pz88';
import { abusMagtec } from './abus-magtec';
import { systemerklaerungen } from './systemerklaerungen';

function records(): BusinessRecord[] {
  return [];
}

/** Bildstellen (FA-INHALT-04): ohne Datenbank kein Foto, jede Stelle zeigt ihre Zeichnung. */
function bildstellen(): Bildstellenfotos {
  return {};
}

/**
 * Standardinhalt je Sammlung. Greift, solange unter `content/` noch keine
 * gepflegte Datei liegt — so ist eine frische Umgebung sofort vollständig.
 */
export const defaults: { [K in CollectionName]: () => Collections[K] } = {
  settings,
  pricingGroups,
  pricingRules,
  carKeyServices,
  vehicleMakes,
  codeLines,
  standardArticles,
  cylinderCatalog,
  servicePages,
  pages,
  guides,
  cities,
  blockedDays,
  records,
  rubriken,
  fahrzeugkatalog,
  kategorien,
  hersteller,
  bauformen,
  umbauBeispiele,
  tutorials,
  bksPz88,
  abusMagtec,
  systemerklaerungen,
  bildstellen,
};

export { codeLineFamilies } from './code-lines';
