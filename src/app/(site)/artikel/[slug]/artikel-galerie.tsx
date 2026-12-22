'use client';

import { useState, type ReactNode } from 'react';

import { DetailLupe } from '@/components/bild/detail-lupe';
import { BildAnsicht, type Registerbild } from '@/components/ui/bild-ansicht';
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
  /** Produktbild als Vorschau in der Leiste (Foto, Symbolbild aus `bildId` oder ruhige Fläche). */
  hauptVorschau: ImageSlot;
  /** Das Symbolbild zu `hauptVorschau.bildId`, vom Server nachgeschlagen (`registerbild`). */
  hauptRegisterbild: Registerbild | undefined;
  /** Weitere Fotos und Fotos der Varianten, ohne Doppelte. */
  fotos: GalerieFoto[];
}

const HAUPT = 'haupt';

/** Rahmen um ein Produktfoto (Dokument 10, Abschnitt 5.1): weiße Fläche, Haarlinie, Innenrand, Foto eingepasst. */
export const FOTO_RAHMEN = 'rounded-bild border border-border bg-surface p-4 sm:p-8';

/** Anzeigebreiten des Hauptbilds: 584 px in der linken Spalte, darunter die volle Breite. */
export const HAUPTBILD_SIZES = '(min-width: 1024px) 584px, 100vw';

/**
 * Galerie der Artikelseite (B28-SHOP-01): Produktbild, weitere Fotos und Fotos der Varianten. Die Vorschauen
 * sind Knöpfe (Tab, Eingabe- und Leertaste) mit Namen und Stellung; die Wahl sagt eine Live-Region an. Wählt der
 * Kunde eine Variante mit eigenem Foto, zeigt die Galerie dieses Foto, bis er selbst ein anderes wählt.
 */
export function ArtikelGalerie({ titel, hauptbild, hauptVorschau, hauptRegisterbild, fotos }: ArtikelGalerieProps) {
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
        <div className={FOTO_RAHMEN}>
          <DetailLupe foto={aktivFoto.bild}>
            <BildAnsicht
              foto={{ ...aktivFoto.bild, alt: aktivFoto.bild.alt || titel }}
              ratio="1/1"
              einpassen="contain"
              radius="keiner"
              className="bg-surface"
              sizes={HAUPTBILD_SIZES}
            />
          </DetailLupe>
        </div>
      ) : (
        hauptbild
      )}

      {eintraege.length > 1 && (
        <>
          {/* Vorschaubilder 80 × 80 px, nur ab zwei Bildern; die gewählte mit 2 px Rand (Dokument 10, Abschnitt 5.1). */}
          <ul className="mt-2 flex flex-wrap gap-2" aria-label={`Bilder zu ${titel}`}>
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
                      'block size-20 overflow-hidden rounded-feld bg-surface p-1 transition-colors duration-quick',
                      'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
                      gewaehlt ? 'border-2 border-accent' : 'border border-border hover:border-border-strong',
                    )}
                  >
                    {foto ? (
                      <BildAnsicht foto={{ ...foto.bild, alt: '' }} ratio="1/1" einpassen="contain" radius="keiner" className="bg-surface" sizes="80px" />
                    ) : hauptVorschau.bild?.url ? (
                      <BildAnsicht foto={{ ...hauptVorschau.bild, alt: '' }} ratio="1/1" einpassen="contain" radius="keiner" className="bg-surface" sizes="80px" />
                    ) : (
                      // Ohne Foto die Vorschau des Produkt-Symbolbilds (A-130), sonst die ruhige Fläche.
                      <BildAnsicht bildId={hauptVorschau.bildId} registerbild={hauptRegisterbild} ratio="1/1" einpassen="contain" radius="keiner" className="bg-surface" sizes="80px" />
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
