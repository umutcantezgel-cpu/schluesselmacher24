import type { BildstellenSchluessel, Bildstellenfotos, ImageSlot, InfoHint } from '@/lib/types';

/* ==========================================================================
   Foto an die Bildstelle reichen (Paket FA-INHALT-04, Teil A).

   Die Seiten lesen die Zuordnung Schlüssel → Foto aus dem Global „Bildstellen“ (`getBildstellen`) und
   reichen das Foto an ihre Bildstelle: `mitFoto` für eine Fläche, `hinweisMitFoto` für die Grafik hinter
   einem Info-Symbol. Ohne Foto bleibt die Bildstelle unverändert und zeigt ihre Zeichnung.

   Nur Typ-Importe und kein Bezug zur Datenschicht (A-071): Client-Bausteine (Konfigurator, Warenkorb,
   Assistent, Sicherheitscheck) nutzen diese Datei mit einer vom Server gereichten Teilmenge (`fotosFuer`),
   ohne die Liste der Bildstellen zu laden.
   ========================================================================== */

export type { Bildstellenfotos } from '@/lib/types';

/** Die Bildstelle mit ihrem Foto, falls eines zugeordnet ist. Ein Foto aus dem Datensatz bleibt vorn. */
export function mitFoto(slot: ImageSlot, fotos: Bildstellenfotos | undefined): ImageSlot {
  if (!slot.stelle || slot.bild?.url) return slot;
  const foto = fotos?.[slot.stelle];
  return foto ? { ...slot, bild: foto } : slot;
}

/**
 * Das Foto einer Bildstelle für den Bildrahmen (Fusionslauf, A-092-41): Alt-Text aus dem Foto, sonst das Motiv.
 * Ohne Foto `undefined`; der Bildrahmen zeigt dann seinen ruhigen Platzhalter statt einer Ersatzzeichnung.
 */
export function fotoDerStelle(slot: ImageSlot): { url: string; alt: string; width?: number; height?: number } | undefined {
  if (!slot.bild?.url) return undefined;
  return { ...slot.bild, alt: slot.bild.alt || slot.motif };
}

/** Erklärung hinter dem Info-Symbol mit dem Foto ihrer Bildstelle. */
export function hinweisMitFoto<T extends InfoHint>(hint: T, fotos: Bildstellenfotos | undefined): T {
  if (!hint.figure) return hint;
  const figure = mitFoto(hint.figure, fotos);
  return figure === hint.figure ? hint : { ...hint, figure };
}

/**
 * Nur die Fotos der genannten Bildstellen: Client-Bausteine bekommen so nicht alle Zuordnungen der Seite
 * in ihre Nutzlast.
 */
export function fotosFuer(fotos: Bildstellenfotos, schluessel: readonly BildstellenSchluessel[]): Bildstellenfotos {
  const auswahl: Bildstellenfotos = {};
  for (const s of schluessel) {
    const foto = fotos[s];
    if (foto) auswahl[s] = foto;
  }
  return auswahl;
}
