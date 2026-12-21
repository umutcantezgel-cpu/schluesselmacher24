/**
 * zlib-Fingerabdruck für das JS-Budget (A-194 Ü3). Die gzip-Größen der Ratsche hängen von der zlib-Laufzeit ab.
 * Der Fingerabdruck ist die gzip-Größe eines festen Referenzbilds (Stufe 9, wie die Messung). Ändert er sich,
 * sind die Messungen nicht vergleichbar; eine bloße Versionsänderung bei gleichem Wert ist harmlos.
 */
import { constants, gzipSync } from 'node:zlib';

export const REFERENZ_BYTE = 65536;

/** gzip-Größe in Byte, Stufe 9. */
export function gzipGroesse(puffer) {
  return gzipSync(puffer, { level: constants.Z_BEST_COMPRESSION }).length;
}

/**
 * Festes Referenzbild für den Fingerabdruck: die erste Hälfte nummerierte Textzeilen, die zweite Pseudozufall
 * mit festem Startwert. Math.imul statt Gleitkomma, damit jede Laufzeit dieselben Bytes erzeugt.
 */
export function referenzPuffer() {
  const puffer = Buffer.alloc(REFERENZ_BYTE);
  const hälfte = REFERENZ_BYTE / 2;
  const text = Array.from({ length: 1000 }, (_, n) => `Zeile ${n}: Referenz für den zlib-Fingerabdruck ${(n * 2654435761) % 4096}\n`).join('');
  Buffer.from(text).copy(puffer, 0, 0, hälfte);
  let zustand = 0x2024;
  for (let i = hälfte; i < REFERENZ_BYTE; i += 1) {
    zustand = (Math.imul(zustand, 1103515245) + 12345) & 0x7fffffff;
    puffer[i] = (zustand >>> 16) & 0xff;
  }
  return puffer;
}

/** Fingerabdruck der zlib-Laufzeit: gzip-Größe des Referenzbilds. Ändert er sich, sind die Messungen nicht vergleichbar. */
export function zlibFingerabdruck() {
  return gzipGroesse(referenzPuffer());
}
