'use client';

import { useId } from 'react';
import Link from 'next/link';

import { ANFRAGE_KOSTENLOS, PREIS_AUF_ANFRAGE, PREIS_NACH_PRUEFUNG } from '@/lib/autoschluessel-anfrage';
import { SCHRITTE_AUTOSCHLUESSEL_ANFRAGE } from '@/lib/wege/naechste-schritte-listen';
import type { SummarySection } from '@/lib/types';
import { Alert } from '@/components/ui/alert';
import { ButtonLink } from '@/components/ui/button';
import { SummaryList } from '@/components/layout/summary-list';
import { CheckDraw } from '@/components/visual/motion/check-draw';
import { useBestaetigungFokus } from '@/components/weg/bestaetigung-fokus';
import { Vorgangsnummer } from '@/components/weg/vorgangsnummer';

export interface AnfrageBestaetigungProps {
  reference: string;
  summary: SummarySection[];
  notices: string[];
}

/**
 * Abschluss der kostenlosen Autoschlüssel-Anfrage (B28-AUTO-01): eingegangen, kostenlos und unverbindlich,
 * kein Termin, keine Zahlung. Wie es weitergeht, sagt dieselbe Liste wie die Vorgangsseite.
 */
export function AnfrageBestaetigung({ reference, summary, notices }: AnfrageBestaetigungProps) {
  const { rahmen, ueberschrift } = useBestaetigungFokus();
  const nummerId = useId();
  return (
    <div ref={rahmen} className="space-y-6">
      <div>
        <CheckDraw title="Eingegangen" size={56} />
        <p className="mt-4 text-caption font-semibold text-success">Eingegangen</p>
        <h2 ref={ueberschrift} tabIndex={-1} aria-describedby={nummerId} className="mt-2 text-headline text-foreground focus:outline-hidden">
          Ihre kostenlose Anfrage ist bei uns eingegangen
        </h2>
        <p className="mt-3 max-w-measure text-body leading-relaxed text-foreground-muted">
          {ANFRAGE_KOSTENLOS} Sie haben noch keinen Termin gebucht und nichts bezahlt.
        </p>

        <div className="mt-5 rounded-karte bg-surface-muted p-5 sm:p-6">
          <Vorgangsnummer reference={reference} nummerId={nummerId}>
            <ButtonLink href="/service-und-termin/terminstatus" variant="ghost" pfeil>
              Stand ansehen
            </ButtonLink>
          </Vorgangsnummer>
        </div>
      </div>

      <section aria-labelledby="anfrage-weiter">
        <h3 id="anfrage-weiter" className="text-title-sm font-semibold text-foreground">So geht es weiter</h3>
        <ol className="mt-3 space-y-3">
          {SCHRITTE_AUTOSCHLUESSEL_ANFRAGE.map((schritt) => (
            <li key={schritt.titel}>
              <span className="block text-body font-semibold text-foreground">{schritt.titel}</span>
              <span className="mt-0.5 block max-w-measure text-small leading-relaxed text-foreground-muted">{schritt.text}</span>
            </li>
          ))}
        </ol>
      </section>

      <p className="max-w-measure text-small leading-relaxed text-foreground-muted">
        <span className="font-semibold text-foreground">Preis: {PREIS_AUF_ANFRAGE}.</span> {PREIS_NACH_PRUEFUNG}
      </p>

      {notices.length > 0 && (
        <Alert tone="info" title="Was Sie noch wissen sollten">
          <ul className="space-y-1.5">
            {notices.map((notice) => (
              <li key={notice}>{notice}</li>
            ))}
          </ul>
        </Alert>
      )}

      <div>
        <h3 className="text-title-sm font-semibold text-foreground">Das haben Sie uns übermittelt</h3>
        <SummaryList sections={summary} className="mt-3" />
      </div>

      <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row">
        <ButtonLink href="/autoschluessel" variant="outline">
          Zurück zum Bereich Autoschlüssel
        </ButtonLink>
      </div>

      <p className="text-small leading-relaxed text-foreground-muted">
        Stimmt etwas nicht?{' '}
        <Link href="/service-und-termin/kontakt" className="rounded-sm font-semibold text-accent hover:underline">
          Melden Sie sich bei uns
        </Link>{' '}
        und nennen Sie Ihre Vorgangsnummer.
      </p>
    </div>
  );
}
