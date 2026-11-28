import { formatCents, formatMillimeter } from '@/lib/format';

import type {
  SystemAusfuehrung,
  SystemBauform,
  SystemBestellung,
  SystemEinzelZylinder,
  SystemGruppe,
  SystemRegeln,
  SystemWeg,
  SystemZylinder,
  ZylinderSystemDaten,
} from './typen';

/* ==========================================================================
   Zylindersysteme nach Maß: gemeinsamer Fachkern (Pakete B28-PZ88-01, B28-MAGTEC-01)

   Rein, ohne React und ohne Server: Konfiguratoren, Warenkorb, Kasse, Anfrage und die Bestellprüfung
   auf dem Server rechnen mit denselben Funktionen, für BKS PZ 88 wie für ABUS Magtec.1500. Preise und
   Maße kommen nur aus den Daten des Systems; diese Datei enthält keine Preiszahl.

   Preisformel: Stufen(x) = 0 unter `ersteStufeAbMm`, sonst (x − grundMm) / stufeMm.
   Stückpreis = Grundpreis + Zuschlag je Stufe und Seite × (Stufen(außen) + Stufen(innen)).
   Grundpreis: Doppelzylinder, mit Gefahrenfunktion zuzüglich Aufpreis; Knaufzylinder (Gefahrenfunktion
   ohne eigenen Aufpreis); Halbzylinder (nur ein wählbares Maß).
   Schlüssel: je Schließung frei wählbar, einige enthalten, jeder weitere einzeln. Einzelschließung:
   jeder Zylinder ist eine eigene Schließung. Gruppe: eine Schließung; die enthaltenen Schlüssel und
   die Grenzen gelten je Schließung (PZ 88) oder je Zylinder der Gruppe (Magtec, `schluesselJe`).
   ========================================================================== */

/**
 * Grenzen eines Bestellwegs. Keine Preise, sondern Schutz vor Unsinn (der Inhaberin als Rückfrage
 * gemeldet): Darüber führt der Weg in die kostenlose Anfrage für Schließanlagen.
 */
export const SYSTEM_GRENZEN = {
  /** Einzelschließung: Zylinder je Warenkorbposition (Stückzahlen zusammen). */
  einzelZylinder: 30,
  /** Gruppen: Schließgruppen je Warenkorbposition. */
  gruppen: 10,
  /** Gruppen: Zylinder je Schließgruppe (Stückzahlen zusammen). */
  zylinderJeGruppe: 30,
  /** Länge einer Türbezeichnung in Zeichen. */
  tuerZeichen: 60,
  /** Länge eines Gruppennamens in Zeichen. */
  gruppenZeichen: 40,
} as const;

/** Kostenlose Anfrage für größere Vorhaben (über den Grenzen). */
export const SCHLIESSANLAGEN_ANFRAGE = '/schliessanlagen';

export const BAUFORMEN: readonly SystemBauform[] = ['doppelzylinder', 'knaufzylinder', 'halbzylinder'];

/** Sind die Preise des Systems zum Verkauf freigegeben? Ohne Angabe ja (BKS PZ 88). */
export function preiseBestaetigt(daten: Pick<ZylinderSystemDaten, 'preiseBestaetigt'>): boolean {
  return daten.preiseBestaetigt !== false;
}

/** Sichtbarer Hinweis, solange die Preise eines Systems nicht freigegeben sind (Wortlaut des Paketauftrags). */
export const PREISE_IN_ABSTIMMUNG = 'Preise in Abstimmung, Bestellung bald möglich';

/**
 * Meldung für Warenkorb, Kasse und Server, wenn die Preise eines Systems nicht freigegeben sind; sonst
 * `null`. Der Weg ist die kostenlose Anfrage im Konfigurator (Muster FA-SHOP-04 „Preis nicht bestätigt“).
 */
export function preisSperre(daten: Pick<ZylinderSystemDaten, 'name' | 'preiseBestaetigt'>): string | null {
  return preiseBestaetigt(daten)
    ? null
    : `Die Preise für ${daten.name} sind noch in Abstimmung; bestellen können Sie bald. Bis dahin schicken Sie Ihre Zusammenstellung bitte im Konfigurator als kostenlose Anfrage.`;
}

/* ---------- Ausführungen und Maße ---------------------------------------- */

export function ausfuehrungVon<A extends SystemAusfuehrung>(daten: { ausfuehrungen: A[] }, id: string): A | undefined {
  return daten.ausfuehrungen.find((a) => a.id === id);
}

