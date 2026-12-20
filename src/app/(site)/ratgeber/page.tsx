import type { Metadata } from 'next';
import Link from 'next/link';

import { getGuides, getTutorials } from '@/lib/data';
import { NAV_AREAS, areaByKey } from '@/lib/navigation';
import { PageHeader } from '@/components/layout/page-header';
import { Section } from '@/components/layout/section';
import { Bildkarte } from '@/components/ui/bildkarte';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { fotoDerStelle } from '@/components/ui/bildstelle';
import { WerkstattRaetsel } from '@/components/werkstatt/werkstatt-raetsel';
import { ratgeberBild } from '@/lib/ratgeber-bilder';

export const metadata: Metadata = {
  title: 'Ratgeber',
  description:
    'Antworten auf die häufigsten Fragen rund um Autoschlüssel, Schlüssel, Schließtechnik und '
    + 'Einbruchschutz, jeweils mit einem klaren nächsten Schritt.',
  alternates: { canonical: '/ratgeber' },
};

export default async function RatgeberPage() {
  const [guides, tutorials] = await Promise.all([getGuides(), getTutorials()]);

  // Nach Themenbereich ordnen, damit die Übersicht der Navigation folgt; Beiträge ohne bekannten Bereich ans Ende.
  const reihenfolge = (topic: string) => {
    const index = NAV_AREAS.findIndex((area) => area.key === topic);
    return index < 0 ? NAV_AREAS.length : index;
  };
  const sortiert = [...guides].sort((a, b) => reihenfolge(a.topic) - reihenfolge(b.topic));

  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [{ href: '/ratgeber', label: 'Ratgeber' }];

  return (
    <>
      <SeitenDaten pfad="/ratgeber" name="Antworten auf die häufigsten Fragen" crumbs={crumbs} />
      <PageHeader
        raetsel={<WerkstattRaetsel id="ratgeber" />}
        eyebrow="Ratgeber"
        title="Antworten auf die häufigsten Fragen"
        lead="Jeder Beitrag beantwortet eine konkrete Frage und sagt Ihnen, was Sie danach tun können."
        crumbs={crumbs}
      />

      {/* Raster aus Ratgeber-Karten: je Karte das Thema als Kicker, Titel, Kurzantwort und Weiterlesen. */}
      <Section labelledBy="ratgeber-register">
        <h2 id="ratgeber-register" className="sr-only">
          Beiträge nach Bereich
        </h2>
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sortiert.map((guide) => (
            <li key={guide.id}>
              <Bildkarte
                variante="ratgeber"
                titel={guide.title}
                href={`/ratgeber/${guide.slug}`}
                text={guide.excerpt}
                kicker={areaByKey(guide.topic)?.label}
                aktion="Weiterlesen"
                foto={fotoDerStelle(guide.image)}
                bildId={ratgeberBild(guide.slug)}
                format="16/10"
                sizes="(min-width: 1024px) 387px, (min-width: 768px) 50vw, 100vw"
              />
            </li>
          ))}
        </ul>

        {/* Verweis auf die Rubrik „Tutorials“ (FA-21): Das Menü „Mehr“ führt hierher („Ratgeber und Anleitungen“).
            Nur mit veröffentlichten Tutorials: Die leere Übersicht verweist zurück auf den Ratgeber. */}
        {tutorials.length > 0 && (
          <p className="mt-10 max-w-measure text-body text-foreground-muted">
            Kurze Schritt-für-Schritt-Anleitungen, zum Beispiel zu Fotos, Maßen und zur Einsendung, stehen in den{' '}
            <Link href="/tutorials" className="font-semibold text-accent underline-offset-4 hover:underline">
              Tutorials
            </Link>
            .
          </p>
        )}
        {/* Informationsportal (M1-T04): Der Ratgeber ist ein Bereich des Portals; Lexikon, Normen und Hilfe zum
            Selbermachen stehen dort. */}
        <p className="mt-4 max-w-measure text-body text-foreground-muted">
          Fachbegriffe, Normen und Hilfe zum Selbermachen stehen im{' '}
          <Link href="/informationsportal" className="font-semibold text-accent underline-offset-4 hover:underline">
            Informationsportal
          </Link>
          .
        </p>
      </Section>
    </>
  );
}
