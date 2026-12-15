import Link from 'next/link';
import { GlyphWinkelRechts } from '@/components/visual/glyphen/winkel-rechts';
import { motionStyle } from '@/components/visual/motion/motion-style';
import { SM24_CADENCE } from '@/components/visual/motion/springs';
import { cn } from '@/lib/cn';
import { SpaetVorladen } from '@/lib/spaet-vorladen';

export interface Crumb {
  href: string;
  label: string;
}

/** Link in den Brotkrumen: Trefferfläche 44 px, Hover unterstrichen und dunkler (Dokument 07, Abschnitt 23). */
const linkKlasse =
  'inline-flex min-h-[44px] items-center text-foreground-muted underline-offset-[3px] transition-colors duration-quick hover:text-foreground hover:underline';

/**
 * Am Telefon nur „Startseite › Ebene darüber“ (A-177, Muster „collapse on mobile“ von GOV.UK): Umgebrochen
 * stapelten sich bis zu vier 44-px-Zeilen über der Überschrift, als Wischzeile endeten 104 von 237 Seiten bei
 * 360 px mitten im Wort am Rand (Marken › Volkswagen › Golf, „Elektronische Zutrittslösungen“). Die aktuelle
 * Seite nennt die Überschrift direkt darunter; sie steht nur dort in der Zeile, wo es keine Ebene darüber
 * gibt. Zwischenebenen bleiben im HTML und sind ab 768 px zu sehen, die Strukturdaten folgen dem HTML (R1).
 * Ein langer Name endet mit Auslassungspunkten. Die 44-px-Trefferfläche genügt als Luft, darum am Telefon
 * kaum Innenabstand: Der Hauptknopf im Kopf rückt über die Aktionsleiste.
 */
const listeTelefon = 'max-md:flex-nowrap max-md:whitespace-nowrap max-md:py-1';
const sichtbarTelefon = 'max-md:min-w-0';
const kuerzenTelefon = 'max-md:min-w-0 max-md:truncate';

/** Am Telefon zu sehen: die Ebene über der aktuellen Seite, ohne eine solche die aktuelle Seite selbst. */
function amTelefon(index: number, anzahl: number): boolean {
  return anzahl === 1 || index === anzahl - 2;
}

/**
 * Brotkrumen. Die Links laden nicht beim Erscheinen vor, sondern erst nach dem großen Moment
 * (D-044): Sonst lief im Ladefenster jeder Seite eine RSC-Anfrage für „Start“ mit (E7-L-42).
 * Motion-Paket M5: Die Krumen laufen gestaffelt von links ein (6 px, Takt `SM24_CADENCE.micro`).
 */
export function Breadcrumbs({ crumbs, className }: { crumbs: Crumb[]; className?: string }) {
  const ziele = ['/', ...crumbs.slice(0, -1).map((crumb) => crumb.href)];
  return (
    <nav aria-label="Brotkrumennavigation" className={cn('min-w-0', className)}>
      <ol
        className={cn('flex flex-wrap items-center gap-x-1.5 gap-y-1 py-4 text-small text-foreground-muted', listeTelefon)}
      >
        <li className="sm24-krume max-md:shrink-0">
          {/* „Startseite“ statt „Start“: Lighthouse wertet „Start“ als nichtssagenden Linktext (E5-PRUEFER-02) */}
          <Link href="/" prefetch={false} className={linkKlasse}>
            Startseite
          </Link>
        </li>
        {crumbs.map((crumb, index) => {
          const isLast = index === crumbs.length - 1;
          return (
            <li
              key={crumb.href}
              className={cn(
                'sm24-krume flex items-center gap-1.5',
                amTelefon(index, crumbs.length) ? sichtbarTelefon : 'max-md:hidden',
              )}
              style={motionStyle(Math.min(index + 1, 6) * SM24_CADENCE.micro)}
            >
              <GlyphWinkelRechts size={16} className="shrink-0 text-foreground-subtle" aria-hidden="true" />
              {isLast ? (
                <span className={cn('font-semibold text-foreground', kuerzenTelefon)} aria-current="page">
                  {crumb.label}
                </span>
              ) : (
                <Link href={crumb.href} prefetch={false} className={cn(linkKlasse, sichtbarTelefon)}>
                  <span className={kuerzenTelefon}>{crumb.label}</span>
                </Link>
              )}
            </li>
          );
        })}
      </ol>
      <SpaetVorladen ziele={ziele} />
    </nav>
  );
}
