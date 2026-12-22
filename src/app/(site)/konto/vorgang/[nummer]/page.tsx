import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { connection } from 'next/server';

import { KONTO_HREF, kontoVorgangHref } from '@/lib/konto/regeln';
import { vorgangImKonto } from '@/lib/server/konto-vorgaenge';
import { VorgangHilfe, VorgangStand } from '@/components/vorgang/vorgang-stand';

import { KontoNichtErreichbar, KontoRahmen, ZurUebersicht } from '../../konto-rahmen';
import { kontoZugang } from '../../zugang';

export const metadata: Metadata = {
  // Ohne Vorgangsnummer im Titel: Tab-Titel landen in Verläufen und Freigaben.
  title: 'Ihr Vorgang',
  description: 'Stand Ihres Vorgangs im Konto.',
  robots: { index: false, follow: false },
  referrer: 'strict-origin',
};

export default async function KontoVorgangSeite({ params }: { params: Promise<{ nummer: string }> }) {
  await connection();
  const [{ nummer }, zugang] = await Promise.all([params, kontoZugang()]);
  if (zugang === 'nicht-erreichbar') return <KontoNichtErreichbar />;
  if (zugang === 'abgemeldet') redirect(KONTO_HREF);

  const vorgang = await vorgangImKonto(zugang, nummer);
  // Fremd und nicht vorhanden sehen gleich aus.
  if (!vorgang) notFound();
  return (
    <KontoRahmen title="Stand Ihres Auftrags" crumb={{ href: kontoVorgangHref(vorgang.reference), label: 'Vorgang' }}>
      <div className="space-y-6">
        <VorgangStand vorgang={vorgang} />
        <p className="max-w-measure text-body text-foreground-muted">
          Zum Bezahlen, Termin buchen oder Hochladen eines Nachweises nutzen Sie bitte den persönlichen Link aus unserer
          E-Mail zu diesem Vorgang.
        </p>
        <VorgangHilfe />
        <ZurUebersicht />
      </div>
    </KontoRahmen>
  );
}
