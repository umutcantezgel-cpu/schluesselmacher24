import type { Metadata } from 'next';
import { connection } from 'next/server';

import { KONTO_ANMELDEN_HREF, KONTO_HREF, LINK_GUELTIG_MINUTEN } from '@/lib/konto/regeln';
import { kundenkontoVerfuegbar } from '@/lib/umgebung';
import { Alert } from '@/components/ui/alert';
import { ButtonLink } from '@/components/ui/button';

import { EinloeseFormular } from '../konto-aktionen';
import { KontoNichtErreichbar, KontoRahmen } from '../konto-rahmen';

export const metadata: Metadata = {
  title: 'Anmelden',
  description: 'Anmeldung in Ihrem Konto mit dem Link aus unserer E-Mail.',
  robots: { index: false, follow: false },
  // Der Schlüssel aus der Mail steht in der Adresse und darf nicht an andere Seiten gehen.
  referrer: 'strict-origin',
};

interface AnmeldenSeiteProps {
  searchParams: Promise<{ t?: string | string[] }>;
}

/**
 * Ziel des Links aus der Mail. Die Seite prüft und verbraucht nichts: Programme, die Mails vorab öffnen, würden den
 * Link sonst aufbrauchen. Ob er noch gilt, sagt erst der Knopf.
 */
export default async function AnmeldenSeite({ searchParams }: AnmeldenSeiteProps) {
  await connection();
  if (!kundenkontoVerfuegbar()) return <KontoNichtErreichbar />;
  const { t } = await searchParams;
  const crumb = { href: KONTO_ANMELDEN_HREF, label: 'Anmelden' };

  if (typeof t !== 'string' || t === '') {
    return (
      <KontoRahmen title="Anmelden" crumb={crumb}>
        <Alert tone="warning" title="Der Link ist unvollständig" className="mb-6">
          Bitte öffnen Sie den Link aus unserer E-Mail vollständig oder fordern Sie einen neuen an.
        </Alert>
        <ButtonLink href={KONTO_HREF}>Neuen Link anfordern</ButtonLink>
      </KontoRahmen>
    );
  }
  return (
    <KontoRahmen
      title="Anmelden"
      lead={`Mit dem Knopf melden Sie sich auf diesem Gerät an. Der Link gilt ${LINK_GUELTIG_MINUTEN} Minuten und nur einmal.`}
      crumb={crumb}
    >
      <EinloeseFormular token={t} />
      <p className="mt-8 max-w-measure text-small leading-relaxed text-foreground-muted">
        Haben Sie keinen Link angefordert? Dann schließen Sie diese Seite einfach.
      </p>
      <ButtonLink href={KONTO_HREF} variant="ghost" className="mt-2 -ml-5">
        Neuen Link anfordern
      </ButtonLink>
    </KontoRahmen>
  );
}
