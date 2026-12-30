import { formatCents, formatMillimeter } from '@/lib/format';

import { SYSTEM_GRENZEN, zuVieleZylinder } from './grenzen';
import {
  aufzaehlung,
  ausfuehrungVon,
  hatInnenmass,
  istAngeboten,
  istSondermass,
  massProblem,
  passendeMasse,
} from './masse';
import { fuerBestellung, modellVon } from './modell';
import { schloesserProblem, schlossZeilen, type SystemSchlossPosten } from './schloesser';
import { schluesselProblem, schluesselRechnung, type SystemSchluessel } from './schluessel';
import type {
  SystemAusfuehrung,
  SystemBauform,
  SystemBestellung,
  SystemEinzelZylinder,
  SystemGruppe,
  SystemRegeln,
  SystemSchloss,
  SystemWeg,
  SystemZeile,
  SystemZylinder,
  ZylinderSystemDaten,
} from './typen';
import { ohneUnpassendes, zubehoerCents, zubehoerProblem, zubehoerZeilen } from './zubehoer';

export { SYSTEM_GRENZEN } from './grenzen';
export {
  ausfuehrungVon,
  hatInnenmass,
  istAngeboten,
  istSondermass,
  laengstesMass,
  masseBereich,
} from './masse';
export {
  mitZusatz,
  schluesselNachZylinderwechsel,
  schluesselProblem,
  schluesselRahmen,
  schluesselRechnung,
  startSchluessel,
  zusatzSchluessel,
} from './schluessel';
export { fuerBestellung, fuerModell, modellVon, schloesserZumModell } from './modell';
export type { SystemSchlossPosten } from './schloesser';
export type { SystemSchluessel } from './schluessel';
export type { SystemZeile } from './typen';
export { STULPSCHRAUBE_MM, vorhaengeschlossPasst, zubehoerProblem } from './zubehoer';

/* ==========================================================================
   Zylindersysteme nach Maß: gemeinsamer Fachkern (Pakete B28-PZ88-01, B28-MAGTEC-01)

   Rein, ohne React und ohne Server: Konfiguratoren, Warenkorb, Kasse, Anfrage und die Bestellprüfung
   auf dem Server rechnen mit denselben Funktionen, für BKS PZ 88 wie für ABUS Magtec. Preise und
   Maße kommen nur aus den Daten des Systems; diese Datei enthält keine Preiszahl.

   Preisformel: Stufen(x) = 0 unter `ersteStufeAbMm`, sonst (x − grundMm) / stufeMm.
   Stückpreis = Grundpreis + Zuschlag je Stufe und Seite × (Stufen(außen) + Stufen(innen)).
   Grundpreis: Doppelzylinder, mit Gefahrenfunktion oder Freilaufkupplung zuzüglich Aufpreis; Knaufzylinder (Gefahrenfunktion
   ohne eigenen Aufpreis); Halbzylinder (nur ein wählbares Maß).
   Sondermaße und Vorhängeschlösser haben keinen Preis: Sie gehen nur als Anfrage.
   Hat ein System mehrere Modelle (ABUS Magtec 1500 und 2500), gelten die Grundpreise des bestellten (`modell.ts`).
   Schlüssel: je Zylinder einige enthalten, jeder weitere einzeln. Einzelschließung: jeder Zylinder ist eine
   eigene Schließung. Gleich- oder Sperrschließung (`sperr`): genau eine Schließung, die enthaltenen Schlüssel
   aller Zylinder gehören ihr zusammen. Welche Maße es gibt, steht in `masse.ts`, die Schlüsselregel in
   `schluessel.ts`, das Zubehör in `zubehoer.ts`.
   ========================================================================== */

/** Bereich für Schließanlagen: Schlüssel, die nur einige Türen öffnen. */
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

/** Ausführungen einer Bauform in der Reihenfolge der Daten. */
export function ausfuehrungenDerBauform<A extends SystemAusfuehrung>(daten: { ausfuehrungen: A[] }, bauform: SystemBauform): A[] {
  return daten.ausfuehrungen.filter((a) => a.bauform === bauform);
}

