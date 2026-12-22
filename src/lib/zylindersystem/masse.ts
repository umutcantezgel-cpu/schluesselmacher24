import { formatMillimeter } from '@/lib/format';

import { SYSTEM_GRENZEN } from './grenzen';
import type { SystemAusfuehrung, SystemKurzmass } from './typen';

/* ==========================================================================
   Zylindersysteme: welche Maße es gibt (REQ-23 bis REQ-25).

   Drei Arten von Maßen, sonst nichts:
   - Raster: die Listen `aussenMm` und `innenMm` der Ausführung, frei kombinierbar, mit Preis nach Stufen.
   - Kurzmaße: feste Paare (`kurzmasse`, etwa 28/32), nur so wie eingetragen; ohne `preisCents` auf Anfrage.
   - Sondermaße: länger als die Liste, immer auf Anfrage. Die andere Seite steht in der Liste oder ist auch
     länger. Eine Seite mit nur einem Maß (27 mm bei einseitiger Gefahrenfunktion) bleibt fest.
   Ein Tippfehler wie 30/32 ist keines davon. Ein Maß, das noch niemand gewählt hat, steht als 0: Jeder Zylinder wird
   nach Maß gefertigt, darum belegt nichts eines vor. Rein, ohne React und ohne Server; keine Maßzahl steht hier.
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

/* ---------- Raster, Kurzmaß, Sondermaß ------------------------------------ */

/** Das verkürzte Paar zu diesen Maßen, sonst `undefined`. */
export function kurzmassVon(a: SystemAusfuehrung, aussenMm: number, innenMm?: number): SystemKurzmass | undefined {
  return a.kurzmasse?.find((k) => k.aussenMm === aussenMm && k.innenMm === innenMm);
}

/** Wählbare Außenmaße einer Ausführung samt den verkürzten, aufsteigend. */
export function aussenMasse(a: SystemAusfuehrung): number[] {
  return [...new Set([...(a.kurzmasse ?? []).map((k) => k.aussenMm), ...a.aussenMm])].sort((x, y) => x - y);
}

/** Ist das ein verkürztes Außenmaß der Ausführung? Es steht nie zugleich in der Liste (geprüft beim Laden). */
function istKurzAussen(a: SystemAusfuehrung, aussenMm: number): boolean {
  return (a.kurzmasse ?? []).some((k) => k.aussenMm === aussenMm);
}

/** Wählbare Innenmaße zu einem Außenmaß: bei einem verkürzten Zylinder nur seine festen Partner. */
export function innenMasseZu(a: SystemAusfuehrung, aussenMm: number): number[] {
  return istKurzAussen(a, aussenMm)
    ? (a.kurzmasse ?? []).filter((k) => k.aussenMm === aussenMm).map((k) => k.innenMm)
    : (a.innenMm ?? []);
}

function imRaster(a: SystemAusfuehrung, aussenMm: number, innenMm?: number): boolean {
  if (!a.aussenMm.includes(aussenMm)) return false;
  return a.innenMm ? innenMm !== undefined && a.innenMm.includes(innenMm) : innenMm === undefined;
}

/** Wird die Kombination in der Maßliste geführt, als Raster oder als verkürztes Paar? */
export function istAngeboten(a: SystemAusfuehrung, aussenMm: number, innenMm?: number): boolean {
  return imRaster(a, aussenMm, innenMm) || kurzmassVon(a, aussenMm, innenMm) !== undefined;
}

/** Länger als die Liste, aber noch ein Sondermaß? Eine Seite mit nur einem Maß lässt sich nicht verlängern. */
function istLang(liste: number[], mm: number): boolean {
  return liste.length > 1 && Number.isInteger(mm) && mm > Math.max(...liste) && mm <= SYSTEM_GRENZEN.sondermassMaxMm;
}

/** Längstes Maß der Listen; darüber beginnt das Sondermaß (für „Länger als 70 mm?“). */
export function laengstesMass(a: SystemAusfuehrung): number {
  return Math.max(...a.aussenMm, ...(a.innenMm ?? []));
}

/** Ist eine Seite länger als ihre Liste? Dann stehen die Maße zum Eintippen offen, auch solange die andere fehlt. */
export function hatUeberlaenge(a: SystemAusfuehrung, aussenMm: number, innenMm = 0): boolean {
  return aussenMm > Math.max(...a.aussenMm) || innenMm > Math.max(...(a.innenMm ?? [Infinity]));
}

/** Sondermaß: mindestens eine Seite länger als die Liste, die andere ein Listenmaß oder auch länger. */
export function istSondermass(a: SystemAusfuehrung, aussenMm: number, innenMm?: number): boolean {
  const aussenLang = istLang(a.aussenMm, aussenMm);
  if (!a.innenMm) return innenMm === undefined && aussenLang;
  if (innenMm === undefined) return false;
  const innenLang = istLang(a.innenMm, innenMm);
  return (aussenLang || innenLang) && (aussenLang || a.aussenMm.includes(aussenMm)) && (innenLang || a.innenMm.includes(innenMm));
}

/** Gibt es diesen Zylinder nur mit Preis auf Anfrage (verkürzt ohne Preis oder Sondermaß)? */
export function istAufAnfrage(a: SystemAusfuehrung, aussenMm: number, innenMm?: number): boolean {
  if (imRaster(a, aussenMm, innenMm)) return false;
  const kurz = kurzmassVon(a, aussenMm, innenMm);
  return kurz ? kurz.preisCents === undefined : istSondermass(a, aussenMm, innenMm);
}

