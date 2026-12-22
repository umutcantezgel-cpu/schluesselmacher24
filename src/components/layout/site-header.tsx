'use client';

import { useCallback, useRef, useState, type MouseEvent as ReactMouseEvent } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Seitensuche } from '@/components/suche/seitensuche';
import { GlyphKalender } from '@/components/visual/glyphen/kalender';
import { GlyphKreuz } from '@/components/visual/glyphen/kreuz';
import { GlyphMenue } from '@/components/visual/glyphen/menue';
import { GlyphSortiment } from '@/components/visual/glyphen/sortiment';
import { GlyphTelefon } from '@/components/visual/glyphen/telefon';
import { GlyphWarenkorb } from '@/components/visual/glyphen/warenkorb';
import { useHydrated } from '@/lib/client-state';
import { cn } from '@/lib/cn';
import { SHOP_HREF, type NavGruppe, type ShopMenue } from '@/lib/navigation';
import { useSpaetVorladen } from '@/lib/spaet-vorladen';
import { useCartStore } from '@/lib/store/cart';
import { useWarenkorbSchublade } from '@/lib/store/schublade';

import { useKopfVerhalten } from './kopf-verhalten';
import { Menue, MENUE_ID } from './menue';

/* ==========================================================================
   Kopf (Fusionslauf F2; Dokument 07, Abschnitt 2; Dokument 11, Abschnitt 3)
   Ab 768 px: Menüknopf, Wortmarke, großes Suchfeld, vier beschriftete Symbolknöpfe (Anrufen, Termin,
   Shop (A-110), Warenkorb). Darunter: Wortmarke, Warenkorb und Menü in Zeile 1; die Suchzeile folgt außerhalb des
   `<header>` im Fluss. Der Kopf klebt auf allen Breiten: weg beim Runterscrollen, kompakt zurück beim
   Hochscrollen, damit Menü und Suche ohne Weg nach oben bereitstehen (`kopf-verhalten.ts`, A-107).
   Das Menü fährt von rechts herein (`menue.tsx`).
   ========================================================================== */

export interface SiteHeaderProps {
  /** Die fünf Gruppen nach G-08 (`navigationsGruppen` aus den Rubriken). */
  gruppen: NavGruppe[];
  /** Telefon aus den Einstellungen für „Anrufen“; ohne `href` entfällt der Knopf. */
  telefon?: { anzeige: string; href: string | null } | null;
  /** Erreichbarkeit im Wortlaut der Einstellungen, am Ende des schmalen Menüs. */
  erreichbarkeit?: { kernaussage: string; zeilen: readonly string[] } | null;
  /** Block „Shop“ im Menü (A-110): die sichtbaren Hauptkategorien mit Zahl; ohne Daten entfällt er. */
  shop?: ShopMenue | null;
  /** „Mein Konto“ im Menü (E-14); nur, wenn das Kundenkonto eingerichtet ist. */
  konto?: boolean;
}

/** Ziel von „Termin“ im Kopf. */
export const TERMIN_HREF = '/autoschluessel/anfrage';

/** Feste Ziele im Kopf: erst nach dem großen Moment vorladen (D-044). */
const KOPF_ZIELE = ['/', '/warenkorb', TERMIN_HREF, SHOP_HREF] as const;

/**
 * Symbolknopf: mobil 44 × 44, von 768 bis 1023 px 48 × 48 ohne sichtbare Beschriftung (Name über
 * `aria-label`), ab 1024 px 64 px hoch mit Beschriftung unter der Glyphe; einheitlich 80 px breit, damit
 * „Warenkorb“ und „Schließen“ in den Knopf passen und der Wechsel des Menüknopfs nichts verschiebt.
 * Keine Fläche in Handlungsfarbe. Motion-Paket M5: leichtes Wachsen beim Darüberfahren, Einrasten beim Drücken.
 */
