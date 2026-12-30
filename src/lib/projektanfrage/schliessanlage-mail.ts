/*
 * Projektanfrage Schließanlage: Zeilen für Kundenmail und Betriebsmail (B28-OBJEKT-01, M4-A). Nur relative Importe.
 */

import { z } from 'zod';

import { formatNumber } from '../format';
import type { UploadRef } from '../types';
import {
  CARD_LABELS,
  CONSULTATION_LABELS,
  CROSS_KEY_LABELS,
  CUSTOMER_LABELS,
  DESIRED_SYSTEM_LABELS,
  EXISTING_LABELS,
  HORIZON_LABELS,
  INITIAL,
  INSTALLATION_LABELS,
  OBJEKTART_LABELS,
  SCHLIESSANLAGE_QUELLE,
  TIMEFRAME_LABELS,
  UNTERLAGEN_ARTEN,
  WERKSPROFIL,
  type Lieferprofil,
  type ProjectData,
} from './schliessanlage-daten';
import { detailTexte, teileText } from './schliessanlage-abus';
import { isFilled } from './schliessanlage-plan';
import { projektSchema } from './schliessanlage-vorgang';
import { beschriftung, erweiterungText, lieferZeilen, modellZeilen, planTabelle, schluesselGesamt, stueckText, tuerAngaben } from './schliessanlage-zusammenfassung';

/** Freie Angaben, die die Mail nur als „übermittelt“ nennt (Schutz vor Missbrauch der Mail, kunde-eingang.ts). */
function freieAngaben(d: ProjectData): string[] {
  return [
    isFilled(d.organisation) ? 'Organisation' : '',
    isFilled(d.objektartAnders) ? 'Beschreibung des Objekts' : '',
    isFilled(d.standort) ? 'Standort' : '',
    isFilled(d.objectNote) ? 'Hinweise zum Objekt' : '',
    isFilled(d.existingManufacturer) ? 'Hersteller der bestehenden Anlage' : '',
    isFilled(d.existingSystem) ? 'System oder Anlagennummer' : '',
    isFilled(d.expansionNote) ? 'Hinweise zur Erweiterung' : '',
    d.doors.some((door) => isFilled(door.label)) ? 'Bezeichnungen der Türen' : '',
    d.doors.some((door) => isFilled(door.note)) ? 'Bemerkungen zu Türen' : '',
    d.doors.some((door) => detailTexte(door).length > detailTexte(door, true).length) ? 'Angaben zu Schlössern und Sonderformen' : '',
    isFilled(d.teileHinweis) ? 'Angaben zu Zubehör und Ersatzteilen' : '',
    d.groups.some((group) => isFilled(group.name)) ? 'Namen der Schlüssel' : '',
    isFilled(d.serviceNote) ? 'Hinweise zum Service' : '',
  ].filter(Boolean);
}

/** Zeile der Mails, die die ausgefüllten Freitextfelder nennt (ohne ihren Inhalt). */
export const FREIE_ANGABEN_HINWEIS = 'Außerdem übermittelt';

const gespeichertSchema = projektSchema.extend({
  quelle: z.literal(SCHLIESSANLAGE_QUELLE),
  bauformen: z.record(z.string(), z.string()).default({}),
  // Profil zum Zeitpunkt der Anfrage (REQ-42); ältere Vorgänge haben keines und kamen im Werksprofil.
  lieferprofil: z
    .union([z.object({ profil: z.literal('werksprofil') }), z.object({ profil: z.literal('eigenprofil'), text: z.string() })])
    .default(WERKSPROFIL),
});

/** Angaben eines gespeicherten Vorgangs für Mails und Schließplan-Kopie; `null`, wenn er nicht aus diesem Konfigurator stammt. */
export function projektAusPayload(
  payload: Record<string, unknown> | undefined,
): { d: ProjectData; bauformen: Record<string, string>; lieferprofil: Lieferprofil } | null {
  const gelesen = gespeichertSchema.safeParse(payload);
  if (!gelesen.success) return null;
  const { bauformen, lieferprofil, ...rest } = gelesen.data;
  return { d: { ...rest, contact: INITIAL.contact }, bauformen, lieferprofil };
}