/** Ausführungen einer Bauform in der Reihenfolge der Daten. */
export function ausfuehrungenDerBauform<A extends SystemAusfuehrung>(daten: { ausfuehrungen: A[] }, bauform: SystemBauform): A[] {
  return daten.ausfuehrungen.filter((a) => a.bauform === bauform);
}

/** Bauformen, für die es mindestens eine Ausführung gibt. */
export function angeboteneBauformen(daten: { ausfuehrungen: SystemAusfuehrung[] }): SystemBauform[] {
  return BAUFORMEN.filter((b) => daten.ausfuehrungen.some((a) => a.bauform === b));
}

/** Hat die Ausführung ein wählbares Innenmaß? Der Halbzylinder hat nur ein Maß (Schlüsselseite). */
export function hatInnenmass(a: SystemAusfuehrung): boolean {
  return a.innenMm !== undefined;
}

/** „Doppelzylinder, Einseitige Gefahrenfunktion außen“. */
export function ausfuehrungsName(a: SystemAusfuehrung): string {
  return `${a.label}, ${a.funktionLabel}`;
}

/** Beschriftung eines Maßes je Ausführung; A und B wie in der Maßzeichnung. */
export function massBezeichnung(a: SystemAusfuehrung, seite: 'aussen' | 'innen'): string {
  if (!hatInnenmass(a)) return 'Maß A (Schlüsselseite)';
  if (seite === 'innen') return a.bauform === 'knaufzylinder' ? 'Innenmaß B (Knaufseite)' : 'Innenmaß B';
  if (a.bauform === 'knaufzylinder') return 'Außenmaß A (Schlüsselseite)';
  if (a.funktion === 'gf-einseitig-aussen') return 'Außenmaß A (Seite mit Gefahrenfunktion)';
  return 'Außenmaß A';
}

/**
 * „außen 31 mm / innen 35 mm“ oder beim Halbzylinder „31 mm (Schlüsselseite)“; mit fester zweiter Seite
 * „30 mm (Schlüsselseite) / innen 10 mm fest“.
 */
export function masseText(a: SystemAusfuehrung | undefined, aussenMm: number, innenMm?: number): string {
  if (a && !hatInnenmass(a)) {
    const schluesselseite = `${formatMillimeter(aussenMm)} (Schlüsselseite)`;
    return a.festesInnenMm === undefined ? schluesselseite : `${schluesselseite} / innen ${formatMillimeter(a.festesInnenMm)} fest`;
  }
  const innen = innenMm === undefined ? 'fehlt' : formatMillimeter(innenMm);
  return a?.bauform === 'knaufzylinder'
    ? `außen ${formatMillimeter(aussenMm)} / innen ${innen} (Knaufseite)`
    : `außen ${formatMillimeter(aussenMm)} / innen ${innen}`;
}

/** „27 mm“ oder „31 bis 80 mm“: wählbarer Bereich einer Liste. */
export function masseBereich(werte: number[]): string {
  if (werte.length === 0) return '–';
  const min = Math.min(...werte);
  const max = Math.max(...werte);
  return min === max ? formatMillimeter(min) : `${min} bis ${formatMillimeter(max)}`;
}

/**
 * Kennung einer Variante: `<präfix>-<typ>-<außen>-<innen>`, beim Halbzylinder `<präfix>-<typ>-<maß>` oder
 * mit fester zweiter Seite `<präfix>-<typ>-<maß>-<fest>`. Typ ist der Herstellertyp, sonst das Kürzel.
 */
export function kennungMitPraefix(praefix: string, a: SystemAusfuehrung, aussenMm: number, innenMm?: number): string {
  const typ = a.servicetyp ?? a.kuerzel ?? a.id;
  if (hatInnenmass(a)) return `${praefix}-${typ}-${aussenMm}-${innenMm}`;
  return a.festesInnenMm === undefined ? `${praefix}-${typ}-${aussenMm}` : `${praefix}-${typ}-${aussenMm}-${a.festesInnenMm}`;
}

/** Kennung einer Variante mit dem Präfix des Systems. */
export function variantenKennung(daten: Pick<ZylinderSystemDaten, 'profil'>, a: SystemAusfuehrung, aussenMm: number, innenMm?: number): string {
  return kennungMitPraefix(daten.profil.kennungPraefix, a, aussenMm, innenMm);
}

