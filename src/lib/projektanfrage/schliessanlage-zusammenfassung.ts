/*
 * Projektanfrage Schließanlage: Zusammenfassung für Abschluss, Vorgang und Vorgangsblatt (B28-OBJEKT-01, M4-A).
 * Der Server baut sie beim Absenden aus den geprüften Angaben noch einmal selbst. Nur relative Importe.
 */

import { formatCents, formatNumber } from '../format';
import type { SummarySection, UploadRef } from '../types';
import {
  CARD_LABELS,
  CONSULTATION_LABELS,
  CROSS_KEY_LABELS,
  CUSTOMER_LABELS,
  DESIRED_SYSTEM_LABELS,
  EXISTING_LABELS,
  HORIZON_LABELS,
  INSTALLATION_LABELS,
  KEIN_PAUSCHALPREIS,
  LIEFERZEIT_LANG,
  OBJEKTART_LABELS,
  TIMEFRAME_LABELS,
  UNTERLAGEN_ARTEN,
  VORHANGSCHLOSS,
  WERKSPROFIL,
  profilHinweis,
  type DoorEntry,
  type DoorTypeOption,
  type Lieferprofil,
  type ProjectData,
} from './schliessanlage-daten';
import {
  KNAUFZYLINDER,
  bauartText,
  bauformLabel,
  detailTexte,
  fotoHilft,
  istAnderesMass,
  istKurzmass,
  istProfilzylinder,
  schlossVon,
  systemName,
  teileText,
  zylinderSystem,
  type SystemWahl,
} from './schliessanlage-abus';
import { abusModell } from '../abus/systeme';
import { gefahrenfunktionEinseitig, gruppenTueren, isFilled, schluesselName, tuerName, type PlanDaten } from './schliessanlage-plan';
import type { Recommendation } from './schliessanlage-regeln';

/** Dateien der Zusammenfassung: Name und Art. */
export interface DateiName {
  name: string;
  category: UploadRef['category'];
}

type Bauform = Pick<DoorTypeOption, 'id' | 'label'>;
type SummaryRow = SummarySection['rows'][number];

const KEINE_ANGABE = 'Keine Angabe';

/** Not- und Gefahrenfunktion in Worten; bei BKS mit 27 mm gibt es sie nur einseitig (REQ-23). Für Überblick, Mails und PDF. */
export function gefahrenfunktionText(door: DoorEntry, marke: ProjectData['desiredSystem']): string {
  return `mit Not- und Gefahrenfunktion${gefahrenfunktionEinseitig(door, marke) ? ', nur einseitig von außen' : ''}`;
}

/** Beschriftung zu einem Auswahlwert, ohne Auswahl „Keine Angabe“. */
export function beschriftung(liste: Record<string, string>, wert: string): string {
  return liste[wert] ?? KEINE_ANGABE;
}

function freitext(wert: string, leer = 'Keine'): string {
  return isFilled(wert) ? wert.trim() : leer;
}

/** Stückzahl; 0 heißt vorgemerkt (REQ-43b). */
export function stueckText(anzahl: number): string {
  return anzahl === 0 ? 'vorgemerkt, noch nicht bestellt' : `${formatNumber(anzahl)} Stück`;
}

/** Maß einer Tür, immer erst außen, dann innen: beide Seiten, nur eine (halb gemessen) oder offen. */
export function masseText(door: Pick<DoorEntry, 'type' | 'measureA' | 'measureB'>): string {
  const schloss = schlossVon(door.type);
  if (schloss) return schloss.bestellmass;
  if (door.type === VORHANGSCHLOSS.id) return 'Größe klären wir im Angebot';
  if (!istProfilzylinder(door.type)) return 'Einbaumaß prüfen wir';
  if (door.measureA && door.measureB) return `außen ${door.measureA} / innen ${door.measureB} mm`;
  if (door.measureA) return `außen ${door.measureA} mm`;
  if (door.measureB) return `innen ${door.measureB} mm`;
  return 'Maß noch nicht gemessen';
}

/**
 * Eine Position des Schließplans in festen Worten und Zahlen, ohne Freitext: eine Quelle für Vorschau, Überblick, Mails
 * und PDF, damit alle dasselbe zeigen (A-202). Marke und Modell stehen an jedem Zylinder.
 */
export interface TuerPosition {
  bauform: string;
  /** „ABUS Bravus 2000“ oder „BKS“; leer, solange die Marke offen ist. */
  system: string;
  masse: string;
  /** Funktion, Besonderheit am Maß und feste Antworten zum Schloss. */
  merkmale: string[];
  anzahl: string;
}