/**
 * Alle Auswahlwerte, Zahlen und Anhänge der Anfrage als Zeilen für die Mails: Bezeichnungen aus festen Listen
 * und dem Katalog, Zahlen, die Matrix als Türnummern, Unterlagen nach Art und Anzahl. Freitext und
 * Dateinamen nennt die Mail nur als „übermittelt“ (sie stehen im Vorgang, im Vorgangsblatt und auf der
 * Vorgangsseite). `null`, wenn das payload nicht aus diesem Konfigurator stammt.
 */
export function schliessanlageMailZeilen(
  payload: Record<string, unknown> | undefined,
  uploads: Array<Pick<UploadRef, 'category'>>,
): Array<[string, string]> | null {
  const gelesen = projektAusPayload(payload);
  if (!gelesen) return null;
  const { d, bauformen, lieferprofil } = gelesen;
  const frei = freieAngaben(d);
  const teile = teileText(d);
  const formen = Object.entries(bauformen).map(([id, label]) => ({ id, label }));
  return [
    ['Art des Auftraggebers', beschriftung(CUSTOMER_LABELS, d.customerType)],
    ...(d.customerType === 'mehrere-liegenschaften'
      ? [['Übergreifende Schlüssel', beschriftung(CROSS_KEY_LABELS, d.crossPropertyKeys)] as [string, string]]
      : []),
    ['Gewünschte Marke', beschriftung(DESIRED_SYSTEM_LABELS, d.desiredSystem)],
    ...modellZeilen(d).map((zeile): [string, string] => [zeile.label, zeile.value]),
    ['Objektart', beschriftung(OBJEKTART_LABELS, d.objektart)],
    ...(d.objektart === 'mehrfamilienhaus' ? [['Wohnungen', formatNumber(d.wohnungen)] as [string, string]] : []),
    ['Gebäude', formatNumber(d.buildings)],
    ['Liegenschaften', formatNumber(d.properties)],
    ['Bereiche', formatNumber(d.areas)],
    ['Türen (geschätzt)', formatNumber(d.doorCount)],
    ['Zylinder und Schließstellen (geschätzt)', formatNumber(d.lockPoints)],
    ['Personen mit Schlüssel (geschätzt)', formatNumber(d.userCount)],
    ['Bestehende Anlage', beschriftung(EXISTING_LABELS, d.hasExisting)],
    ...(d.hasExisting === 'ja' ? [['Vorhandene Sicherungskarte', beschriftung(CARD_LABELS, d.securityCard)] as [string, string]] : []),
    ['Geplante Ergänzungen', erweiterungText(d)],
    ['Zeitliche Einschätzung', beschriftung(HORIZON_LABELS, d.expansionHorizon)],
    ...d.doors.map((door, index): [string, string] => [`Tür ${index + 1}`, tuerAngaben(door, d, formen)]),
    ...(teile ? [['Teile auf Anfrage', teile] as [string, string]] : []),
    ...planTabelle(d).schluessel.map((schluessel, index): [string, string] => [
      `Schlüssel ${index + 1}`,
      `öffnet ${schluessel.tueren.length ? `Tür ${schluessel.tueren.join(', ')}` : 'noch keine Tür'} · ${stueckText(d.groups[index].schluessel)}`,
    ]),
    ['Schlüssel gesamt', formatNumber(schluesselGesamt(d))],
    ['Montage', beschriftung(INSTALLATION_LABELS, d.installation)],
    ['Beratung', beschriftung(CONSULTATION_LABELS, d.consultation)],
    ['Gewünschter Zeitraum', beschriftung(TIMEFRAME_LABELS, d.timeframe)],
    ...lieferZeilen(lieferprofil).map((zeile): [string, string] => [zeile.label, zeile.value]),
    ['Unterlagen', unterlagenText(uploads)],
    ...(frei.length ? [[FREIE_ANGABEN_HINWEIS, frei.join(', ')] as [string, string]] : []),
  ];
}

/** Anhänge nach Art und Anzahl, ohne Dateinamen. */
function unterlagenText(uploads: Array<Pick<UploadRef, 'category'>>): string {
  const teile = (['dokument', 'grundriss', 'objektfoto'] as const).flatMap((art) => {
    const n = uploads.filter((u) => u.category === art).length;
    return n ? [`${UNTERLAGEN_ARTEN[art]} (${n})`] : [];
  });
  return teile.length ? teile.join(', ') : 'Keine Dateien';
}