/** Wird die Kombination aus Ausführung und Maßen angeboten? */
export function istAngeboten(a: SystemAusfuehrung, aussenMm: number, innenMm?: number): boolean {
  if (!a.aussenMm.includes(aussenMm)) return false;
  return a.innenMm ? innenMm !== undefined && a.innenMm.includes(innenMm) : innenMm === undefined;
}

/* ---------- Preis ---------------------------------------------------------- */

/** Verlängerungsstufen eines Maßes. */
export function stufen(mm: number, regeln: SystemRegeln): number {
  return mm < regeln.ersteStufeAbMm ? 0 : (mm - regeln.grundMm) / regeln.stufeMm;
}

/** Grundpreis einer Ausführung ohne Verlängerung. */
export function grundpreisCents(a: SystemAusfuehrung, regeln: SystemRegeln): number {
  switch (a.bauform) {
    case 'knaufzylinder':
      return regeln.knaufzylinderCents;
    case 'halbzylinder':
      return regeln.halbzylinderCents;
    default:
      return regeln.doppelzylinderCents + (a.gefahrenfunktionAufpreis ? regeln.gefahrenfunktionAufpreisCents : 0);
  }
}

/** Stückpreis einer angebotenen Kombination; `null`, wenn es sie nicht gibt (dann nicht bestellbar). */
export function stueckpreisCents(
  daten: Pick<ZylinderSystemDaten, 'ausfuehrungen' | 'regeln'>,
  z: Pick<SystemZylinder, 'ausfuehrung' | 'aussenMm' | 'innenMm'>,
): number | null {
  const a = ausfuehrungVon(daten, z.ausfuehrung);
  if (!a || !istAngeboten(a, z.aussenMm, z.innenMm)) return null;
  const r = daten.regeln;
  // Eine feste zweite Seite (Halbzylinder) hat keine Stufen: verlängert wird nur die Schlüsselseite.
  const summeStufen = stufen(z.aussenMm, r) + (z.innenMm === undefined ? 0 : stufen(z.innenMm, r));
  return grundpreisCents(a, r) + r.verlaengerungJeStufeUndSeiteCents * summeStufen;
}

/** Kleinster Stückpreis einer Ausführung (kürzeste Maße), für „ab …“. */
export function abPreisCents(daten: Pick<ZylinderSystemDaten, 'ausfuehrungen' | 'regeln'>, a: SystemAusfuehrung): number {
  const aussenMm = Math.min(...a.aussenMm);
  const innenMm = a.innenMm ? Math.min(...a.innenMm) : undefined;
  return stueckpreisCents(daten, { ausfuehrung: a.id, aussenMm, innenMm }) ?? grundpreisCents(a, daten.regeln);
}

/* ---------- Schlüsselregel ------------------------------------------------ */

/** Bezugsgröße der Schlüsselzahlen einer Schließung: 1 je Schließung, sonst die Zylinder der Schließung. */
function schluesselFaktor(regeln: SystemRegeln, zylinderJeSchliessung: number): number {
  if (regeln.schluesselJe !== 'zylinder') return 1;
  return Number.isFinite(zylinderJeSchliessung) && zylinderJeSchliessung > 1 ? Math.floor(zylinderJeSchliessung) : 1;
}

/** Enthaltene Schlüssel und erlaubter Bereich einer Schließung mit so vielen Zylindern. */
export function schluesselRahmen(regeln: SystemRegeln, zylinderJeSchliessung = 1): { inklusive: number; min: number; max: number } {
  const f = schluesselFaktor(regeln, zylinderJeSchliessung);
  return { inklusive: regeln.schluesselInklusive * f, min: regeln.schluesselMin * f, max: regeln.schluesselMax * f };
}

/** Problem einer Schlüsselzahl oder `null`. */
export function schluesselProblem(anzahl: number, regeln: SystemRegeln, zylinderJeSchliessung = 1): string | null {
  const { min, max } = schluesselRahmen(regeln, zylinderJeSchliessung);
  return Number.isInteger(anzahl) && anzahl >= min && anzahl <= max ? null : `Bitte wählen Sie zwischen ${min} und ${max} Schlüssel.`;
}

/** Schlüssel, mit denen eine neue Schließung beginnt: die enthaltenen. */
export function startSchluessel(regeln: SystemRegeln, zylinderJeSchliessung = 1): number {
  const { inklusive, min, max } = schluesselRahmen(regeln, zylinderJeSchliessung);
  return Math.min(max, Math.max(min, inklusive));
}

