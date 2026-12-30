/*
 * Projektanfrage Schließanlage: Regeln für Konfigurator (Browser) und Server (B28-OBJEKT-01, M4-A REQ-43).
 * Was der Browser verlangt, prüft der Server noch einmal. Reine Funktionen, nur relative Importe.
 */

import { formatNumber } from '../format';
import {
  bauformErlaubt,
  gueltigeDetails,
  massFehler,
  mitBauart,
  mitFesterInnenseite,
  schlossKonflikt,
  systemName,
  teileFuer,
  zusatzfelder,
} from './schliessanlage-abus';
import { DOPPELZYLINDER, HAUPTSCHLUESSEL, SYSTEM_NAMES, type DoorEntry, type ProjectData } from './schliessanlage-daten';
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

/** Zu ABUS gehört ein Modell; BKS und „noch offen“ kommen ohne aus. */
const systemGewaehlt = (d: ProjectData) => d.desiredSystem !== '' && (d.desiredSystem !== 'abus' || d.abusModell !== '');

export function validateStep(d: ProjectData, stepId: string): boolean {
  switch (stepId) {
    case 'kundentyp':
      return d.customerType !== '' && systemGewaehlt(d);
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
      return d.doors.length > 0 && tuerHinweis(d) === '';
    case 'berechtigungen':
      return d.groups.length > 0 && d.groups.every((group) => isFilled(group.name) && gruppenTueren(d, group.uid).length > 0);
    case 'service':
      return d.installation !== '' && d.consultation !== '' && d.timeframe !== '';
    case 'abschluss':
      return (
        // Ein älterer Zwischenstand kann hier ohne Modell oder mit unpassendem Schloss ankommen.
        systemGewaehlt(d)
        && tuerHinweis(d) === ''
        && isFilled(d.contact.firstName)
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

/** Was an einer Tür noch fehlt oder nicht zu Marke und Modell passt, in einem Satz ohne ihre Nummer. */
function tuerProblem(d: ProjectData, door: DoorEntry): string {
  if (bksInnen27(d.desiredSystem, door.measureB)) return 'Bei BKS liegt 27 mm nur außen. Wählen Sie für innen ein anderes Maß.';
  const schloss = schlossKonflikt(door, d);
  if (schloss) return `${schloss.name} gibt es nicht für ${systemName(d)}. Bitte wählen Sie neu.`;
  if (!bauformErlaubt(door.type, d.desiredSystem)) return 'Bitte wählen Sie die Bauform neu.';
  const mass = massFehler(door, d);
  if (mass) return mass;
  const offen = zusatzfelder(door).find((feld) => feld.pflicht && !gueltigeDetails(door)?.[feld.id]);
  return offen ? `Bitte beantworten Sie: ${offen.label}` : '';
}

/** Die erste Tür, an der noch etwas zu tun ist, mit Nummer der Zeile und Ausweg. */
function tuerHinweis(d: ProjectData): string {
  for (const [index, door] of d.doors.entries()) {
    if (!isFilled(door.label)) return `Tür ${index + 1} hat noch keine Bezeichnung. Tragen Sie eine ein${oderEntfernen(d.doors.length)}.`;
    const problem = tuerProblem(d, door);
    if (problem) return `Tür ${index + 1}: ${problem}`;
  }
  return '';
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
      return d.customerType !== '' && d.desiredSystem === 'abus'
        ? 'Bitte wählen Sie das ABUS-Modell.'
        : 'Bitte wählen Sie, für wen wir die Anlage planen und welche Marke Sie wünschen.';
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
      if (!systemGewaehlt(d)) return 'Bitte wählen Sie im ersten Schritt Marke und Modell.';
      if (tuerHinweis(d)) return `Schritt Türen: ${tuerHinweis(d)}`;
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
 * Doppelzylinder, Modell und Teile nur bei ABUS, Zusatzangaben nur zur gewählten Bauform, die Matrix nur mit Türen und
 * Schlüsseln, die es gibt. Beim Halbzylinder von ABUS kommt die feste Innenseite dazu.
 */
export function buildPayloadBase(d: ProjectData): ProjectData {
  const access: Record<string, string[]> = {};
  for (const group of d.groups) {
    const ids = gruppenTueren(d, group.uid).map((door) => door.uid);
    if (ids.length) access[group.uid] = ids;
  }
  const teile = teileFuer(d).map((teil) => teil.id).filter((id) => d.teile.includes(id));
  return {
    ...d,
    access,
    abusModell: d.desiredSystem === 'abus' ? d.abusModell : '',
    bauart: mitBauart(d) ? d.bauart : '',
    teile,
    teileHinweis: teile.length ? d.teileHinweis : '',
    doors: d.doors.map((door) => ({
      ...mitFesterInnenseite(door, d.desiredSystem),
      gefahrenfunktion: door.type === DOPPELZYLINDER && door.gefahrenfunktion,
      details: gueltigeDetails(door),
    })),
    wohnungen: d.objektart === 'mehrfamilienhaus' ? d.wohnungen : 0,
    crossPropertyKeys: d.customerType === 'mehrere-liegenschaften' ? d.crossPropertyKeys : '',
    objektartAnders: d.objektart === 'anderes' ? d.objektartAnders : '',
    ...(d.hasExisting === 'ja' ? {} : { existingManufacturer: '', existingSystem: '', securityCard: '' as const }),
  };
}
