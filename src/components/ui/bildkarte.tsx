import Link from 'next/link';
import type { ReactNode } from 'react';

import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { cn } from '@/lib/cn';
import { motionStyle } from '@/components/visual/motion/motion-style';

import { Bildrahmen, type BildrahmenProps } from './bildrahmen';
import { PfeilLink } from './pfeil-link';

/*
 * Bildkarte (Dokument 07, Abschnitte 0, 9 und 15; F3 Paket B3).
 * klein: Bild oben, Kicker, Titel, Text, Kartenaktion am Fuß.
 * gross: Teilung, Bild links, Text rechts, Schrittpillen und Hauptknopf.
 * ratgeber: wie klein, Thema als Kicker, Titel und Text auf zwei Zeilen begrenzt.
 */

export type BildkarteVariante = 'klein' | 'gross' | 'ratgeber';

export interface BildkarteProps {
  variante?: BildkarteVariante;
  /** Titel der Karte; ohne `aktion` ist er der Link über die ganze Karte. */
  titel: string;
  href: string;
  text?: string;
  /** Art der Karte (klein, groß) bzw. Thema (Ratgeber), in normaler Schreibung. */
  kicker?: string;
  /** Kartenaktion, z. B. „Zum Konfigurator“. Ratgeber: „Weiterlesen“. */
  aktion?: string;
  bildId?: string;
  foto?: BildrahmenProps['foto'];
  /** Anzeigebreiten für das Bild. Standard hängt von der Variante ab. */
  sizes?: string;
  flaeche?: 'surface' | 'muted';
  /** Standard: `h2` in groß, sonst `h3`. */
  ueberschrift?: 'h2' | 'h3';
  /** Inhalt im Text der großen Karte, z. B. Schrittpillen. */
  children?: ReactNode;
  /** Bildformat der kleinen Karte: Standard 16:10, Leistungskarten der Themenwelt 4:3 (Dokument 09, Abschnitt 3.1). */
  format?: '16/10' | '4/3';
  /** Erklärung neben dem Titel der kleinen Karte (z. B. Infotipp); liegt über dem Kartenlink und bleibt bedienbar. */
  hinweis?: ReactNode;
  /** Hauptknopf der großen Karte; er trägt den einzigen Link. */
  knopf?: ReactNode;
  className?: string;
}

const STANDARD_SIZES: Record<BildkarteVariante, string> = {
  klein: '(min-width: 1024px) 387px, 293px',
  ratgeber: '(min-width: 1024px) 387px, 293px',
  gross: '(min-width: 768px) 503px, 100vw',
};

const FLAECHE = {
  surface: 'bg-surface',
  /* --vorhang: Farbe des Bild-Vorhangs (globals.css, .sm24-ein-blende::after) = Kartenfläche */
  muted: 'bg-surface-muted [--vorhang:var(--surface-muted)]',
} as const;

/* Fokus auf einem Element der Karte zeichnet einen Ring um die ganze Karte. */
const FOKUSRING = 'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring';

export function Bildkarte({
  variante = 'klein',
  titel,
  href,
  text,
  kicker,
  aktion,
  bildId,
  foto,
  sizes,
  flaeche = 'surface',
  ueberschrift,
  children,
  format = '16/10',
  hinweis,
  knopf,
  className,
}: BildkarteProps) {
  const Ueberschrift = ueberschrift ?? (variante === 'gross' ? 'h2' : 'h3');
  const bildSizes = sizes ?? STANDARD_SIZES[variante];

  if (variante === 'gross') {
    // data-ein-art ohne eigene Regel: Hülle ohne eigene Einblendung, nur Vorhang (B-74) und Textteil (B-53) spielen;
    // data-ein hält beide an, bis die Karte im Bild ist.
    return (
      <article
        className={cn('overflow-hidden rounded-karte md:grid md:grid-cols-[minmax(0,503px)_1fr]', FLAECHE[flaeche], className)}
        data-ein="wait"
        data-ein-art="buehne"
      >
        <Bildrahmen
          bildId={bildId}
          foto={foto}
          ratio="16/10"
          sizes={bildSizes}
          radius="keiner"
          className="sm24-ein-blende md:aspect-auto md:h-full md:min-h-[380px]"
        />
        <div className="sm24-ein-teil flex flex-col p-5 md:px-12 md:py-11" style={motionStyle(0.12)}>
          {kicker && <p className="text-caption font-semibold text-accent">{kicker}</p>}
          <Ueberschrift className={cn('text-headline font-bold text-foreground', kicker && 'mt-2')}>{titel}</Ueberschrift>
          {text && <p className="mt-5 text-body text-foreground-muted">{text}</p>}
          {children && <div className="mt-6">{children}</div>}
          {knopf ? (
            <div className="mt-8 [&>*]:w-full md:[&>*]:w-auto">{knopf}</div>
          ) : (
            aktion && (
              <div className="mt-8">
                <PfeilLink href={href} variante="karte">
                  {aktion}
                </PfeilLink>
              </div>
            )
          )}
        </div>
      </article>
    );
  }

  const istRatgeber = variante === 'ratgeber';
  const titelZeile = (
    <Ueberschrift
      className={cn('text-title font-bold text-foreground', kicker && !hinweis && 'mt-2', istRatgeber && 'line-clamp-2')}
    >
      {aktion && !istRatgeber ? (
        titel
      ) : (
        <Link href={href} className={cn('focus-visible:outline-hidden zeiger:group-hover:underline', 'after:absolute after:inset-0')}>
          {titel}
        </Link>
      )}
    </Ueberschrift>
  );

  return (
    <article
      className={cn('group relative flex h-full flex-col overflow-hidden rounded-karte', FOKUSRING, FLAECHE[flaeche], className)}
      data-ein="wait"
    >
      <Bildrahmen
        bildId={bildId}
        foto={foto}
        ratio={format}
        sizes={bildSizes}
        radius="keiner"
        className="sm24-foto-zoom sm24-ein-blende overflow-hidden"
      />
      <div className="flex flex-1 flex-col p-5 md:p-[22px]">
        {kicker && <p className="text-caption font-semibold text-accent">{kicker}</p>}
        {hinweis ? (
          <div className={cn('flex items-start justify-between gap-3', kicker && 'mt-2')}>
            {titelZeile}
            <span className="relative z-raised shrink-0">{hinweis}</span>
          </div>
        ) : (
          titelZeile
        )}
        {text && <p className={cn('mt-3 text-body text-foreground-muted', istRatgeber && 'line-clamp-2')}>{text}</p>}
        {aktion &&
          (istRatgeber ? (
            <span
              aria-hidden="true"
              className="mt-auto inline-flex min-h-[44px] items-center gap-2 pt-4 font-semibold text-accent zeiger:group-hover:underline zeiger:group-hover:decoration-2"
            >
              {aktion}
              <GlyphPfeilRechts size={16} className="transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1" />
            </span>
          ) : (
            <div className="mt-auto pt-4">
              <PfeilLink
                href={href}
                variante="karte"
                flaeche
                className="underline-offset-[3px] zeiger:group-hover:underline zeiger:group-hover:decoration-2"
              >
                {aktion}
              </PfeilLink>
            </div>
          ))}
      </div>
    </article>
  );
}
