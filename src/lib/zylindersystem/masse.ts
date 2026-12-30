import { formatMillimeter } from '@/lib/format';

import { SYSTEM_GRENZEN } from './grenzen';
import type { SystemAusfuehrung } from './typen';

/* ==========================================================================
   Zylindersysteme: welche Maße es gibt (REQ-23 bis REQ-25).

   Zwei Arten von Maßen, sonst nichts:
   - Raster: die Listen `aussenMm` und `innenMm` der Ausführung, frei kombinierbar, mit Preis nach Stufen.
   - Sondermaße: nicht in der Liste, immer auf Anfrage und genau so, wie der Kunde sie einträgt. Ohne `sondermassAbMm`
     nur länger als die Liste; damit jedes ganze Maß ab diesem Wert (ABUS Magtec, A-202: 28 oder 32 mm). Eine Seite
     mit nur einem Maß (27 mm bei einseitiger Gefahrenfunktion) bleibt fest.
   Kein Maß wird gerundet: Passt es nach einer anderen Wahl nicht mehr, ist das Feld wieder leer. Ein Maß, das noch
   niemand gewählt hat, steht als 0: Jeder Zylinder wird nach Maß gefertigt, darum belegt nichts eines vor. Rein, ohne
   React und ohne Server; keine Maßzahl steht hier.
   ========================================================================== */

export function ausfuehrungVon<A extends SystemAusfuehrung>(daten: { ausfuehrungen: A[] }, id: string): A | undefined {
  return daten.ausfuehrungen.find((a) => a.id === id);
}

/** Hat die Ausführung ein wählbares Innenmaß? Der Halbzylinder hat nur ein Maß (Schlüsselseite). */
export function hatInnenmass(a: SystemAusfuehrung): boolean {
  return a.innenMm !== undefined;
}

/** „27 mm“ oder „31 bis 80 mm“: wählbarer Bereich einer Liste. */
export function masseBereich(werte: number[]): string {
  if (werte.length === 0) return '–';
  const min = Math.min(...werte);
  const max = Math.max(...werte);
  return min === max ? formatMillimeter(min) : `${min} bis ${formatMillimeter(max)}`;
}

/** Aufzählung mit „und“: „28/32, 28/37 und 28/42“. */
export function aufzaehlung(teile: string[]): string {
  return teile.length < 2 ? teile.join('') : `${teile.slice(0, -1).join(', ')} und ${teile[teile.length - 1]}`;
}

/** Fehlt noch ein Maß dieses Zylinders? */
export function massFehlt(z: { aussenMm: number; innenMm?: number }): boolean {
  return z.aussenMm === 0 || z.innenMm === 0;
}

/* ---------- Raster und Sondermaß ------------------------------------------ */

/** Wird die Kombination in der Maßliste geführt? */
export function istAngeboten(a: SystemAusfuehrung, aussenMm: number, innenMm?: number): boolean {
  if (!a.aussenMm.includes(aussenMm)) return false;
  return a.innenMm ? innenMm !== undefined && a.innenMm.includes(innenMm) : innenMm === undefined;
}

/** Kleinstes Sondermaß einer Seite: bei „anderem Maß“ der Wert aus den Daten, sonst erst über der Liste. */
export function sondermassAb(a: Pick<SystemAusfuehrung, 'sondermassAbMm'>, liste: number[]): number {
  return a.sondermassAbMm ?? Math.max(...liste) + 1;
}

/** Nicht in der Liste, aber noch ein Sondermaß? Eine Seite mit nur einem Maß lässt sich nicht ändern. */
function istSonderSeite(a: SystemAusfuehrung, liste: number[], mm: number): boolean {
  return liste.length > 1 && Number.isInteger(mm) && !liste.includes(mm) && mm >= sondermassAb(a, liste) && mm <= SYSTEM_GRENZEN.sondermassMaxMm;
}

/** Geht dieses Maß auf dieser Seite, aus der Liste oder als Sondermaß? */
export function seiteGeht(a: SystemAusfuehrung, liste: number[], mm: number): boolean {
  return liste.includes(mm) || istSonderSeite(a, liste, mm);
}

/** Längstes Maß der Listen; darüber beginnt das Sondermaß (für „Länger als 70 mm?“). */
export function laengstesMass(a: SystemAusfuehrung): number {
  return Math.max(...a.aussenMm, ...(a.innenMm ?? []));
}

/** Trägt eine Seite ein Sondermaß? Dann stehen die Maße zum Eintippen offen, auch solange die andere fehlt. */
export function hatSonderSeite(a: SystemAusfuehrung, aussenMm: number, innenMm = 0): boolean {
  return istSonderSeite(a, a.aussenMm, aussenMm) || (a.innenMm !== undefined && istSonderSeite(a, a.innenMm, innenMm));
}

/** Sondermaß: mindestens eine Seite nicht in der Liste, die andere ein Listenmaß oder auch ein Sondermaß. */
export function istSondermass(a: SystemAusfuehrung, aussenMm: number, innenMm?: number): boolean {
  if (!hatSonderSeite(a, aussenMm, innenMm)) return false;
  if (!a.innenMm) return innenMm === undefined;
  return innenMm !== undefined && seiteGeht(a, a.aussenMm, aussenMm) && seiteGeht(a, a.innenMm, innenMm);
}

/* ---------- Problem eines Maßes ------------------------------------------- */

