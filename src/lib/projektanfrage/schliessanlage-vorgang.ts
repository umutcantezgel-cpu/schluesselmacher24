/*
 * Projektanfrage Schließanlage auf dem Server (B28-OBJEKT-01, M4-A): Prüfung mit zod, der Vorgang für `submitRecord`
 * und der Schließplan als PDF-Daten. Der Browser lädt diese Datei nicht. Nur relative Importe.
 */

import { z } from 'zod';

import { ABUS_MODELLE, type AbusModellId } from '../abus/systeme';
import { measureOptions } from '../cylinder-rules';
import { EBENE_TEXT } from '../konfigurator/schliessplan';
import type { SchliessplanSchnappschuss } from '../konfigurator/vorgang';
import type { ContactDetails, CylinderCatalog, SummarySection, UploadRef } from '../types';
import { DETAIL_HOECHSTENS, bauformenFuer, fotoHilft, istProfilzylinder, systemName, type SystemWahl } from './schliessanlage-abus';
import {
  INITIAL,
  KEIN_PAUSCHALPREIS,
  OBJEKTARTEN,
  SCHLIESSANLAGE_QUELLE,
  SCHLUESSEL_HOECHSTENS,
  TUEREN_HOECHSTENS,
  VORHANGSCHLOSS,
  WERKSPROFIL,
  WOHNUNGEN_HOECHSTENS,
  type DoorTypeOption,
  type Lieferprofil,
  type Objektart,
  type ProjectData,
} from './schliessanlage-daten';
import { bksInnen27, masseGueltig, type PlanDaten } from './schliessanlage-plan';
import { PRUEFSCHRITTE, buildPayloadBase, recommend, validateStep } from './schliessanlage-regeln';
import { buildSummary, planTabelle, tuerPosition } from './schliessanlage-zusammenfassung';

/** Bauformen der Schließanlage: aktive Formen des Zylinderkatalogs ohne Preise, dazu das Vorhangschloss (REQ-43e). */
export function bauformenAusKatalog(katalog: Pick<CylinderCatalog, 'forms'>): DoorTypeOption[] {
  const formen = katalog.forms
    .filter((form) => form.active)
    .map((form) => ({
      id: form.id,
      label: form.label,
      info: form.info,
      masseA: measureOptions(form),
      masseB: form.measures === 'beide' ? measureOptions(form) : [],
    }));
  return [...formen, VORHANGSCHLOSS];
}

/* ==========================================================================
   Schema
   ========================================================================== */

const text = (max: number) => z.string().trim().max(max);
const zahl = (max: number) => z.number().int().min(0).max(max);
const kennung = z.string().trim().min(1).max(80);

const OBJEKTART_WERTE = OBJEKTARTEN.map((o) => o.value) as [Objektart, ...Objektart[]];

const tuerSchema = z.object({
  uid: kennung,
  label: text(120),
  type: text(80),
  measureA: text(5),
  measureB: text(5),
  gefahrenfunktion: z.boolean(),
  qty: zahl(500),
  note: text(300),
  // Fehlt bei Zylindern und in älteren Vorgängen (A-202).
  details: z.record(z.string().max(40), text(DETAIL_HOECHSTENS)).optional(),
});

const MODELL_WERTE = ABUS_MODELLE.map((m) => m.id) as [AbusModellId, ...AbusModellId[]];

