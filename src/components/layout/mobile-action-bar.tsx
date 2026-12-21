'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GlyphHilfe } from '@/components/visual/glyphen/hilfe';
import { GlyphKalender } from '@/components/visual/glyphen/kalender';
import { GlyphSchluessel } from '@/components/visual/glyphen/schluessel';
import { GlyphSuche } from '@/components/visual/glyphen/suche';
import { GlyphTelefon } from '@/components/visual/glyphen/telefon';
import { aktiverEintrag } from '@/lib/navigation';
import { cn } from '@/lib/cn';
import { useSpaetVorladen } from '@/lib/spaet-vorladen';

const FESTE = [
  { href: '/autoschluessel', label: 'Autoschlüssel', icon: GlyphSchluessel },
  { href: '/schluessel-nach-code', label: 'Nach Code', icon: GlyphSuche },
  { href: '/autoschluessel/anfrage', label: 'Termin anfragen', icon: GlyphKalender },
];

/** Ohne wählbare Nummer steht an vierter Stelle wie bisher „Service“. */
const SERVICE = { href: '/service-und-termin', label: 'Service', icon: GlyphHilfe };

const HREFS = [...FESTE, SERVICE].map((item) => item.href);

/**
 * Feste Aktionsleiste am unteren Rand, nur auf schmalen Geräten (Daumenzone). An vierter Stelle
 * „Anrufen“ als `tel:`-Link (Auftrag 11: Anrufen von jeder Rubrik in einem Schritt, K-013); ohne
 * wählbare Nummer „Service“. Motion-Paket M7: Die Leiste fährt beim Laden federnd von unten ein, die Ziele
 * rasten beim Tippen ein (nur Bewegung „an“).
 */
export function MobileActionBar({ telefonHref }: { telefonHref?: string | null }) {
  const pathname = usePathname();
  // Ziele erst nach dem großen Moment vorladen, nicht beim Erscheinen (D-044)
  useSpaetVorladen(HREFS, pathname);

  // In den Abläufen stört die Leiste, dort führt die Ablauf-Navigation.
  const hidden =
    pathname.includes('/anfrage') ||
    pathname.includes('/konfigurator') ||
    pathname.includes('/sicherheitscheck') ||
    pathname.startsWith('/kasse') ||
    pathname.startsWith('/admin');

  if (hidden) return null;

  // Auch Unterseiten markieren ihren Bereich (z. B. Modellseiten unter „Autoschlüssel“).
  const aktiv = aktiverEintrag(pathname, HREFS);

  return (
    <nav
      aria-label="Schnellzugriff"
      data-aktionsleiste
      className="sm24-leiste-ein pb-safe-area fixed inset-x-0 bottom-0 z-sticky border-t border-border bg-surface md:hidden"
    >
      {/* Spalten nach Inhalt statt gleich breit. Seit die Beschriftung 14 px hat (FA-QA-04A), darf
          „Termin anfragen“ auf schmalen Telefonen zweizeilig stehen; pb-safe-nav (5rem) reicht dafür. */}
      <ul className="flex">
        {[...FESTE, ...(telefonHref ? [] : [SERVICE])].map((item) => {
          const active = item.href === aktiv;
          const Icon = item.icon;
          return (
            <li key={item.href} className="flex-auto">
              <Link
                href={item.href}
                prefetch={false}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative flex min-h-touch-lg flex-col items-center justify-center gap-1 px-1 py-2 text-center font-sans text-caption font-semibold normal-case leading-tight tracking-normal transition-[color,transform] duration-quick bewegt:active:scale-[0.97]',
                  active ? 'text-accent' : 'text-foreground-muted',
                )}
              >
                {/* Markierung oben (B-28): wächst aus der Mitte, wenn der Bereich aktiv ist */}
                <span
                  aria-hidden
                  className={cn(
                    'absolute inset-x-5 top-0 h-0.5 rounded-full bg-accent transition-transform duration-base ease-standard',
                    active ? 'scale-x-100' : 'scale-x-0',
                  )}
                />
                <Icon size={20} />
                {item.label}
              </Link>
            </li>
          );
        })}
        {telefonHref && (
          <li className="flex-auto">
            <a
              href={telefonHref}
              className="relative flex min-h-touch-lg flex-col items-center justify-center gap-1 px-1 py-2 text-center font-sans text-caption font-semibold normal-case leading-tight tracking-normal text-foreground-muted transition-colors duration-quick"
            >
              <GlyphTelefon size={20} />
              Anrufen
            </a>
          </li>
        )}
      </ul>
    </nav>
  );
}
