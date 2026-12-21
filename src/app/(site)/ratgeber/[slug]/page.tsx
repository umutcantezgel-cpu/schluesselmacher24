import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { getGuide, getGuides } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { areaByKey } from '@/lib/navigation';
import { ButtonLink } from '@/components/ui/button';
import { fotoDerStelle } from '@/components/ui/bildstelle';
import { PageHeader } from '@/components/layout/page-header';
import { JsonLd, articleSchema } from '@/components/seo/json-ld';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { Profillinie } from '@/components/visual/profillinie';
import { ratgeberBild } from '@/lib/ratgeber-bilder';
import { bildAusRegister } from '@/bilder/register';
import { motiveDerSeite } from '@/bilder/motive';
import { Massleiste } from '@/components/ui/massleiste';
import { Motivbild } from '@/components/ui/motivbild';
import { bildAdresse, motivAdresse } from '@/lib/seo/motiv-schema';
import { vertiefungFuer } from '@/lib/ratgeber/vertiefung';
import { ratgeberWissen } from '@/lib/ratgeber/wissen';
import { normenZusammen } from '@/lib/wortfugen';
import { LeistungsWissen } from '@/components/leistung/leistungs-wissen';
import { ZylinderKaufAbschnitt, ladeKaufdaten, type Zylinderkaufweg } from '@/components/shop/zylinder-kauf-abschnitt';

/**
 * Kaufwege je Ratgeber (Plan „Direkt kaufen“ 12/2026): Wer misst oder einen Zylinder tauschen will, bestellt direkt
 * unter dem Text. Zuordnung im Code, weil die Ratgeber live aus dem Backend kommen; Einleitungen nur nach dem
 * Ratgebertext (R4). Schließanlagen mit Ebenen bleiben Anfrage (R9).
 */
const KAUFWEGE_JE_RATGEBER: Partial<Record<string, { wege: readonly Zylinderkaufweg[]; lead: string; ziehschutz?: boolean }>> = {
  'zylinder-richtig-ausmessen': {
    wege: ['bks-einzel', 'bks-sperr', 'gz'],
    lead: 'Mit Maß A und Maß B bestellen Sie direkt: Bauform und Maße wählen, dann in den Warenkorb.',
  },
  'schluessel-verloren-wohnung': {
    wege: ['bks-einzel', 'bks-sperr', 'gz'],
    lead: 'Ein neuer Zylinder kommt mit neuen Schlüsseln. Gehört der Schlüssel zu einer Schließanlage, sagen Sie zuerst Ihrem Vermieter oder der Hausverwaltung Bescheid.',
  },
  'welche-schliessanlage-passt': {
    wege: ['bks-sperr', 'gz', 'schliessplan'],
    lead: 'Für eine Gleichschließung, bei der alle Zylinder mit demselben Schlüssel öffnen. Eine Anlage mit Ebenen planen wir mit Ihnen.',
  },
  'einbruchschutz-wo-anfangen': {
    wege: ['gz'],
    lead: 'Geeignete Zylinder stellen Sie im Konfigurator zusammen.',
    ziehschutz: true,
  },
  // A-119 (L-02): Der Ratgeber empfiehlt bei festen Nutzern die Mechanik („robust und wartungsarm“). Keine Karte auf
  // /elektronische-zutrittsloesungen trotz gleichem Satz: Das Briefing verlangt dort die Trennung (V-13).
  'mechanisch-oder-elektronisch': {
    wege: ['bks-sperr', 'gz'],
    lead: 'Bleiben die Nutzer gleich, ist eine mechanische Lösung robust und wartungsarm. Zylinder, die alle mit demselben Schlüssel schließen, stellen Sie im Konfigurator zusammen.',
  },
};

export async function generateStaticParams() {
  const guides = await getGuides();
  return guides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const guide = await getGuide(slug);
  if (!guide) return { title: 'Beitrag nicht gefunden' };

  return {
    title: guide.seo.title,
    description: guide.seo.description,
    ...seoAdresse(guide.seo, { canonical: `/ratgeber/${guide.slug}` }),
  };
}

/**
 * Anker einer Zwischenüberschrift: Kleinbuchstaben, Umlaute ausgeschrieben,
 * alles andere außer a–z und 0–9 wird zu „-“ („Prüfen: …“ wird „pruefen-…“).
 */
