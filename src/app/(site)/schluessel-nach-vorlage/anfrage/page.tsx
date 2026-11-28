import type { Metadata } from 'next';
import Link from 'next/link';

import { getPageContent, getSettings } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { TutorialHinweis } from '@/components/tutorial/tutorial-hinweis';
import { tutorialVerweiseFuer } from '@/lib/tutorials/hinweise';
import { PROCESS_LABELS } from '@/lib/navigation';
import { PageHeader } from '@/components/layout/page-header';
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

        <p className="mt-10 flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-6 text-small">
          <span className="font-semibold text-foreground-muted">Verwandte Bereiche:</span>
          <Link href="/schluessel-nach-vorlage" className="flex min-h-touch items-center font-semibold text-primary hover:underline">
            So funktioniert die Anfrage
          </Link>
          <Link href="/schluessel-nach-code" className="flex min-h-touch items-center font-semibold text-primary hover:underline">
            Schlüssel nach Code
          </Link>
          <Link href="/autoschluessel/kopieren" className="flex min-h-touch items-center font-semibold text-primary hover:underline">
            Autoschlüssel kopieren
          </Link>
          <Link href="/autoschluessel/programmieren" className="flex min-h-touch items-center font-semibold text-primary hover:underline">
            Programmieren und anlernen
          </Link>
        </p>
      </div>
    </>
  );
}
