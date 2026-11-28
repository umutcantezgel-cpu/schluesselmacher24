import { formatCents, formatMillimeter } from '@/lib/format';

import type {
  BksPz88Daten,
  Pz88Ausfuehrung,
  Pz88Bauform,
  Pz88Bestellung,
  Pz88EinzelZylinder,
  Pz88Gruppe,
  Pz88Regeln,
  Pz88Weg,
  Pz88Zylinder,
} from './typen';

/* ==========================================================================
   BKS PZ 88: Fachkern (Paket B28-PZ88-01)

   Rein, ohne React und ohne Server: Konfiguratoren, Warenkorb, Kasse und die Bestellprüfung auf
   dem Server rechnen mit denselben Funktionen. Preise und Maße kommen nur aus den Daten
   (`content/bks-pz88.json` über die Datenschicht); diese Datei enthält keine Preiszahl.

   Preisformel der Preisliste: Stufen(x) = 0 unter `ersteStufeAbMm`, sonst (x − grundMm) / stufeMm.
   Stückpreis = Grundpreis + Zuschlag je Stufe und Seite × (Stufen(außen) + Stufen(innen)).
   Grundpreis: Doppelzylinder, mit Gefahrenfunktion zuzüglich Aufpreis; Knaufzylinder (einseitige
   Gefahrenfunktion inklusive); Halbzylinder (nur ein Maß).
   Schlüssel: je Schließung frei wählbar, einige enthalten, jeder weitere einzeln. Einzelschließung:
   jeder Zylinder ist eine eigene Schließung. Sperrschließung: einmal je Gruppe.
   ========================================================================== */

/**
 * Grenzen eines Bestellwegs. Keine Preise, sondern Schutz vor Unsinn (der Inhaberin als Rückfrage
 * gemeldet): Darüber führt der Weg in die kostenlose Anfrage für Schließanlagen.
 */
export const PZ88_GRENZEN = {
  /** Einzelschließung: Zylinder je Warenkorbposition (Stückzahlen zusammen). */
  einzelZylinder: 30,
  /** Sperrschließung: Schließgruppen je Warenkorbposition. */
  gruppen: 10,
  /** Sperrschließung: Zylinder je Schließgruppe (Stückzahlen zusammen). */
  zylinderJeGruppe: 30,
  /** Länge einer Türbezeichnung in Zeichen. */
  tuerZeichen: 60,
  /** Länge eines Gruppennamens in Zeichen. */
  gruppenZeichen: 40,
} as const;

/** Kostenlose Anfrage für größere Vorhaben (über den Grenzen). */
export const SCHLIESSANLAGEN_ANFRAGE = '/schliessanlagen';

/** Festgeschriebene Position je Weg: Kennung, Bezeichnung, Konfigurator. */
export const PZ88_POSITION: Record<Pz88Weg, { productId: string; label: string; konfigurator: string; kurz: string }> = {
  einzel: {
    productId: 'bks-pz88-einzel',
    label: 'BKS PZ 88 Einzelschließung',
    konfigurator: '/bks-pz-88/einzelschliessung',
    kurz: 'Jeder Zylinder hat seine eigene Schließung.',
  },
  sperr: {
    productId: 'bks-pz88-sperr',
    label: 'BKS PZ 88 Sperrschließung',
    konfigurator: '/bks-pz-88/sperrschliessung',
    kurz: 'Alle Zylinder einer Gruppe schließen mit demselben Schlüssel.',
  },
};

/** Lieferumfang laut Preisliste („Sperrschließung ohne Sicherungskarte, Ausführung Messing vernickelt“). */
export const PZ88_AUSFUEHRUNG = 'Messing vernickelt, ohne Sicherungskarte';

/** Hinweis in beiden Wegen (Briefing: Berechtigungsprüfung bei Nachbestellungen, R13). Keine weiteren Zusagen. */
export const PZ88_NACHBESTELLUNG =
  'Die Zylinder kommen ohne Sicherungskarte. Nachbestellungen von Schlüsseln bearbeiten wir nur nach Prüfung Ihrer Berechtigung.';

export const PZ88_BAUFORMEN: readonly Pz88Bauform[] = ['doppelzylinder', 'knaufzylinder', 'halbzylinder'];

/* ---------- Ausführungen und Maße ---------------------------------------- */

export function ausfuehrungVon(daten: BksPz88Daten, id: string): Pz88Ausfuehrung | undefined {
  return daten.ausfuehrungen.find((a) => a.id === id);
}