/* ---------- Problem eines Maßes ------------------------------------------- */

/** „30 bis 70 mm, dazu 28/32, 28/37, 28/42 und 28/47 mm“: was es außen zu wählen gibt. */
function moeglichAussen(a: SystemAusfuehrung): string {
  const kurz = (a.kurzmasse ?? []).map((k) => `${k.aussenMm}/${k.innenMm}`);
  return kurz.length ? `${masseBereich(a.aussenMm)}, dazu ${aufzaehlung(kurz)} mm` : masseBereich(a.aussenMm);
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
  const kurzAussen = istKurzAussen(a, aussenMm);
  if (!kurzAussen && !a.aussenMm.includes(aussenMm) && !istLang(a.aussenMm, aussenMm)) {
    const mass = hatInnenmass(a) ? 'Das Außenmaß' : 'Das Maß';
    return `${mass} ${formatMillimeter(aussenMm)} gibt es bei „${name}“ nicht. Möglich: ${moeglichAussen(a)}.`;
  }
  if (a.innenMm) {
    if (innenMm === undefined) return `Bei „${name}“ fehlt das Innenmaß.`;
    const zusatz = kurzAussen ? ` mit ${formatMillimeter(aussenMm)} außen` : '';
    const moeglich = kurzAussen ? `${aufzaehlung(innenMasseZu(a, aussenMm).map(String))} mm` : masseBereich(a.innenMm);
    return `Das Innenmaß ${formatMillimeter(innenMm)} gibt es bei „${name}“${zusatz} nicht. Möglich: ${moeglich}.`;
  }
  return a.festesInnenMm === undefined
    ? 'Ein Halbzylinder hat nur ein Maß, die Länge der Schlüsselseite. Ein Innenmaß gibt es dort nicht.'
    : `Beim Halbzylinder wählen Sie nur die Länge der Schlüsselseite; die andere Seite hat fest ${formatMillimeter(a.festesInnenMm)}.`;
}

/* ---------- Maße anpassen -------------------------------------------------- */

/** Nächster Wert einer Liste zu einem Ziel (bei Gleichstand der kleinere). */
function naechstesMass(werte: number[], ziel: number): number {
  return werte.reduce((best, wert) => (Math.abs(wert - ziel) < Math.abs(best - ziel) ? wert : best), werte[0] ?? ziel);
}

/** Behält ein Maß, das in der Liste steht oder ein Sondermaß ist; sonst das nächste der Liste. Leer bleibt leer, außer es gibt nur eines. */
function passend(liste: number[], mm: number): number {
  if (mm === 0 && liste.length > 1) return 0;
  return liste.includes(mm) || istLang(liste, mm) ? mm : naechstesMass(liste, mm);
}

/**
 * Maße für eine Ausführung passend machen: Wählbares bleibt stehen, sonst gilt das nächste Maß. Ein verkürztes
 * Außenmaß behält nur seine festen Innenmaße; beim Halbzylinder entfällt das Innenmaß. Kommt es mit der Bauform
 * dazu, bleibt es leer, bis der Kunde es wählt.
 */
export function passendeMasse(a: SystemAusfuehrung, aussenMm: number, innenMm = 0): { aussenMm: number; innenMm?: number } {
  if (istKurzAussen(a, aussenMm)) return { aussenMm, innenMm: innenMm && naechstesMass(innenMasseZu(a, aussenMm), innenMm) };
  const aussen = passend(a.aussenMm, aussenMm);
  return a.innenMm ? { aussenMm: aussen, innenMm: passend(a.innenMm, innenMm) } : { aussenMm: aussen };
}

/**
 * Satz, wenn eine andere Wahl die Maße verschoben hat, sonst `null`: Die Zylinder werden nach Maß gefertigt, darum
 * ändert sich kein Maß still (REQ-24). `gewollt` sind die Maße vor der Anpassung, `neu` die danach. Fällt das Innenmaß
 * weg, kommt es dazu (Halbzylinder) oder fehlt es noch, zählt nur Maß A; war oder ist auch das leer, gibt es nichts zu sagen.
 */
export function masseGeaendertText(
  gewollt: { aussenMm: number; innenMm?: number },
  neu: { aussenMm: number; innenMm?: number },
): string | null {
  const beide = Boolean(gewollt.innenMm && neu.innenMm);
  if (gewollt.aussenMm === neu.aussenMm && (!beide || gewollt.innenMm === neu.innenMm)) return null;
  // Leer wird ein Außenmaß nur, wenn es in der alten Ausführung fest war (27 mm einseitig, `mitAusfuehrung`).
  if (gewollt.innenMm && gewollt.aussenMm !== 0 && neu.aussenMm === 0) {
    return `Bitte wählen Sie Maß A neu: ${formatMillimeter(gewollt.aussenMm)} waren in der bisherigen Ausführung fest.`;
  }
  if (!beide && (gewollt.aussenMm === 0 || neu.aussenMm === 0)) return null;
  const text = (m: { aussenMm: number; innenMm?: number }) =>
    beide && m.innenMm !== undefined ? `${m.aussenMm}/${formatMillimeter(m.innenMm)}` : formatMillimeter(m.aussenMm);
  // War Maß A noch leer, gibt es kein Maß, das fehlen könnte.
  const grund = gewollt.aussenMm === 0 ? '' : `, weil es ${text(gewollt)} in dieser Ausführung nicht gibt`;
  return `Wir haben ${beide ? 'Ihre Maße' : 'Maß A'} auf ${text(neu)} geändert${grund}.`;
}
