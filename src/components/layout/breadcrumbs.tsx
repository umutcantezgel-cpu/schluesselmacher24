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
 * Am Telefon eine Zeile zum Wischen statt Umbruch (A-177): Umgebrochen stapelten sich bis zu vier
 * 44-px-Zeilen über der Überschrift. Die Leiste läuft von rechts (`direction: rtl`), damit sie am Ende
 * beginnt: Sichtbar sind die übergeordnete und die aktuelle Seite; die Liste selbst bleibt linksläufig,
 * die Reihenfolge für Hilfstechnik also unverändert. Passt der Pfad, steht er wie bisher links.
 * Ein langer Name der aktuellen Seite endet mit Auslassungspunkten (höchstens 60 % der Breite), sonst
 * verdrängte er die übergeordnete Seite; die Überschrift darunter nennt ihn ganz.
 */
const leisteTelefon =
  'max-md:-mx-rand max-md:overflow-x-auto max-md:overscroll-x-contain max-md:px-rand max-md:[direction:rtl] max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden';
const listeTelefon = 'max-md:w-max max-md:min-w-full max-md:flex-nowrap max-md:whitespace-nowrap max-md:[direction:ltr]';
const aktuellTelefon = 'max-md:max-w-[60vw] max-md:truncate';

/**
 * Brotkrumen. Die Links laden nicht beim Erscheinen vor, sondern erst nach dem großen Moment
 * (D-044): Sonst lief im Ladefenster jeder Seite eine RSC-Anfrage für „Start“ mit (E7-L-42).
 * Motion-Paket M5: Die Krumen laufen gestaffelt von links ein (6 px, Takt `SM24_CADENCE.micro`).
 */
export function Breadcrumbs({ crumbs, className }: { crumbs: Crumb[]; className?: string }) {
  const ziele = ['/', ...crumbs.slice(0, -1).map((crumb) => crumb.href)];
  return (
    <nav aria-label="Brotkrumennavigation" className={cn('min-w-0', className)}>
      <div className={leisteTelefon}>
        <ol
          className={cn(
            'flex flex-wrap items-center gap-x-1.5 gap-y-1 py-4 text-small text-foreground-muted',
            listeTelefon,
          )}
        >
          <li className="sm24-krume">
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
                className="sm24-krume flex items-center gap-1.5"
                style={motionStyle(Math.min(index + 1, 6) * SM24_CADENCE.micro)}
              >
                <GlyphWinkelRechts size={16} className="shrink-0 text-foreground-subtle" aria-hidden="true" />
                {isLast ? (
                  <span className={cn('font-semibold text-foreground', aktuellTelefon)} aria-current="page">
                    {crumb.label}
                  </span>
                ) : (
                  <Link href={crumb.href} prefetch={false} className={linkKlasse}>
                    {crumb.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <SpaetVorladen ziele={ziele} />
    </nav>
  );
}