/** Bauformen, für die es mindestens eine Ausführung gibt. */
export function angeboteneBauformen(daten: { ausfuehrungen: SystemAusfuehrung[] }): SystemBauform[] {
  return BAUFORMEN.filter((b) => daten.ausfuehrungen.some((a) => a.bauform === b));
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
  const text = (mm: number | undefined) => (mm ? formatMillimeter(mm) : 'fehlt');
  if (a && !hatInnenmass(a)) {
    const schluesselseite = `${text(aussenMm)} (Schlüsselseite)`;
    return a.festesInnenMm === undefined ? schluesselseite : `${schluesselseite} / innen ${formatMillimeter(a.festesInnenMm)} fest`;
  }
  return `außen ${text(aussenMm)} / innen ${text(innenMm)}${a?.bauform === 'knaufzylinder' ? ' (Knaufseite)' : ''}`;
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
      return (
        regeln.doppelzylinderCents
        + (a.gefahrenfunktionAufpreis ? regeln.gefahrenfunktionAufpreisCents : 0)
        + (a.freilaufAufpreis ? (regeln.freilaufAufpreisCents ?? 0) : 0)
      );
  }
}

/**
 * Stückpreis einer Kombination; `null` ohne Preis: Es gibt sie nicht, oder sie geht nur als Anfrage (Sondermaß).
 */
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

/** Name der Schließung, ohne Namen „Ihre Schließung“. Weitere gibt es nur in alten, gesperrten Warenkörben. */
export function gruppenTitel(g: Pick<SystemGruppe, 'name'>, index: number): string {
  return g.name.trim() || (index === 0 ? 'Ihre Schließung' : `Schließung ${index + 1}`);
}

/* ---------- Prüfung -------------------------------------------------------- */

/** Problem eines einzelnen Zylinders (Ausführung, Maße, Stückzahl, Tür, Zubehör) oder `null`. */
export function zylinderProblem(daten: Pick<ZylinderSystemDaten, 'name' | 'ausfuehrungen' | 'zubehoer'>, z: SystemZylinder): string | null {
  const a = ausfuehrungVon(daten, z.ausfuehrung);
  if (!a) return `Diese Ausführung gibt es bei ${daten.name} nicht. Bitte wählen Sie Bauform und Funktion neu.`;
  const mass = massProblem(a, ausfuehrungsName(a), z.aussenMm, z.innenMm);
  if (mass) return mass;
  if (!Number.isInteger(z.menge) || z.menge < 1) return 'Die Stückzahl muss eine ganze Zahl ab 1 sein.';
  if ((z.tuer ?? '').trim().length > SYSTEM_GRENZEN.tuerZeichen) {
    return `Die Türbezeichnung ist zu lang (höchstens ${SYSTEM_GRENZEN.tuerZeichen} Zeichen).`;
  }
  return zubehoerProblem(daten, z);
}

/** Zylinder einer Liste, Stückzahlen zusammen. */
export function zylinderAnzahl(zylinder: Array<Pick<SystemZylinder, 'menge'>>): number {
  return zylinder.reduce((summe, z) => summe + (Number.isFinite(z.menge) ? z.menge : 0), 0);
}

type PruefDaten = Pick<ZylinderSystemDaten, 'name' | 'ausfuehrungen' | 'regeln' | 'zubehoer' | 'modelle' | 'schloesser'>;

/**
 * Alle Probleme einer Zusammenstellung in verständlichen Sätzen; leer heißt vollständig. Nur angebotene
 * Ausführungen und Maße, Stückzahlen ab 1, Schlüssel im erlaubten Bereich und die Grenzen des Wegs.
 * Ob die Preise freigegeben sind (`preiseBestaetigt`) und ob ein Zylinder nur auf Anfrage geht
 * (`anfrageNoetig`), ist getrennt geprüft: Auch eine Anfrage braucht eine vollständige Zusammenstellung.
 */
