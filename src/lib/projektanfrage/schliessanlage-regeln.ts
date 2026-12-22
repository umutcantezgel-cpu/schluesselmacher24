/*
 * Projektanfrage Schließanlage: Regeln für Konfigurator (Browser) und Server (B28-OBJEKT-01, M4-A REQ-43).
 * Was der Browser verlangt, prüft der Server noch einmal. Reine Funktionen, nur relative Importe.
 */

import { formatNumber } from '../format';
import { DOPPELZYLINDER, HAUPTSCHLUESSEL, SYSTEM_NAMES, type ProjectData } from './schliessanlage-daten';
import { bksInnen27, gruppenTueren, isFilled } from './schliessanlage-plan';

/* ==========================================================================
   Empfehlung
   ========================================================================== */

export interface Recommendation {
  system: string;
  reasons: string[];
}

/**
 * Ab so vielen Schlüsseln neben dem Hauptschlüssel schlagen wir eine Stufe mehr vor. Nicht im Mehrfamilienhaus: Dort
 * bekommt jede Wohnung einen eigenen Schlüssel derselben Stufe, eine Hauptschlüsselanlage genügt.
 */
const SCHLUESSEL_FUER_GHS = 4;

/** Einordnung aus den Angaben, ausdrücklich ein Vorschlag. Jede Regel nennt den Grund. */
export function recommend(d: ProjectData): Recommendation {
  const reasons: string[] = [];
  let system: string;
  const weitere = d.groups.filter((group) => group.uid !== HAUPTSCHLUESSEL).length;
  const vieleSchluessel = d.objektart !== 'mehrfamilienhaus' && weitere >= SCHLUESSEL_FUER_GHS;

  if (d.buildings > 1 || d.properties > 1 || vieleSchluessel) {
    system = SYSTEM_NAMES.ghs;
    if (d.buildings > 1) reasons.push(`Sie haben ${formatNumber(d.buildings)} Gebäude angegeben.`);
    if (d.properties > 1) reasons.push(`Sie haben ${formatNumber(d.properties)} Liegenschaften angegeben.`);
    if (vieleSchluessel) reasons.push(`Sie haben ${formatNumber(weitere)} verschiedene Schlüssel neben dem Hauptschlüssel angelegt.`);
    reasons.push('Für mehrere Ebenen über mehrere Einheiten ist eine übergeordnete Stufe sinnvoll.');
  } else {
    system = SYSTEM_NAMES.hs;
    reasons.push('Jeder Schlüssel soll nur die Türen öffnen, für die er gedacht ist.');
    reasons.push(
      d.groups.some((group) => gruppenTueren(d, group.uid).length === d.doors.length)
        ? 'Zusätzlich öffnet ein übergeordneter Schlüssel alle Türen der Anlage.'
        : 'Einen Schlüssel für alle Türen haben Sie nicht angelegt. Ob er sinnvoll ist, klären wir mit Ihnen.',
    );
  }

  if (d.customerType === 'mehrere-liegenschaften' && d.crossPropertyKeys === 'ja') {
    reasons.push('Einzelne Schlüssel sollen über mehrere Liegenschaften hinweg schließen.');
  }
  if (d.expandDoors || d.expandUsers) {
    reasons.push('Sie rechnen mit Ergänzungen. Wir halten dafür Reserven im Schließplan frei.');
  }
  if (d.hasExisting === 'ja') {
    reasons.push('Eine bestehende Anlage ist vorhanden. Wir prüfen zuerst, ob sie erweitert werden kann.');
  }
  return { system, reasons };
}

/* ==========================================================================
   Prüfung der Schritte
   ========================================================================== */

/** Alle Schritte in der Reihenfolge des Konfigurators; der Server prüft jeden davon. */
export const PRUEFSCHRITTE = [
  'kundentyp',
  'objekt',
  'bestand',
  'erweiterung',
  'tueren',
  'berechtigungen',
  'dokumente',
  'service',
  'abschluss',
] as const;

export function validateStep(d: ProjectData, stepId: string): boolean {
  switch (stepId) {
    case 'kundentyp':
      return d.customerType !== '' && d.desiredSystem !== '';
    case 'objekt':
      return (
        d.objektart !== ''
        && (d.objektart !== 'anderes' || isFilled(d.objektartAnders))
        && isFilled(d.standort)
        && (d.customerType !== 'mehrere-liegenschaften' || (d.properties >= 2 && d.crossPropertyKeys !== ''))
      );
    case 'bestand':
      return d.hasExisting !== '' && (d.hasExisting !== 'ja' || d.securityCard !== '');
    case 'erweiterung':
      return d.expansionHorizon !== '';
    case 'tueren':
      return d.doors.length > 0 && d.doors.every((door) => isFilled(door.label) && !bksInnen27(d.desiredSystem, door.measureB));
    case 'berechtigungen':
      return d.groups.length > 0 && d.groups.every((group) => isFilled(group.name) && gruppenTueren(d, group.uid).length > 0);
    case 'service':
      return d.installation !== '' && d.consultation !== '' && d.timeframe !== '';
    case 'abschluss':
      return (
        isFilled(d.contact.firstName)
        && isFilled(d.contact.lastName)
        && d.contact.email.includes('@')
        && isFilled(d.contact.phone)
        && d.consent
      );
    default:
      return true;
  }
}

