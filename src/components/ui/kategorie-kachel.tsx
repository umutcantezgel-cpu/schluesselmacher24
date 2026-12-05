import Link from 'next/link';

import { Bildrahmen } from '@/components/ui/bildrahmen';
import { cn } from '@/lib/cn';
import type { KachelFormat } from '@/lib/start/aufgaben';

/*
 * Kategorie-Kachel (Dokument 07, Abschnitt 8; Dokument 22 für Fahrzeugarten mit 4:3; F3 Paket B2).
 * Freisteller auf hellgrauer Fläche, kein Rand, kein Schatten. Die ganze Kachel ist der Link.
 * Keine erfundenen Artikelzahlen: nur `hinweis` (z. B. „Auf Anfrage“) als Zusatz.
 */

export interface KategorieKachelProps {
  titel: string;
  href: string;
  /** Bild-ID im Bildregister (K01 bis K21, F01 bis F06). Fehlt sie, zeigt der Rahmen den Platzhalter. */
  bildId?: string;
  format?: KachelFormat;
  hinweis?: string;
  /** Produkt-Symbolbild im Kaufweg: unter dem Bild steht „Symbolbild“. */
  kaufweg?: boolean;
  /** Überschriftenebene des Titels; Kacheln stehen meist unter einer H2 der Sektion. */
  ueberschrift?: 'h2' | 'h3';
  className?: string;
}

export function KategorieKachel({ titel, href, bildId, format = '1/1', hinweis, kaufweg, ueberschrift = 'h3', className }: KategorieKachelProps) {
  const Titel = ueberschrift;
  return (
    <div
      className={cn(
        'group relative flex h-full min-h-[200px] min-w-[165px] flex-col rounded-bild bg-surface-muted px-4 py-[18px] transition-colors duration-quick ease-standard zeiger:hover:bg-secondary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
        className,
      )}
    >
      <Bildrahmen
        bildId={bildId}
        ratio={format}
        sizes="(min-width: 1024px) 149px, 141px"
        einpassen="contain"
        radius="keiner"
        kaufweg={kaufweg}
        className="w-full"
      />
      <Titel className="mt-3 text-body leading-6 font-bold text-foreground">
        <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none zeiger:group-hover:underline">
          {titel}
        </Link>
      </Titel>
      {hinweis ? <p className="mt-1 text-caption leading-5 text-foreground-muted">{hinweis}</p> : null}
    </div>
  );
}
