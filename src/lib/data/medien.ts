import type { MediaImage } from '@/lib/types';
import type { Medien } from '@/payload-types';

/* ==========================================================================
   Fotos aus der Medienablage für die Seite (Paket FA-INHALT-04).

   Jede Bildstelle bezieht ihr Foto über `medienFuerSeite`: die Bildfelder der Sammlungen (über
   `payload-mapping.ts`), das Global „Bildstellen“ und die Fotos der Modellseiten. Hier steht deshalb
   die eine Prüfung, ob ein Foto auf der Seite erscheinen darf (`fuerSeiteFreigegeben`), und die Wahl der
   Datei (`fassungFuerSeite`, mit oder ohne Wortmarke, FA-INHALT-04B). Ohne Freigabe bleibt die Bildstelle
   bei ihrer Zeichnung.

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
export type MedienFreigabe = Pick<Medien, 'alt' | 'aufDemBild' | 'kennzeichenUnkenntlich' | 'einwilligungLiegtVor'>;

/**
 * Angaben zu Kennzeichen und Personen (FA-INHALT-04B): „Auf dem Bild sind“ ist ausgefüllt, und für ein Fahrzeug mit
 * Kennzeichen bzw. für Personen ist die Bestätigung gesetzt. Ohne Angabe (Bestand, der nicht auf der Seite stand)
 * gilt das Foto als nicht geklärt.
 */
function datenschutzGeklaert({ aufDemBild, kennzeichenUnkenntlich, einwilligungLiegtVor }: MedienFreigabe): boolean {
  if (!Array.isArray(aufDemBild) || aufDemBild.length === 0) return false;
  if (aufDemBild.includes('kennzeichen') && kennzeichenUnkenntlich !== true) return false;
  if (aufDemBild.includes('personen') && einwilligungLiegtVor !== true) return false;
  return true;
}

/**
 * Darf das Foto auf der Seite erscheinen? Nur mit Alternativtext (die Medienablage verlangt ihn schon beim Speichern;
 * ein Text nur aus Leerzeichen zählt hier nicht als Beschreibung) und mit geklärten Angaben zu Kennzeichen und Personen.
 */
export function fuerSeiteFreigegeben(bild: MedienFreigabe): boolean {
  return typeof bild.alt === 'string' && bild.alt.trim() !== '' && datenschutzGeklaert(bild);
}

/**
 * Die Datei, die die Seite zeigt: mit Haken „Mit Wortmarke versehen“ die Fassung mit Wortmarke (FA-INHALT-04B),
 * sonst die mittlere Größe (960 px), sonst das Original. Fehlt die Fassung mit Wortmarke (vor ihr hochgeladen),
 * bleibt es bei der Fassung ohne.
 */
export function fassungFuerSeite(bild: Medien): { url?: string | null; width?: number | null; height?: number | null } {
  if (bild.mitWortmarke === true && bild.sizes?.wortmarke?.url) return bild.sizes.wortmarke;
  if (bild.sizes?.mittel?.url) return bild.sizes.mittel;
  return bild;
}

/**
 * Foto für eine Bildstelle: nur ein geladener Eintrag (kein bloßer Verweis), mit Freigabe und mit
 * einer Adresse unter `/api/medien/file/`. Welche Datei, wählt `fassungFuerSeite`.
 */
export function medienFuerSeite(bild: number | Medien | null | undefined): MediaImage | undefined {
  if (!bild || typeof bild !== 'object') return undefined;
  if (!fuerSeiteFreigegeben(bild)) return undefined;
  const fassung = fassungFuerSeite(bild);
  const url = medienPfad(fassung.url);
  if (!url) return undefined;
  return {
    url,
    alt: bild.alt.trim(),
    width: fassung.width ?? bild.width ?? undefined,
    height: fassung.height ?? bild.height ?? undefined,
  };
}
