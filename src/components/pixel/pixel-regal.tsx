'use client';

import { usePathname } from 'next/navigation';

import { PixelWand } from './pixel-wand';

/** Wo der Fuß ohne Regal bleibt: Kasse, Warenkorb, Bestätigungen und Rechtstexte (DESIGN.md, Pixel-Hintergrund). */
export const OHNE_REGAL = ['/kasse', '/warenkorb', '/bestellung', '/auftrag-bestaetigen', '/rechtliches'] as const;

export function regalErlaubt(pfad: string | null): boolean {
  if (!pfad) return true;
  return !OHNE_REGAL.some((weg) => pfad === weg || pfad.startsWith(`${weg}/`));
}

/**
 * Werkstattregal oben im Fuß (A-189): Figuren stehen auf der Kante, tauchen auf und gehen wieder. Unter geführten
 * Abläufen blendet pixel.css es aus.
 */
export function PixelRegal() {
  if (!regalErlaubt(usePathname())) return null;
  return (
    <div className="shell sm24-pixel-regal">
      <div className="sm24-pixel-fries relative isolate h-28 border-b-2 border-border md:h-32">
        <PixelWand art="fries" />
      </div>
    </div>
  );
}
