import type { Metadata } from 'next';
import Link from 'next/link';

import { Berater } from '@/components/berater/berater';
import { PageHeader } from '@/components/layout/page-header';
import { Section } from '@/components/layout/section';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { gedaechtnis } from '@/lib/berater/gedaechtnis';
import { getCollection, getSettings } from '@/lib/data';
import { erreichbarkeit } from '@/lib/erreichbarkeit';

/*
 * KI-Berater (A-125). Der Server liefert nur das Gedächtnis (Karten aus content/berater und den Artikeldaten);
 * Fragen und Antworten bleiben im Browser. Diese Seite hat eine eigene Sicherheitsrichtlinie (next.config.ts):
 * WebAssembly und der Download der Modelldateien sind nur hier erlaubt.
 */

export const metadata: Metadata = {
  title: 'KI-Berater auf Ihrem Gerät',
  description:
    'Fragen zu Zylindern, Schlüsseln und Bestellung stellen: Antworten aus unseren Seiten, auf Wunsch formuliert von einer KI, die nur in Ihrem Browser rechnet.',
  alternates: { canonical: '/ki-berater' },
};

export default async function KiBeraterPage() {
  const [settings, artikel] = await Promise.all([getSettings(), getCollection('standardArticles')]);
  const karten = gedaechtnis(settings, artikel);
  const angabe = erreichbarkeit(settings);
  const crumbs = [{ href: '/ki-berater', label: 'KI-Berater' }];

  return (
    <>
      <SeitenDaten pfad="/ki-berater" name="KI-Berater" crumbs={crumbs} />
      <PageHeader
        title="Fragen Sie unseren KI-Berater"
        lead="Der Berater sucht die passenden Angaben aus unseren Seiten heraus. Auf Wunsch formuliert eine KI daraus eine Antwort, die nur auf Ihrem Gerät berechnet wird. Ihre Fragen gehen an niemanden, auch nicht an uns."
        crumbs={crumbs}
      />
      <Section>
        <Berater karten={karten} wortlaut={[angabe.kernaussage, ...angabe.zeilen]} />
        <div className="mt-12 max-w-prose text-small leading-relaxed text-foreground-muted">
          <h2 className="text-body font-semibold text-foreground">So arbeitet der Berater</h2>
          <p className="mt-2">
            Grundlage sind unsere eigenen Texte in drei Stufen: das Wichtigste über den Betrieb, Themenseiten zu Zylindern, Schlüsseln,
            Bestellung und Berechtigung sowie Preise und Versandarten aus unseren Artikeldaten. Die KI darf nur daraus antworten; jeder
            Satz mit einer Zahl oder Zusage, die dort nicht steht, wird vor der Anzeige entfernt.
          </p>
          <p className="mt-2">
            Der Berater ersetzt keine Prüfung vor Ort und keine verbindliche Auskunft. Für einen Auftrag nutzen Sie den passenden Weg im
            Shop, die{' '}
            <Link href="/beratung" className="font-semibold text-accent hover:underline">
              allgemeine Anfrage
            </Link>{' '}
            oder die{' '}
            <Link href="/service-und-termin/kontakt" className="font-semibold text-accent hover:underline">
              Kontaktseite
            </Link>
            .
          </p>
        </div>
      </Section>
    </>
  );
}
