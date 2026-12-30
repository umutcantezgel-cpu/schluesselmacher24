/*
 * Projektanfrage Schließanlage: ABUS mit Modell, Maßraster, Vorhängeschlössern und Sonderformen (A-202, Vorgabe des
 * Inhabers vom 30.12.2026, Seiten 3 bis 10). Modelle, Maße und Zuordnung stehen in `../abus/systeme`; hier steht, was
 * daraus im Schließplan wird. BKS und „noch offen“ bleiben bei den Maßlisten des Katalogs (`schliessanlage-plan.ts`).
 * Reine Funktionen, nur relative Importe.
 */

import {
  ABUS_HALB_INNEN_MM,
  ABUS_MASSE_MM,
  ABUS_SCHLOESSER,
  abusModell,
  abusModellName,
  abusSchloss,
  kurzmasseFuer,
  schlossPasst,
  schloesserFuer,
  type AbusSchloss,
  type AbusSerie,
} from '../abus/systeme';
import { DESIRED_SYSTEM_LABELS, DOPPELZYLINDER, VORHANGSCHLOSS, type DoorEntry, type DoorTypeOption, type ProjectData } from './schliessanlage-daten';

/** Marke und Modell der Anlage: davon hängen Bauformen, Maße und Schlösser ab. */
export type SystemWahl = Pick<ProjectData, 'desiredSystem' | 'abusModell'>;

/** „ABUS Bravus 2000“, „BKS“ oder der Satz zur offenen Marke; ältere Anfragen nennen nur „ABUS“. */
export function systemName(w: SystemWahl): string {
  const modell = w.desiredSystem === 'abus' ? abusModell(w.abusModell) : undefined;
  if (modell) return abusModellName(modell);
  return w.desiredSystem === '' ? '' : DESIRED_SYSTEM_LABELS[w.desiredSystem];
}

/** Marke und Modell je Zylinder; ohne Entscheidung für eine Marke nichts. */
export function zylinderSystem(w: SystemWahl): string {
  return w.desiredSystem === 'offen' ? '' : systemName(w);
}

/* ==========================================================================
   Bauformen
   ========================================================================== */

export const HALBZYLINDER = 'halbzylinder';
export const KNAUFZYLINDER = 'knaufzylinder';
export const HEBELZYLINDER = 'hebelzylinder';
export const AUSSENRUNDZYLINDER = 'aussenrundzylinder';

/** Kennung der Bauform zu einem Vorhängeschloss: „schloss-86ti45“. */
const SCHLOSS = 'schloss-';
export const schlossTyp = (id: AbusSchloss['id']) => `${SCHLOSS}${id}`;
/** Das ABUS-Schloss zu einer Bauform; bei Zylindern `undefined`. */
export function schlossVon(type: string): AbusSchloss | undefined {
  return type.startsWith(SCHLOSS) ? abusSchloss(type.slice(SCHLOSS.length)) : undefined;
}

const schlossForm = (schloss: AbusSchloss): DoorTypeOption => ({
  id: schlossTyp(schloss.id),
  label: schloss.titel,
  info: { title: schloss.name, body: `${schloss.umfang} Es steht als eigene Position im Schließplan.` },
  masseA: [],
  masseB: [],
});

const SONDERFORMEN: DoorTypeOption[] = [
  {
    id: HEBELZYLINDER,
    label: 'Hebelzylinder Ø 24 mm',
    info: { title: 'Hebelzylinder', body: 'Für Briefkasten, Schrank oder Schaltkasten. Er bewegt innen einen Hebel statt einer Schließnase.' },
    masseA: [],
    masseB: [],
  },
  {
    id: AUSSENRUNDZYLINDER,
    label: 'Außenrundzylinder Typ A, Ø 28 mm',
    info: { title: 'Außenrundzylinder', body: 'Runder Zylinder für ein Zusatzschloss an der Tür. Die Maße eines Profilzylinders gelten hier nicht.' },
    masseA: [],
    masseB: [],
  },
];

/** Alle Formen, die es nur bei ABUS gibt; ihre Bezeichnung steht fest und braucht keinen Katalog. */
const ABUS_FORMEN = [...ABUS_SCHLOESSER.map(schlossForm), ...SONDERFORMEN];
const istAbusForm = (type: string) => ABUS_FORMEN.some((form) => form.id === type);

