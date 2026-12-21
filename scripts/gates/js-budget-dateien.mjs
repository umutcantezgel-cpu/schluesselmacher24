/**
 * Dateien der JS-Budget-Ratsche lesen und ihre Form prüfen (A-194 Ü3). Jede Abweichung wirft mit einer Meldung;
 * js-budget.mjs macht daraus Exit 2, damit ein geändertes Format nicht als „grün“ durchgeht.
 */
import { readFileSync } from 'node:fs';

/**
 * Liest die Stats-Datei des Builds. Sie ist eine interne Diagnosedatei von Next und kann sich mit jedem Update ändern:
 * verlangt wird eine nicht leere Liste, je Eintrag `route` und mindestens ein Pfad in `firstLoadChunkPaths`.
 */
export function leseStats(pfad) {
  let stats;
  try {
    stats = JSON.parse(readFileSync(pfad, 'utf8'));
  } catch (fehler) {
    throw new Error(`Stats kaputt (kein JSON): ${pfad}: ${fehler.message}`);
  }
  const heil = (eintrag) =>
    typeof eintrag?.route === 'string' &&
    Array.isArray(eintrag.firstLoadChunkPaths) &&
    eintrag.firstLoadChunkPaths.length > 0 &&
    eintrag.firstLoadChunkPaths.every((chunk) => typeof chunk === 'string');
  if (!Array.isArray(stats) || stats.length === 0 || !stats.every(heil)) {
    throw new Error(`Stats kaputt (keine Liste aus route und firstLoadChunkPaths): ${pfad}.`);
  }
  return stats;
}

/**
 * Liest die Grundlinie. Wirft, wenn die Datei kein JSON ist, kein Objekt `routen` hat oder Werte keine
 * ganzen Byte-Zahlen sind.
 */
export function leseGrundlinie(pfad) {
  let daten;
  try {
    daten = JSON.parse(readFileSync(pfad, 'utf8'));
  } catch (fehler) {
    throw new Error(`Grundlinie kaputt (kein JSON): ${pfad}: ${fehler.message}`);
  }
  const routen = daten?.routen;
  if (!routen || typeof routen !== 'object' || Array.isArray(routen)) {
    throw new Error(`Grundlinie ohne Objekt „routen“: ${pfad}.`);
  }
  const kaputt = Object.entries(routen)
    .filter(([, wert]) => !Number.isInteger(wert) || wert < 0)
    .map(([route]) => route);
  if (kaputt.length > 0) throw new Error(`Grundlinie: keine ganze Byte-Zahl bei ${kaputt.join(', ')}.`);
  const begruendungen = daten.begruendungen ?? [];
  if (!Array.isArray(begruendungen)) throw new Error(`Grundlinie: „begruendungen“ ist keine Liste: ${pfad}.`);
  return { ...daten, routen, begruendungen };
}
