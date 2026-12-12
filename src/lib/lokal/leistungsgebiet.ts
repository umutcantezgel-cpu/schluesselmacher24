/*
 * Was ein Hub über das Leistungsgebiet sagen darf (Auftrag „Lokal“, R4, R9, UWG). Bundesweit gelten nur die Wege, die
 * per Versand, Telefon oder Formular funktionieren; vor Ort nur, wo die Auftragswege (src/lib/auftragsweg*.ts) einen
 * Weg ausweisen. Die Wege und ihre Berechtigungsnachweise kommen aus dem Rubriken-Modell, nie aus dem Hub selbst (R13).
 * Reine Funktionen, nur relative Importe.
 */

import { imEigenbereich } from '../auftragsweg';
import { RUBRIK_NACHWEISE } from '../rubriken';
import type { CityPage, OwnArea, Rubrik, RubrikAbschluss } from '../types';

/** Rubriken, die in jeder Stadt Deutschlands funktionieren: Versand, Einsenden, Anfrage, Beratung. */
export const VERSAND_RUBRIKEN = [
  'schluessel-nach-code',
  'schluessel-einschicken',
  'schluessel-nach-vorlage',
  'sperrschliessung',
  'schliessanlage',
  'beratung',
] as const;

/** Rubriken, die einen Termin in der Werkstatt brauchen (Anreise und Abholung). */
export const WERKSTATT_RUBRIKEN = ['autoschluessel'] as const;

/** Rubriken, deren Ablauf der Abschnitt „Versand“ zeigt: bestellen nach Code und Schlüssel einschicken. */
export const ABLAUF_RUBRIKEN = ['schluessel-nach-code', 'schluessel-einschicken'] as const;

/** Rubrik der Einsätze vor Ort; der Hub nennt sie nur, wenn ein Vor-Ort-Weg besteht. */
export const VOR_ORT_RUBRIK = 'schluesseldienst-vor-ort';

/**
 * Nachbestellung nur mit Sicherungskarte: Bei neuen Zylindern und Anlagen braucht die Bestellung keinen Nachweis, jeder
 * weitere Schlüssel aber die Karte. Wortlaut wie in der Navigation (`src/lib/navigation.ts`, Einträge „Schlüssel
 * nachbestellen“), Test in leistungsgebiet.test.ts.
 */
export const NACHBESTELLUNG_MIT_KARTE: Readonly<Record<string, string>> = {
  sperrschliessung: '/gleichschliessende-zylinder#nachbestellen',
  schliessanlage: '/schliessanlagen#nachbestellen',
};

const ABSCHLUSS_KURZ: Readonly<Record<RubrikAbschluss, string>> = {
  kasse: 'Direkt bestellen und bezahlen',
  anfrage: 'Anfrage, Antwort mit Preis',
  'termin-anzahlung': 'Termin mit Anzahlung',
  'angebot-zahlungslink': 'Prüfung, dann Angebot mit Zahlungslink',
  beratung: 'Beratung, dann Angebot',
};

export type VorOrtWeg = 'werkstatt' | 'eigenbereich' | 'partner';

/**
 * Vor-Ort-Wege für die Stadt: Werkstatt im Ort oder Landkreis (Lage am Ortsstamm), eine Postleitzahl der Stadt im
 * Eigenbereich der Einstellungen (wie beim Autoschlüssel-Termin) oder ein freigeschalteter Partner bei aktivem
 * Partnerweg. Leer heißt: In dieser Stadt bieten wir nichts vor Ort an, und der Hub sagt das.
 */
export function vorOrtWege(city: Pick<CityPage, 'lage'>, eigenbereich: OwnArea | undefined, partnerwegAktiv: boolean): VorOrtWeg[] {
  const wege: VorOrtWeg[] = [];
  if (city.lage?.werkstatt) wege.push('werkstatt');
  if ((city.lage?.postleitzahlen ?? []).some((plz) => imEigenbereich(plz, 'Deutschland', eigenbereich))) wege.push('eigenbereich');
  if (partnerwegAktiv && city.lage?.partnerDeckt) wege.push('partner');
  return wege;
}

export interface HubWeg {
  id: string;
  name: string;
  erklaerung: string;
  href: string;
  /** Wie der Weg endet, in Laiensprache. */
  abschluss: string;
  /** Berechtigungsnachweis laut Rubrik, null ohne Nachweis (R13). */
  nachweis: string | null;
  /** Adresse zum Nachbestellen mit Sicherungskarte, nur bei Zylindern und Anlagen. */
  nachbestellen: string | null;
}

/** Live-Rubriken in der gegebenen Reihenfolge als Wege des Hubs; pausierte oder fehlende Rubriken entfallen. */
export function hubWege(rubriken: readonly Rubrik[], ids: readonly string[]): HubWeg[] {
  return ids.flatMap((id) => {
    const rubrik = rubriken.find((r) => r.id === id && r.status === 'live');
    if (!rubrik) return [];
    const nachweis = rubrik.nachweis === 'keiner' ? null : (RUBRIK_NACHWEISE.find((n) => n.value === rubrik.nachweis)?.label ?? null);
    return [
      {
        id: rubrik.id,
        name: rubrik.name,
        erklaerung: rubrik.erklaerung,
        href: rubrik.ziel,
        abschluss: ABSCHLUSS_KURZ[rubrik.abschluss],
        nachweis,
        nachbestellen: NACHBESTELLUNG_MIT_KARTE[rubrik.id] ?? null,
      },
    ];
  });
}