const SYMBOLKNOPF = cn(
  'relative inline-flex h-11 w-11 shrink-0 flex-col items-center justify-center gap-1 rounded-knopf text-foreground',
  'transition-[color,background-color,transform] duration-quick ease-standard zeiger:hover:bg-surface-muted active:bg-secondary',
  'bewegt:zeiger:hover:scale-105 bewegt:active:scale-[0.94]',
  'md:h-12 md:w-12 lg:h-16 lg:w-20',
);
/** Beschriftung unter der Glyphe: 14/20, 500, erst ab 1024 px sichtbar. */
const BESCHRIFTUNG = 'hidden text-caption font-medium lg:block';

function MenueKnopf({
  offen,
  onClick,
  className,
}: {
  offen: boolean;
  onClick: (event: ReactMouseEvent<HTMLButtonElement>) => void;
  className: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={offen}
      aria-controls={MENUE_ID}
      aria-label={offen ? 'Menü schließen' : 'Menü öffnen'}
      className={cn(SYMBOLKNOPF, className)}
    >
      {offen ? <GlyphKreuz size={24} aria-hidden="true" /> : <GlyphMenue size={24} aria-hidden="true" />}
      <span className={BESCHRIFTUNG}>{offen ? 'Schließen' : 'Menü'}</span>
    </button>
  );
}