/** Ausführungen einer Bauform in der Reihenfolge der Daten. */
export function ausfuehrungenDerBauform(daten: BksPz88Daten, bauform: Pz88Bauform): Pz88Ausfuehrung[] {
  return daten.ausfuehrungen.filter((a) => a.bauform === bauform);
}

/** Bauformen, für die es mindestens eine Ausführung gibt. */
export function angeboteneBauformen(daten: BksPz88Daten): Pz88Bauform[] {
  return PZ88_BAUFORMEN.filter((b) => daten.ausfuehrungen.some((a) => a.bauform === b));
}

/** Hat die Ausführung ein Innenmaß? Der Halbzylinder hat nur ein Maß (Schlüsselseite). */
export function hatInnenmass(a: Pz88Ausfuehrung): boolean {
  return a.innenMm !== undefined;
}

/** „Doppelzylinder, Einseitige Gefahrenfunktion außen“. */
export function ausfuehrungsName(a: Pz88Ausfuehrung): string {
  return `${a.label}, ${a.funktionLabel}`;
}

/** Beschriftung eines Maßes je Ausführung; A und B wie in der Maßzeichnung. */
export function massBezeichnung(a: Pz88Ausfuehrung, seite: 'aussen' | 'innen'): string {
  if (!hatInnenmass(a)) return 'Maß A (Schlüsselseite)';
  if (seite === 'innen') return a.bauform === 'knaufzylinder' ? 'Innenmaß B (Knaufseite)' : 'Innenmaß B';
  if (a.bauform === 'knaufzylinder') return 'Außenmaß A (Schlüsselseite)';
  if (a.funktion === 'gf-einseitig-aussen') return 'Außenmaß A (Seite mit Gefahrenfunktion)';
  return 'Außenmaß A';
}