export function tuerPosition(door: DoorEntry, w: SystemWahl, bauformen: Bauform[]): TuerPosition {
  return {
    bauform: bauformLabel(door.type, bauformen),
    system: zylinderSystem(w),
    masse: masseText(door),
    merkmale: [
      ...(door.type === KNAUFZYLINDER ? ['Knauf innen'] : []),
      ...(istKurzmass(door, w) ? ['verkürztes Maß'] : []),
      ...(istAnderesMass(door, w) ? ['anderes Maß, Preis auf Anfrage'] : []),
      ...(door.gefahrenfunktion ? [gefahrenfunktionText(door, w.desiredSystem)] : []),
      ...detailTexte(door, true),
    ],
    anzahl: stueckText(door.qty),
  };
}

/** Bauform, Marke und Modell, Maß, Merkmale und Stückzahl einer Tür in einer Zeile. */
export function tuerAngaben(door: DoorEntry, w: SystemWahl, bauformen: Bauform[]): string {
  const p = tuerPosition(door, w, bauformen);
  return [p.bauform, p.system, p.masse, ...p.merkmale, p.anzahl].filter(Boolean).join(' · ');
}

/** Modell und Ausführung der Anlage bei ABUS (A-202); bei anderen Marken und in älteren Anfragen keine Zeile. */
export function modellZeilen(d: SystemWahl & Pick<ProjectData, 'bauart'>): SummaryRow[] {
  const modell = d.desiredSystem === 'abus' ? abusModell(d.abusModell) : undefined;
  const bauart = bauartText(d);
  return [
    ...(modell ? [{ label: 'Modell', value: systemName(d) }] : []),
    ...(bauart ? [{ label: 'Ausführung', value: bauart }] : []),
  ];
}

/** Anzahl aller bestellten Schlüssel. */
export function schluesselGesamt(d: Pick<ProjectData, 'groups'>): number {
  return d.groups.reduce((summe, group) => summe + group.schluessel, 0);
}

/** Schließplan als Tabelle für die Anzeige vor dem Absenden (REQ-37): Türnamen und je Schlüssel die Nummern ab 1. */
export function planTabelle(d: PlanDaten): { tueren: string[]; schluessel: Array<{ name: string; tueren: number[] }> } {
  return {
    tueren: d.doors.map(tuerName),
    schluessel: d.groups.map((group, index) => ({
      name: schluesselName(group, index),
      tueren: gruppenTueren(d, group.uid).map((door) => d.doors.indexOf(door) + 1),
    })),
  };
}

/** Zeilen zur Lieferung (REQ-42, REQ-43n, REQ-44), gleich in Zusammenfassung, Mails und Schließplan-PDF. */
export function lieferZeilen(lieferprofil: Lieferprofil = WERKSPROFIL): SummaryRow[] {
  return [
    { label: 'Schlüsselprofil', value: profilHinweis(lieferprofil).zeile },
    { label: 'Sicherungskarte', value: `inklusive, ${formatCents(0)}` },
    { label: 'Lieferzeit', value: LIEFERZEIT_LANG },
  ];
}

function objektartText(d: ProjectData): string {
  if (d.objektart === 'anderes' && isFilled(d.objektartAnders)) return `Anderes Objekt: ${d.objektartAnders.trim()}`;
  return beschriftung(OBJEKTART_LABELS, d.objektart);
}

export function erweiterungText(d: Pick<ProjectData, 'expandDoors' | 'expandUsers'>): string {
  return [d.expandDoors ? 'weitere Türen' : '', d.expandUsers ? 'weitere Nutzer' : ''].filter(Boolean).join(', ') || 'Keine';
}

function dateien(liste: DateiName[], art: UploadRef['category']): SummaryRow {
  const namen = liste.filter((datei) => datei.category === art).map((datei) => datei.name);
  return { label: UNTERLAGEN_ARTEN[art] ?? art, value: namen.length ? namen.join(', ') : 'Keine Dateien' };
}

