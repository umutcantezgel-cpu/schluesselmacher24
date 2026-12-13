import { lexikon, lexikonAnker, type LexikonEintrag } from '@/lib/portal/lexikon';
import { normAnker, normen, type NormEintrag } from '@/lib/portal/normen';
import type { KeyKind } from '@/lib/types';

/*
 * Normen und Fachbegriffe je Leistungsseite (M2-T05, A-145). Die Zuordnung steht im Code, weil die
 * Leistungsseiten aus dem Backend kommen. Zugeordnet ist nur, was der Text der Leistung selbst nennt: Bauteil,
 * Maß oder Funktion. Seiten ohne eindeutigen Bezug bleiben ohne Abschnitt (R3, R4).
 */
export const LEISTUNGS_WISSEN: Readonly<Record<string, WissenZuordnung>> = {
  // Tür- und Schließtechnik
  'profilzylinder-und-spezialzylinder': {
    normen: ['din-en-1303', 'din-18252', 'din-en-15684'],
    begriffe: ['mass-a-und-b', 'doppelzylinder', 'knaufzylinder', 'halbzylinder', 'gleichschliessend'],
  },
  einsteckschloesser: {
    normen: ['din-en-12209', 'din-18251'],
    begriffe: ['einsteckschloss', 'dornmass', 'entfernung', 'falle-und-riegel'],
  },
  mehrfachverriegelungen: {
    normen: ['din-18251'],
    begriffe: ['mehrfachverriegelung', 'falle-und-riegel', 'schliessblech'],
  },
  schutzbeschlaege: {
    normen: ['din-18257', 'din-en-1906'],
    begriffe: ['schutzbeschlag', 'zylinderabdeckung', 'ziehschutz'],
  },
  tuerschliesser: {
    normen: ['din-en-1154', 'din-en-1155'],
    begriffe: ['tuerschliesser', 'feststellanlage'],
  },
  'panik-und-fluchttuertechnik': {
    normen: ['din-en-179', 'din-en-1125', 'din-en-13637', 'asr-a2-3'],
    begriffe: ['panikschloss', 'panikfunktion', 'notausgangsverschluss', 'paniktuerverschluss'],
  },
  'reparatur-und-austausch': {
    normen: ['din-18251'],
    begriffe: ['einsteckschloss', 'dornmass', 'profilzylinder', 'schliessblech'],
  },
  'montage-und-anpassung': {
    normen: [],
    begriffe: ['schliessblech', 'falle-und-riegel'],
  },
  // Die Seite nennt Querriegel- und Kastenzusatzschlösser und die Sicherung der Bandseite (A-164).
  tuerzusatzschloesser: {
    normen: [],
    begriffe: ['zusatzschloss', 'querriegelschloss', 'kastenzusatzschloss', 'bandseitensicherung'],
  },
  // Sicherheitstechnik
  aussenhautsicherung: {
    normen: ['din-en-1627'],
    begriffe: [],
  },
  'mechanischer-schutz': {
    normen: ['din-18257', 'din-en-1627'],
    begriffe: ['schutzbeschlag', 'ziehschutz', 'bohrschutz'],
  },
  'kombinierte-konzepte': {
    normen: ['din-en-1627'],
    begriffe: ['zutrittskontrolle', 'online-offline-system'],
  },
};

export interface WissenNorm {
  id: string;
  kennung: string;
  kurz: string;
  fuerSie: string;
  href: string;
}

export interface WissenBegriff {
  id: string;
  begriff: string;
  /** Erster Absatz des Lexikoneintrags. */
  text: string;
  href: string;
}

export interface WissenZuordnung {
  normen: readonly string[];
  begriffe: readonly string[];
}

/**
 * Normen und Fachbegriffe der Shop-Kategorien, deren Seite sonst nur Beschreibung und Artikel trägt (A-164, Z-04):
 * nur Einträge, die Gegenstand oder Artikel der Kategorie genau treffen. Vorhängeschlösser und Schlüsseltresore haben
 * im Lexikon und in den Normen keinen eigenen Eintrag und bleiben ohne Abschnitt (R3, R4).
 */
export const KATEGORIE_WISSEN: Readonly<Record<string, WissenZuordnung>> = {
  schliesszylinder: {
    normen: ['din-en-1303', 'din-18252'],
    begriffe: [
      'profilzylinder',
      'doppelzylinder',
      'halbzylinder',
      'knaufzylinder',
      'mass-a-und-b',
      'not-und-gefahrenfunktion',
      'stiftzuhaltung',
      'bohrschutz',
      'sicherungskarte',
    ],
  },
  panikschloesser: {
    normen: ['din-en-179', 'din-en-1125', 'din-en-13637', 'asr-a2-3'],
    begriffe: [
      'fluchttuer',
      'panikschloss',
      'panikfunktion',
      'notausgangsverschluss',
      'paniktuerverschluss',
      'elektrisch-gesteuerte-fluchttueranlage',
    ],
  },
  // DIN EN 12209 nennt das Kastenzusatzschloss als Merkmal; ihr Text für Kunden spricht aber vom Einsteckschloss.
  zusatzschloesser: {
    normen: [],
    begriffe: ['zusatzschloss', 'kastenzusatzschloss', 'querriegelschloss', 'bandseitensicherung'],
  },
  'elektronische-zutrittsloesungen': {
    normen: ['din-en-15684', 'din-en-14846', 'din-en-16867'],
    begriffe: [
      'elektronischer-zylinder',
      'elektronischer-tuerbeschlag',
      'motorschloss',
      'elektrischer-tueroeffner',
      'wandleser',
      'zutrittsmedium',
      'transponder',
      'smartphone-als-schluessel',
      'medium-sperren',
    ],
  },
};