/** Form der Angaben aus dem Browser; Grenzen wie in den Feldern des Konfigurators. Unbekannte Felder fallen weg. */
export const projektSchema = z.object({
  customerType: z.enum(['', 'privat', 'unternehmen', 'hausverwaltung', 'oeffentlich', 'mehrere-liegenschaften', 'organisation']),
  organisation: text(200),
  desiredSystem: z.enum(['', 'bks', 'abus', 'offen']),
  // Vorgaben, damit ältere Vorgänge ohne Modell und Teile lesbar bleiben (A-202).
  abusModell: z.enum(['', ...MODELL_WERTE]).default(''),
  bauart: z.enum(['', 'kompakt', 'modular']).default(''),
  objektart: z.enum(['', ...OBJEKTART_WERTE]),
  objektartAnders: text(200),
  standort: text(200),
  wohnungen: zahl(WOHNUNGEN_HOECHSTENS),
  buildings: zahl(200),
  properties: zahl(200),
  areas: zahl(500),
  doorCount: zahl(2000),
  lockPoints: zahl(2000),
  userCount: zahl(5000),
  objectNote: text(2000),
  crossPropertyKeys: z.enum(['', 'ja', 'nein', 'unklar']),
  hasExisting: z.enum(['', 'ja', 'nein', 'unbekannt']),
  existingManufacturer: text(200),
  existingSystem: text(200),
  securityCard: z.enum(['', 'ja', 'nein', 'unbekannt']),
  expandDoors: z.boolean(),
  expandUsers: z.boolean(),
  expansionHorizon: z.enum(['', 'keine', 'absehbar', 'wahrscheinlich', 'offen']),
  expansionNote: text(2000),
  doors: z.array(tuerSchema).min(1).max(TUEREN_HOECHSTENS),
  teile: z.array(z.string().max(40)).max(10).default([]),
  teileHinweis: text(1000).default(''),
  groups: z.array(z.object({ uid: kennung, name: text(120), schluessel: zahl(2000) })).min(1).max(SCHLUESSEL_HOECHSTENS),
  access: z.record(z.string().max(80), z.array(z.string().max(80)).max(TUEREN_HOECHSTENS)).default({}),
  installation: z.enum(['', 'ja', 'nein', 'unklar']),
  consultation: z.enum(['', 'werkstatt', 'vor-ort', 'telefon', 'ausfuehrlich', 'schriftlich']),
  timeframe: z.enum(['', 'sofort', 'naechste-monate']),
  serviceNote: text(2000),
  consent: z.literal(true),
});

/**
 * Arten der Dateien, die dieser Konfigurator schickt; andere lehnt der Server ab. Fotos fragt er nur zu Schlössern und
 * Sonderformen ab, bei denen sie helfen (A-202), nie zu Türen und Zylindern (REQ-43j).
 */
const artErlaubt = (art: UploadRef['category'], d: Pick<ProjectData, 'doors'>) =>
  art === 'dokument' || art === 'grundriss' || (art === 'objektfoto' && fotoHilft(d.doors));

const eindeutig = (eintraege: Array<{ uid: string }>) => new Set(eintraege.map((x) => x.uid)).size === eintraege.length;

/**
 * Bauformen passend zu Marke und Modell, Maße aus der Liste der Bauform, bei BKS kein 27 mm innen (E-05), eindeutige
 * Kennungen (sonst ist die Matrix es nicht). Bei ABUS sind auch andere Maße erlaubt, geprüft in `validateStep`.
 */
function planGueltig(d: PlanDaten & SystemWahl, katalog: DoorTypeOption[]): boolean {
  const bauformen = bauformenFuer(d, katalog);
  const bekannt = new Set(['', ...bauformen.map((form) => form.id)]);
  const massErlaubt = (door: PlanDaten['doors'][number]) =>
    d.desiredSystem === 'abus' && istProfilzylinder(door.type)
      ? true
      : masseGueltig(door, bauformen) && !bksInnen27(d.desiredSystem, door.measureB);
  return (
    d.doors.every((door) => bekannt.has(door.type) && massErlaubt(door))
    && eindeutig(d.doors)
    && eindeutig(d.groups)
  );
}

/* ==========================================================================
   Vorgang
   ========================================================================== */

export type ProjektVorgang =
  | { ok: true; payload: Record<string, unknown>; summary: SummarySection[] }
  | { ok: false };

/**
 * Prüft das payload einer Projektanfrage und baut es neu: Angaben nach Schema, jede Schrittprüfung des
 * Konfigurators, Bauformen und Maße nur aus der Liste, Matrix nur mit vorhandenen Türen und Schlüsseln. Kontakt aus
 * der geprüften Eingabe, Empfehlung und Zusammenfassung vom Server; die Zusammenfassung des Browsers fällt weg.
 */