function ankerKennung(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default async function GuidePage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const [guide, allGuides] = await Promise.all([getGuide(slug), getGuides()]);

  if (!guide) notFound();

  const area = areaByKey(guide.topic);
  const kauf = KAUFWEGE_JE_RATGEBER[guide.slug];
  const kaufDaten = kauf ? await ladeKaufdaten() : null;
  const related = allGuides.filter((g) => g.topic === guide.topic && g.id !== guide.id).slice(0, 3);
  // Grundtext aus dem Backend, danach die belegte Vertiefung aus dem Repo (M2-T03); doppelte Überschriften fallen weg.
  const abschnitte = [...guide.body, ...vertiefungFuer(guide.slug)].filter(
    (block, index, alle) => alle.findIndex((b) => b.heading === block.heading) === index,
  );

  const crumbs = [
    { href: '/ratgeber', label: 'Ratgeber' },
    { href: `/ratgeber/${guide.slug}`, label: guide.title },
  ];

  // Motivbilder im Text (A-186): das erste nach dem ersten Abschnitt, ein zweites in der Mitte des Beitrags.
  // Ohne Abschnitte gibt es keinen Platz im Text und damit auch keine Motive in den Strukturdaten (R8).
  const motive = abschnitte.length > 0 ? motiveDerSeite(`/ratgeber/${guide.slug}`) : [];
  const motivStelle = (i: number) =>
    Math.min(abschnitte.length - 1, i === 0 ? 0 : Math.max(1, Math.floor(abschnitte.length / 2)) + i - 1);
  // Bilder des Beitrags für die Strukturdaten: das sichtbare Kopfbild (Foto vor Registerbild) und die Motive.
  const kopfFoto = fotoDerStelle(guide.image);
  const kopfId = ratgeberBild(guide.slug);
  const kopfBild = kopfFoto?.url ?? (kopfId ? bildAusRegister(kopfId)?.datei.src : undefined);
  const artikelBilder = [...(kopfBild ? [bildAdresse(kopfBild)] : []), ...motive.map(motivAdresse)];

  // Der Gedankenstrich hängt am Ende der ersten Zeile, nicht vorn in der zweiten (Befund D00/M00).
  const anzeigeTitel = guide.title.replace(' — ', ' — ');

  // Weiterlesen: verwandte Beiträge zuerst, dann die internen Links – ohne den Schritt-Knopf
  // und ohne doppelte Ziele.
  const weiterlesen = [
    ...related.map((item) => ({ href: `/ratgeber/${item.slug}`, label: item.title })),
    ...guide.seo.internalLinks,
  ].filter(
    (eintrag, index, alle) =>
      eintrag.href !== guide.nextStep.href && alle.findIndex((e) => e.href === eintrag.href) === index,
  );

  // Inhaltsverzeichnis: zweimal gebaut – vor dem Text (Telefon, Tablet) und in der Seitenleiste (ab lg).
  // Nur die Seitenleiste trägt die Leiste des Lesefortschritts (B-24).
  const inhalt = (leiste: boolean) => (
    <div className={leiste ? 'relative pl-5' : undefined}>
      {leiste && (
        <>
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-px bg-border" />
          <span aria-hidden="true" className="sm24-lesen-leiste absolute inset-y-0 left-0 w-0.5 bg-accent" />
        </>
      )}
      <ol className="border-t border-border">
        {abschnitte.map((block, index) => (
          <li key={block.heading} className="border-b border-border">
            {/* `data-zu`: Der Eintrag des Abschnitts, der gerade die Leselinie kreuzt, steht in Markenblau (B-24). */}
            <a
              href={`#${ankerKennung(block.heading)}`}
              data-zu={index < 6 ? index + 1 : undefined}
              className="sm24-lesen-eintrag flex min-h-touch w-full items-baseline py-3 text-small font-semibold text-foreground transition-colors duration-quick hover:text-accent"
            >
              {normenZusammen(block.heading)}
            </a>
          </li>
        ))}
      </ol>
    </div>
  );

  return (
    <>
      <JsonLd data={articleSchema({ ...guide, bilder: artikelBilder }, crumbs)} />

      <PageHeader
        eyebrow={area?.label ?? 'Ratgeber'}
        title={anzeigeTitel}
        lead={guide.excerpt}
        crumbs={crumbs}
        /* Kopfbild: das Foto der Bildstelle; ohne Foto zeigt der Rahmen seinen ruhigen Platzhalter. */
        bild={{ foto: fotoDerStelle(guide.image), bildId: ratgeberBild(guide.slug), ratio: '16/9' }}
      />

      {/* Raster: Text 8 Spalten, Seitenleiste 4. Der gemeinsame Vorfahr trägt den Lesefortschritt (B-24). */}
      <div className="sm24-lesen shell grid gap-10 py-10 md:py-14 lg:grid-cols-12 lg:gap-gutter">
        {/* Telefon und Tablet: Inhaltsverzeichnis vor dem Text */}
        <nav aria-label="Inhalt" className="lg:hidden">
          {inhalt(false)}
        </nav>

        <article className="min-w-0 max-w-[797px] lg:col-span-8">
          {/* Die Lesezeitleiste (B-24) misst Text und nächsten Schritt, nicht den Kaufblock darunter (A-118). */}
          <div className="sm24-lesen-artikel">
            <div className="prose-sm24">
              {abschnitte.map((block, index) => {
                const zu = index < 6 ? index + 1 : undefined;
                return (
                  <section key={block.heading} className="flow-root" data-abschnitt={zu}>
                    {/* Trenner zwischen zwei Abschnitten: die Profillinie (B-02), gleicher Abstand oben und unten. Sie gehört zum Abschnitt, damit die Lesezeitleiste (B-24) lückenlos läuft. */}
                    {index > 0 && <Profillinie text={block.heading} className="my-12 text-accent" />}
                    {/* Lesebeginn: die Maßleiste (A-194) steht nur über der ersten Überschrift; danach trennt die Profillinie. */}
                    {index === 0 && <Massleiste className="mb-4" />}
                    <h2 id={ankerKennung(block.heading)} className="text-title font-bold text-foreground">
                      {normenZusammen(block.heading)}
                    </h2>
                    <p>{normenZusammen(block.text)}</p>
                    {motive
                      .filter((_, i) => motivStelle(i) === index)
                      .map((motiv) => (
                        <Motivbild key={motiv.id} motiv={motiv} className="mt-8" />
                      ))}
                  </section>
                );
              })}
            </div>

            <div>
              <Profillinie text="Ihr nächster Schritt" className="my-12 text-accent" />
              <p className="text-caption font-semibold text-foreground-muted">Ihr nächster Schritt</p>
              <ButtonLink
                href={guide.nextStep.href}
                className="mt-4 w-full justify-between text-left sm:w-auto"
                pfeil
              >
                {guide.nextStep.label}
              </ButtonLink>
            </div>
          </div>

          {/* Direkt bestellen (Plan „Direkt kaufen“ 12/2026): nur bei Ratgebern mit Kaufbezug und bestellbarem Weg */}
          {kauf && kaufDaten && (
            <ZylinderKaufAbschnitt daten={kaufDaten} als="block" id="kaufen" wege={kauf.wege} lead={kauf.lead} ziehschutz={kauf.ziehschutz} />
          )}
        </article>

        <aside className="lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <div className="space-y-8">
            <nav aria-label="Inhalt" className="hidden lg:block">
              {inhalt(true)}
            </nav>

            {weiterlesen.length > 0 && (
              <div>
                <p className="text-caption font-semibold text-foreground-muted">Weiterlesen</p>
                <ul className="mt-3 border-t border-border">
                  {weiterlesen.map((eintrag) => (
                    <li key={eintrag.href} className="border-b border-border">
                      <Link
                        href={eintrag.href}
                        className="group flex min-h-touch items-center justify-between gap-3 py-3 text-small font-semibold text-foreground transition-colors duration-quick hover:text-accent"
                      >
                        {eintrag.label}
                        <GlyphPfeilRechts
                          size={16}
                          className="shrink-0 text-foreground-muted transition duration-quick ease-standard zeiger:group-hover:translate-x-1 group-hover:text-accent group-focus-visible:text-accent"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Normen und Begriffe, die der Beitrag nennt, im Wortlaut des Informationsportals (M6-T09) */}
      <LeistungsWissen wissen={ratgeberWissen(guide.slug)} tone="muted" />
    </>
  );
}
