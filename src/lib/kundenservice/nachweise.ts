import { ANFRAGE_KLASSEN_DATEN, ERSATZNACHWEISE, type AnfrageKlasse } from '@/lib/fahrzeuge/anfrage-klassen';
import { RUBRIK_NACHWEISE, sortiereRubriken } from '@/lib/rubriken';
import type { Rubrik, RubrikNachweis } from '@/lib/types';

/*
 * Berechtigungsnachweise für die Kundenservice-Seite (M1-T02, R13). Nichts davon ist eine eigene Regel:
 * Die Gruppen kommen aus den Rubrikdaten (`nachweis`), die Ersatznachweise aus den Fahrzeugklassen der
 * Anfrage, die Zitate stehen wortgleich in den Nachweiskästen der Wegseiten (der Test gleicht sie ab).
 */

export interface NachweisWeg {
  id: string;
  name: string;
  href: string;
}

export interface NachweisGruppe {
  nachweis: RubrikNachweis;
  label: string;
  wege: NachweisWeg[];
}

/** Sichtbare Wege, gruppiert nach dem Nachweis, den ihre Rubrik verlangt; leere Gruppen fallen weg. */
export function nachweisGruppen(rubriken: readonly Rubrik[]): NachweisGruppe[] {
  const sichtbar = sortiereRubriken(rubriken.filter((rubrik) => rubrik.status === 'live'));
  return RUBRIK_NACHWEISE.map(({ value, label }) => ({
    nachweis: value,
    label,
    wege: sichtbar
      .filter((rubrik) => rubrik.nachweis === value)
      .map((rubrik) => ({ id: rubrik.id, name: rubrik.name, href: rubrik.ziel })),
  })).filter((gruppe) => gruppe.wege.length > 0);
}

export interface ErsatzKlasse {
  kennung: AnfrageKlasse;
  bezeichnung: string;
  /** Roller: Sie wählen zwischen Fahrzeugschein und Versicherungskennzeichen. */
  wahl: boolean;
  nachweise: ReadonlyArray<{ titel: string; satz: string }>;
  /** Mit einem Ersatznachweis gehört ein Foto des Typenschilds oder die Fahrzeug-Identifizierungsnummer dazu. */
  typenschild: boolean;
}

/** Fahrzeugklassen, bei denen ein Ersatznachweis den Fahrzeugschein ersetzen kann. */
export function ersatzKlassen(): ErsatzKlasse[] {
  return Object.values(ANFRAGE_KLASSEN_DATEN)
    .filter((klasse) => klasse.ersatznachweise.length > 0)
    .map((klasse) => ({
      kennung: klasse.kennung,
      bezeichnung: klasse.bezeichnung,
      wahl: klasse.nachweis === 'wahl',
      nachweise: klasse.ersatznachweise.map((art) => ERSATZNACHWEISE[art]),
      typenschild: klasse.typenschild,
    }));
}

export interface NachweisZitat {
  /** Seite, auf der der Satz im Nachweiskasten steht. */
  href: string;
  /** Quelldatei der Seite, für den Abgleich im Test. */
  datei: string;
  satz: string;
}

/** Sätze aus den Nachweiskästen der Wegseiten, wortgleich. */
export const NACHWEIS_ZITATE = {
  autoschluessel: {
    href: '/autoschluessel',
    datei: 'src/app/(site)/autoschluessel/page.tsx',
    satz:
      'Zum Termin zeigen Sie uns Ihren Ausweis und den Fahrzeugschein. Steht das Fahrzeug nicht auf Ihren Namen, '
      + 'brauchen wir zusätzlich eine Vollmacht des Halters.',
  },
  einschicken: {
    href: '/schluessel-einschicken',
    datei: 'src/app/(site)/schluessel-einschicken/page.tsx',
    satz:
      'Solche Schlüssel fertigen wir nur gegen die Karte. Sie zeigt, dass Sie den Schlüssel nachmachen lassen dürfen. '
      + 'Bei der Anmeldung laden Sie deshalb ein Foto der Sicherungskarte hoch.',
  },
  zylinder: {
    href: '/gleichschliessende-zylinder',
    datei: 'src/app/(site)/gleichschliessende-zylinder/page.tsx',
    satz: 'Dazu gehört die Sicherungskarte, also ein Nachweis, ohne den niemand Nachschlüssel bestellen kann.',
  },
  vorOrt: {
    href: '/service-und-termin/vor-ort',
    datei: 'src/app/(site)/service-und-termin/vor-ort/page.tsx',
    satz:
      'Vor Arbeiten an Fahrzeugen, Türen und Schließanlagen weisen Sie bitte nach, dass Sie über das Objekt verfügen '
      + 'dürfen. Das schützt Sie und uns. Welche Nachweise wir benötigen, sagen wir Ihnen bei der Terminbestätigung.',
  },
} as const satisfies Record<string, NachweisZitat>;

const NACHWEIS_LABEL = new Map(RUBRIK_NACHWEISE.map((eintrag) => [eintrag.value, eintrag.label]));

/**
 * Nachweis eines Weges in Worten, genauer als das Kurzlabel der Rubrikdaten, wo der Weg es verlangt.
 * Eine Fassung für die Seite „Formulare und Anfragen“ und den KI-Berater (R1, R13).
 */
export function nachweisInWorten(rubrik: Pick<Rubrik, 'id' | 'ziel' | 'nachweis'>): string {
  // Service vor Ort: Bestätigung in der Anfrage (Pflichtfeld des Formulars), der Nachweis selbst vor Ort.
  if (rubrik.ziel === NACHWEIS_ZITATE.vorOrt.href) return 'Berechtigung in der Anfrage bestätigen, Nachweis vor Ort';
  // Roller: Wahl zwischen Fahrzeugschein und Versicherungskennzeichen (Fahrzeugklasse roller, nachweis „wahl“).
  if (rubrik.id === 'roller-und-kleinstfahrzeuge') {
    return 'Fahrzeugschein oder, bei Versicherungskennzeichen, ein Ersatznachweis';
  }
  // Shop: Standardartikel ohne Nachweis; Schlüssel nach Code mit geschütztem Profil nur gegen die Karte (AGB § 11 Abs. 1).
  if (rubrik.id === 'onlineshop') return 'Kein Nachweis beim Absenden, bei Schlüsseln mit geschütztem Profil die Sicherungskarte';
  if (rubrik.nachweis === 'keiner') return 'Kein Nachweis beim Absenden';
  return NACHWEIS_LABEL.get(rubrik.nachweis) ?? rubrik.nachweis;
}
