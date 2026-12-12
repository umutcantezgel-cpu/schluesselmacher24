import type { Metadata } from 'next';

import { PageHeader } from '@/components/layout/page-header';
import { getPageContent } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { PROCESS_LABELS } from '@/lib/navigation';

import { FahrzeugAnfrageInhalt, FahrzeugAnfrageKontext, RUBRIK_PAUSIERT_LEAD, robotsNachStand, rubrikLive } from '@/components/fahrzeug-anfrage/seiten';
import { SeitenDaten } from '@/components/seo/seiten-daten';

const ROUTE = 'motorradschluessel/anfrage';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'Motorradschlüssel anfragen',
    description:
      page?.seo.description
      ?? 'Motorradschlüssel in sechs Schritten: Motorrad, Schlüssel und Chip, Unterlagen und drei Fotos, Beschreibung, Kontakt und Absenden. Die Anfrage ist kein Vertrag.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
    // Schalter `indexierbar` der Klasse (ANFRAGE_FORMULAR.motorrad), wie bei den anderen Klassen; Rubrik nicht live: noindex.
    ...(await robotsNachStand('motorrad')),
  };
}

/**
 * Anfrage Motorradschlüssel (G-19, E6-BAUMEISTER-01): seit FA-KERN-02B die gemeinsame Fahrzeugschlüssel-Anfrage
 * mit der Klasse „motorrad“, Fahrzeugwähler der Krafträder und Pflichtfrage Transponder. `?reihe=<Kennung>`
 * belegt das Fahrzeug vor (FZ-30, A-119).
 */
export default async function MotorradAnfragePage(props: { searchParams?: Promise<{ [key: string]: string | string[] | undefined }> } = {}) {
  const [page, live, suchparameter] = await Promise.all([getPageContent(ROUTE), rubrikLive('motorrad'), props.searchParams]);

  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [
    { href: '/motorradschluessel', label: 'Motorradschlüssel' },
    { href: `/${ROUTE}`, label: 'Anfrage' },
  ];

  return (
    <>
      <SeitenDaten pfad={`/${ROUTE}`} name={page?.headline ?? 'Motorradschlüssel anfragen'} crumbs={crumbs} />
      <PageHeader
        bereich="autoschluessel"
        art="arbeit"
        eyebrow={PROCESS_LABELS['gefuehrte-anfrage'].label}
        title={page?.headline ?? 'Motorradschlüssel anfragen'}
        lead={
          // Rubrik nicht live (FA-KERN-05): kein Versprechen von Schritten, die es gerade nicht gibt.
          !live
            ? RUBRIK_PAUSIERT_LEAD
            : (page?.subline
              ?? 'Sechs Schritte: Motorrad, Schlüssel, Unterlagen, Beschreibung, Kontakt und Absenden. Mit der Anfrage entsteht noch kein Vertrag.')
        }
        crumbs={crumbs}
      />

      <div className="shell py-8 md:py-12">
        <FahrzeugAnfrageInhalt klasse="motorrad" suchparameter={suchparameter} />
      </div>
      <FahrzeugAnfrageKontext klasse="motorrad" />
    </>
  );
}
