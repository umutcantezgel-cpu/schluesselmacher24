import type { KatalogEintrag } from '@/components/autoschluessel/fahrzeug-ziel';
import { ETAPPEN } from '@/components/autoschluessel/etappen';
import type { FlowStep } from '@/lib/flow/use-flow';
import type { KeyKind } from '@/lib/types';

/* ==========================================================================
   Schritte und Angaben des Autoschlüssel-Assistenten (B28-AUTO-01), ohne Browser-Logik.
   Hier steht nur, was mehrere Schritte teilen; fachliche Werte kommen aus der Datenschicht.
   ========================================================================== */

/** Kennung für „Modell nicht in der Liste“. */
export const OTHER_MODEL = '__nicht-aufgefuehrt';

export const COUNTRIES = ['Deutschland', 'Österreich', 'Schweiz'];

export const STEPS: FlowStep[] = [
  {
    id: 'marke',
    etappe: ETAPPEN.fahrzeug,
    short: 'Fahrzeug',
    title: 'Welches Fahrzeug haben Sie?',
    hint: 'Wählen Sie Ihre Marke. Ist sie nicht dabei, suchen Sie darunter nach Marke und Modell.',
  },
  {
    id: 'modell',
    etappe: ETAPPEN.fahrzeug,
    short: 'Modell',
    title: 'Welches Modell fahren Sie?',
    hint: 'Das Modell entscheidet darüber, welche Schlüsselarten technisch infrage kommen.',
  },
  {
    id: 'baujahr',
    etappe: ETAPPEN.fahrzeug,
    short: 'Baujahr',
    title: 'Baujahr oder Erstzulassung',
    hint: 'Innerhalb einer Baureihe ändert sich die Schlüsseltechnik oft mit dem Modelljahr. Wissen Sie es nicht, wählen Sie „Weiß ich nicht“.',
  },
  {
    id: 'fahrzeugdaten',
    etappe: ETAPPEN.fahrzeug,
    short: 'Fahrzeugdaten',
    title: 'Weitere Fahrzeugdaten (freiwillig)',
    hint: 'Diese Angaben sind freiwillig. Sie helfen uns, den richtigen Schlüssel eindeutig zuzuordnen.',
  },
  {
    id: 'schluesselart',
    etappe: ETAPPEN.fahrzeug,
    short: 'Schlüsselart',
    title: 'Welche Schlüsselart haben Sie?',
    hint: 'Angezeigt werden nur die Arten, die für Ihr Modell hinterlegt sind.',
  },
  {
    id: 'vorhandene-schluessel',
    etappe: ETAPPEN.fahrzeug,
    short: 'Vorhandene Schlüssel',
    title: 'Wie viele funktionierende Schlüssel haben Sie noch?',
    hint: 'Davon hängt ab, wie aufwendig die Arbeit wird und was wir für Sie tun können.',
  },
  {
    id: 'leistung',
    etappe: ETAPPEN.fahrzeug,
    short: 'Leistung',
    title: 'Was sollen wir für Sie tun?',
    hint: 'Angezeigt werden nur Leistungen, die zu Ihren Angaben passen.',
  },
  {
    id: 'schluesselfotos',
    etappe: ETAPPEN.fotos,
    short: 'Schlüsselfotos',
    title: 'Fotos Ihres Schlüssels',
    hint: 'Anhand der Fotos erkennen wir Bauform, Profil und Elektronik. Drei Aufnahmen brauchen wir auf jeden Fall.',
  },
  {
    id: 'fahrzeugschein',
    etappe: ETAPPEN.fotos,
    short: 'Fahrzeugschein',
    title: 'Zulassungsbescheinigung Teil I',
    hint: 'Wir fertigen Fahrzeugschlüssel nur für Berechtigte. Dafür brauchen wir einen Nachweis.',
  },
  {
    id: 'kontakt',
    etappe: ETAPPEN.anfrage,
    short: 'Kontakt',
    title: 'Wie erreichen wir Sie?',
    hint: 'Über diese Angaben melden wir uns mit dem Ergebnis der Prüfung, dem Link zur Terminbuchung und bei Rückfragen.',
  },
  {
    id: 'absenden',
    etappe: ETAPPEN.anfrage,
    short: 'Absenden',
    title: 'Kostenlos und unverbindlich anfragen',
    hint: 'Prüfen Sie Ihre Angaben. Mit dem Absenden entstehen Ihnen keine Kosten.',
  },
];

export interface AssistentData {
  makeSlug: string;
  modelSlug: string;
  /** Freitext, wenn das Modell nicht aufgeführt ist. */
  modelOther: string;
  /** Generationen der in der Suche gewählten Reihe (A-047); leer, wenn sie keine trägt. */
  generationen: NonNullable<KatalogEintrag['generationen']>;
  /** Gewählte Generation (Bezeichnung), freiwillig. */
  generation: string;
  /** Kennung der Reihe im Fahrzeugkatalog aus Suche oder Liste (FA-FAHRZEUGDB); leer, wenn unbekannt. */
  reiheId: string;
  /** Gewählte Motorisierung aus der Liste (Schlüssel) oder „frei“; leer: keine Angabe. */
  motor: string;
  /** Typschlüssel aus Feld 2.2 (drei Zeichen), freiwillig. */
  typschluessel: string;
  /** Jahr (vier Ziffern) oder `BAUJAHR_UNBEKANNT` („Weiß ich nicht“). */
  year: string;
  /** Monat der Erstzulassung, freiwillig ("1" bis "12"). */
  registrationMonth: string;
  engine: string;
  vin: string;
  keyKind: KeyKind | '';
  workingKeys: number | null;
  /** Ausdrücklich bestätigt: kein Schlüssel mehr vorhanden (nur bei 0 funktionierenden Schlüsseln). */
  keinSchluesselMehr: boolean;
  serviceId: string;
  entitlementConfirmed: boolean;
  /** „Ich reiche die Zulassungsbescheinigung nach“ (REQ-08): Die Anfrage geht ohne sie, die Fertigung nie (R13). */
  unterlagenNachreichen: boolean;
  salutation: string;
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  phone: string;
  street: string;
  postalCode: string;
  city: string;
  country: string;
  note: string;
}