/** Wählbare Bauformen zu Marke und Modell. Bei ABUS mit dem Raster des Herstellers und nur mit passenden Schlössern. */
export function bauformenFuer(w: SystemWahl, katalog: DoorTypeOption[]): DoorTypeOption[] {
  if (w.desiredSystem !== 'abus') return katalog;
  const zylinder = katalog
    .filter((form) => form.id !== VORHANGSCHLOSS.id)
    .map((form) => ({ ...form, masseA: [...ABUS_MASSE_MM], masseB: form.masseB.length ? [...ABUS_MASSE_MM] : [] }));
  return [...zylinder, ...schloesserFuer(w.abusModell, 'schliessanlage').map(schlossForm), ...SONDERFORMEN];
}

/** Bezeichnung einer Bauform, auch für die Formen von ABUS, die nicht im Katalog stehen. */
export function bauformLabel(type: string, bauformen: Pick<DoorTypeOption, 'id' | 'label'>[]): string {
  return [...bauformen, ...ABUS_FORMEN].find((form) => form.id === type)?.label ?? 'Bauform offen';
}

/** Hat die Bauform ein Außen- und Innenmaß wie ein Profilzylinder? Auch, solange sie noch offen ist. */
export function istProfilzylinder(type: string): boolean {
  return ['', DOPPELZYLINDER, KNAUFZYLINDER, HALBZYLINDER].includes(type);
}

/** Gewähltes Schloss, das es für dieses Modell nicht gibt; der Kunde entscheidet selbst, was an seine Stelle tritt. */
export function schlossKonflikt(door: Pick<DoorEntry, 'type'>, w: SystemWahl): AbusSchloss | undefined {
  const schloss = w.desiredSystem === 'abus' && w.abusModell ? schlossVon(door.type) : undefined;
  return schloss && !schlossPasst(w.abusModell, schloss.id, 'schliessanlage') ? schloss : undefined;
}

/** Das 86TI/45 passt zu jedem Modell und ist darum der Ersatz, den wir vorschlagen. */
export const ERSATZSCHLOSS = abusSchloss('86ti45')!;

/** Gibt es die Bauform bei dieser Marke? Ob ein Schloss zum Modell passt, sagt `schlossKonflikt`. */
export function bauformErlaubt(type: string, marke: ProjectData['desiredSystem']): boolean {
  return marke === 'abus' ? type !== VORHANGSCHLOSS.id : !istAbusForm(type);
}

/* ==========================================================================
   Maße: erst außen (A), dann innen (B)
   ========================================================================== */

type Masse = Pick<DoorEntry, 'type' | 'measureA' | 'measureB'>;

/** Regelmaße zur Auswahl. Bei 28 mm außen gibt es innen nur die verkürzten Gegenstücke (28/32 bis 28/47). */
export function abusMasse(door: Pick<DoorEntry, 'type' | 'measureA'>, modell: ProjectData['abusModell']): { aussen: number[]; innen: number[] } {
  if (door.type === HALBZYLINDER) return { aussen: [...ABUS_MASSE_MM], innen: [ABUS_HALB_INNEN_MM] };
  const kurz = kurzmasseFuer(modell);
  const zurKurzenSeite = kurz.filter(([a]) => String(a) === door.measureA).map(([, b]) => b);
  return {
    aussen: [...new Set(kurz.map(([a]) => a)), ...ABUS_MASSE_MM],
    innen: zurKurzenSeite.length ? zurKurzenSeite : [...ABUS_MASSE_MM],
  };
}

const inListe = (wert: string, liste: number[]) => wert === '' || liste.some((mm) => String(mm) === wert);

/** Steht das Maß im Raster des Modells, auch halb gemessen? */
function istRegelmass(door: Masse, modell: ProjectData['abusModell']): boolean {
  const { aussen, innen } = abusMasse(door, modell);
  return inListe(door.measureA, aussen) && inListe(door.measureB, innen);
}

/** Verkürzter Zylinder, z. B. 28/32 mm. */
export function istKurzmass(door: Masse, w: SystemWahl): boolean {
  return (
    w.desiredSystem === 'abus'
    && door.type !== HALBZYLINDER
    && kurzmasseFuer(w.abusModell).some(([a, b]) => String(a) === door.measureA && String(b) === door.measureB)
  );
}

/** Maß außerhalb des Rasters: bleibt genau so stehen, wie der Kunde es nennt, und wird einzeln angeboten. */
export function istAnderesMass(door: Masse, w: SystemWahl): boolean {
  return w.desiredSystem === 'abus' && istProfilzylinder(door.type) && !istRegelmass(door, w.abusModell);
}

