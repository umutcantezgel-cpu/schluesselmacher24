import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { connection } from 'next/server';

import { KONTO_HREF, KONTO_LOESCHEN_HREF } from '@/lib/konto/regeln';

import { LoeschFormular } from '../konto-aktionen';
import { KontoNichtErreichbar, KontoRahmen, ZurUebersicht } from '../konto-rahmen';
import { kontoZugang } from '../zugang';

export const metadata: Metadata = {
  title: 'Konto löschen',
  description: 'Ihr Konto bei uns löschen.',
  robots: { index: false, follow: false },
  referrer: 'strict-origin',
};

export default async function KontoLoeschenSeite() {
  await connection();
  const zugang = await kontoZugang();
  if (zugang === 'nicht-erreichbar') return <KontoNichtErreichbar />;
  if (zugang === 'abgemeldet') redirect(`${KONTO_HREF}?ziel=loeschen`);
  return (
    <KontoRahmen
      title="Konto löschen"
      lead={`Hier löschen Sie Ihr Konto zur E-Mail-Adresse ${zugang.email}.`}
      crumb={{ href: KONTO_LOESCHEN_HREF, label: 'Konto löschen' }}
    >
      <ul className="mb-8 max-w-measure list-disc space-y-2 pl-5 text-body text-foreground">
        <li>Wir löschen Ihr Konto und alle Anmeldungen sofort.</li>
        <li>
          Ihre Bestellungen, Termine und Anfragen bleiben bei uns gespeichert. Wie lange, steht in der{' '}
          <Link href="/rechtliches/datenschutz">Datenschutzerklärung</Link>. Das Löschen des Kontos storniert nichts.
        </li>
        <li>Den Stand eines Vorgangs sehen Sie weiter mit Vorgangsnummer und E-Mail-Adresse.</li>
        <li>Melden Sie sich später wieder an, entsteht ein neues Konto.</li>
      </ul>
      <LoeschFormular />
      <div className="mt-6">
        <ZurUebersicht />
      </div>
    </KontoRahmen>
  );
}
