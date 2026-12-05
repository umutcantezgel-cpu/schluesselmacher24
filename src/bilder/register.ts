import type { StaticImageData } from 'next/image';

/* ==========================================================================
   Bildregister des Fusionslaufs (F5).

   Diese Datei wird von `_werkstatt/ausbau/werkzeuge/bilder-einlesen.mjs` erzeugt: Je freigegebenem Bild
   ein Eintrag mit statischem Import des WebP-Masters aus `src/bilder/<ordner>/` (Dokument 17, Abschnitt 5.6).
   Bildstellen holen Bilder nur von hier; fehlt eine ID, zeigt der Bildrahmen seinen Platzhalter (F3, B6).
   Von Hand nur die Typen ändern, nie die Einträge.
   ========================================================================== */

/** Ein freigegebenes Bild mit Master im Repository. */
export interface BildEintrag {
  /** Bild-ID nach auftraege.csv bzw. GEMINI-DESIGNELEMENTE.md, z. B. `A01`, `K07`, `DE-04`, `DE-H1`. */
  id: string;
  /** Statischer Import des WebP-Masters; Next ermittelt daraus Breite, Höhe und Unschärfe-Platzhalter. */
  datei: StaticImageData;
  /** Hochformat für schmale Fenster (nur Köpfe H01 bis H03 und DE-H1 bis DE-H5). */
  mobil?: StaticImageData;
  /** Pfad des Masters im Repository, z. B. `src/bilder/aufgaben/sm24-a01-aufgabe-autoschluessel.webp`. */
  pfad: string;
  /** Breite des Masters in Pixeln. */
  breite: number;
  /** Höhe des Masters in Pixeln. */
  hoehe: number;
  /** Alt-Text aus auftraege.csv, nur das Bild beschrieben, ohne Zusatz in Klammern (Fusionslauf). */
  alt: string;
  /** Produkt-Symbolbild: In Kaufwegen steht darunter die Zeile „Symbolbild“ (Fusionslauf). */
  symbolbild: boolean;
}

/** Alle freigegebenen Bilder nach ID. Leer, solange keine Bilder eingelesen sind. */
export const BILDREGISTER: Readonly<Record<string, BildEintrag>> = {};

/** Das Bild zu einer ID oder `undefined`, wenn es (noch) nicht eingelesen ist. */
export function bildAusRegister(id: string): BildEintrag | undefined {
  return Object.prototype.hasOwnProperty.call(BILDREGISTER, id) ? BILDREGISTER[id] : undefined;
}