export function SiteHeader({ gruppen, telefon, erreichbarkeit, shop, konto }: SiteHeaderProps) {
  const pathname = usePathname();
  useSpaetVorladen(KOPF_ZIELE, pathname);
  const [menueOffen, setMenueOffen] = useState(false);
  const kopfRef = useRef<HTMLElement>(null);
  /** Der Menüknopf, der das Menü geöffnet hat; er bekommt beim Schließen den Fokus zurück. */
  const ausloeser = useRef<HTMLElement | null>(null);
  // Der Warenkorb liegt nur im Browser; vor dem Hydrieren zeigen wir keine Zahl.
  const mounted = useHydrated();
  const cartCount = useCartStore((state) => state.items.reduce((summe, item) => summe + item.qty, 0));
  useKopfVerhalten(kopfRef, menueOffen, pathname);

  // Menü bei jedem Seitenwechsel schließen. Der Vergleich beim Rendern ist der von React empfohlene Weg,
  // Zustand an eine geänderte Eingabe anzupassen; ein Effekt würde einen zusätzlichen Durchlauf auslösen.
  const [letzterPfad, setLetzterPfad] = useState(pathname);
  if (letzterPfad !== pathname) {
    setLetzterPfad(pathname);
    setMenueOffen(false);
  }

  const schliessen = useCallback(() => setMenueOffen(false), []);
  const umschalten = (event: ReactMouseEvent<HTMLButtonElement>) => {
    ausloeser.current = event.currentTarget;
    setMenueOffen((offen) => !offen);
  };

  // Ohne JavaScript führt der Warenkorbknopf zur Seite /warenkorb; mit JavaScript öffnet er die Schublade.
  // Neuer Tab oder neues Fenster (Mitteltaste, Strg, Umschalt …) bleibt dem Browser überlassen.
  const warenkorbOeffnen = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    useWarenkorbSchublade.getState().oeffnen();
  };

  const anruf = telefon?.href ? { href: telefon.href, anzeige: telefon.anzeige } : null;
  const artikel = mounted ? cartCount : 0;

  return (
    <>
      <header
        ref={kopfRef}
        data-kopf="voll"
        className="sticky top-0 transition-transform duration-quick ease-standard ruhig:transition-none data-[kopf=weg]:-translate-y-full has-[:focus-visible]:data-[kopf=weg]:translate-y-0 z-header border-b border-border bg-surface"
      >
        <div className="shell flex h-16 items-center max-[359px]:px-4 md:h-24">
          <MenueKnopf offen={menueOffen} onClick={umschalten} className="mr-4 hidden md:inline-flex" />

          {/* Wortmarke — bewusst ohne Bilddatei (Logo, unverändert) */}
          <Link href="/" prefetch={false} className="flex min-h-touch shrink-0 items-center gap-1.5" aria-label="SCHLÜSSELMACHER24, zur Startseite">
            <span className="font-display text-title-sm font-bold tracking-tight text-foreground md:text-wortmarke">
              SCHLÜSSELMACHER
            </span>
            {/* Die „24“ in der Grafikfarbe des Markenblaus: Das dunkle Aktionsblau wäre von der Tinte der Wortmarke kaum zu unterscheiden (A-074, A-078). */}
            <span className="font-display text-title-sm font-bold tracking-tight text-wortmarke-24 md:text-wortmarke">24</span>
          </Link>

          {/* Suchfeld ab 768 px, mittig, bis 560 px breit */}
          <div className="hidden min-w-0 flex-1 justify-center md:flex md:px-4 lg:px-8">
            <Seitensuche variante="kopf" />
          </div>

          <div className="ml-auto flex items-center gap-1 md:ml-0 md:gap-2">
            {anruf && (
              <a href={anruf.href} aria-label={`Anrufen: ${anruf.anzeige}`} className={cn(SYMBOLKNOPF, 'hidden md:inline-flex')}>
                <GlyphTelefon size={24} aria-hidden="true" />
                <span className={BESCHRIFTUNG}>Anrufen</span>
              </a>
            )}

            <Link
              href={TERMIN_HREF}
              prefetch={false}
              data-kopfknopf=""
              aria-label="Termin anfragen"
              className={cn(SYMBOLKNOPF, 'hidden md:inline-flex')}
            >
              <GlyphKalender size={24} aria-hidden="true" />
              <span className={BESCHRIFTUNG}>Termin</span>
            </Link>

            {/* Shop-Einstieg (A-110): ab 768 px nur die Glyphe, ab 1024 px mit Beschriftung; der Name nennt beides. */}
            <Link
              href={SHOP_HREF}
              prefetch={false}
              aria-label="Shop, alle Kategorien"
              className={cn(SYMBOLKNOPF, 'hidden md:inline-flex')}
            >
              <GlyphSortiment size={24} aria-hidden="true" />
              <span className={BESCHRIFTUNG}>Shop</span>
            </Link>

            <Link
              href="/warenkorb"
              prefetch={false}
              onClick={warenkorbOeffnen}
              aria-label={artikel > 0 ? `Warenkorb, ${artikel} Artikel` : 'Warenkorb, leer'}
              className={SYMBOLKNOPF}
            >
              <span className="relative inline-flex">
                <GlyphWarenkorb size={24} aria-hidden="true" />
                {artikel > 0 && (
                  <span
                    key={artikel}
                    aria-hidden="true"
                    className="sm24-pop [--sm24-duration:var(--dauer-quick)] absolute -right-2.5 -top-2 flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-accent px-1 font-sans text-caption font-semibold leading-none tabular-nums text-accent-foreground"
                  >
                    {artikel > 99 ? '99+' : artikel}
                  </span>
                )}
              </span>
              <span className={BESCHRIFTUNG}>Warenkorb</span>
            </Link>

            {/* Mobil steht das Menü ganz außen (wie bei sicher24) */}
            <MenueKnopf offen={menueOffen} onClick={umschalten} className="md:hidden" />
          </div>
        </div>
      </header>

      {/* Suchzeile am Telefon: außerhalb des Kopfs im Fluss; im kompakten Kopf führt der Weg über das Menü.
          Auf /suche entfällt sie: Dort steht das Suchfeld der Seite gleich darunter, zwei Felder übereinander
          wirkten doppelt (A-177). */}
      {pathname !== '/suche' && (
        <div data-kopf-suche="" data-nicht-drucken="" className="bg-surface md:hidden">
          <div className="shell py-3 max-[359px]:px-4">
            <Seitensuche variante="mobil" />
          </div>
        </div>
      )}

      <Menue
        offen={menueOffen}
        onSchliessen={schliessen}
        gruppen={gruppen}
        pathname={pathname}
        erreichbarkeit={erreichbarkeit}
        telefon={telefon}
        shop={shop}
        konto={konto}
        rueckfokus={ausloeser}
      />
    </>
  );
}
