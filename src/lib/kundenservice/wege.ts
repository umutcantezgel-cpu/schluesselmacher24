import type { Rubrik, RubrikAbschluss } from '@/lib/types';

/*
 * Wege in Worten (M1-T02, M2-T06): wie ein Weg endet und welche Unterlagen er verlangt. Dieselben Sätze stehen auf
 * „Formulare und Anfragen“ im Kundenservice und im Baustein „So läuft Ihre Anfrage ab“ der Anfrageseiten (R1).
 */

/** Was der Abschluss eines Weges für Sie bedeutet; die Wege selbst kommen aus den Rubrikdaten. */
export const ABSCHLUSS_TEXT: Readonly<Record<RubrikAbschluss, { titel: string; satz: string }>> = {
  kasse: {
    titel: 'Direkt bestellen',
    satz: 'Der Preis steht vorab fest. Sie legen den Artikel in den Warenkorb und bezahlen in der Kasse.',
  },
  'termin-anzahlung': {
    titel: 'Anfragen, dann Termin mit Anzahlung',
    satz:
      'Sie fragen kostenlos an. Nach der Prüfung erhalten Sie den verbindlichen Preis und einen Link, über den Sie den Termin buchen und die Anzahlung leisten.',
  },
  'angebot-zahlungslink': {
    titel: 'Prüfen lassen, dann mit Zahlungslink beauftragen',
    satz:
      'Wir prüfen Ihre Angaben und nennen Ihnen Preis und Ablauf. Den Auftrag erteilen Sie erst danach, in der Regel über einen persönlichen Zahlungslink.',
  },
  anfrage: {
    titel: 'Anfragen, wir melden uns mit Preis',
    satz: 'Sie schicken uns Ihre Angaben. Wir prüfen sie und melden uns mit Preis und, wo nötig, einem Termin.',
  },
  beratung: {
    titel: 'Beraten lassen, dann Angebot',
    satz: 'Nach Ihrer Anfrage klären wir mit Ihnen, was passt. Sie erhalten ein Angebot oder einen Vorschlag mit Preis.',
  },
};

/**
 * A-036: Das Gehäuse läuft als Anfrage mit Rückmeldung zu Preis und Ablauf, bis Inhaber und Anwalt die Freigabe mit
 * Zahlungslink festlegen (MA-27). Die Rubrikdaten tragen schon den späteren Abschluss; gezeigt wird der heutige.
 */
const ABSCHLUSS_BIS_FREIGABE: Partial<Record<string, RubrikAbschluss>> = {
  'autoschluessel-gehaeuse': 'anfrage',
};

export function abschlussHeute(rubrik: Pick<Rubrik, 'id' | 'abschluss'>): RubrikAbschluss {
  return ABSCHLUSS_BIS_FREIGABE[rubrik.id] ?? rubrik.abschluss;
}

/** Unterlagen in Worten (Kategorien aus RUBRIK_UPLOADS). */
export const UNTERLAGE_TEXT: Readonly<Record<string, string>> = {
  schluesselfoto: 'Fotos des Schlüssels',
  fahrzeugschein: 'Fahrzeugschein',
  grundriss: 'Grundriss',
  dokument: 'Nachweis als Foto oder PDF',
  objektfoto: 'Fotos des Objekts',
  sicherungskarte: 'Foto der Sicherungskarte',
  vollmacht: 'Vollmacht',
};

export function unterlagenInWorten(rubrik: Pick<Rubrik, 'pflichtUploads'>): string[] {
  return rubrik.pflichtUploads.map((kategorie) => UNTERLAGE_TEXT[kategorie] ?? kategorie);
}

/** Antwortweg nach dem Absenden, wie ihn die Bestätigung jedes Anfrage-Weges nennt (`WegBestaetigung`). */
export const ANTWORTWEG_SATZ =
  'Nach dem Absenden erhalten Sie eine Vorgangsnummer. Mit ihr und Ihrer E-Mail-Adresse sehen Sie jederzeit den Stand nach.';