/** Ausweg an einer unvollständigen Zeile: entfernen, sobald es mehr als eine gibt (REQ-43g, REQ-43i). */
const oderEntfernen = (zeilen: number) => (zeilen > 1 ? ' oder entfernen Sie die Zeile' : '');

/** Die erste Tür ohne Bezeichnung oder mit 27 mm innen bei BKS, mit Nummer der Zeile und Ausweg. */
function tuerHinweis(d: ProjectData): string {
  const index = d.doors.findIndex((door) => !isFilled(door.label));
  if (index >= 0) return `Tür ${index + 1} hat noch keine Bezeichnung. Tragen Sie eine ein${oderEntfernen(d.doors.length)}.`;
  const innen = d.doors.findIndex((door) => bksInnen27(d.desiredSystem, door.measureB));
  if (innen < 0) return '';
  return `Tür ${innen + 1}: Bei BKS liegt 27 mm nur außen. Wählen Sie für innen ein anderes Maß.`;
}

/** Der erste Schlüssel ohne Namen oder ohne Tür, mit Nummer der Zeile und Ausweg. */
function schluesselHinweis(d: ProjectData): string {
  const index = d.groups.findIndex((group) => !isFilled(group.name) || gruppenTueren(d, group.uid).length === 0);
  if (index < 0) return '';
  const group = d.groups[index];
  if (!isFilled(group.name)) return `Schlüssel ${index + 1} hat noch keinen Namen. Tragen Sie einen ein${oderEntfernen(d.groups.length)}.`;
  return `Schlüssel ${index + 1} („${group.name.trim()}“) öffnet noch keine Tür. Haken Sie mindestens eine an${oderEntfernen(d.groups.length)}.`;
}

/**
 * Was im Schritt noch fehlt, in einem Satz (FA-QA-02): Der gesperrte Knopf „Weiter“ nennt die Angaben,
 * die `validateStep` verlangt, in Listen mit der Nummer der Zeile, statt nur auf die Sterne zu verweisen.
 */
export function gesperrtHinweis(d: ProjectData, stepId: string): string {
  switch (stepId) {
    case 'kundentyp':
      return 'Bitte wählen Sie, für wen wir die Anlage planen und welche Marke Sie wünschen.';
    case 'objekt':
      if (d.customerType === 'mehrere-liegenschaften') {
        return 'Bitte wählen Sie die Objektart, nennen Sie den Standort, geben Sie mindestens zwei Liegenschaften an und beantworten Sie, ob Schlüssel mehrere Liegenschaften öffnen sollen.';
      }
      return d.objektart === 'anderes'
        ? 'Bitte schreiben Sie, um welches Objekt es geht, und nennen Sie den Standort.'
        : 'Bitte wählen Sie die Objektart und nennen Sie den Standort.';
    case 'bestand':
      return d.hasExisting === 'ja'
        ? 'Bitte beantworten Sie die Frage nach der Sicherungskarte.'
        : 'Bitte beantworten Sie, ob es schon eine Schließanlage gibt.';
    case 'erweiterung':
      return 'Bitte wählen Sie, wie sicher die Erweiterung ist.';
    case 'tueren':
      return tuerHinweis(d);
    case 'berechtigungen':
      return schluesselHinweis(d);
    case 'service':
      return 'Bitte beantworten Sie die Fragen nach Montage, Beratung und Zeitraum.';
    case 'abschluss':
      return 'Bitte füllen Sie Vorname, Nachname, E-Mail und Telefon aus und stimmen Sie der Datenschutzerklärung zu.';
    default:
      return '';
  }
}

/* ==========================================================================
   Nutzlast
   ========================================================================== */

/**
 * Nutzlast des Vorgangs: Angaben zu Fragen, die nicht (mehr) gestellt werden, fallen weg. Übergreifende Schlüssel
 * nur bei mehreren Liegenschaften, Wohnungen nur beim Mehrfamilienhaus, Hersteller, System und Sicherungskarte nur
 * bei vorhandener Anlage, die Beschreibung „anderes Objekt“ nur bei dieser Wahl, die Gefahrenfunktion nur beim
 * Doppelzylinder, die Matrix nur mit Türen und Schlüsseln, die es gibt.
 */
export function buildPayloadBase(d: ProjectData): ProjectData {
  const access: Record<string, string[]> = {};
  for (const group of d.groups) {
    const ids = gruppenTueren(d, group.uid).map((door) => door.uid);
    if (ids.length) access[group.uid] = ids;
  }
  return {
    ...d,
    access,
    doors: d.doors.map((door) => ({ ...door, gefahrenfunktion: door.type === DOPPELZYLINDER && door.gefahrenfunktion })),
    wohnungen: d.objektart === 'mehrfamilienhaus' ? d.wohnungen : 0,
    crossPropertyKeys: d.customerType === 'mehrere-liegenschaften' ? d.crossPropertyKeys : '',
    objektartAnders: d.objektart === 'anderes' ? d.objektartAnders : '',
    ...(d.hasExisting === 'ja' ? {} : { existingManufacturer: '', existingSystem: '', securityCard: '' as const }),
  };
}
