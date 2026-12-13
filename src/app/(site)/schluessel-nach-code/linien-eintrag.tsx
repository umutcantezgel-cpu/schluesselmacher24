import Link from 'next/link';
import type { CSSProperties } from 'react';

import type { CodeLine } from '@/lib/types';
import { bestellWeg, codelinienPfad, codelinienTitel } from '@/lib/codelinie';
import { codeAnfragePfad } from '@/lib/wege/code-anfrage';
import { cn } from '@/lib/cn';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { nachCodeHref } from './[slug]/code-uebernahme';
import type { Ansicht } from './liste-ansicht';
import { LINIEN_KACHEL_KLASSE, LINIEN_ZEILE_KAUF_KLASSE, LinienKachelInhalt, LinienKaufInhalt } from './linien-zeile';

/** Klassen der Sammlung: Zeilen mit Haarlinie (Liste) oder ein Raster aus Kacheln (Galerie, M3-T02). */
export function linienSammlungKlasse(ansicht: Ansicht): string {
  return ansicht === 'galerie' ? 'grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4' : 'border-t border-border';
}

export interface LinienEintragProps {
  line: CodeLine;
  ansicht: Ansicht;
  /** Passt die Eingabe zur Codeform dieser Linie? Dann trägt der Eintrag Hinweis und Knopf (A-110). */
  treffer: boolean;
  query: string;
  /** Herstellername für die Kachel; die Zeile steht unter dem Herstellerkopf. */
  hersteller?: string;
  vorladen: (ziel: string) => void;
  /** Mobil hinter „Alle n anzeigen“ (Vorschau je System); ab md immer sichtbar. */
  versteckt?: boolean;
  className?: string;
  style?: CSSProperties;
}

/**
 * Ein Treffer der Codelinien-Liste als Zeile oder Kachel. Der ganze Eintrag ist ein Link; nur Treffer der
 * Codesuche bekommen darunter einen Knopf, dessen Adresse den Code trägt. „Nicht lieferbar“ hat keinen Knopf,
 * „auf Anfrage“ führt in die Code-Anfrage statt in den Warenkorb (FA-22-10).
 */
export function LinienEintrag({ line, ansicht, treffer, query, hersteller, vorladen, versteckt, className, style }: LinienEintragProps) {
  const galerie = ansicht === 'galerie';
  const ziel = codelinienPfad(line);
  const weg = bestellWeg(line);
  // Bei einem bestellbaren Treffer trägt auch der Eintrag selbst den Code (A-110), damit er auf der
  // Produktseite schon im Feld steht, egal ob Eintrag oder Knopf gewählt wird.
  const eintragZiel = treffer && weg === 'warenkorb' ? (nachCodeHref(line.slug, query) ?? ziel) : ziel;
  const hinweis = treffer && (
    <Badge tone="accent" className={cn('font-sans', galerie ? 'mt-2 flex w-fit' : 'ml-2 align-middle')}>
      Code hat die richtige Form
    </Badge>
  );
  return (
    <li
      className={cn(
        galerie ? 'flex min-w-0 flex-col gap-2' : 'border-b border-border',
        versteckt && (galerie ? 'hidden md:flex' : 'hidden md:block'),
        className,
      )}
      style={style}
    >
      <Link
        href={eintragZiel}
        prefetch={false}
        onPointerEnter={() => vorladen(eintragZiel)}
        onFocus={() => vorladen(eintragZiel)}
        onTouchStart={() => vorladen(eintragZiel)}
        className={galerie ? LINIEN_KACHEL_KLASSE : LINIEN_ZEILE_KAUF_KLASSE}
      >
        {galerie ? (
          <LinienKachelInhalt line={line} hersteller={hersteller} zusatz={hinweis} />
        ) : (
          <LinienKaufInhalt line={line} zusatz={hinweis} />
        )}
      </Link>
      {treffer && weg !== 'keiner' && (
        <div className={cn('flex', !galerie && 'justify-end pb-4')}>
          <ButtonLink
            href={weg === 'warenkorb' ? eintragZiel : codeAnfragePfad({ code: query, schloss: line.name })}
            size="sm"
            variant={weg === 'warenkorb' ? 'primary' : 'outline'}
            prefetch={false}
          >
            {weg === 'warenkorb' ? 'Nach Code bestellen' : 'Code anfragen'}
            {/* Je Treffer ein eigener Name für Screenreader (WCAG 2.4.4); sichtbar bleibt der Knopftext. */}
            <span className="sr-only">: {codelinienTitel(line)}</span>
          </ButtonLink>
        </div>
      )}
    </li>
  );
}
