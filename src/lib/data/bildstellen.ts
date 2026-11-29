import { istBildstelle } from './bildstellen-liste';
import { medienFuerSeite, medienPfad } from './medien';
import type { Bildstellenfotos, MediaImage } from '@/lib/types';
import type { Medien } from '@/payload-types';

/* ==========================================================================
   Global „Bildstellen“ lesen (Paket FA-INHALT-04, Teil A).

   Das Global hält je Zeile einen Schlüssel aus `bildstellen-liste.ts` und ein Foto aus der Medienablage.
   Hieraus entsteht die Zuordnung Schlüssel → Foto, die `getBildstellen` den Seiten gibt. Ohne Eintrag,
   ohne Datenbank oder bei einem Lesefehler ist sie leer, und jede Bildstelle zeigt ihre Zeichnung.
   Ohne Server- und Payload-Laufzeit: Global (Speicherprüfung), Datenschicht und Tests nutzen dieselben
   Funktionen.
   ========================================================================== */

export type { Bildstellenfotos } from '@/lib/types';

/** Zeile des Globals „Bildstellen“. */
export interface BildstellenZeile {
  id?: string | null;
  stelle?: string | null;
  bild?: number | Medien | null;
}

/** Das Global, soweit die Seiten es lesen (depth 1: Fotos als Dokumente). */
export interface BildstellenDoc {
  fotos?: BildstellenZeile[] | null;
}

/**
 * Zuordnung aus dem Global: nur bekannte Schlüssel, nur Fotos mit Freigabe (`medienFuerSeite`, heute: mit
 * Alternativtext). Bei einem doppelten Schlüssel gilt die erste Zeile mit Foto.
 */
export function bildstellenAusGlobal(doc: BildstellenDoc | null | undefined): Bildstellenfotos {
  const fotos: Bildstellenfotos = {};
  for (const zeile of doc?.fotos ?? []) {
    if (!istBildstelle(zeile?.stelle) || fotos[zeile.stelle]) continue;
    const foto = medienFuerSeite(zeile.bild);
    if (foto) fotos[zeile.stelle] = foto;
  }
  return fotos;
}

const istObjekt = (wert: unknown): wert is Record<string, unknown> =>
  typeof wert === 'object' && wert !== null && !Array.isArray(wert);

/**
 * Gelesene Zuordnung geprüft übernehmen (Datenschicht, auch content/bildstellen.json, falls jemand sie
 * anlegt): unbekannte Schlüssel, Fotos ohne Alternativtext und Adressen außerhalb der Medienablage fallen
 * weg. Alles Unlesbare ergibt eine leere Zuordnung. Die Freigabe selbst (`fuerSeiteFreigegeben`) prüft
 * `bildstellenAusGlobal` am Dokument der Medienablage; hier steht nur noch das fertige Bild.
 */
export function bildstellenGeprueft(roh: unknown): Bildstellenfotos {
  const fotos: Bildstellenfotos = {};
  if (!istObjekt(roh)) return fotos;
  for (const [schluessel, wert] of Object.entries(roh)) {
    if (!istBildstelle(schluessel) || !istObjekt(wert)) continue;
    const { url, alt, width, height } = wert;
    if (typeof url !== 'string' || typeof alt !== 'string' || !alt.trim()) continue;
    const pfad = medienPfad(url);
    if (!pfad) continue;
    const foto: MediaImage = { url: pfad, alt: alt.trim() };
    if (typeof width === 'number') foto.width = width;
    if (typeof height === 'number') foto.height = height;
    fotos[schluessel] = foto;
  }
  return fotos;
}

/** Schlüssel, die in den Zeilen mehr als einmal vorkommen (Speicherprüfung im Admin). */
export function doppelteBildstellen(zeilen: unknown): string[] {
  const gesehen = new Set<string>();
  const doppelt = new Set<string>();
  for (const zeile of Array.isArray(zeilen) ? zeilen : []) {
    const stelle = istObjekt(zeile) ? zeile.stelle : undefined;
    if (typeof stelle !== 'string' || !stelle) continue;
    if (gesehen.has(stelle)) doppelt.add(stelle);
    gesehen.add(stelle);
  }
  return [...doppelt];
}
