/*
 * Verzeichnis der Großstadt-Hubs. Ein Hub wirkt nur, wenn es eine gepflegte, veröffentlichte Ortsseite mit gleicher
 * Adresse und gleichem Gemeindeschlüssel gibt (content/cities.json beziehungsweise Sammlung Einsatzgebiete). Neue Städte
 * kommen nur nach bestandener Prüfung (pruefung.test.ts) und Freigabe einer Welle hinzu (Auftrag „Lokal“).
 */

import type { StadtHub } from '../typen';

import { AUGSBURG } from './augsburg';
import { BERLIN } from './berlin';
import { BERGISCH_GLADBACH } from './bergisch-gladbach';
import { INGOLSTADT } from './ingolstadt';
import { MOERS } from './moers';
import { KAISERSLAUTERN } from './kaiserslautern';
import { BIELEFELD } from './bielefeld';
import { BOCHUM } from './bochum';
import { BONN } from './bonn';
import { BRAUNSCHWEIG } from './braunschweig';
import { DORTMUND } from './dortmund';
import { DRESDEN } from './dresden';
import { DUESSELDORF } from './duesseldorf';
import { DUISBURG } from './duisburg';
import { ESSEN } from './essen';
import { FRANKFURT_AM_MAIN } from './frankfurt-am-main';
import { FREIBURG_IM_BREISGAU } from './freiburg-im-breisgau';
import { HAMBURG } from './hamburg';
import { HANNOVER } from './hannover';
import { KARLSRUHE } from './karlsruhe';
import { KIEL } from './kiel';
import { KREFELD } from './krefeld';
import { KOELN } from './koeln';
import { LEIPZIG } from './leipzig';
import { MAINZ } from './mainz';
import { MANNHEIM } from './mannheim';
import { MUENCHEN } from './muenchen';
import { MUENSTER } from './muenster';
import { NUERNBERG } from './nuernberg';
import { OBERHAUSEN_NORDRHEIN_WESTFALEN } from './oberhausen-nordrhein-westfalen';
import { POTSDAM } from './potsdam';
import { ROSTOCK } from './rostock';
import { SAARBRUECKEN } from './saarbruecken';
import { MUELHEIM_AN_DER_RUHR } from './muelheim-an-der-ruhr';
import { HAMM_NORDRHEIN_WESTFALEN } from './hamm-nordrhein-westfalen';
import { OLDENBURG_OLDB } from './oldenburg-oldb';
import { LEVERKUSEN } from './leverkusen';
import { OSNABRUECK } from './osnabrueck';
import { PADERBORN } from './paderborn';
import { HEIDELBERG } from './heidelberg';
import { HEILBRONN } from './heilbronn';
import { PFORZHEIM } from './pforzheim';
import { NEUSS } from './neuss';
import { GOETTINGEN } from './goettingen';
import { WOLFSBURG } from './wolfsburg';
import { REMSCHEID } from './remscheid';
import { RECKLINGHAUSEN } from './recklinghausen';
import { BOTTROP } from './bottrop';
import { ERLANGEN } from './erlangen';
import { KOBLENZ } from './koblenz';
import { JENA } from './jena';
import { TRIER } from './trier';
import { SALZGITTER } from './salzgitter';
import { SIEGEN } from './siegen';
import { REGENSBURG } from './regensburg';
import { STUTTGART } from './stuttgart';
import { WIESBADEN } from './wiesbaden';
import { WUPPERTAL } from './wuppertal';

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
  HANNOVER,
  DUISBURG,
  BOCHUM,
  WUPPERTAL,
  BIELEFELD,
  MANNHEIM,
  MUENSTER,
  KARLSRUHE,
  AUGSBURG,
  BRAUNSCHWEIG,
  KIEL,
  FREIBURG_IM_BREISGAU,
  ROSTOCK,
  OBERHAUSEN_NORDRHEIN_WESTFALEN,
  POTSDAM,
  KREFELD,
  SAARBRUECKEN,
  MUELHEIM_AN_DER_RUHR,
  HAMM_NORDRHEIN_WESTFALEN,
  OLDENBURG_OLDB,
  LEVERKUSEN,
  OSNABRUECK,
  REGENSBURG,
  PADERBORN,
  HEIDELBERG,
  HEILBRONN,
  PFORZHEIM,
  NEUSS,
  GOETTINGEN,
  WOLFSBURG,
  REMSCHEID,
  RECKLINGHAUSEN,
  BOTTROP,
  ERLANGEN,
  KOBLENZ,
  JENA,
  TRIER,
  SALZGITTER,
  SIEGEN,
  BERGISCH_GLADBACH,
  INGOLSTADT,
  MOERS,
  KAISERSLAUTERN,
];

/** Hub zur Adresse einer Ortsseite, sonst null. */
export function stadtHub(slug: string): StadtHub | null {
  return STADT_HUBS.find((hub) => hub.slug === slug) ?? null;
}

/** Platzhalter im Hub-Text, den die Seite aus den Einstellungen füllt. */
export const WERKSTATT_PLATZHALTER = '{werkstatt}';

/**
 * Setzt den Ort der Werkstatt aus den Einstellungen ein. Ohne bekannten Ort bleibt der Satz lesbar
 * („aus unserer Werkstatt“ statt „aus {werkstatt}“, „Werkstatt“ statt „Werkstatt in {werkstatt}“).
 */
export function einsetzen(text: string, werkstattOrt: string | null | undefined): string {
  const ort = werkstattOrt?.trim();
  if (ort) return text.split(WERKSTATT_PLATZHALTER).join(ort);
  return text
    .split(`Werkstatt in ${WERKSTATT_PLATZHALTER}`).join('Werkstatt')
    .split(`aus ${WERKSTATT_PLATZHALTER}`).join('aus unserer Werkstatt')
    .split(WERKSTATT_PLATZHALTER).join('unserer Werkstatt');
}
