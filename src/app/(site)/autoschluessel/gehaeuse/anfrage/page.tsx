import type { Metadata } from 'next';

import { PageHeader } from '@/components/layout/page-header';
import { getPageContent, getSettings } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { PROCESS_LABELS } from '@/lib/navigation';

import { AnfrageFormular } from './anfrage-formular';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { hilfeAus } from '@/components/forms/hilfe-daten';

const ROUTE = 'autoschluessel/gehaeuse/anfrage';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'Gehäuse für Autoschlüssel anfragen',
    description:
      page?.seo.description
      ?? 'In fünf Schritten zum neuen Gehäuse: Fahrzeug, Tasten, Fotos von Schlüssel und Fahrzeugschein, Kontakt und Absenden. Mit der Anfrage entsteht noch kein Vertrag.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}

/** Anfrage Autoschlüssel-Gehäuse (G-20, E6-BAUMEISTER-02): Formular mit Pflichtfrage Tasten. */
export default async function GehaeuseAnfragePage() {
  const page = await getPageContent(ROUTE);

  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [
    { href: '/autoschluessel', label: 'Autoschlüssel' },
    { href: '/autoschluessel/gehaeuse', label: 'Gehäuse' },
    { href: `/${ROUTE}`, label: 'Anfrage' },
  ];

  return (
    <>
      <SeitenDaten pfad={`/${ROUTE}`} name={page?.headline ?? 'Gehäuse-Anfrage'} crumbs={crumbs} />
      <PageHeader
        bereich="autoschluessel"
        art="arbeit"
        eyebrow={PROCESS_LABELS['gefuehrte-anfrage'].label}
        title={page?.headline ?? 'Gehäuse-Anfrage'}
        lead={
          page?.subline
          ?? 'Fünf Schritte: Fahrzeug, Tasten, Fotos, Kontakt und Absenden. Mit der Anfrage entsteht noch kein Vertrag.'
        }
        crumbs={crumbs}
      />

      <div className="shell py-8 md:py-12">
        <AnfrageFormular hilfe={hilfeAus(await getSettings())} />
      </div>
    </>
  );
}