export const MASS_MIN_MM = 10;
export const MASS_MAX_MM = 200;

/** Millimeter als Text: ganze Zahl oder eine Nachkommastelle, ohne Runden. */
function massLesbar(wert: string): boolean {
  if (!/^[1-9]\d{0,2}(?:,[1-9])?$/.test(wert)) return false;
  const mm = Number(wert.replace(',', '.'));
  return mm >= MASS_MIN_MM && mm <= MASS_MAX_MM;
}

/** Eingabe eines anderen Maßes säubern: nur Ziffern und ein Komma, keine führende Null. */
export function massEingabe(roh: string): string {
  const [ganz, ...rest] = roh.replace(/\./g, ',').replace(/[^\d,]/g, '').split(',');
  const zahl = ganz.replace(/^0+/, '').slice(0, 3);
  return rest.length ? `${zahl},${rest.join('').slice(0, 1)}` : zahl;
}

/** Was an einem anderen Maß noch fehlt, in einem Satz; leer, wenn es so in die Anfrage kann. */
export function massFehler(door: Masse, w: SystemWahl): string {
  if (!istAnderesMass(door, w)) return '';
  const seiten: Array<[string, string]> = [['außen', door.measureA], ...(door.type === HALBZYLINDER ? [] : [['innen', door.measureB] as [string, string]])];
  for (const [seite, wert] of seiten) {
    if (wert === '') return `Tragen Sie auch das Maß ${seite} ein.`;
    if (!massLesbar(wert)) return `Das Maß ${seite} liegt zwischen ${MASS_MIN_MM} und ${MASS_MAX_MM} mm, höchstens mit einer Nachkommastelle.`;
  }
  // Beim Halbzylinder ist die zweite Seite fest; ein anderer Wert kommt nicht aus dem Konfigurator.
  return door.type === HALBZYLINDER && !inListe(door.measureB, [ABUS_HALB_INNEN_MM]) ? 'Beim Halbzylinder ist die Innenseite fest 10 mm.' : '';
}

/** Feste zweite Seite des Halbzylinders eintragen, sobald die Schlüsselseite feststeht. */
export function mitFesterInnenseite(door: DoorEntry, marke: ProjectData['desiredSystem']): DoorEntry {
  return marke === 'abus' && door.type === HALBZYLINDER && door.measureA !== '' && door.measureB === '' ? { ...door, measureB: String(ABUS_HALB_INNEN_MM) } : door;
}

/* ==========================================================================
   Zusatzangaben zu Schlössern und Sonderformen
   ========================================================================== */

export interface Zusatzfeld {
  id: string;
  label: string;
  hint?: string;
  /** Feste Antworten; ohne sie ein Textfeld. */
  optionen?: Record<string, string>;
  /** Ohne Antwort geht es im Schritt Türen nicht weiter. */
  pflicht?: true;
  /** Nur zeigen, wenn ein anderes Feld diesen Wert hat. */
  wenn?: [feld: string, wert: string];
}

const ZUSATZFELDER: Record<string, Zusatzfeld[]> = {
  [schlossTyp('v83')]: [
    { id: 'vorhanden', label: 'Ist schon ein Schloss der Serie 83 vorhanden?', optionen: { ja: 'Ja', nein: 'Nein' }, pflicht: true },
    {
      id: 'bezeichnung',
      label: 'Genaue Bezeichnung des Schlosses',
      hint: 'Oder laden Sie im Schritt Unterlagen ein Foto hoch.',
      wenn: ['vorhanden', 'ja'],
    },
    { id: 'koerper', label: 'Gewünschter Schlosskörper', hint: 'Zum Beispiel Breite und Höhe des Bügels.', wenn: ['vorhanden', 'nein'] },
  ],
  [HEBELZYLINDER]: [
    { id: 'einsatzort', label: 'Einsatzort', hint: 'Zum Beispiel Briefkasten oder Schaltkasten.' },
    { id: 'richtung', label: 'Öffnungsrichtung', optionen: { links: 'Nach links', rechts: 'Nach rechts', unklar: 'Weiß ich nicht' } },
    { id: 'hebel', label: 'Vorhandener Hebel', hint: 'Länge und Form. Am besten laden Sie im Schritt Unterlagen ein Foto mit Maß hoch.' },
  ],
  [AUSSENRUNDZYLINDER]: [
    { id: 'hersteller', label: 'Hersteller des Zusatzschlosses' },
    { id: 'typ', label: 'Typ des Zusatzschlosses', hint: 'Ein Foto der Aufnahme laden Sie im Schritt Unterlagen hoch.' },
  ],
};

