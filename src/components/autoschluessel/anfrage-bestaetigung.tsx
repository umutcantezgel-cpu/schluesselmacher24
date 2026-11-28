'use client';

import Link from 'next/link';

import { ANFRAGE_KOSTENLOS, ORIENTIERUNG_HINWEIS } from '@/lib/autoschluessel-anfrage';
import { SCHRITTE_AUTOSCHLUESSEL_ANFRAGE } from '@/lib/wege/naechste-schritte-listen';
import type { SummarySection } from '@/lib/types';
import { Alert } from '@/components/ui/alert';
import { ButtonLink } from '@/components/ui/button';
import { SummaryList } from '@/components/layout/summary-list';
import { CheckDraw } from '@/components/visual/motion/check-draw';

export interface AnfrageBestaetigungProps {
  reference: string;
  summary: SummarySection[];
  notices: string[];
  /** Preis aus den Preisregeln als Text, nur zur Orientierung; `null` ohne Preis. */
  orientierung?: string | null;
}

/**
 * Abschluss der kostenlosen Autoschlüssel-Anfrage (B28-AUTO-01): eingegangen, kostenlos und unverbindlich,
 * kein Termin, keine Zahlung. Wie es weitergeht, sagt dieselbe Liste wie die Vorgangsseite.
 */
export function AnfrageBestaetigung({ reference, summary, notices, orientierung }: AnfrageBestaetigungProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-border bg-surface p-6">
        <CheckDraw title="Eingegangen" size={56} />
        <p className="mt-4 font-mono text-caption uppercase tracking-label text-success">Eingegangen</p>
        <h2 className="mt-2 text-headline text-foreground">Ihre kostenlose Anfrage ist bei uns eingegangen</h2>
        <p className="mt-3 max-w-measure text-body leading-relaxed text-foreground-muted">
          {ANFRAGE_KOSTENLOS} Sie haben noch keinen Termin gebucht und nichts bezahlt.
        </p>

        <div className="mt-5 rounded-lg border border-border bg-surface-muted p-5">
          <p className="font-mono text-caption uppercase tracking-label text-foreground-muted">Ihre Vorgangsnummer</p>
          <p className="mt-1 break-words font-mono text-headline tabular-nums text-foreground">{reference}</p>
          <p className="mt-2 text-small leading-relaxed text-foreground-muted">
            Bitte heben Sie diese Nummer auf. Mit ihr und Ihrer E-Mail-Adresse sehen Sie jederzeit
            den Stand nach.
          </p>
        </div>
      </div>

      <section aria-labelledby="anfrage-weiter">
        <h3 id="anfrage-weiter" className="text-title-sm font-semibold text-foreground">So geht es weiter</h3>
        <ol className="mt-3 space-y-3">
          {SCHRITTE_AUTOSCHLUESSEL_ANFRAGE.map((schritt, index) => (
            <li key={schritt.titel} className="flex gap-3">
              <span className="font-mono text-small font-semibold tabular-nums text-foreground-muted">{index + 1}</span>
              <span className="min-w-0">
                <span className="block text-body font-semibold text-foreground">{schritt.titel}</span>
                <span className="mt-0.5 block max-w-measure text-small leading-relaxed text-foreground-muted">{schritt.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      {orientierung && (
        <p className="max-w-measure text-small leading-relaxed text-foreground-muted">
          Preis zur Orientierung: <span className="font-mono tabular-nums text-foreground">{orientierung}</span>. {ORIENTIERUNG_HINWEIS}
        </p>
      )}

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
        <ButtonLink href="/service-und-termin/terminstatus" variant="outline">
          Stand abrufen
        </ButtonLink>
        <ButtonLink href="/autoschluessel" variant="ghost">
          Zurück zum Bereich Autoschlüssel
        </ButtonLink>
      </div>

      <p className="text-small leading-relaxed text-foreground-muted">
        Stimmt etwas nicht?{' '}
        <Link href="/service-und-termin/kontakt" className="rounded-sm font-semibold text-primary hover:underline">
          Melden Sie sich bei uns
        </Link>{' '}
        und nennen Sie Ihre Vorgangsnummer.
      </p>
    </div>
  );
}