export function bestellungsProbleme(alle: PruefDaten, b: SystemBestellung): string[] {
  if (b.modell !== undefined && !modellVon(alle, b.modell)) {
    return [`Dieses Modell gibt es bei ${alle.name} nicht. Bitte wählen Sie das Modell neu.`];
  }
  const daten = fuerBestellung(alle, b);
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
      probleme.push(zuVieleZylinder(SYSTEM_GRENZEN.einzelZylinder));
    }
    return probleme;
  }

  if (b.gruppen.length === 0) probleme.push('Bitte legen Sie mindestens einen Zylinder an.');
  if (b.gruppen.length > SYSTEM_GRENZEN.gruppen) {
    probleme.push('Eine Zusammenstellung hat immer genau eine Schließung. Bitte legen Sie Türen mit einem anderen Schlüssel als eigene Position in den Warenkorb.');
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
      probleme.push(`${titel}: ${zuVieleZylinder(SYSTEM_GRENZEN.zylinderJeGruppe)}`);
    }
    const schloss = schloesserProblem(daten, b.modell, g.schloesser);
    if (schloss) probleme.push(`${titel}, ${schloss}`);
  });
  return probleme;
}

/** Erstes Problem einer Zusammenstellung oder `null` (vollständig). */
export function bestellungProblem(daten: PruefDaten, b: SystemBestellung): string | null {
  return bestellungsProbleme(daten, b)[0] ?? null;
}

/**
 * Meldung, wenn eine vollständige Zusammenstellung nur als kostenlose Anfrage geht, weil ein Zylinder keinen Preis
 * hat (Sondermaß, REQ-25) oder ein Vorhängeschloss dabei ist; sonst `null`. Warenkorb, Kasse und Server lehnen solche
 * Positionen mit diesem Satz ab, der Konfigurator endet dafür in der Anfrage.
 */
export function anfrageNoetig(daten: Pick<ZylinderSystemDaten, 'ausfuehrungen'>, b: SystemBestellung): string | null {
  const sonder = new Set<string>();
  for (const z of b.weg === 'einzel' ? b.zylinder : b.gruppen.flatMap((g) => g.zylinder)) {
    const a = ausfuehrungVon(daten, z.ausfuehrung);
    if (a && istSondermass(a, z.aussenMm, z.innenMm)) sonder.add(z.innenMm === undefined ? formatMillimeter(z.aussenMm) : `${z.aussenMm}/${z.innenMm}`);
  }
  const arten = [
    ...(sonder.size ? [`Sondermaße (${[...sonder].join(', ')})`] : []),
    ...(b.weg === 'sperr' && b.gruppen.some((g) => g.schloesser?.length) ? ['das Vorhängeschloss'] : []),
  ];
  return arten.length
    ? `Für ${aufzaehlung(arten)} nennen wir den Preis auf Anfrage. Bitte schicken Sie Ihre Zusammenstellung im Konfigurator als kostenlose Anfrage.`
    : null;
}

/** Text in einer Zeile: In Bestelldetails, PDF und Mail trennt der Zeilenumbruch die Angaben voneinander. */
const einzeilig = (text: string): string => text.replace(/\s+/g, ' ').trim();

/** Bestellung mit einzeiligen Texten ohne Randleerzeichen (Tür, Name der Schließung); leere Türbezeichnungen entfallen. */
export function bereinigteBestellung(b: SystemBestellung): SystemBestellung {
  const zylinder = <T extends SystemZylinder>(z: T): T => {
    const { tuer, vorhaengeschloss, ...rest } = z;
    const text = einzeilig(tuer ?? '');
    return { ...rest, ...(text ? { tuer: text } : {}), ...(vorhaengeschloss ? { vorhaengeschloss } : {}) } as T;
  };
  const schloss = ({ tuer, ...rest }: SystemSchloss): SystemSchloss => {
    const text = einzeilig(tuer ?? '');
    return { ...rest, ...(text ? { tuer: text } : {}) };
  };
  const gruppe = ({ schloesser, ...g }: SystemGruppe): SystemGruppe => ({
    ...g,
    name: einzeilig(g.name),
    zylinder: g.zylinder.map(zylinder),
    ...(schloesser?.length ? { schloesser: schloesser.map(schloss) } : {}),
  });
  const modell = b.modell === undefined ? {} : { modell: b.modell };
  return b.weg === 'einzel'
    ? { ...modell, weg: 'einzel', zylinder: b.zylinder.map(zylinder) }
    : { ...modell, weg: 'sperr', gruppen: b.gruppen.map(gruppe) };
}