/**
 * Schlüssel einer Gruppe, nachdem sich ihre Zylinderzahl geändert hat: Die zusätzlichen Schlüssel bleiben,
 * die enthaltenen folgen der Regel. Gilt die Regel je Schließung (PZ 88), bleibt die Zahl unverändert.
 */
export function schluesselNachZylinderwechsel(regeln: SystemRegeln, schluessel: number, vorher: number, nachher: number): number {
  const alt = schluesselRahmen(regeln, vorher);
  const neu = schluesselRahmen(regeln, nachher);
  if (alt.inklusive === neu.inklusive && alt.min === neu.min && alt.max === neu.max) return schluessel;
  return Math.min(neu.max, Math.max(neu.min, schluessel + neu.inklusive - alt.inklusive));
}

/* ---------- Bezeichnungen ------------------------------------------------- */

/** „Zylinder 2 · Bürotür“ in der Einzelschließung. */
export function zylinderTitel(z: Pick<SystemZylinder, 'tuer'>, index: number): string {
  const tuer = z.tuer?.trim();
  return tuer ? `Zylinder ${index + 1} · ${tuer}` : `Zylinder ${index + 1}`;
}

/** Name eines Zylinders in seiner Gruppe: die Tür oder „Zylinder n“. */
export function zylinderInGruppe(z: Pick<SystemZylinder, 'tuer'>, index: number): string {
  return z.tuer?.trim() || `Zylinder ${index + 1}`;
}

/** Name einer Schließgruppe; ohne Namen „Schließgruppe n“. */
export function gruppenTitel(g: Pick<SystemGruppe, 'name'>, index: number): string {
  return g.name.trim() || `Schließgruppe ${index + 1}`;
}

/* ---------- Prüfung -------------------------------------------------------- */

const GRENZE_ANFRAGE = 'Für größere Vorhaben stellen Sie bitte eine kostenlose Anfrage für Schließanlagen.';

/** Problem eines einzelnen Zylinders (Ausführung, Maße, Stückzahl, Tür) oder `null`. */
export function zylinderProblem(daten: Pick<ZylinderSystemDaten, 'name' | 'ausfuehrungen'>, z: SystemZylinder): string | null {
  const a = ausfuehrungVon(daten, z.ausfuehrung);
  if (!a) return `Diese Ausführung gibt es bei ${daten.name} nicht. Bitte wählen Sie Bauform und Funktion neu.`;
  const name = ausfuehrungsName(a);
  if (!a.aussenMm.includes(z.aussenMm)) {
    const mass = hatInnenmass(a) ? 'Das Außenmaß' : 'Das Maß';
    return `${mass} ${formatMillimeter(z.aussenMm)} gibt es bei „${name}“ nicht. Möglich: ${masseBereich(a.aussenMm)}.`;
  }
  if (a.innenMm) {
    if (z.innenMm === undefined) return `Bei „${name}“ fehlt das Innenmaß.`;
    if (!a.innenMm.includes(z.innenMm)) {
      return `Das Innenmaß ${formatMillimeter(z.innenMm)} gibt es bei „${name}“ nicht. Möglich: ${masseBereich(a.innenMm)}.`;
    }
  } else if (z.innenMm !== undefined) {
    return a.festesInnenMm === undefined
      ? 'Ein Halbzylinder hat nur ein Maß, die Länge der Schlüsselseite. Ein Innenmaß gibt es dort nicht.'
      : `Beim Halbzylinder wählen Sie nur die Länge der Schlüsselseite; die andere Seite hat fest ${formatMillimeter(a.festesInnenMm)}.`;
  }
  if (!Number.isInteger(z.menge) || z.menge < 1) return 'Die Stückzahl muss eine ganze Zahl ab 1 sein.';
  if ((z.tuer ?? '').trim().length > SYSTEM_GRENZEN.tuerZeichen) {
    return `Die Türbezeichnung ist zu lang (höchstens ${SYSTEM_GRENZEN.tuerZeichen} Zeichen).`;
  }
  return null;
}

/** Zylinder einer Liste, Stückzahlen zusammen. */
export function zylinderAnzahl(zylinder: Array<Pick<SystemZylinder, 'menge'>>): number {
  return zylinder.reduce((summe, z) => summe + (Number.isFinite(z.menge) ? z.menge : 0), 0);
}

