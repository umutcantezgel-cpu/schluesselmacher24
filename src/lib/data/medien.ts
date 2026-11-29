import type { MediaImage } from '@/lib/types';
import type { Medien } from '@/payload-types';

/* ==========================================================================
   Fotos aus der Medienablage für die Seite (Paket FA-INHALT-04).

   Jede Bildstelle bezieht ihr Foto über `medienFuerSeite`: die Bildfelder der Sammlungen (über
   `payload-mapping.ts`), das Global „Bildstellen“ und die Fotos der Modellseiten. Hier steht deshalb
   die eine Prüfung, ob ein Foto auf der Seite erscheinen darf (`fuerSeiteFreigegeben`). Ohne
   Freigabe bleibt die Bildstelle bei ihrer Zeichnung.

   Ohne Payload- und Serverbezug: nur Typen, damit Global, Datenschicht und Tests dieselbe Prüfung nutzen.
   ========================================================================== */

/** Auslieferung der Medienablage; nur Pfade darunter erreichen next/image. */
export const MEDIEN_PFAD = '/api/medien/file/';

/**
 * Pfad eines Fotos für next/image — immer relativ und nur unter
 * /api/medien/file/. Payload liefert mit gesetzter `serverURL` (Produktion)
 * absolute Adressen, das Ablage-Plugin hängt `?prefix=…` an. Next.js lehnt
 * Suchparameter bei lokalen Bildern ohne Freigabe ab, und fremde Hosts sind
 * nicht freigegeben. Ohne `prefix` findet die Auslieferung die Datei über
 * ihren Namen (@payloadcms/plugin-cloud-storage, getFilePrefix).
 * (Bis FA-INHALT-04 in `payload-mapping.ts`, dort weiter exportiert.)
 */
export function medienPfad(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const { pathname } = new URL(url, 'http://x');
    return pathname.startsWith(MEDIEN_PFAD) ? pathname : undefined;
  } catch {
    return undefined;
  }
}

/** Das Foto aus der Medienablage, soweit die Freigabe es braucht. */
export type MedienFreigabe = Pick<Medien, 'alt'>;

/**
 * Darf das Foto auf der Seite erscheinen? Heute: nur mit Alternativtext. Die Medienablage verlangt ihn
 * schon beim Speichern (Pflichtfeld); ein Text nur aus Leerzeichen zählt hier nicht als Beschreibung.
 *
 * Teil B (FA-INHALT-04B) ergänzt hier die Angaben zu Kennzeichen und Personen als weitere Bedingung.
 */
export function fuerSeiteFreigegeben(bild: MedienFreigabe): boolean {
  return typeof bild.alt === 'string' && bild.alt.trim() !== '';
}

/**
 * Foto für eine Bildstelle: nur ein geladener Eintrag (kein bloßer Verweis), mit Freigabe und mit
 * einer Adresse unter `/api/medien/file/`. Die mittlere Größe (960 px) geht vor dem Original.
 */
export function medienFuerSeite(bild: number | Medien | null | undefined): MediaImage | undefined {
  if (!bild || typeof bild !== 'object') return undefined;
  if (!fuerSeiteFreigegeben(bild)) return undefined;
  const url = medienPfad(bild.sizes?.mittel?.url ?? bild.url);
  if (!url) return undefined;
  return {
    url,
    alt: bild.alt.trim(),
    width: bild.sizes?.mittel?.width ?? bild.width ?? undefined,
    height: bild.sizes?.mittel?.height ?? bild.height ?? undefined,
  };
}
