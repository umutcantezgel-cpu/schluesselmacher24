import { registerbildDaten } from '@/components/ui/bildstelle-register';
import { BAUFORM_BILD } from '@/lib/konfigurator/bauform-bild';
import type { MediaImage } from '@/lib/types';

/**
 * Formbilder K19 bis K21 für die Auswahl der Bauform (Dokument 12, Nr. 15 und Abschnitt 5.2; A-099). Nur der Server
 * ruft diese Datei auf: Er löst die IDs auf und reicht Adresse, Alt-Text und Maße weiter, damit das Register nicht
 * ins Client-Bündel des Konfigurators gelangt (A-071). Bauformen ohne eingelesenes Bild fehlen in der Liste.
 */
export function formBilder(): Readonly<Partial<Record<string, MediaImage>>> {
  const bilder: Partial<Record<string, MediaImage>> = {};
  for (const [form, bildId] of Object.entries(BAUFORM_BILD)) {
    const bild = bildId ? registerbildDaten(bildId) : undefined;
    if (bild) bilder[form] = bild;
  }
  return bilder;
}
