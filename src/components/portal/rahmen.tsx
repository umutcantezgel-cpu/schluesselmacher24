import Link from 'next/link';
import type { ReactNode } from 'react';

import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { PageHeader } from '@/components/layout/page-header';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { FachIcon } from '@/components/visual/fach-icon';
import { cn } from '@/lib/cn';
import { PORTAL_BEREICHE, PORTAL_PFAD, portalBereich } from '@/lib/portal/seiten';
import type { Settings } from '@/lib/types';

/*
 * Rahmen der eigenen Unterseiten des Informationsportals (M1-T03): Kopf mit Brotkrumen, Inhalt und daneben (ab lg)
 * die Bereiche des Portals; am Telefon steht dieselbe Liste unter dem Inhalt. Strukturdaten nur WebPage und
 * Brotkrume (R8). `breit` gibt dem Inhalt die volle Spalte (Normen, Lexikon), sonst Lesebreite.
 */

export interface PortalRahmenProps {
  id: string;
  lead: string;
  settings: Pick<Settings, 'company' | 'reachability'>;
  children: ReactNode;
  /** Kennzahlen unter der Einleitung, z. B. Zahl der Begriffe. */
  kopf?: ReactNode;
  breit?: boolean;
}

export function PortalRahmen({ id, lead, settings, children, kopf, breit = false }: PortalRahmenProps) {
  const bereich = portalBereich(id);
  const crumbs = [
    { href: PORTAL_PFAD, label: 'Informationsportal' },
    { href: bereich.href, label: bereich.titel },
  ];

  return (
    <>
      <SeitenDaten pfad={bereich.href} name={bereich.titel} beschreibung={bereich.beschreibung} crumbs={crumbs} />
      <PageHeader eyebrow="Informationsportal" title={bereich.titel} lead={lead} crumbs={crumbs} art="arbeit">
        {kopf}
      </PageHeader>

      <div className="shell pb-16 lg:pb-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-gutter">
          <div className={cn('min-w-0 lg:col-span-8', !breit && 'prose-sm24 max-w-measure')}>{children}</div>
          <div className="lg:col-span-4">
            <PortalListe aktiv={id} />
          </div>
        </div>
      </div>

      <AbschlussBand
        settings={settings}
        anfrage={{ href: '/service-und-termin/kontakt', label: 'Kontakt aufnehmen' }}
        titel="Fachfrage offen geblieben?"
        lead="Schreiben Sie uns über das Kontaktformular oder rufen Sie an. Wir antworten persönlich."
      />
    </>
  );
}

/** Alle Bereiche des Portals als Liste; der aktive Bereich ist markiert und nicht verlinkt. */
export function PortalListe({ aktiv, className }: { aktiv?: string; className?: string }) {
  return (
    <nav aria-labelledby="portal-bereiche" className={cn('lg:sticky lg:top-28', className)}>
      <h2 id="portal-bereiche" className="text-title-sm font-bold text-foreground">
        Im Informationsportal
      </h2>
      <ul className="mt-4 border-t border-border">
        {PORTAL_BEREICHE.map((bereich) => {
          const istAktiv = bereich.id === aktiv;
          return (
            <li key={bereich.id} className="border-b border-border">
              {istAktiv ? (
                <span aria-current="page" className="flex min-h-12 items-center gap-3 py-3 font-semibold text-foreground">
                  <FachIcon name={bereich.icon} size={20} className="shrink-0 text-accent" aria-hidden="true" />
                  {bereich.titel}
                </span>
              ) : (
                <Link
                  href={bereich.href}
                  className="flex min-h-12 items-center gap-3 py-3 text-foreground-muted underline-offset-[3px] hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <FachIcon name={bereich.icon} size={20} className="shrink-0" aria-hidden="true" />
                  {bereich.titel}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-small">
        <Link href="/informationsportal" className="font-semibold text-foreground underline underline-offset-[3px]">
          Zur Übersicht Informationsportal
        </Link>
      </p>
      <p className="mt-2 text-small">
        <Link href="/kundenservice" className="font-semibold text-foreground underline underline-offset-[3px]">
          Zum Kundenservice
        </Link>
      </p>
    </nav>
  );
}