/** „, andere Maße von 20 bis 200 mm auf Anfrage“, wo das System jedes Maß anfragen lässt. */
function andereMasse(a: SystemAusfuehrung): string {
  return a.sondermassAbMm === undefined ? '' : `, andere Maße von ${a.sondermassAbMm} bis ${formatMillimeter(SYSTEM_GRENZEN.sondermassMaxMm)} auf Anfrage`;
}

/** Problem der Maße eines Zylinders in einem Satz oder `null`; `name` ist die Ausführung zum Anzeigen. */
export function massProblem(a: SystemAusfuehrung, name: string, aussenMm: number, innenMm?: number): string | null {
  if (istAngeboten(a, aussenMm, innenMm) || istSondermass(a, aussenMm, innenMm)) return null;
  if (massFehlt({ aussenMm, innenMm })) {
    const fehlen = [...(aussenMm === 0 ? [hatInnenmass(a) ? 'Außenmaß A' : 'Maß A'] : []), ...(innenMm === 0 ? ['Innenmaß B'] : [])];
    return `Bitte geben Sie ${aufzaehlung(fehlen)} an.`;
  }
  const { sondermassMaxMm } = SYSTEM_GRENZEN;
  if ([aussenMm, innenMm ?? 0].some((mm) => mm > sondermassMaxMm)) {
    return `Maße über ${formatMillimeter(sondermassMaxMm)} je Seite gibt es nicht. Bitte prüfen Sie Ihre Eingabe.`;
  }
  if (!seiteGeht(a, a.aussenMm, aussenMm)) {
    const mass = hatInnenmass(a) ? 'Das Außenmaß' : 'Das Maß';
    return `${mass} ${formatMillimeter(aussenMm)} gibt es bei „${name}“ nicht. Möglich: ${masseBereich(a.aussenMm)}${andereMasse(a)}.`;
  }
  if (a.innenMm) {
    if (innenMm === undefined) return `Bei „${name}“ fehlt das Innenmaß.`;
    return `Das Innenmaß ${formatMillimeter(innenMm)} gibt es bei „${name}“ nicht. Möglich: ${masseBereich(a.innenMm)}${andereMasse(a)}.`;
  }
  return a.festesInnenMm === undefined
    ? 'Ein Halbzylinder hat nur ein Maß, die Länge der Schlüsselseite. Ein Innenmaß gibt es dort nicht.'
    : `Beim Halbzylinder wählen Sie nur die Länge der Schlüsselseite; die andere Seite hat fest ${formatMillimeter(a.festesInnenMm)}.`;
}

/* ---------- Maße anpassen -------------------------------------------------- */

/** Behält ein Maß, das es gibt, aus der Liste oder als Sondermaß; sonst ist das Feld leer, außer es gibt nur ein Maß. */
function passend(a: SystemAusfuehrung, liste: number[], mm: number): number {
  if (liste.length === 1) return liste[0];
  return seiteGeht(a, liste, mm) ? mm : 0;
}

/**
 * Maße für eine Ausführung passend machen: Was es dort gibt, bleibt stehen, alles andere wählt der Kunde neu. Nie rückt
 * ein Maß auf das nächste, und nie wechselt es die Seite. Beim Halbzylinder entfällt das Innenmaß.
 */
export function passendeMasse(a: SystemAusfuehrung, aussenMm: number, innenMm = 0): { aussenMm: number; innenMm?: number } {
  const aussen = passend(a, a.aussenMm, aussenMm);
  return a.innenMm ? { aussenMm: aussen, innenMm: passend(a, a.innenMm, innenMm) } : { aussenMm: aussen };
}

/**
 * Satz, wenn eine andere Wahl ein Maß geleert oder festgelegt hat, sonst `null`: Kein Maß ändert sich still (REQ-24).
 * `gewollt` sind die Maße vor der Anpassung, `neu` die danach. Ein Innenmaß, das mit dem Halbzylinder wegfällt, und
 * Maße, die noch leer waren, brauchen keinen Hinweis.
 */
export function masseGeaendertText(
  gewollt: { aussenMm: number; innenMm?: number },
  neu: { aussenMm: number; innenMm?: number },
): string | null {
  const seiten = [
    { name: neu.innenMm === undefined ? 'Maß A' : 'Außenmaß A', alt: gewollt.aussenMm, jetzt: neu.aussenMm },
    { name: 'Innenmaß B', alt: gewollt.innenMm ?? 0, jetzt: neu.innenMm ?? gewollt.innenMm ?? 0 },
  ].filter((s) => s.alt !== 0 && s.alt !== s.jetzt);
  const leer = seiten.filter((s) => s.jetzt === 0);
  const fest = seiten.filter((s) => s.jetzt !== 0);
  const saetze = [
    ...(leer.length
      ? [`Bitte wählen Sie ${aufzaehlung(leer.map((s) => s.name))} neu: ${aufzaehlung(leer.map((s) => formatMillimeter(s.alt)))} ${leer.length > 1 ? 'passen' : 'passt'} nicht zu dieser Auswahl.`]
      : []),
    ...fest.map((s) => `${s.name} ist bei dieser Ausführung immer ${formatMillimeter(s.jetzt)}, nicht ${formatMillimeter(s.alt)}.`),
  ];
  return saetze.length ? saetze.join(' ') : null;
}
