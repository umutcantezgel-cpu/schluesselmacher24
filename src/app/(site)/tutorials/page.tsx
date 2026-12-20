import type { Metadata } from 'next';
import Link from 'next/link';

import { getTutorials } from '@/lib/data';
import { NAV_AREAS, areaByKey } from '@/lib/navigation';
import { PageHeader } from '@/components/layout/page-header';
import { Section } from '@/components/layout/section';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { Bildkarte } from '@/components/ui/bildkarte';
import { WerkstattRaetsel } from '@/components/werkstatt/werkstatt-raetsel';
import { TUTORIAL_BILD } from '@/lib/ratgeber-bilder';

export async function generateMetadata(): Promise<Metadata> {
  const tutorials = await getTutorials();
  return {
    title: 'Tutorials',
    description:
      'Schritt für Schritt erklärt: Schlüssel richtig fotografieren, Profilzylinder messen, Schlüssel einschicken '
      + 'und weitere Fragen aus unseren Anfragewegen.',
    alternates: { canonical: '/tutorials' },
    // Ohne veröffentlichtes Tutorial hat die Übersicht keinen eigenen Inhalt (R3).
    ...(tutorials.length === 0 ? { robots: { index: false, follow: true } } : {}),
  };
}

/**
 * Übersicht der Tutorials (FA-INHALT-01, FA-21-01): nur veröffentlichte, als Raster von Karten, nach Thema
 * geordnet wie der Ratgeber. Jede Karte führt auf die Seite des Tutorials.
 */
export default async function TutorialsPage() {
  const tutorials = await getTutorials();

  const reihenfolge = (topic: string) => {
    const index = NAV_AREAS.findIndex((area) => area.key === topic);
    return index < 0 ? NAV_AREAS.length : index;
  };
  const sortiert = [...tutorials].sort((a, b) => reihenfolge(a.topic) - reihenfolge(b.topic));

  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [{ href: '/tutorials', label: 'Tutorials' }];

  return (
    <>
      <SeitenDaten pfad="/tutorials" name="Schritt für Schritt erklärt" crumbs={crumbs} />
      <PageHeader
        raetsel={<WerkstattRaetsel id="tutorials" />}
        eyebrow="Tutorials"
        title="Schritt für Schritt erklärt"
        lead="Kurze Anleitungen zu den Fragen, die bei Fotos, Maßen und Einsendung am häufigsten kommen. Jede beginnt mit der Antwort."
        crumbs={crumbs}
      />

      <Section labelledBy="tutorials-register">
        <h2 id="tutorials-register" className="sr-only">
          Tutorials nach Thema
        </h2>
        {sortiert.length === 0 ? (
          <p className="max-w-measure text-body text-foreground-muted">
            Zurzeit ist kein Tutorial veröffentlicht. Antworten auf häufige Fragen finden Sie im{' '}
            <Link href="/ratgeber" className="font-semibold text-accent underline-offset-4 hover:underline">
              Ratgeber
            </Link>
            .
          </p>
        ) : (
          <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {sortiert.map((tutorial) => (
              <li key={tutorial.id}>
                <Bildkarte
                  variante="ratgeber"
                  titel={tutorial.title}
                  href={`/tutorials/${tutorial.slug}`}
                  text={tutorial.answer}
                  kicker={areaByKey(tutorial.topic)?.label}
                  bildId={TUTORIAL_BILD[tutorial.slug]}
                  format="16/10"
                  sizes="(min-width: 1024px) 387px, (min-width: 768px) 50vw, 100vw"
                />
              </li>
            ))}
          </ul>
        )}
        {/* Informationsportal (M1-T04): Die Anleitungen sind ein Bereich des Portals. */}
        <p className="mt-10 max-w-measure text-body text-foreground-muted">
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