export function buildSummary(
  d: ProjectData,
  bauformen: Bauform[],
  unterlagen: DateiName[],
  rec: Recommendation,
  lieferprofil: Lieferprofil = WERKSPROFIL,
): SummarySection[] {
  const plan = planTabelle(d);
  const teile = teileText(d);
  return [
    {
      title: '1. Kundentyp',
      rows: [
        { label: 'Art des Auftraggebers', value: beschriftung(CUSTOMER_LABELS, d.customerType) },
        { label: 'Organisation', value: freitext(d.organisation, KEINE_ANGABE) },
        ...(d.customerType === 'mehrere-liegenschaften'
          ? [{ label: 'Übergreifende Schlüssel', value: beschriftung(CROSS_KEY_LABELS, d.crossPropertyKeys) }]
          : []),
        { label: 'Gewünschte Marke', value: beschriftung(DESIRED_SYSTEM_LABELS, d.desiredSystem) },
        ...modellZeilen(d),
      ],
    },
    {
      title: '2. Objekt',
      rows: [
        { label: 'Objektart', value: objektartText(d) },
        { label: 'Standort', value: freitext(d.standort, KEINE_ANGABE) },
        ...(d.objektart === 'mehrfamilienhaus' ? [{ label: 'Wohnungen', value: formatNumber(d.wohnungen) }] : []),
        { label: 'Gebäude', value: formatNumber(d.buildings) },
        { label: 'Liegenschaften', value: formatNumber(d.properties) },
        { label: 'Bereiche', value: formatNumber(d.areas) },
        { label: 'Türen (geschätzt)', value: formatNumber(d.doorCount) },
        { label: 'Zylinder und Schließstellen (geschätzt)', value: formatNumber(d.lockPoints) },
        { label: 'Personen mit Schlüssel (geschätzt)', value: formatNumber(d.userCount) },
        { label: 'Hinweise zum Objekt', value: freitext(d.objectNote) },
      ],
    },
    {
      title: '3. Bestehende Anlage',
      rows: [
        { label: 'Anlage vorhanden', value: beschriftung(EXISTING_LABELS, d.hasExisting) },
        { label: 'Hersteller', value: freitext(d.existingManufacturer, KEINE_ANGABE) },
        { label: 'System oder Anlagennummer', value: freitext(d.existingSystem, KEINE_ANGABE) },
        { label: 'Vorhandene Sicherungskarte', value: beschriftung(CARD_LABELS, d.securityCard) },
      ],
    },
    {
      title: '4. Erweiterung',
      rows: [
        { label: 'Geplante Ergänzungen', value: erweiterungText(d) },
        { label: 'Zeitliche Einschätzung', value: beschriftung(HORIZON_LABELS, d.expansionHorizon) },
        { label: 'Hinweise zur Erweiterung', value: freitext(d.expansionNote) },
      ],
    },
    {
      title: '5. Türen',
      rows: d.doors.map((door, index) => ({
        label: `Tür ${index + 1}`,
        value: [
          tuerName(door, index),
          tuerAngaben(door, d, bauformen),
          ...detailTexte(door).filter((text) => !detailTexte(door, true).includes(text)),
          ...(isFilled(door.note) ? [door.note.trim()] : []),
        ].join(' · '),
      })),
    },
    ...(teile
      ? [{ title: 'Zubehör und Ersatzteile', rows: [{ label: 'Teile auf Anfrage', value: teile }, { label: 'Angaben dazu', value: freitext(d.teileHinweis) }] }]
      : []),
    {
      title: '6. Schlüssel',
      rows: [
        ...plan.schluessel.map((schluessel, index) => ({
          label: `Schlüssel ${index + 1}`,
          value: [
            schluessel.name,
            `öffnet: ${schluessel.tueren.length ? schluessel.tueren.map((nr) => plan.tueren[nr - 1]).join(', ') : 'noch keine Tür'}`,
            stueckText(d.groups[index].schluessel),
          ].join(' · '),
        })),
        { label: 'Schlüssel gesamt', value: formatNumber(schluesselGesamt(d)) },
      ],
    },
    {
      // Der Schließplan, Zeile für Zeile: Welche Schlüssel öffnen diese Tür?
      title: 'Schließmatrix: Türen und Schlüssel',
      rows: plan.tueren.map((tuer, index) => ({
        label: tuer,
        value: plan.schluessel.filter((s) => s.tueren.includes(index + 1)).map((s) => s.name).join(', ') || 'kein Schlüssel',
      })),
    },
    {
      title: '7. Unterlagen',
      rows: [dateien(unterlagen, 'dokument'), dateien(unterlagen, 'grundriss'), ...(fotoHilft(d.doors) ? [dateien(unterlagen, 'objektfoto')] : [])],
    },
    {
      title: '8. Service',
      rows: [
        { label: 'Montage', value: beschriftung(INSTALLATION_LABELS, d.installation) },
        { label: 'Beratung', value: beschriftung(CONSULTATION_LABELS, d.consultation) },
        { label: 'Gewünschter Zeitraum', value: beschriftung(TIMEFRAME_LABELS, d.timeframe) },
        { label: 'Hinweise zum Service', value: freitext(d.serviceNote) },
      ],
    },
    { title: 'Lieferung', rows: lieferZeilen(lieferprofil) },
    {
      title: 'Einordnung (Vorschlag)',
      rows: [
        { label: 'Vorgeschlagenes System', value: rec.system },
        { label: 'Begründung', value: rec.reasons.join(' ') },
        { label: 'Verbindlichkeit', value: 'Vorschlag aus den Angaben. Wird im Beratungsgespräch geprüft.' },
        { label: 'Preis', value: KEIN_PAUSCHALPREIS },
      ],
    },
  ];
}
