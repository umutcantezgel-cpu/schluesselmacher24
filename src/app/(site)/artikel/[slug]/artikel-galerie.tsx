'use client';

import { useState, type ReactNode } from 'react';

import { FotoFlaeche, KompaktBild } from '@/components/ui/bild-flaeche';
import { cn } from '@/lib/cn';
import type { ImageSlot, MediaImage } from '@/lib/types';

import { useArtikelWahl } from './artikel-wahl';

/** Ein Foto der Galerie; `varianten` nennt die Varianten, zu denen es gehört. */
export interface GalerieFoto {
  schluessel: string;
  bild: MediaImage;
  varianten: string[];
}

export interface ArtikelGalerieProps {
  /** Name des Artikels für Beschriftungen. */
  titel: string;
  /** Produktbild wie auf dem Server gezeichnet (Foto oder Grafik). */
  hauptbild: ReactNode;
  /** Produktbild als Vorschau in der Leiste (Foto oder Fach-Icon). */
  hauptVorschau: ImageSlot;
  /** Weitere Fotos und Fotos der Varianten, ohne Doppelte. */
  fotos: GalerieFoto[];
}

const HAUPT = 'haupt';

/**
 * Galerie der Artikelseite (B28-SHOP-01): Produktbild, weitere Fotos und Fotos der Varianten. Die Vorschauen
 * sind Knöpfe (Tab, Eingabe- und Leertaste) mit Namen und Stellung; die Wahl sagt eine Live-Region an. Wählt der
 * Kunde eine Variante mit eigenem Foto, zeigt die Galerie dieses Foto, bis er selbst ein anderes wählt.
 */
export function ArtikelGalerie({ titel, hauptbild, hauptVorschau, fotos }: ArtikelGalerieProps) {
  const wahl = useArtikelWahl();
  // Eigene Wahl des Kunden, gemerkt mit der Variante, unter der er sie traf.
  const [manuell, setManuell] = useState<{ schluessel: string; variante: string | undefined } | null>(null);
  const variantenFoto = wahl?.variantId ? fotos.find((f) => f.varianten.includes(wahl.variantId!)) : undefined;
  const aktiv =
    manuell && (manuell.variante === wahl?.variantId || !variantenFoto)
      ? manuell.schluessel
      : (variantenFoto?.schluessel ?? manuell?.schluessel ?? HAUPT);

  const eintraege = [
    { schluessel: HAUPT, alt: hauptVorschau.bild?.alt || titel },
    ...fotos.map((f) => ({ schluessel: f.schluessel, alt: f.bild.alt || titel })),
  ];
  const aktivIndex = Math.max(0, eintraege.findIndex((e) => e.schluessel === aktiv));
  const aktivFoto = fotos.find((f) => f.schluessel === aktiv);

  return (
    <div>
      {aktivFoto ? (
        <FotoFlaeche
          slot={{ motif: aktivFoto.bild.alt || titel, ratio: '1/1', bild: aktivFoto.bild }}
          sizes="(min-width: 1024px) 58vw, 100vw"
        />
      ) : (
        hauptbild
      )}

      {eintraege.length > 1 && (
        <>
          <ul className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5" aria-label={`Bilder zu ${titel}`}>
            {eintraege.map((eintrag, index) => {
              const gewaehlt = eintrag.schluessel === aktiv;
              const foto = fotos.find((f) => f.schluessel === eintrag.schluessel);
              return (
                <li key={eintrag.schluessel}>
                  <button
                    type="button"
                    aria-pressed={gewaehlt}
                    aria-label={`Bild ${index + 1} von ${eintraege.length} zeigen: ${eintrag.alt}`}
                    onClick={() => setManuell({ schluessel: eintrag.schluessel, variante: wahl?.variantId })}
                    className={cn(
                      'block w-full rounded-lg border p-0.5 transition-colors duration-quick',
                      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                      gewaehlt ? 'border-primary ring-1 ring-primary' : 'border-border hover:border-border-strong',
                    )}
                  >
                    {foto ? (
                      <FotoFlaeche slot={{ motif: eintrag.alt, ratio: '1/1', bild: foto.bild }} sizes="(min-width: 640px) 9rem, 25vw" />
                    ) : (
                      <KompaktBild slot={{ ...hauptVorschau, ratio: '1/1' }} sizes="(min-width: 640px) 9rem, 25vw" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="sr-only" aria-live="polite">
            {`Bild ${aktivIndex + 1} von ${eintraege.length}: ${eintraege[aktivIndex]?.alt ?? titel}`}
          </p>
        </>
      )}
    </div>
  );
}
