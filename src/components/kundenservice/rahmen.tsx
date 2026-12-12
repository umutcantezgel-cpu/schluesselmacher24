import Link from 'next/link';
import type { ReactNode } from 'react';

import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { PageHeader } from '@/components/layout/page-header';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { FachIcon } from '@/components/visual/fach-icon';
import { cn } from '@/lib/cn';
import { KUNDENSERVICE_PFAD, KUNDENSERVICE_SEITEN, kundenservicePfad, kundenserviceSeite } from '@/lib/kundenservice/seiten';
import type { Settings } from '@/lib/types';

/*
 * Rahmen der Kundenservice-Unterseiten (M1-T02): Kopf mit Brotkrumen, Inhalt mit lesbarer Zeilenlänge und
 * daneben (ab lg) die Liste aller Kundenservice-Themen; am Telefon steht dieselbe Liste unter dem Inhalt.
 * Strukturdaten nur WebPage und Brotkrumen, kein FAQ-Markup (R8).
 */

export interface KundenserviceRahmenProps {
  slug: string;
  /** Einleitung unter der Überschrift, ein bis zwei Sätze. */
  lead: string;
  settings: Pick<Settings, 'company' | 'reachability'>;
  children: ReactNode;
}

export function KundenserviceRahmen({ slug, lead, settings, children }: KundenserviceRahmenProps) {
  const seite = kundenserviceSeite(slug);
  const pfad = kundenservicePfad(slug);
  const crumbs = [
    { href: KUNDENSERVICE_PFAD, label: 'Kundenservice' },
    { href: pfad, label: seite.titel },
  ];

  return (
    <>
      <SeitenDaten pfad={pfad} name={seite.titel} beschreibung={seite.beschreibung} crumbs={crumbs} />
      <PageHeader eyebrow="Kundenservice" title={seite.titel} lead={lead} crumbs={crumbs} art="arbeit" />

      <div className="shell pb-16 lg:pb-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-gutter">
          <div className="min-w-0 lg:col-span-8">
            <div className="prose-sm24 max-w-measure">{children}</div>
          </div>
          <div className="lg:col-span-4">
            <ThemenListe aktiv={slug} />
          </div>
        </div>
      </div>

      <AbschlussBand
        settings={settings}
        anfrage={{ href: '/service-und-termin/kontakt', label: 'Kontakt aufnehmen' }}
        titel="Ihre Frage war nicht dabei?"
        lead="Schreiben Sie uns über das Kontaktformular oder rufen Sie an. Wir antworten persönlich."
      />
    </>
  );
}

/** Alle Kundenservice-Themen als Liste; das aktive Thema ist markiert und nicht verlinkt. */
export function ThemenListe({ aktiv, className }: { aktiv?: string; className?: string }) {
  return (
    <nav aria-labelledby="kundenservice-themen" className={cn('lg:sticky lg:top-28', className)}>
      <h2 id="kundenservice-themen" className="text-title-sm font-bold text-foreground">
        Themen im Kundenservice
      </h2>
      <ul className="mt-4 border-t border-border">
        {KUNDENSERVICE_SEITEN.map((thema) => {
          const istAktiv = thema.slug === aktiv;
          return (
            <li key={thema.slug} className="border-b border-border">
              {istAktiv ? (
                <span aria-current="page" className="flex min-h-12 items-center gap-3 py-3 font-semibold text-foreground">
                  <FachIcon name={thema.icon} size={20} className="shrink-0 text-accent" aria-hidden="true" />
                  {thema.titel}
                </span>
              ) : (
                <Link
                  href={`/kundenservice/${thema.slug}`}
                  className="flex min-h-12 items-center gap-3 py-3 text-foreground-muted underline-offset-[3px] hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <FachIcon name={thema.icon} size={20} className="shrink-0" aria-hidden="true" />
                  {thema.titel}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-small">
        <Link href={KUNDENSERVICE_PFAD} className="font-semibold text-foreground underline underline-offset-[3px]">
          Zur Übersicht Kundenservice
        </Link>
      </p>
    </nav>
  );
}