/* ---------- Preisaufstellung ---------------------------------------------- */

/** Ein Zylinderposten: Ausführung, Maße, Menge und Preis. */
export interface SystemPosten {
  uid: string;
  /** Tür oder „Zylinder n“. */
  name: string;
  ausfuehrung?: SystemAusfuehrung;
  /** Variantenkennung; leer, wenn es die Kombination nicht gibt. */
  kennung: string;
  aussenMm: number;
  innenMm?: number;
  menge: number;
  /** Stückpreis; 0 ohne Preis (nicht angeboten oder nur auf Anfrage). */
  stueckCents: number;
  /** Preis der Zylinder dieses Postens, ohne Zubehör. */
  summeCents: number;
  /** Gibt es die Kombination, mit Preis oder auf Anfrage? */
  angeboten: boolean;
  /** Sondermaß, nur mit „Preis auf Anfrage“. */
  preisAufAnfrage?: true;
  /** Zubehör zu diesem Posten in lesbaren Zeilen (Stulpschraube, Vorhängeschloss); fehlt ohne Zubehör. */
  zubehoer?: SystemZeile[];
  /** Preis des Zubehörs für alle Stück; fehlt, solange die Daten keinen Preis nennen. */
  zubehoerCents?: number;
}

/** Ein Block der Aufstellung: in der Einzelschließung ein Zylinder, sonst die Schließung. */
export interface SystemBlock {
  uid: string;
  titel: string;
  posten: SystemPosten[];
  schluessel: SystemSchluessel;
  zylinderAnzahl: number;
  zylinderCents: number;
  summeCents: number;
  /** Zylinder mit Preis auf Anfrage; fehlt, wenn alle einen Preis haben. */
  preisOffen?: number;
  /** Vorhängeschlösser zu dieser Schließung, alle mit Preis auf Anfrage; fehlt ohne Schloss. */
  schloesser?: SystemSchlossPosten[];
}

export interface SystemAufstellung {
  weg: SystemWeg;
  /** Name des Systems samt Modell, etwa „ABUS Magtec 2500“. */
  system: string;
  bloecke: SystemBlock[];
  zylinderAnzahl: number;
  schluesselGesamt: number;
  schluesselEnthalten: number;
  schluesselZusaetzlich: number;
  zylinderCents: number;
  schluesselCents: number;
  /** Bruttosumme inkl. 19 % USt., ohne Versand und ohne Zylinder mit Preis auf Anfrage. */
  summeCents: number;
  /** Zylinder mit Preis auf Anfrage; fehlt, wenn alle einen Preis haben. Sie sind in keiner Summe enthalten. */
  preisOffen?: number;
  /** Vorhängeschlösser mit Preis auf Anfrage (Stück); fehlt ohne Schloss. Die Summe ist dann nur eine Zwischensumme. */
  schloesserOffen?: number;
  /** Bezeichnung vor dem Herstellertyp in den Zeilen (etwa „BKS-Servicetyp“); fehlt ohne Herstellertypen. */
  typBezeichnung?: string;
}

function posten(daten: ZylinderSystemDaten, z: SystemZylinder, name: string): SystemPosten {
  const ausfuehrung = ausfuehrungVon(daten, z.ausfuehrung);
  const stueck = stueckpreisCents(daten, z);
  const menge = Number.isFinite(z.menge) ? Math.max(0, Math.floor(z.menge)) : 0;
  const aufAnfrage = ausfuehrung !== undefined && istSondermass(ausfuehrung, z.aussenMm, z.innenMm);
  const angeboten = stueck !== null || aufAnfrage;
  const zubehoer = zubehoerZeilen(daten, z);
  const zusatzCents = zubehoerCents(daten, z) * menge;
  return {
    uid: z.uid,
    name,
    ausfuehrung,
    kennung: ausfuehrung && angeboten ? variantenKennung(daten, ausfuehrung, z.aussenMm, z.innenMm) : '',
    aussenMm: z.aussenMm,
    innenMm: z.innenMm,
    menge,
    stueckCents: stueck ?? 0,
    summeCents: (stueck ?? 0) * menge,
    angeboten,
    ...(aufAnfrage ? { preisAufAnfrage: true as const } : {}),
    ...(zubehoer.length ? { zubehoer } : {}),
    ...(zusatzCents ? { zubehoerCents: zusatzCents } : {}),
  };
}