/** Normen und Begriffe einer Shop-Kategorie; ohne Eintrag `null`. */
export function kategorieWissen(slug: string): { normen: WissenNorm[]; begriffe: WissenBegriff[] } | null {
  return wissenAus(KATEGORIE_WISSEN[slug]);
}

/** Begriffe der Einstiegsseiten, die ihr Text selbst nennt (A-164): Code oder Schlüsselnummer, Codekarte, Vorlage, Nachweis. */
export const SEITEN_WISSEN: Readonly<Record<string, WissenZuordnung>> = {
  '/schluessel-nach-code': { normen: [], begriffe: ['schluesselcode', 'schluessel-nach-vorlage', 'berechtigungsnachweis'] },
  '/fahrradschluessel': { normen: [], begriffe: ['schluesselcode', 'codekarte', 'berechtigungsnachweis'] },
};

/** Begriffe einer Einstiegsseite; ohne Eintrag `null`. */
export function seitenWissen(pfad: string): { normen: WissenNorm[]; begriffe: WissenBegriff[] } | null {
  return wissenAus(SEITEN_WISSEN[pfad]);
}

/** Fachbegriffe der Objektseiten für elektronischen Zutritt (M6-T09): nur Begriffe, die der Text der Seite verwendet. */
export const ZUTRITT_OBJEKT_BEGRIFFE: Readonly<Record<string, readonly string[]>> = {
  hotels: ['zutrittskontrolle', 'zutrittsmedium', 'transponder', 'wandleser', 'schutzbeschlag', 'knaufzylinder'],
  'klinik-und-pflege': ['zutrittskontrolle', 'zutrittsmedium', 'medium-sperren', 'wandleser', 'ereignisprotokoll', 'rauchschutztuer'],
  'behoerden-und-verwaltung': ['zutrittskontrolle', 'berechtigungsgruppe', 'online-offline-system', 'wandleser', 'ereignisprotokoll', 'transponder'],
  'gewerbe-und-betriebe': ['zutrittskontrolle', 'zutrittsmedium', 'transponder', 'wandleser', 'elektronischer-zylinder', 'elektrischer-tueroeffner'],
};

/** Lexikonbegriffe je Schlüsselart, die ein Fahrzeugdatensatz nennt (M6-T09). */
const SCHLUESSELART_BEGRIFFE: Readonly<Record<KeyKind, readonly string[]>> = {
  mechanisch: ['bartschluessel'],
  funk: ['funkfernbedienung'],
  klappschluessel: ['klappschluessel', 'funkfernbedienung'],
  'smart-key': ['notschluessel'],
  keyless: ['keyless'],
};

/**
 * Fachbegriffe für Marken- und Modellseiten der Autoschlüssel: die Schlüsselarten des Datensatzes, die Wegfahrsperre nur
 * bei elektronischen Schlüsseln, das Anlernen nur, wenn das Fahrzeug vor Ort sein muss, und immer der Nachweis (R13).
 */
export function fahrzeugWissen(arten: readonly KeyKind[], anlernenVorOrt: boolean): { normen: WissenNorm[]; begriffe: WissenBegriff[] } | null {
  const elektronisch = arten.some((art) => art !== 'mechanisch');
  const begriffe = [
    ...arten.flatMap((art) => SCHLUESSELART_BEGRIFFE[art] ?? []),
    ...(elektronisch ? ['wegfahrsperre'] : []),
    ...(anlernenVorOrt ? ['anlernen'] : []),
    'berechtigungsnachweis',
    'fahrzeugschein',
  ];
  return wissenAus({ normen: [], begriffe: [...new Set(begriffe)] });
}

/** Normen und Begriffe einer Leistung in der Reihenfolge der Zuordnung; ohne Eintrag `null`. */
export function leistungsWissen(slug: string): { normen: WissenNorm[]; begriffe: WissenBegriff[] } | null {
  return wissenAus(LEISTUNGS_WISSEN[slug]);
}

/** Löst eine Zuordnung in Texte und Anker des Informationsportals auf (gemeinsam für Leistungen und Anleitungen). */
export function wissenAus(zuordnung: WissenZuordnung | undefined): { normen: WissenNorm[]; begriffe: WissenBegriff[] } | null {
  if (!zuordnung) return null;

  const normNachId = new Map<string, NormEintrag>(normen().map((e) => [e.id, e]));
  const begriffNachId = new Map<string, LexikonEintrag>(lexikon().map((e) => [e.id, e]));

  return {
    normen: zuordnung.normen.flatMap((id) => {
      const e = normNachId.get(id);
      return e ? [{ id, kennung: e.kennung, kurz: e.kurz, fuerSie: e.fuerSie, href: `/informationsportal/normen#${normAnker(id)}` }] : [];
    }),
    begriffe: zuordnung.begriffe.flatMap((id) => {
      const e = begriffNachId.get(id);
      return e ? [{ id, begriff: e.begriff, text: e.text[0], href: `/informationsportal/lexikon#${lexikonAnker(id)}` }] : [];
    }),
  };
}
