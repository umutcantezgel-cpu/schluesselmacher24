import Image from 'next/image';

import { FORMULARBILDER } from '@/bilder/formularbilder';
import { GlyphLineal } from '@/components/visual/glyphen/lineal';

/* ==========================================================================
   Aufmaß-Hinweis in den Konfiguratoren (REQ-54): am Anfang, am Maß-Schritt und vor dem Abschluss der Weg zum
   Termin vor Ort. Eine Sprechblase aus Linie und Fläche im Lauf der Seite, nicht schwebend, ohne Figur und ohne
   Bewegung. Der Knopf hat nur eine Kontur, der Hauptknopf bleibt „Weiter“. Kosten und Fahrtgebiet nennt der Hinweis
   nicht, sie klärt die Terminanfrage.
   ========================================================================== */

/** Kennung der Box, für Tests und die Sichtprobe. */
export const AUFMASS_HINWEIS = 'aufmass';

/** Die Terminanfrage auf der Seite „Vor Ort“, direkt am Formular. */
export const VOR_ORT_HREF = '/service-und-termin/vor-ort#einsatz';

const ANGEBOT = 'Vereinbaren Sie einen Termin: Wir kommen vorbei, nehmen das Aufmaß und beraten Sie.';

/** Der Satz des Fachberaters. Anfang und Mitte stehen oft auf einer Seite, darum beginnen sie verschieden. */
const TEXTE = {
  anfang: { titel: 'Keine Lust, selbst auszumessen?', satz: `Ist es Ihnen zu kompliziert? ${ANGEBOT}` },
  mitte: { titel: 'Ist es Ihnen zu kompliziert?', satz: ANGEBOT },
  ende: { titel: 'Keine Lust, selbst auszumessen?', satz: ANGEBOT },
} as const;

export interface AufmassHinweisProps {
  /** Stelle im Ablauf: vor dem ersten Schritt, am Maß-Schritt oder vor der letzten Schaltfläche. */
  position: keyof typeof TEXTE;
}

export function AufmassHinweis({ position }: AufmassHinweisProps) {
  const { titel, satz } = TEXTE[position];
  return (
    // Unten Platz für die Spitze der Sprechblase; den Abstand zum Nächsten setzt der Ablauf.
    <div data-block={AUFMASS_HINWEIS} data-position={position} className="pb-4">
      <div className="relative rounded-karte border-2 border-accent bg-surface p-4 sm:flex sm:items-center sm:gap-5">
        <div className="flex min-w-0 flex-1 gap-3">
          {FORMULARBILDER.P04 ? (
            <Image src={FORMULARBILDER.P04.url} alt="" width={48} height={48} className="size-12 shrink-0 object-contain" />
          ) : (
            <GlyphLineal size={24} className="mt-0.5 shrink-0 text-accent" />
          )}
          <div className="min-w-0">
            <p className="text-body font-semibold text-foreground">{titel}</p>
            <p className="mt-1 max-w-measure text-small text-foreground-muted">{satz}</p>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- bewusst volle Navigation wie bei „Rückruf erbitten“, damit die Rückfrage vor dem Verlassen greift (verlassen-warnung.ts) */}
        <a
          href={VOR_ORT_HREF}
          data-volle-navigation=""
          className="mt-3 flex min-h-touch shrink-0 items-center justify-center rounded-knopf border-2 border-accent px-3 text-center text-body font-semibold text-foreground transition-colors duration-quick ease-standard hover:bg-accent-soft sm:mt-0 sm:px-5"
        >
          Vor-Ort-Termin vereinbaren
        </a>
        {/* Spitze der Sprechblase: offene Linie, ihre Fläche deckt den Rahmen darüber ab. */}
        <svg
          viewBox="0 0 24 17"
          width={24}
          height={17}
          aria-hidden="true"
          focusable="false"
          className="absolute left-6 top-full fill-surface stroke-accent"
        >
          <path d="M1 0V15L22 1V0" strokeWidth={2} strokeLinejoin="round" />
        </svg>
      </div>
    </div>
  );
}