function block(uid: string, titel: string, liste: SystemPosten[], schluessel: SystemSchluessel): SystemBlock {
  const zylinderCents = liste.reduce((summe, p) => summe + p.summeCents + (p.zubehoerCents ?? 0), 0);
  const preisOffen = liste.reduce((summe, p) => summe + (p.preisAufAnfrage ? p.menge : 0), 0);
  return {
    uid,
    titel,
    posten: liste,
    schluessel,
    zylinderAnzahl: liste.reduce((summe, p) => summe + p.menge, 0),
    zylinderCents,
    summeCents: zylinderCents + schluessel.zusaetzlichCents,
    ...(preisOffen ? { preisOffen } : {}),
  };
}

/**
 * Preisaufstellung einer Bestellung, wie Konfigurator, Warenkorb, Kasse und Server sie zeigen.
 * Nicht angebotene Kombinationen zählen mit 0 und sind als `angeboten: false` markiert, Zylinder mit Preis
 * auf Anfrage zählen mit 0 und stehen in `preisOffen`; bestellbar ist nur, was `bestellungsProbleme` und
 * `anfrageNoetig` ohne Befund lassen.
 */
export function preisAufstellung(alle: ZylinderSystemDaten, b: SystemBestellung): SystemAufstellung {
  const daten = fuerBestellung(alle, b);
  const r = daten.regeln;
  const bloecke =
    b.weg === 'einzel'
      ? b.zylinder.map((z: SystemEinzelZylinder, i) => {
          const titel = zylinderTitel(z, i);
          // Jeder Zylinder ist eine eigene Schließung: Schlüssel je Stück.
          return block(z.uid, titel, [posten(daten, z, titel)], schluesselRechnung(z.schluessel, z.menge, r));
        })
      : b.gruppen.map((g, gi): SystemBlock => {
          // Eine Schließung: enthalten sind die Schlüssel aller Zylinder zusammen.
          const liste = g.zylinder.map((z, zi) => posten(daten, z, zylinderInGruppe(z, zi)));
          const zylinder = liste.reduce((summe, p) => summe + p.menge, 0);
          const schloesser = schlossZeilen(daten, g.schloesser);
          return {
            ...block(g.uid, gruppenTitel(g, gi), liste, schluesselRechnung(g.schluessel, 1, r, zylinder)),
            ...(schloesser.length ? { schloesser } : {}),
          };
        });
  const summe = (feld: (x: SystemBlock) => number) => bloecke.reduce((s, x) => s + feld(x), 0);
  const zylinderCents = summe((x) => x.zylinderCents);
  const schluesselCents = summe((x) => x.schluessel.zusaetzlichCents);
  const preisOffen = summe((x) => x.preisOffen ?? 0);
  const schloesserOffen = summe((x) => (x.schloesser ?? []).reduce((s, y) => s + y.menge, 0));
  return {
    weg: b.weg,
    system: daten.name,
    bloecke,
    zylinderAnzahl: summe((x) => x.zylinderAnzahl),
    schluesselGesamt: summe((x) => x.schluessel.gesamt),
    schluesselEnthalten: summe((x) => x.schluessel.enthalten),
    schluesselZusaetzlich: summe((x) => x.schluessel.zusaetzlich),
    zylinderCents,
    schluesselCents,
    summeCents: zylinderCents + schluesselCents,
    ...(preisOffen ? { preisOffen } : {}),
    ...(schloesserOffen ? { schloesserOffen } : {}),
    ...(daten.profil.typBezeichnung ? { typBezeichnung: daten.profil.typBezeichnung } : {}),
  };
}