/** „außen 31 mm / innen 35 mm“ oder beim Halbzylinder „31 mm (Schlüsselseite)“. */
export function masseText(a: Pz88Ausfuehrung | undefined, aussenMm: number, innenMm?: number): string {
  if (a && !hatInnenmass(a)) return `${formatMillimeter(aussenMm)} (Schlüsselseite)`;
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

/** Kennung einer Variante: `PZ88-<typ>-<außen>-<innen>`, beim Halbzylinder `PZ88-<typ>-<maß>`. */
export function variantenKennung(a: Pz88Ausfuehrung, aussenMm: number, innenMm?: number): string {
  return hatInnenmass(a) ? `PZ88-${a.servicetyp}-${aussenMm}-${innenMm}` : `PZ88-${a.servicetyp}-${aussenMm}`;
}

/** Wird die Kombination aus Ausführung und Maßen angeboten? */
export function istAngeboten(a: Pz88Ausfuehrung, aussenMm: number, innenMm?: number): boolean {
  if (!a.aussenMm.includes(aussenMm)) return false;
  return a.innenMm ? innenMm !== undefined && a.innenMm.includes(innenMm) : innenMm === undefined;
}

/* ---------- Preis ---------------------------------------------------------- */

/** Verlängerungsstufen eines Maßes. */
export function stufen(mm: number, regeln: Pz88Regeln): number {
  return mm < regeln.ersteStufeAbMm ? 0 : (mm - regeln.grundMm) / regeln.stufeMm;
}

/** Grundpreis einer Ausführung ohne Verlängerung. */
export function grundpreisCents(a: Pz88Ausfuehrung, regeln: Pz88Regeln): number {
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
export function stueckpreisCents(daten: BksPz88Daten, z: Pick<Pz88Zylinder, 'ausfuehrung' | 'aussenMm' | 'innenMm'>): number | null {
  const a = ausfuehrungVon(daten, z.ausfuehrung);
  if (!a || !istAngeboten(a, z.aussenMm, z.innenMm)) return null;
  const r = daten.regeln;
  const summeStufen = stufen(z.aussenMm, r) + (z.innenMm === undefined ? 0 : stufen(z.innenMm, r));
  return grundpreisCents(a, r) + r.verlaengerungJeStufeUndSeiteCents * summeStufen;
}

/** Kleinster Stückpreis einer Ausführung (kürzeste Maße), für „ab …“. */
export function abPreisCents(daten: BksPz88Daten, a: Pz88Ausfuehrung): number {
  const aussenMm = Math.min(...a.aussenMm);
  const innenMm = a.innenMm ? Math.min(...a.innenMm) : undefined;
  return stueckpreisCents(daten, { ausfuehrung: a.id, aussenMm, innenMm }) ?? grundpreisCents(a, daten.regeln);
}

/* ---------- Bezeichnungen ------------------------------------------------- */

/** „Zylinder 2 · Bürotür“ in der Einzelschließung. */
export function zylinderTitel(z: Pick<Pz88Zylinder, 'tuer'>, index: number): string {
  const tuer = z.tuer?.trim();
  return tuer ? `Zylinder ${index + 1} · ${tuer}` : `Zylinder ${index + 1}`;
}

/** Name eines Zylinders in seiner Gruppe: die Tür oder „Zylinder n“. */
export function zylinderInGruppe(z: Pick<Pz88Zylinder, 'tuer'>, index: number): string {
  return z.tuer?.trim() || `Zylinder ${index + 1}`;
}

/** Name einer Schließgruppe; ohne Namen „Schließgruppe n“. */
export function gruppenTitel(g: Pick<Pz88Gruppe, 'name'>, index: number): string {
  return g.name.trim() || `Schließgruppe ${index + 1}`;
}

/* ---------- Prüfung -------------------------------------------------------- */

const GRENZE_ANFRAGE = 'Für größere Vorhaben stellen Sie bitte eine kostenlose Anfrage für Schließanlagen.';

/** Problem eines einzelnen Zylinders (Ausführung, Maße, Stückzahl, Tür) oder `null`. */
export function zylinderProblem(daten: BksPz88Daten, z: Pz88Zylinder): string | null {
  const a = ausfuehrungVon(daten, z.ausfuehrung);
  if (!a) return 'Diese Ausführung gibt es bei BKS PZ 88 nicht. Bitte wählen Sie Bauform und Funktion neu.';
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
    return 'Ein Halbzylinder hat nur ein Maß, die Länge der Schlüsselseite. Ein Innenmaß gibt es dort nicht.';
  }
  if (!Number.isInteger(z.menge) || z.menge < 1) return 'Die Stückzahl muss eine ganze Zahl ab 1 sein.';
  if ((z.tuer ?? '').trim().length > PZ88_GRENZEN.tuerZeichen) {
    return `Die Türbezeichnung ist zu lang (höchstens ${PZ88_GRENZEN.tuerZeichen} Zeichen).`;
  }
  return null;
}

/** Problem einer Schlüsselzahl oder `null`. */
export function schluesselProblem(anzahl: number, regeln: Pz88Regeln): string | null {
  return Number.isInteger(anzahl) && anzahl >= regeln.schluesselMin && anzahl <= regeln.schluesselMax
    ? null
    : `Bitte wählen Sie zwischen ${regeln.schluesselMin} und ${regeln.schluesselMax} Schlüssel.`;
}

/** Zylinder einer Liste, Stückzahlen zusammen. */
export function zylinderAnzahl(zylinder: Array<Pick<Pz88Zylinder, 'menge'>>): number {
  return zylinder.reduce((summe, z) => summe + (Number.isFinite(z.menge) ? z.menge : 0), 0);
}

/**
 * Alle Probleme einer Bestellung in verständlichen Sätzen; leer heißt bestellbar. Nur angebotene
 * Ausführungen und Maße, Stückzahlen ab 1, Schlüssel im erlaubten Bereich und die Grenzen des Wegs.
 */
export function bestellungsProbleme(daten: BksPz88Daten, b: Pz88Bestellung): string[] {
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
    if (zylinderAnzahl(b.zylinder) > PZ88_GRENZEN.einzelZylinder) {
      probleme.push(`Über diesen Weg sind höchstens ${PZ88_GRENZEN.einzelZylinder} Zylinder je Bestellung möglich. ${GRENZE_ANFRAGE}`);
    }
    return probleme;
  }

  if (b.gruppen.length === 0) probleme.push('Bitte legen Sie mindestens eine Schließgruppe an.');
  if (b.gruppen.length > PZ88_GRENZEN.gruppen) {
    probleme.push(`Über diesen Weg sind höchstens ${PZ88_GRENZEN.gruppen} Schließgruppen je Bestellung möglich. ${GRENZE_ANFRAGE}`);
  }
  b.gruppen.forEach((g, gi) => {
    const titel = gruppenTitel(g, gi);
    if (g.name.trim().length > PZ88_GRENZEN.gruppenZeichen) {
      probleme.push(`${titel}: Der Name ist zu lang (höchstens ${PZ88_GRENZEN.gruppenZeichen} Zeichen).`);
    }
    const schluessel = schluesselProblem(g.schluessel, r);
    if (schluessel) probleme.push(`${titel}: ${schluessel}`);
    if (g.zylinder.length === 0) probleme.push(`${titel}: Bitte fügen Sie mindestens einen Zylinder hinzu.`);
    g.zylinder.forEach((z, zi) => {
      const zylinder = zylinderProblem(daten, z);
      if (zylinder) probleme.push(`${titel}, ${zylinderInGruppe(z, zi)}: ${zylinder}`);
    });
    if (zylinderAnzahl(g.zylinder) > PZ88_GRENZEN.zylinderJeGruppe) {
      probleme.push(`${titel}: Höchstens ${PZ88_GRENZEN.zylinderJeGruppe} Zylinder je Schließgruppe. ${GRENZE_ANFRAGE}`);
    }
  });
  return probleme;
}

