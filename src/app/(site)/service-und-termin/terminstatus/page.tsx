import type { Metadata } from 'next';
import Link from 'next/link';

import { KONTO_LINK } from '@/lib/navigation';
import { kundenkontoVerfuegbar } from '@/lib/umgebung';
import { PageHeader } from '@/components/layout/page-header';
import { TerminStatusFormular } from './status-formular';
import { SeitenDaten } from '@/components/seo/seiten-daten';

export const metadata: Metadata = {
  title: 'Terminstatus',
  description:
    'Sehen Sie den Stand Ihres Auftrags mit Vorgangsnummer und E-Mail-Adresse an.',
  alternates: { canonical: '/service-und-termin/terminstatus' },
  robots: { index: false, follow: true },
};

export default function TerminStatusPage() {
  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [
    { href: '/service-und-termin', label: 'Service und Termin' },
    { href: '/service-und-termin/terminstatus', label: 'Terminstatus' },
  ];

  return (
    <>
      <SeitenDaten pfad="/service-und-termin/terminstatus" name="Stand Ihres Auftrags" crumbs={crumbs} />
      <PageHeader
        bereich="service-und-termin"
        art="arbeit"
        title="Stand Ihres Auftrags"
        lead="Geben Sie Ihre Vorgangsnummer und Ihre E-Mail-Adresse ein. Dann sehen Sie, wie weit Ihr Auftrag oder Ihre Anfrage ist."
        crumbs={crumbs}
      />

      <div className="shell py-8 md:py-12">
        <TerminStatusFormular />
        {kundenkontoVerfuegbar() && (
          <p className="mt-8 max-w-3xl border-t border-border pt-6 text-small leading-relaxed text-foreground-muted">
            Sie haben mehrere Vorgänge oder die Nummer nicht zur Hand? In{' '}
            <Link href={KONTO_LINK.href} prefetch={false} className="font-semibold text-accent underline">
              {KONTO_LINK.label}
            </Link>{' '}
            sehen Sie alle Vorgänge zu Ihrer E-Mail-Adresse. Sie brauchen kein Passwort.
          </p>
        )}
      </div>
    </>
  );
}