/* ---------- Lesbare Zeilen ------------------------------------------------- */

/**
 * „2 × Doppelzylinder, Beidseitige Gefahrenfunktion · BKS-Servicetyp 8893 · außen 31 mm / innen 35 mm · je 37,90 €“;
 * ohne Herstellertyp entfällt die zweite Angabe, ohne Preis steht „Preis auf Anfrage“.
 */
export function postenText(p: SystemPosten, typBezeichnung?: string): string {
  const name = p.ausfuehrung ? ausfuehrungsName(p.ausfuehrung) : 'unbekannte Ausführung';
  const teile = [`${p.menge} × ${name}`];
  if (p.ausfuehrung?.servicetyp !== undefined && typBezeichnung) teile.push(`${typBezeichnung} ${p.ausfuehrung.servicetyp}`);
  teile.push(masseText(p.ausfuehrung, p.aussenMm, p.innenMm));
  if (p.preisAufAnfrage) {
    const sonder = p.ausfuehrung && istSondermass(p.ausfuehrung, p.aussenMm, p.innenMm);
    teile.push(sonder ? 'Sondermaß, Preis auf Anfrage' : 'Preis auf Anfrage');
  } else {
    teile.push(p.angeboten ? `je ${formatCents(p.stueckCents)}` : 'nicht bestellbar');
  }
  return teile.join(' · ');
}

/** „1 Zylinder“, „1 Vorhängeschloss“ oder beides: was in der Summe fehlt, weil der Preis erst mit dem Angebot kommt. */
export function offenText(x: Pick<SystemAufstellung, 'preisOffen' | 'schloesserOffen'>): string {
  const schloesser = x.schloesserOffen ?? 0;
  return aufzaehlung([
    ...(x.preisOffen ? [`${x.preisOffen} Zylinder`] : []),
    ...(schloesser ? [`${schloesser} ${schloesser === 1 ? 'Vorhängeschloss' : 'Vorhängeschlösser'}`] : []),
  ]);
}

/** Summe zum Anzeigen: Betrag, „Preis auf Anfrage“ oder beides, damit kein Betrag vollständiger wirkt, als er ist. */
export function summeText(x: Pick<SystemAufstellung, 'summeCents' | 'preisOffen' | 'schloesserOffen'>): string {
  const offen = offenText(x);
  if (!offen) return formatCents(x.summeCents);
  return x.summeCents === 0 ? 'Preis auf Anfrage' : `Zwischensumme ${formatCents(x.summeCents)}, ohne ${offen} mit Preis auf Anfrage`;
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
  return `${s.gesamt} für alle Zylinder: ${s.enthalten} enthalten, ${zusatz}`;
}

/**
 * Die Aufstellung in Zeilen: je Zylinder Ausführung mit Herstellertyp, Maße, Menge und Stückpreis, darunter sein
 * Zubehör, je Schließung die Schlüssel, am Ende die Schlüssel gesamt. Für Warenkorb, Kasse, Anfrage und Bestelldetails.
 */
export function aufstellungZeilen(a: SystemAufstellung): SystemZeile[] {
  const zeilen: SystemZeile[] = [];
  for (const b of a.bloecke) {
    for (const p of b.posten) {
      const label = a.weg === 'einzel' ? b.titel : `${b.titel} · ${p.name}`;
      zeilen.push({ label, value: postenText(p, a.typBezeichnung) });
      for (const z of p.zubehoer ?? []) zeilen.push({ label: `${label} · ${z.label}`, value: z.value });
    }
    for (const s of b.schloesser ?? []) zeilen.push({ label: `${b.titel} · ${s.name}`, value: s.text });
    zeilen.push({ label: `${b.titel} · Schlüssel`, value: schluesselText(a.weg, b.schluessel) });
  }
  zeilen.push({
    label: 'Schlüssel gesamt',
    value: `${a.schluesselGesamt} Stück, davon ${a.schluesselEnthalten} enthalten und ${a.schluesselZusaetzlich} zusätzlich`,
  });
  return zeilen;
}