/**
 * Alle Probleme einer Bestellung in verständlichen Sätzen; leer heißt bestellbar. Nur angebotene
 * Ausführungen und Maße, Stückzahlen ab 1, Schlüssel im erlaubten Bereich und die Grenzen des Wegs.
 * Ob die Preise freigegeben sind, prüft `preiseBestaetigt` getrennt: Auch eine Anfrage braucht eine
 * vollständige Zusammenstellung.
 */
export function bestellungsProbleme(daten: Pick<ZylinderSystemDaten, 'name' | 'ausfuehrungen' | 'regeln'>, b: SystemBestellung): string[] {
  const probleme: string[] = [];
  const r = daten.regeln;
  if (b.weg === 'einzel') {
    if (b.zylinder.length === 0) probleme.push('Bitte legen Sie mindestens einen Zylinder an.');
    b.zylinder.forEach((z, i) => {
      const titel = zylinderTitel(z, i);
      const zylinder = zylinderProblem(daten, z);
      if (zylinder) probleme.push(`${titel}: ${zylinder}`);
      const schluessel = schluesselProblem(z.schluessel, r);
      if (schluessel) probleme.push(`${titel}: ${schluessel}`);
    });
    if (zylinderAnzahl(b.zylinder) > SYSTEM_GRENZEN.einzelZylinder) {
      probleme.push(`Über diesen Weg sind höchstens ${SYSTEM_GRENZEN.einzelZylinder} Zylinder je Bestellung möglich. ${GRENZE_ANFRAGE}`);
    }
    return probleme;
  }

  if (b.gruppen.length === 0) probleme.push('Bitte legen Sie mindestens eine Schließgruppe an.');
  if (b.gruppen.length > SYSTEM_GRENZEN.gruppen) {
    probleme.push(`Über diesen Weg sind höchstens ${SYSTEM_GRENZEN.gruppen} Schließgruppen je Bestellung möglich. ${GRENZE_ANFRAGE}`);
  }
  b.gruppen.forEach((g, gi) => {
    const titel = gruppenTitel(g, gi);
    if (g.name.trim().length > SYSTEM_GRENZEN.gruppenZeichen) {
      probleme.push(`${titel}: Der Name ist zu lang (höchstens ${SYSTEM_GRENZEN.gruppenZeichen} Zeichen).`);
    }
    const schluessel = schluesselProblem(g.schluessel, r, zylinderAnzahl(g.zylinder));
    if (schluessel) probleme.push(`${titel}: ${schluessel}`);
    if (g.zylinder.length === 0) probleme.push(`${titel}: Bitte fügen Sie mindestens einen Zylinder hinzu.`);
    g.zylinder.forEach((z, zi) => {
      const zylinder = zylinderProblem(daten, z);
      if (zylinder) probleme.push(`${titel}, ${zylinderInGruppe(z, zi)}: ${zylinder}`);
    });
    if (zylinderAnzahl(g.zylinder) > SYSTEM_GRENZEN.zylinderJeGruppe) {
      probleme.push(`${titel}: Höchstens ${SYSTEM_GRENZEN.zylinderJeGruppe} Zylinder je Schließgruppe. ${GRENZE_ANFRAGE}`);
    }
  });
  return probleme;
}

/** Erstes Problem einer Bestellung oder `null` (bestellbar). */
export function bestellungProblem(daten: Pick<ZylinderSystemDaten, 'name' | 'ausfuehrungen' | 'regeln'>, b: SystemBestellung): string | null {
  return bestellungsProbleme(daten, b)[0] ?? null;
}

/** Bestellung mit getrimmten Texten (Tür, Gruppenname); leere Türbezeichnungen entfallen. */
export function bereinigteBestellung(b: SystemBestellung): SystemBestellung {
  const zylinder = <T extends SystemZylinder>(z: T): T => {
    const { tuer, ...rest } = z;
    const text = tuer?.trim();
    return (text ? { ...rest, tuer: text } : rest) as T;
  };
  return b.weg === 'einzel'
    ? { weg: 'einzel', zylinder: b.zylinder.map(zylinder) }
    : { weg: 'sperr', gruppen: b.gruppen.map((g) => ({ ...g, name: g.name.trim(), zylinder: g.zylinder.map(zylinder) })) };
}

/* ---------- Preisaufstellung ---------------------------------------------- */

