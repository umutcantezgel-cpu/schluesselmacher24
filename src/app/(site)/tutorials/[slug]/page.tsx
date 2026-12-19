import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { getGuides, getTutorial, getTutorials } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { areaByKey } from '@/lib/navigation';
import { videosFreigegeben } from '@/lib/tutorials/freigabe';
import { tutorialIndexierbar, tutorialPfad, videoDaten } from '@/lib/tutorials/tutorials';
import { tutorialWissen } from '@/lib/tutorials/wissen';
import { anleitungPdfPfad } from '@/lib/pdf/anleitung';
import { PageHeader } from '@/components/layout/page-header';
import { TUTORIAL_BILD } from '@/lib/ratgeber-bilder';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { TutorialInhalt } from '@/components/tutorial/tutorial-inhalt';
import { LeistungsWissen } from '@/components/leistung/leistungs-wissen';
import { ZylinderKaufAbschnitt, ladeKaufdaten, type Zylinderkaufweg } from '@/components/shop/zylinder-kauf-abschnitt';
import { SeitenMotiv } from '@/components/ui/motivbild';

/** Nur veröffentlichte Tutorials erzeugen eine Seite (FA-INHALT-01). */
/**
 * Kaufwege je Tutorial (Plan „Direkt kaufen“ 12/2026): nach Slug, nicht nach Thema. HS und GHS bleiben Anfrage
 * und bekommen keine Karte (R9). Bei der Gefahrenfunktion steht deren eigener Ab-Preis, nicht der des
 * Halbzylinders (R9), für BKS wie für gleichschließende Zylinder.
 */
const KAUFWEGE_JE_TUTORIAL: Partial<Record<string, { wege: readonly Zylinderkaufweg[]; lead: string }>> = {
  'profilzylinder-messen': {
    wege: ['bks-einzel', 'bks-sperr', 'gz'],
    lead: 'Mit Maß A und Maß B bestellen Sie direkt: Bauform und Maße wählen, dann in den Warenkorb.',
  },
  'not-und-gefahrenfunktion': {
    wege: ['bks-gefahrenfunktion', 'gz-gefahrenfunktion'],
    lead: 'Zylinder mit Gefahrenfunktion stellen Sie im Konfigurator zusammen und legen sie direkt in den Warenkorb.',
  },
  'was-bedeutet-gleichschliessend': {
    wege: ['bks-sperr', 'gz'],
    lead: 'Alle Zylinder einer Bestellung bekommen dieselbe Schließung. Bauform und Maße wählen Sie je Tür.',
  },
};

export async function generateStaticParams() {
  const tutorials = await getTutorials();
  return tutorials.map((tutorial) => ({ slug: tutorial.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const tutorial = await getTutorial(slug);
  if (!tutorial) return { title: 'Tutorial nicht gefunden' };

  return {
    title: tutorial.seo.title,
    description: tutorial.seo.description,
    ...seoAdresse(tutorial.seo, { canonical: tutorialPfad(tutorial) }),
    // Ohne belegten eigenen Inhalt, oder solange ein Ratgeber das Thema ohne Video schon trägt: nicht indexieren (R3).
    ...(tutorialIndexierbar(tutorial) ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function TutorialPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const [tutorial, guides] = await Promise.all([getTutorial(slug), getGuides()]);
  if (!tutorial) notFound();
  const kauf = KAUFWEGE_JE_TUTORIAL[tutorial.slug];
  const kaufDaten = kauf ? await ladeKaufdaten() : null;

  const area = areaByKey(tutorial.topic);
  const guide = tutorial.guideSlug ? guides.find((g) => g.slug === tutorial.guideSlug) : undefined;
  const pfad = tutorialPfad(tutorial);
  const videosFrei = videosFreigegeben();
  // VideoObject nur mit Schalter und vollständigen Angaben samt eigenem Vorschaubild (FA-INHALT-01B, R8).
  const video = videoDaten(tutorial, videosFrei);

  // Sichtbare Brotkrumen, zugleich Grundlage der Strukturdaten (FA-SEO-01C). Kein HowTo (R8).
  const crumbs = [
    { href: '/tutorials', label: 'Tutorials' },
    { href: pfad, label: tutorial.title },
  ];

  return (
    <>
      <SeitenDaten pfad={pfad} name={tutorial.title} beschreibung={tutorial.answer} crumbs={crumbs} {...(video ? { video } : {})} />
      {/* Kopf mit dem Vorschaubild des Tutorials, 16:9 im geteilten Kopf wie im Ratgeber (Dokument 09, Abschnitt 3.14; A-099) */}
      <PageHeader
        eyebrow={area ? `Tutorial · ${area.label}` : 'Tutorial'}
        title={tutorial.title}
        lead={tutorial.answer}
        crumbs={crumbs}
        bild={TUTORIAL_BILD[tutorial.slug] ? { bildId: TUTORIAL_BILD[tutorial.slug], ratio: '16/9' } : undefined}
      />
      <TutorialInhalt
        tutorial={tutorial}
        ratgeber={guide ? { href: `/ratgeber/${guide.slug}`, label: guide.title } : null}
        pdf={anleitungPdfPfad(tutorial.slug)}
        videosFrei={videosFrei}
        nachSchritten={<SeitenMotiv seite={pfad} className="mt-10" />}
      />
      {/* Fachbegriffe aus dem Text der Anleitung, im Wortlaut des Lexikons (M2-T04) */}
      <LeistungsWissen wissen={tutorialWissen(tutorial.slug)} tone="muted" />
      {/* Direkt bestellen (Plan „Direkt kaufen“ 12/2026): nur bei Tutorials zu einem bestellbaren Zylinder */}
      {kauf && kaufDaten && <ZylinderKaufAbschnitt daten={kaufDaten} id="kaufen" wege={kauf.wege} lead={kauf.lead} />}
    </>
  );
}