/** Vollständige Angaben der festgeschriebenen Position (Fertigung, Rechnung, Mail, PDF, Admin). */
export function bestellDetails(alle: ZylinderSystemDaten, b: SystemBestellung): string {
  const daten = fuerBestellung(alle, b);
  const a = preisAufstellung(daten, b);
  const kopf =
    b.weg === 'einzel'
      ? 'Einzelschließung: Jeder Zylinder hat seine eigene Schließung, die Schlüssel gehören zum jeweiligen Zylinder.'
      : `${daten.profil.gruppenWeg}: Alle Zylinder schließen mit denselben Schlüsseln.`;
  return [
    kopf,
    `${daten.name}, ${daten.profil.ausfuehrung}. Preisstand ${daten.preisstand}.`,
    ...aufstellungZeilen(a).map((z) => `${z.label}: ${z.value}`),
    `Zylinder gesamt: ${a.zylinderAnzahl} Stück`,
  ].join('\n');
}

/* ---------- Bausteine für die Konfiguratoren ------------------------------ */

/** Fortlaufende, vorhersagbare Kennung (gleich auf Server und im Browser). */
export function neueUid(praefix: string, vorhanden: string[]): string {
  let n = 1;
  while (vorhanden.includes(`${praefix}-${n}`)) n += 1;
  return `${praefix}-${n}`;
}

/** Zylinder mit Maßen und Zubehör, die zu seiner Ausführung passen (Regeln in `passendeMasse`). */
function angepasst<T extends SystemZylinder>(daten: Pick<ZylinderSystemDaten, 'name' | 'ausfuehrungen' | 'zubehoer'>, a: SystemAusfuehrung, z: T): T {
  const rest = { ...z };
  delete rest.innenMm;
  return ohneUnpassendes(daten, { ...rest, ausfuehrung: a.id, ...passendeMasse(a, z.aussenMm, z.innenMm) });
}

/**
 * Zylinder auf eine Ausführung umstellen. Gewählte Maße bleiben stehen; was es dort nicht gibt, wählt der Kunde neu,
 * ebenso ein Maß, das in der alten Ausführung fest war. Beim Halbzylinder entfällt das Innenmaß. Ein
 * Vorhängeschloss, das nicht mehr passt, fällt weg.
 */
export function mitAusfuehrung<T extends SystemZylinder>(daten: Pick<ZylinderSystemDaten, 'name' | 'ausfuehrungen' | 'zubehoer'>, z: T, id: string): T {
  const a = ausfuehrungVon(daten, id);
  if (!a) return z;
  // Ein festes Außenmaß (27 mm einseitig) hat niemand gewählt: Beim Wechsel in eine andere Ausführung ist es wieder leer.
  const fest = id !== z.ausfuehrung && ausfuehrungVon(daten, z.ausfuehrung)?.aussenMm.length === 1;
  return angepasst(daten, a, fest ? { ...z, aussenMm: 0 } : z);
}

/**
 * Außenmaß ändern: Das Innenmaß ist neu zu wählen, wenn es zum neuen Außenmaß nicht passt (28 mm außen hat nur feste
 * Partner), und ein Vorhängeschloss, das nicht mehr passt, fällt weg.
 */
export function mitAussenmass<T extends SystemZylinder>(daten: Pick<ZylinderSystemDaten, 'name' | 'ausfuehrungen' | 'zubehoer'>, z: T, aussenMm: number): T {
  return mitAusfuehrung(daten, { ...z, aussenMm }, z.ausfuehrung);
}

/**
 * Neuer Zylinder: erster Doppelzylinder der Daten (sonst die erste Ausführung), ohne Maße. Vorbelegt ließe sich ein
 * nie gemessener Zylinder bestellen (Wettbewerbs-Check, Prinzip 1).
 */
export function neuerZylinder(daten: Pick<ZylinderSystemDaten, 'ausfuehrungen'>, uid: string): SystemZylinder {
  const a = ausfuehrungenDerBauform(daten, 'doppelzylinder')[0] ?? daten.ausfuehrungen[0];
  return { uid, ausfuehrung: a.id, ...passendeMasse(a, 0), tuer: '', menge: 1 };
}
