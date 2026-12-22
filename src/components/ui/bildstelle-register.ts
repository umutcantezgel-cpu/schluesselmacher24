import { bildAusRegister } from '@/bilder/register';
import type { Registerbild } from '@/components/ui/bild-ansicht';
import type { ImageSlot, InfoHint, MediaImage } from '@/lib/types';

/* ==========================================================================
   Registerbild an eine Bildstelle reichen (Paket F5b).

   Reihenfolge wie im Bildrahmen: (1) das Foto der Stelle aus dem Global „Bildstellen“ (`mitFoto`,
   `hinweisMitFoto`), (2) das generierte Bild aus dem Bildregister unter `bildId`, (3) sonst bleibt
   die Stelle, wie sie ist. Gedacht für Stellen, die eine Client-Komponente zeigt (Info-Symbol):
   Nur der Server ruft diese Datei auf, darum gelangt das Register nicht in die Client-Bündel
   (A-071, Livegang 14). Client-Bausteine importieren weiter nur `bildstelle.ts`.
   ========================================================================== */

/**
 * Adresse, Alt-Text und Maße eines Registerbilds als schlichte Daten, die der Server an eine Client-Komponente
 * reicht (etwa die Formbilder im Konfigurator, A-099); `undefined`, wenn die ID nicht eingelesen ist.
 */
export function registerbildDaten(bildId: string): MediaImage | undefined {
  const eintrag = bildAusRegister(bildId);
  if (!eintrag) return undefined;
  // Next liefert beim statischen Import ein Objekt mit `src`; außerhalb von Next (Vitest) ist es der Pfad selbst.
  const datei: unknown = eintrag.datei;
  const url = typeof datei === 'string' ? datei : eintrag.datei.src;
  if (!url) return undefined;
  return { url, alt: eintrag.alt, width: eintrag.breite, height: eintrag.hoehe };
}

/** Das Registerbild für `BildAnsicht` in einem Client-Baustein; `undefined` ohne ID oder wenn sie nicht eingelesen ist. */
export function registerbild(bildId: string | undefined): Registerbild | undefined {
  const eintrag = bildId ? bildAusRegister(bildId) : undefined;
  return eintrag && { id: eintrag.id, datei: eintrag.datei, alt: eintrag.alt, symbolbild: eintrag.symbolbild };
}

/** Die Registerbilder der genannten IDs, für Client-Bausteine mit mehreren Bildern (Warenkorb). Unbekannte entfallen. */
export function registerbilder(bildIds: Iterable<string | undefined>): Record<string, Registerbild> {
  const auswahl: Record<string, Registerbild> = {};
  for (const id of bildIds) {
    const bild = registerbild(id);
    if (bild) auswahl[bild.id] = bild;
  }
  return auswahl;
}

/** Die Bildstelle mit ihrem Registerbild, wenn sie kein Foto hat und eine bekannte `bildId` trägt. */
export function mitRegisterbild(slot: ImageSlot): ImageSlot {
  if (slot.bild?.url || !slot.bildId) return slot;
  const bild = registerbildDaten(slot.bildId);
  return bild ? { ...slot, bild } : slot;
}

/** Erklärung hinter dem Info-Symbol mit dem Registerbild ihrer Grafik (nach `hinweisMitFoto` aufrufen). */
export function hinweisMitRegisterbild<T extends InfoHint>(hint: T): T {
  if (!hint.figure) return hint;
  const figure = mitRegisterbild(hint.figure);
  return figure === hint.figure ? hint : { ...hint, figure };
}
