import type { Metadata } from 'next';
import { RubrikAnfrageKontext } from '@/components/kundenservice/anfrage-kontext';

import { getPageContent, getSettings } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { TutorialHinweis } from '@/components/tutorial/tutorial-hinweis';
import { tutorialVerweiseFuer } from '@/lib/tutorials/hinweise';
import { PROCESS_LABELS } from '@/lib/navigation';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { WeiterLinks } from '@/app/(site)/artikel/artikel-ansicht';
import { AnfrageFormular } from './anfrage-formular';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { hilfeAus } from '@/components/forms/hilfe-daten';

const ROUTE = 'schluessel-nach-vorlage/anfrage';

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageContent(ROUTE);
  return {
    title: page?.seo.title ?? 'Schlüssel nach Vorlage anfragen',
    description:
      page?.seo.description
      ?? 'Für die Prüfung genügen drei Fotos Ihres Schlüssels und Ihre Angaben dazu. Wir sagen Ihnen, ob '
        + 'wir ihn nachfertigen können. Den Schlüssel behalten Sie zunächst.',
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
  };
}

export default async function SchluesselNachVorlageAnfragePage() {
  const [page, settings, tutorials] = await Promise.all([
    getPageContent(ROUTE),
    getSettings(),
    tutorialVerweiseFuer('schluessel-nach-vorlage-fotos'),
  ]);

  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C).
  const crumbs = [
    { href: '/schluessel-nach-vorlage', label: 'Schlüssel nach Vorlage' },
    { href: '/schluessel-nach-vorlage/anfrage', label: 'Anfrage' },
  ];

  return (
    <>
      <SeitenDaten pfad="/schluessel-nach-vorlage/anfrage" name={page?.headline ?? 'Schlüssel nach Vorlage anfragen'} crumbs={crumbs} />
      <PageHeader
        bereich="schluessel-nach-vorlage"
        art="arbeit"
        eyebrow={PROCESS_LABELS['gefuehrte-anfrage'].label}
        title={page?.headline ?? 'Schlüssel nach Vorlage anfragen'}
        lead={
          page?.subline
          ?? 'Acht Schritte: drei Fotos, Angaben zum Schlüssel, Stückzahl und Kontakt. '
            + 'Ihren Originalschlüssel senden Sie zunächst nicht ein.'
        }
        crumbs={crumbs}
      />

      <div className="shell py-8 md:py-12">
        <AnfrageFormular
          hilfe={hilfeAus(settings)}
          photoRetentionDays={settings.retentionDays.keyPhotos}
          tutorialHinweis={
            tutorials.length > 0 ? (
              <TutorialHinweis verweise={tutorials} variante="verweis" neuesFenster ort="schluessel-nach-vorlage-fotos" className="mt-4 max-w-3xl" />
            ) : undefined
          }
        />

      </div>

      <RubrikAnfrageKontext id="schluessel-nach-vorlage" />

      <Section tone="muted" labelledBy="verwandte-bereiche">
        <SectionHeading id="verwandte-bereiche" title="Verwandte Bereiche" />
        <WeiterLinks
          links={[
            { href: '/schluessel-nach-vorlage', label: 'So funktioniert die Anfrage' },
            { href: '/schluessel-nach-code', label: 'Schlüssel nach Code' },
            { href: '/autoschluessel/kopieren', label: 'Autoschlüssel kopieren' },
            { href: '/autoschluessel/programmieren', label: 'Programmieren und anlernen' },
          ]}
        />
      </Section>
    </>
  );
}