/** Ein Zylinderposten: Ausführung, Maße, Menge und Preis. */
export interface SystemPosten {
  uid: string;
  /** Tür oder „Zylinder n“. */
  name: string;
  ausfuehrung?: SystemAusfuehrung;
  /** Variantenkennung; leer, wenn die Kombination nicht angeboten wird. */
  kennung: string;
  aussenMm: number;
  innenMm?: number;
  menge: number;
  /** Stückpreis; 0, wenn die Kombination nicht angeboten wird. */
  stueckCents: number;
  summeCents: number;
  angeboten: boolean;
}

/** Schlüssel einer Schließung (Einzel: je Zylinder, mal Stückzahl; Gruppe: einmal je Gruppe). */
export interface SystemSchluessel {
  /** Gewählte Schlüssel je Schließung. */
  jeSchliessung: number;
  /** Anzahl der Schließungen: Einzel = Stückzahl des Zylinders, Gruppe = 1. */
  schliessungen: number;
  gesamt: number;
  enthalten: number;
  zusaetzlich: number;
  /** Preis je zusätzlichem Schlüssel. */
  stueckCents: number;
  zusaetzlichCents: number;
}

/** Ein Block der Aufstellung: in der Einzelschließung ein Zylinder, sonst eine Gruppe. */
export interface SystemBlock {
  uid: string;
  titel: string;
  posten: SystemPosten[];
  schluessel: SystemSchluessel;
  zylinderAnzahl: number;
  zylinderCents: number;
  summeCents: number;
}

export interface SystemAufstellung {
  weg: SystemWeg;
  bloecke: SystemBlock[];
  zylinderAnzahl: number;
  schluesselGesamt: number;
  schluesselEnthalten: number;
  schluesselZusaetzlich: number;
  zylinderCents: number;
  schluesselCents: number;
  /** Bruttosumme inkl. 19 % USt., ohne Versand. */
  summeCents: number;
  /** Bezeichnung vor dem Herstellertyp in den Zeilen (etwa „BKS-Servicetyp“); fehlt ohne Herstellertypen. */
  typBezeichnung?: string;
}

/** Schlüssel einer oder mehrerer gleicher Schließungen mit je so vielen Zylindern. */
export function schluesselRechnung(jeSchliessung: number, schliessungen: number, regeln: SystemRegeln, zylinderJeSchliessung = 1): SystemSchluessel {
  const je = Number.isFinite(jeSchliessung) ? Math.max(0, Math.floor(jeSchliessung)) : 0;
  const n = Number.isFinite(schliessungen) ? Math.max(0, Math.floor(schliessungen)) : 0;
  const { inklusive } = schluesselRahmen(regeln, zylinderJeSchliessung);
  const enthalten = Math.min(je, inklusive) * n;
  const zusaetzlich = Math.max(0, je - inklusive) * n;
  return {
    jeSchliessung: je,
    schliessungen: n,
    gesamt: je * n,
    enthalten,
    zusaetzlich,
    stueckCents: regeln.schluesselCents,
    zusaetzlichCents: zusaetzlich * regeln.schluesselCents,
  };
}

function posten(daten: ZylinderSystemDaten, z: SystemZylinder, name: string): SystemPosten {
  const ausfuehrung = ausfuehrungVon(daten, z.ausfuehrung);
  const stueck = stueckpreisCents(daten, z);
  const menge = Number.isFinite(z.menge) ? Math.max(0, Math.floor(z.menge)) : 0;
  return {
    uid: z.uid,
    name,
    ausfuehrung,
    kennung: ausfuehrung && stueck !== null ? variantenKennung(daten, ausfuehrung, z.aussenMm, z.innenMm) : '',
    aussenMm: z.aussenMm,
    innenMm: z.innenMm,
    menge,
    stueckCents: stueck ?? 0,
    summeCents: (stueck ?? 0) * menge,
    angeboten: stueck !== null,
  };
}

function block(uid: string, titel: string, liste: SystemPosten[], schluessel: SystemSchluessel): SystemBlock {
  const zylinderCents = liste.reduce((summe, p) => summe + p.summeCents, 0);
  return {
    uid,
    titel,
    posten: liste,
    schluessel,
    zylinderAnzahl: liste.reduce((summe, p) => summe + p.menge, 0),
    zylinderCents,
    summeCents: zylinderCents + schluessel.zusaetzlichCents,
  };
}

/**
 * Preisaufstellung einer Bestellung, wie Konfigurator, Warenkorb, Kasse und Server sie zeigen.
 * Nicht angebotene Kombinationen zählen mit 0 und sind als `angeboten: false` markiert; bestellbar
 * ist nur, was `bestellungsProbleme` ohne Befund lässt.
 */