/** Erstes Problem einer Bestellung oder `null` (bestellbar). */
export function bestellungProblem(daten: BksPz88Daten, b: Pz88Bestellung): string | null {
  return bestellungsProbleme(daten, b)[0] ?? null;
}

/** Bestellung mit getrimmten Texten (Tür, Gruppenname); leere Türbezeichnungen entfallen. */
export function bereinigteBestellung(b: Pz88Bestellung): Pz88Bestellung {
  const zylinder = <T extends Pz88Zylinder>(z: T): T => {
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
export interface Pz88Posten {
  uid: string;
  /** Tür oder „Zylinder n“. */
  name: string;
  ausfuehrung?: Pz88Ausfuehrung;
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

/** Schlüssel einer Schließung (Einzel: je Zylinder, mal Stückzahl; Sperr: einmal je Gruppe). */
export interface Pz88Schluessel {
  /** Gewählte Schlüssel je Schließung. */
  jeSchliessung: number;
  /** Anzahl der Schließungen: Einzel = Stückzahl des Zylinders, Sperr = 1. */
  schliessungen: number;
  gesamt: number;
  enthalten: number;
  zusaetzlich: number;
  /** Preis je zusätzlichem Schlüssel. */
  stueckCents: number;
  zusaetzlichCents: number;
}

/** Ein Block der Aufstellung: in der Einzelschließung ein Zylinder, in der Sperrschließung eine Gruppe. */
export interface Pz88Block {
  uid: string;
  titel: string;
  posten: Pz88Posten[];
  schluessel: Pz88Schluessel;
  zylinderAnzahl: number;
  zylinderCents: number;
  summeCents: number;
}

export interface Pz88Aufstellung {
  weg: Pz88Weg;
  bloecke: Pz88Block[];
  zylinderAnzahl: number;
  schluesselGesamt: number;
  schluesselEnthalten: number;
  schluesselZusaetzlich: number;
  zylinderCents: number;
  schluesselCents: number;
  /** Bruttosumme inkl. 19 % USt., ohne Versand. */
  summeCents: number;
}

/** Schlüssel einer oder mehrerer gleicher Schließungen. */
export function schluesselRechnung(jeSchliessung: number, schliessungen: number, regeln: Pz88Regeln): Pz88Schluessel {
  const je = Number.isFinite(jeSchliessung) ? Math.max(0, Math.floor(jeSchliessung)) : 0;
  const n = Number.isFinite(schliessungen) ? Math.max(0, Math.floor(schliessungen)) : 0;
  const enthalten = Math.min(je, regeln.schluesselInklusive) * n;
  const zusaetzlich = Math.max(0, je - regeln.schluesselInklusive) * n;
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

function posten(daten: BksPz88Daten, z: Pz88Zylinder, name: string): Pz88Posten {
  const ausfuehrung = ausfuehrungVon(daten, z.ausfuehrung);
  const stueck = stueckpreisCents(daten, z);
  const menge = Number.isFinite(z.menge) ? Math.max(0, Math.floor(z.menge)) : 0;
  return {
    uid: z.uid,
    name,
    ausfuehrung,
    kennung: ausfuehrung && stueck !== null ? variantenKennung(ausfuehrung, z.aussenMm, z.innenMm) : '',
    aussenMm: z.aussenMm,
    innenMm: z.innenMm,
    menge,
    stueckCents: stueck ?? 0,
    summeCents: (stueck ?? 0) * menge,
    angeboten: stueck !== null,
  };
}

function block(uid: string, titel: string, liste: Pz88Posten[], schluessel: Pz88Schluessel): Pz88Block {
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
export function preisAufstellung(daten: BksPz88Daten, b: Pz88Bestellung): Pz88Aufstellung {
  const r = daten.regeln;
  const bloecke =
    b.weg === 'einzel'
      ? b.zylinder.map((z: Pz88EinzelZylinder, i) => {
          const titel = zylinderTitel(z, i);
          // Jeder Zylinder ist eine eigene Schließung: Schlüssel je Stück.
          return block(z.uid, titel, [posten(daten, z, titel)], schluesselRechnung(z.schluessel, z.menge, r));
        })
      : b.gruppen.map((g, gi) =>
          // Eine Schließung je Gruppe: Schlüssel einmal über alle Zylinder der Gruppe.
          block(
            g.uid,
            gruppenTitel(g, gi),
            g.zylinder.map((z, zi) => posten(daten, z, zylinderInGruppe(z, zi))),
            schluesselRechnung(g.schluessel, 1, r),
          ),
        );
  const summe = (feld: (x: Pz88Block) => number) => bloecke.reduce((s, x) => s + feld(x), 0);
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
  };
}

/* ---------- Lesbare Zeilen ------------------------------------------------- */

export interface Pz88Zeile {
  label: string;
  value: string;
}

/** „2 × Doppelzylinder, Standard · BKS-Servicetyp 8890 · außen 31 mm / innen 35 mm · je 32,90 €“. */
export function postenText(p: Pz88Posten): string {
  const name = p.ausfuehrung ? ausfuehrungsName(p.ausfuehrung) : 'unbekannte Ausführung';
  const teile = [`${p.menge} × ${name}`];
  if (p.ausfuehrung) teile.push(`BKS-Servicetyp ${p.ausfuehrung.servicetyp}`);
  teile.push(masseText(p.ausfuehrung, p.aussenMm, p.innenMm));
  teile.push(p.angeboten ? `je ${formatCents(p.stueckCents)}` : 'nicht bestellbar');
  return teile.join(' · ');
}

/** Schlüssel eines Blocks in einem Satz, je nach Weg. */
export function schluesselText(weg: Pz88Weg, s: Pz88Schluessel): string {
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
 * Die Aufstellung in Zeilen: je Zylinder Ausführung mit Servicetyp, Maße, Menge und Stückpreis, je
 * Schließung die Schlüssel, am Ende die Schlüssel gesamt. Für Warenkorb, Kasse und Bestelldetails.
 */
export function aufstellungZeilen(a: Pz88Aufstellung): Pz88Zeile[] {
  const zeilen: Pz88Zeile[] = [];
  for (const b of a.bloecke) {
    for (const p of b.posten) {
      zeilen.push({ label: a.weg === 'einzel' ? b.titel : `${b.titel} · ${p.name}`, value: postenText(p) });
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
export function bestellDetails(daten: BksPz88Daten, b: Pz88Bestellung): string {
  const a = preisAufstellung(daten, b);
  const kopf =
    b.weg === 'einzel'
      ? 'Einzelschließung: Jeder Zylinder hat seine eigene Schließung, die Schlüssel gehören zum jeweiligen Zylinder.'
      : `Sperrschließung: ${b.gruppen.length === 1 ? 'eine Schließgruppe' : `${b.gruppen.length} getrennte Schließgruppen`}; alle Zylinder einer Gruppe schließen mit denselben Schlüsseln.`;
  return [
    kopf,
    `${daten.name}, ${PZ88_AUSFUEHRUNG}. Preisstand ${daten.preisstand}.`,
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
function vorbelegung(werte: number[], regeln: Pz88Regeln): number {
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
export function mitAusfuehrung<T extends Pz88Zylinder>(daten: BksPz88Daten, z: T, id: string): T {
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

/** Neuer Zylinder: erste Ausführung der Daten (Doppelzylinder Standard), Maße nahe am Bezugsmaß. */
export function neuerZylinder(daten: BksPz88Daten, uid: string): Pz88Zylinder {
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

/** Schlüssel, mit denen eine neue Schließung beginnt: die enthaltenen. */
export function startSchluessel(regeln: Pz88Regeln): number {
  return Math.min(regeln.schluesselMax, Math.max(regeln.schluesselMin, regeln.schluesselInklusive));
}