export const DETAIL_HOECHSTENS = 200;

/** Felder, die zu Bauform und bisherigen Antworten passen. */
export function zusatzfelder(door: Pick<DoorEntry, 'type' | 'details'>): Zusatzfeld[] {
  return (ZUSATZFELDER[door.type] ?? []).filter((feld) => !feld.wenn || door.details?.[feld.wenn[0]] === feld.wenn[1]);
}

/** Nur Angaben zu sichtbaren Feldern, bei festen Antworten nur bekannte; ohne Angabe `undefined`. */
export function gueltigeDetails(door: Pick<DoorEntry, 'type' | 'details'>, nurAuswahl = false): Record<string, string> | undefined {
  const paare = zusatzfelder(door).flatMap((feld): Array<[string, string]> => {
    const wert = door.details?.[feld.id]?.trim() ?? '';
    if (!wert || (feld.optionen ? !Object.hasOwn(feld.optionen, wert) : nurAuswahl)) return [];
    return [[feld.id, wert]];
  });
  return paare.length ? Object.fromEntries(paare) : undefined;
}

/** Angaben in Worten. `nurAuswahl` lässt Freitext weg: für Mails und das PDF an der Eingangsbestätigung. */
export function detailTexte(door: Pick<DoorEntry, 'type' | 'details'>, nurAuswahl = false): string[] {
  const details = gueltigeDetails(door, nurAuswahl) ?? {};
  return zusatzfelder(door)
    .filter((feld) => details[feld.id])
    .map((feld) => `${feld.label}${feld.label.endsWith('?') ? '' : ':'} ${feld.optionen?.[details[feld.id]] ?? details[feld.id]}`);
}

/** Hier hilft ein Foto: beim Schließeinsatz für ein vorhandenes Schloss und bei beiden Sonderformen. */
export function fotoHilft(doors: Pick<DoorEntry, 'type' | 'details'>[]): boolean {
  return doors.some(
    (door) => door.type === HEBELZYLINDER || door.type === AUSSENRUNDZYLINDER || (door.type === schlossTyp('v83') && door.details?.vorhanden === 'ja'),
  );
}

/* ==========================================================================
   Ausführung und Teile
   ========================================================================== */

export const BAUART_LABELS = { kompakt: 'Kompakte Zylinder', modular: 'Modulare Zylinder' } as const;

const serieVon = (w: SystemWahl): AbusSerie | undefined => (w.desiredSystem === 'abus' ? abusModell(w.abusModell)?.serie : undefined);

/** Fragt der Konfigurator nach kompakt oder modular? Nur bei Vitess, dort gibt es beides. */
export const mitBauart = (w: SystemWahl) => serieVon(w) === 'Vitess';

/** Zeile „Ausführung“ in Zusammenfassung und Mails; bei Magtec und BKS keine. */
export function bauartText(d: SystemWahl & Pick<ProjectData, 'bauart'>): string {
  if (serieVon(d) === 'Bravus') return 'Modulare Zylinder, Aufpreis nennen wir im Angebot';
  if (!mitBauart(d)) return '';
  return d.bauart === '' ? 'Kompakt oder modular noch offen' : BAUART_LABELS[d.bauart];
}

const TEILE: Array<{ id: string; label: string; serien: AbusSerie[] }> = [
  { id: 'modulstege', label: 'Modulstege', serien: ['Vitess', 'Bravus', 'Magtec'] },
  { id: 'haelften', label: 'Hälftensätze', serien: ['Vitess', 'Bravus', 'Magtec'] },
  { id: 'langer-hals', label: 'Schlüssel mit langem Hals', serien: ['Bravus'] },
  { id: 'schraube', label: 'Befestigungsschraube in Wunschlänge', serien: ['Vitess', 'Bravus', 'Magtec'] },
];

/** Teile, die zum gewählten Modell angefragt werden können. */
export function teileFuer(w: SystemWahl): Array<{ id: string; label: string }> {
  const serie = serieVon(w);
  return serie ? TEILE.filter((teil) => teil.serien.includes(serie)) : [];
}

/** Gewählte Teile in Worten, leer ohne Wahl. */
export function teileText(d: SystemWahl & Pick<ProjectData, 'teile'>): string {
  return teileFuer(d).filter((teil) => d.teile.includes(teil.id)).map((teil) => teil.label).join(', ');
}