export function preisAufstellung(daten: ZylinderSystemDaten, b: SystemBestellung): SystemAufstellung {
  const r = daten.regeln;
  const bloecke =
    b.weg === 'einzel'
      ? b.zylinder.map((z: SystemEinzelZylinder, i) => {
          const titel = zylinderTitel(z, i);
          // Jeder Zylinder ist eine eigene Schließung: Schlüssel je Stück.
          return block(z.uid, titel, [posten(daten, z, titel)], schluesselRechnung(z.schluessel, z.menge, r));
        })
      : b.gruppen.map((g, gi) => {
          // Eine Schließung je Gruppe: Schlüssel einmal über alle Zylinder der Gruppe.
          const liste = g.zylinder.map((z, zi) => posten(daten, z, zylinderInGruppe(z, zi)));
          const zylinder = liste.reduce((summe, p) => summe + p.menge, 0);
          return block(g.uid, gruppenTitel(g, gi), liste, schluesselRechnung(g.schluessel, 1, r, zylinder));
        });
  const summe = (feld: (x: SystemBlock) => number) => bloecke.reduce((s, x) => s + feld(x), 0);
  const zylinderCents = summe((x) => x.zylinderCents);
  const schluesselCents = summe((x) => x.schluessel.zusaetzlichCents);
  return {
    weg: b.weg,
    bloecke,
    zylinderAnzahl: summe((x) => x.zylinderAnzahl),
    schluesselGesamt: summe((x) => x.schluessel.gesamt),
    schluesselEnthalten: summe((x) => x.schluessel.enthalten),
    schluesselZusaetzlich: summe((x) => x.schluessel.zusaetzlich),
    zylinderCents,
    schluesselCents,
    summeCents: zylinderCents + schluesselCents,
    ...(daten.profil.typBezeichnung ? { typBezeichnung: daten.profil.typBezeichnung } : {}),
  };
}

/* ---------- Lesbare Zeilen ------------------------------------------------- */

export interface SystemZeile {
  label: string;
  value: string;
}

/**
 * „2 × Doppelzylinder, Standard · BKS-Servicetyp 8890 · außen 31 mm / innen 35 mm · je 32,90 €“; ohne
 * Herstellertyp entfällt die zweite Angabe.
 */
export function postenText(p: SystemPosten, typBezeichnung?: string): string {
  const name = p.ausfuehrung ? ausfuehrungsName(p.ausfuehrung) : 'unbekannte Ausführung';
  const teile = [`${p.menge} × ${name}`];
  if (p.ausfuehrung?.servicetyp !== undefined && typBezeichnung) teile.push(`${typBezeichnung} ${p.ausfuehrung.servicetyp}`);
  teile.push(masseText(p.ausfuehrung, p.aussenMm, p.innenMm));
  teile.push(p.angeboten ? `je ${formatCents(p.stueckCents)}` : 'nicht bestellbar');
  return teile.join(' · ');
}

/** Schlüssel eines Blocks in einem Satz, je nach Weg. */
export function schluesselText(weg: SystemWeg, s: SystemSchluessel): string {
  const zusatz = s.zusaetzlich > 0 ? `${s.zusaetzlich} zusätzlich (${s.zusaetzlich} × ${formatCents(s.stueckCents)})` : 'keine zusätzlichen';
  if (weg === 'einzel') {
    const je = `${s.jeSchliessung} je Zylinder`;
    return s.schliessungen > 1
      ? `${je}, zusammen ${s.gesamt}: ${s.enthalten} enthalten, ${zusatz}`
      : `${je}: ${s.enthalten} enthalten, ${zusatz}`;
  }
  return `${s.gesamt} für die ganze Gruppe: ${s.enthalten} enthalten, ${zusatz}`;
}

/**
 * Die Aufstellung in Zeilen: je Zylinder Ausführung mit Herstellertyp, Maße, Menge und Stückpreis, je
 * Schließung die Schlüssel, am Ende die Schlüssel gesamt. Für Warenkorb, Kasse, Anfrage und Bestelldetails.
 */
