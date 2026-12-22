import { registerbilder } from '@/components/ui/bildstelle-register';
import type { Registerbild } from '@/components/ui/bild-ansicht';
import { GLEICHSCHLIESSEND_BILD, SYSTEM_BILD } from '@/lib/shop/kategorie-bild';
import type { StandardArticle } from '@/lib/types';

/**
 * Die Symbolbilder, die eine Position im Warenkorb zeigen kann, auf dem Server aus dem Bildregister geholt. Der
 * Warenkorb läuft im Browser und bekommt nur diese Bilder statt des ganzen Registers.
 */
export function warenkorbSymbolbilder(artikel: ReadonlyArray<Pick<StandardArticle, 'image'>>): Record<string, Registerbild> {
  return registerbilder([GLEICHSCHLIESSEND_BILD, ...Object.values(SYSTEM_BILD), ...artikel.map((a) => a.image?.bildId)]);
}
