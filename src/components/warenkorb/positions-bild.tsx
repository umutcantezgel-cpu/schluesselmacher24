import dynamic from 'next/dynamic';
import Image from 'next/image';

import { eigeneBildUrl } from '@/components/shop/in-den-warenkorb';
import { GlyphPaket } from '@/components/visual/glyphen/paket';
import { GlyphZylinder } from '@/components/visual/glyphen/zylinder';
import type { CartItem } from '@/lib/types';

/*
 * Bild einer Warenkorb-Position (A-110, Plan E1-08): in Schublade und auf der Warenkorbseite gleich groß,
 * 56 × 56 px. Standardartikel mit eigenem Foto zeigen das Foto (nur Adressen vom Betrieb, siehe
 * `eigeneBildUrl`); Codeschlüssel das Codeprofil; alles andere eine Fach-Glyphe aus der eigenen Bildsprache.
 * Das Bild ist Zierde: der Name steht im Text daneben, daher ist es ausgeblendet (`aria-hidden`).
 */

/** Kantenlänge in px, für `next/image` und die Fläche. */
export const POSITIONS_BILD_GROESSE = 56;

/*
 * Codeprofil lädt nach (A-110, Prüfbefund zu P6): Die Schublade steht auf jeder Seite im Layout, der Schlüsselgenerator
 * (rund 34 KB Quelltext) soll aber nur ins Paket, wenn ein Codeschlüssel im Warenkorb liegt. Die 56-px-Fläche bleibt
 * als Platzhalter stehen, bis das Profil da ist. `import()` läuft erst beim ersten Rendern dieses Zweigs.
 */
const CodeProfilBild = dynamic(() => import('@/app/(site)/warenkorb/code-profil-bild').then((modul) => modul.CodeProfilBild));

export function PositionsBild({ item }: { item: CartItem }) {
  const flaeche = 'relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-bild bg-surface-muted';

  if (item.kind === 'code-schluessel') {
    return (
      <div aria-hidden="true" className={flaeche}>
        <CodeProfilBild code={item.code} />
      </div>
    );
  }

  if (item.kind === 'standard') {
    const url = eigeneBildUrl(item.bildUrl);
    if (url) {
      return (
        <div aria-hidden="true" className={flaeche}>
          <Image
            src={url}
            alt=""
            width={POSITIONS_BILD_GROESSE}
            height={POSITIONS_BILD_GROESSE}
            sizes={`${POSITIONS_BILD_GROESSE}px`}
            className="h-full w-full object-contain"
          />
        </div>
      );
    }
    return (
      <div aria-hidden="true" className={`${flaeche} text-foreground-muted`}>
        <GlyphPaket size={28} />
      </div>
    );
  }

  if (item.kind === 'zylinder-schliessung') {
    return (
      <div aria-hidden="true" className={`${flaeche} text-foreground-muted`}>
        <GlyphZylinder size={28} />
      </div>
    );
  }

  // Zylindersysteme (BKS PZ 88, ABUS Magtec): Zylinder als Fach-Glyphe.
  return (
    <div aria-hidden="true" className={`${flaeche} text-foreground-muted`}>
      <GlyphZylinder size={28} />
    </div>
  );
}