export function aufstellungZeilen(a: SystemAufstellung): SystemZeile[] {
  const zeilen: SystemZeile[] = [];
  for (const b of a.bloecke) {
    for (const p of b.posten) {
      zeilen.push({ label: a.weg === 'einzel' ? b.titel : `${b.titel} · ${p.name}`, value: postenText(p, a.typBezeichnung) });
    }
    zeilen.push({
      label: a.weg === 'einzel' ? `${b.titel} · Schlüssel` : `${b.titel} · Schlüssel der Gruppe`,
      value: schluesselText(a.weg, b.schluessel),
    });
  }
  zeilen.push({
    label: 'Schlüssel gesamt',
    value: `${a.schluesselGesamt} Stück, davon ${a.schluesselEnthalten} enthalten und ${a.schluesselZusaetzlich} zusätzlich`,
  });
  return zeilen;
}

/** Vollständige Angaben der festgeschriebenen Position (Fertigung, Rechnung, Mail, PDF, Admin). */
export function bestellDetails(daten: ZylinderSystemDaten, b: SystemBestellung): string {
  const a = preisAufstellung(daten, b);
  const kopf =
    b.weg === 'einzel'
      ? 'Einzelschließung: Jeder Zylinder hat seine eigene Schließung, die Schlüssel gehören zum jeweiligen Zylinder.'
      : `${daten.profil.gruppenWeg}: ${b.gruppen.length === 1 ? 'eine Schließgruppe' : `${b.gruppen.length} getrennte Schließgruppen`}; alle Zylinder einer Gruppe schließen mit denselben Schlüsseln.`;
  return [
    kopf,
    `${daten.name}, ${daten.profil.ausfuehrung}. Preisstand ${daten.preisstand}.`,
    ...aufstellungZeilen(a).map((z) => `${z.label}: ${z.value}`),
    `Zylinder gesamt: ${a.zylinderAnzahl} Stück`,
  ].join('\n');
}

/* ---------- Bausteine für die Konfiguratoren ------------------------------ */

/** Nächster Wert einer Liste zu einem Ziel (bei Gleichstand der kleinere). */
export function naechstesMass(werte: number[], ziel: number): number {
  return werte.reduce((best, wert) => (Math.abs(wert - ziel) < Math.abs(best - ziel) ? wert : best), werte[0] ?? ziel);
}

/** Vorbelegung eines Maßes: der Wert nahe am Bezugsmaß der Preisliste. */
function vorbelegung(werte: number[], regeln: SystemRegeln): number {
  return naechstesMass(werte, regeln.grundMm);
}

/** Fortlaufende, vorhersagbare Kennung (gleich auf Server und im Browser). */
export function neueUid(praefix: string, vorhanden: string[]): string {
  let n = 1;
  while (vorhanden.includes(`${praefix}-${n}`)) n += 1;
  return `${praefix}-${n}`;
}

/**
 * Zylinder auf eine Ausführung umstellen. Wählbare Maße bleiben stehen, sonst gilt das nächste
 * wählbare Maß; beim Halbzylinder entfällt das Innenmaß.
 */
export function mitAusfuehrung<T extends SystemZylinder>(daten: Pick<ZylinderSystemDaten, 'ausfuehrungen' | 'regeln'>, z: T, id: string): T {
  const a = ausfuehrungVon(daten, id);
  if (!a) return z;
  const aussenMm = a.aussenMm.includes(z.aussenMm) ? z.aussenMm : naechstesMass(a.aussenMm, z.aussenMm || daten.regeln.grundMm);
  const innenMm = a.innenMm
    ? z.innenMm !== undefined && a.innenMm.includes(z.innenMm)
      ? z.innenMm
      : naechstesMass(a.innenMm, z.innenMm ?? aussenMm)
    : undefined;
  const { innenMm: _alt, ...rest } = z;
  void _alt;
  return { ...rest, ausfuehrung: a.id, aussenMm, ...(innenMm === undefined ? {} : { innenMm }) } as T;
}

/** Neuer Zylinder: erster Doppelzylinder der Daten (sonst die erste Ausführung), Maße nahe am Bezugsmaß. */
export function neuerZylinder(daten: Pick<ZylinderSystemDaten, 'ausfuehrungen' | 'regeln'>, uid: string): SystemZylinder {
  const a = ausfuehrungenDerBauform(daten, 'doppelzylinder')[0] ?? daten.ausfuehrungen[0];
  const aussenMm = vorbelegung(a.aussenMm, daten.regeln);
  return {
    uid,
    ausfuehrung: a.id,
    aussenMm,
    ...(a.innenMm ? { innenMm: vorbelegung(a.innenMm, daten.regeln) } : {}),
    tuer: '',
    menge: 1,
  };
}