export function schliessanlageVorgang(
  payload: Record<string, unknown>,
  {
    contact,
    doorTypes,
    uploads,
    lieferprofil = WERKSPROFIL,
  }: {
    contact: ContactDetails;
    doorTypes: DoorTypeOption[];
    uploads: Array<Pick<UploadRef, 'fileName' | 'category'>>;
    /** Aus den Einstellungen; ein Wert aus dem Browser fällt mit dem Schema weg (REQ-42). */
    lieferprofil?: Lieferprofil;
  },
): ProjektVorgang {
  const form = projektSchema.safeParse(payload);
  if (!form.success) return { ok: false };
  if (uploads.some((u) => !artErlaubt(u.category, form.data))) return { ok: false };
  if (!planGueltig(form.data, doorTypes)) return { ok: false };

  const d = buildPayloadBase({ ...form.data, contact });
  if (!PRUEFSCHRITTE.every((schritt) => validateStep(d, schritt))) return { ok: false };

  const rec = recommend(d);
  const verwendet = new Set(d.doors.map((door) => door.type));
  return {
    ok: true,
    payload: {
      quelle: SCHLIESSANLAGE_QUELLE,
      ...d,
      // Bezeichnungen der gewählten Bauformen zum Zeitpunkt der Anfrage (wie der Planer-Schnappschuss).
      bauformen: Object.fromEntries(bauformenFuer(d, doorTypes).filter((t) => verwendet.has(t.id)).map((t) => [t.id, t.label])),
      gewuenschtesSystem: systemName(d),
      empfehlung: rec.system,
      empfehlungBegruendung: rec.reasons,
      lieferprofil,
    },
    summary: buildSummary(d, doorTypes, uploads.map((u) => ({ name: u.fileName, category: u.category })), rec, lieferprofil),
  };
}

/* ==========================================================================
   Schließplan als PDF vor dem Absenden (REQ-37)
   ========================================================================== */

/** Nur die Angaben des Plans: keine Kontaktdaten, keine Freitexte zu Objekt und Service. */
const planSchema = projektSchema.pick({ desiredSystem: true, abusModell: true, groups: true, access: true }).extend({
  doors: z.array(tuerSchema.omit({ note: true })).min(1).max(TUEREN_HOECHSTENS),
});

/** Schnappschuss des Schließplans für das PDF-Blatt: Türen und Schlüssel nummeriert, Matrix als Türnummern je Schlüssel. */
export function projektSchnappschuss(
  d: PlanDaten & SystemWahl,
  bauformen: Pick<DoorTypeOption, 'id' | 'label'>[],
  jetzt = new Date(),
): SchliessplanSchnappschuss {
  const plan = planTabelle(d);
  return {
    version: 1,
    erstellt: jetzt.toISOString(),
    system: systemName(d) || undefined,
    tueren: d.doors.map((door, index) => {
      const position = tuerPosition(door, d, bauformen);
      return {
        nr: index + 1,
        id: String(index + 1),
        bezeichnung: door.qty === 1 ? plan.tueren[index] : `${plan.tueren[index]} (${position.anzahl})`,
        bauform: [position.bauform, position.system].filter(Boolean).join(', '),
        masse: position.masse,
        ...(position.merkmale.length ? { funktion: position.merkmale.join(', ') } : {}),
      };
    }),
    schluessel: plan.schluessel.map((schluessel, index) => ({
      nr: index + 1,
      id: String(index + 1),
      bezeichnung: schluessel.name,
      anzahl: d.groups[index].schluessel,
      reserve: 0,
      ebene: EBENE_TEXT[schluessel.tueren.length === d.doors.length ? 'generalhauptschluessel' : schluessel.tueren.length === 1 ? 'einzelschluessel' : 'gruppenschluessel'],
      tueren: schluessel.tueren,
    })),
    masseGeprueft: false,
    preis: { art: 'angebot', text: KEIN_PAUSCHALPREIS },
    wuensche: [],
  };
}

/** Schließplan aus dem Formularfeld der PDF-Route (JSON); `null`, wenn er nicht den Regeln des Konfigurators folgt. */
export function planAusFormular(roh: unknown, bauformen: DoorTypeOption[]): SchliessplanSchnappschuss | null {
  let daten: unknown;
  try {
    daten = JSON.parse(typeof roh === 'string' ? roh : '');
  } catch {
    return null;
  }
  const form = planSchema.safeParse(daten);
  if (!form.success) return null;
  const d = buildPayloadBase({ ...INITIAL, ...form.data, doors: form.data.doors.map((door) => ({ ...door, note: '' })) });
  if (!planGueltig(d, bauformen) || !validateStep(d, 'tueren') || !validateStep(d, 'berechtigungen')) return null;
  return projektSchnappschuss(d, bauformen);
}
