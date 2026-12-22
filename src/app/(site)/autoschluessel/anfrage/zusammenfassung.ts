import { KEY_KIND_OPTIONS, WORKING_KEYS_OPTIONS } from '@/components/autoschluessel/optionen';
import { nameMitAnrede } from '@/lib/anrede';
import { BAUJAHR_UNBEKANNT, KEIN_ANLIEGEN, baujahrText } from '@/lib/autoschluessel-anfrage';
import { fahrzeugVorOrtNoetig } from '@/lib/fahrzeug-vor-ort';
import type { CarKeyService, SummarySection, VehicleModel } from '@/lib/types';

import type { AssistentData } from './schritte';

export interface ZusammenfassungAngaben {
  data: AssistentData;
  marke?: string;
  modell: string;
  /** Modell außerhalb der Liste: Angabe des Kunden. */
  modellFrei: boolean;
  monat?: string;
  leistung: CarKeyService | null;
  model: VehicleModel | null;
  anzahlFotos: number;
  anzahlScheine: number;
  fotosFreiwillig: boolean;
  reichtNach: boolean;
}

/** Angaben des Kunden. Leistung, Marke und Modell setzt der Server aus den Stammdaten. */
export function anfrageZusammenfassung({
  data,
  marke,
  modell,
  modellFrei,
  monat,
  leistung,
  model,
  anzahlFotos,
  anzahlScheine,
  fotosFreiwillig,
  reichtNach,
}: ZusammenfassungAngaben): SummarySection[] {
  return [
    {
      title: 'Fahrzeug',
      rows: [
        { label: 'Marke', value: marke ?? '–' },
        { label: 'Modell', value: modellFrei ? `${modell} (nicht in der Liste aufgeführt)` : modell || '–' },
        ...(data.generation ? [{ label: 'Generation', value: data.generation }] : []),
        {
          label: 'Baujahr / Erstzulassung',
          value: data.registrationMonth && data.year !== BAUJAHR_UNBEKANNT ? `${monat ?? ''} ${data.year}` : baujahrText(data.year),
        },
        ...(data.engine.trim() ? [{ label: 'Motorisierung', value: data.engine.trim() }] : []),
        ...(data.vin.trim() ? [{ label: 'Fahrgestellnummer', value: data.vin.trim().toUpperCase() }] : []),
      ],
    },
    {
      title: 'Schlüssel und Leistung',
      rows: [
        { label: 'Schlüsselart', value: data.keyKind ? KEY_KIND_OPTIONS[data.keyKind].label : '–' },
        { label: 'Funktionierende Schlüssel', value: WORKING_KEYS_OPTIONS.find((option) => option.value === data.workingKeys)?.label ?? '–' },
        { label: 'Gewünschte Leistung', value: leistung?.label ?? '–' },
        ...(leistung
          ? [{ label: 'Fahrzeug beim Termin', value: fahrzeugVorOrtNoetig(leistung, model) ? 'wird benötigt' : 'nicht zwingend nötig' }]
          : []),
      ],
    },
    {
      title: 'Kontakt',
      rows: [
        { label: 'Name', value: nameMitAnrede(data.salutation, data.firstName, data.lastName) },
        ...(data.company.trim() ? [{ label: 'Firma', value: data.company.trim() }] : []),
        { label: 'E-Mail', value: data.email.trim() },
        { label: 'Telefon', value: data.phone.trim() },
        {
          label: 'Anschrift',
          value: [data.street.trim(), `${data.postalCode.trim()} ${data.city.trim()}`.trim(), data.country].filter(Boolean).join(', '),
        },
        { label: 'Ihr Anliegen', value: data.note.trim() || KEIN_ANLIEGEN },
      ],
    },
    {
      title: 'Unterlagen',
      rows: [
        {
          label: 'Schlüsselfotos',
          value: anzahlFotos === 0 && fotosFreiwillig ? 'keine Schlüsselfotos (kein Schlüssel vorhanden)' : `${anzahlFotos} Datei(en)`,
        },
        { label: 'Zulassungsbescheinigung', value: reichtNach ? 'fehlt noch, wird nachgereicht' : `${anzahlScheine} Datei(en)` },
      ],
    },
  ];
}
