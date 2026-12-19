import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { getServicePage, getServicePages, getSettings } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { leistungsWissen } from '@/lib/leistungen/wissen';
import { PROCESS_LABELS } from '@/lib/navigation';
import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { LeistungsWissen, zeigtWissen } from '@/components/leistung/leistungs-wissen';
import { ButtonLink } from '@/components/ui/button';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { SeitenMotiv } from '@/components/ui/motivbild';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading, wechselndeFlaechen } from '@/components/layout/section';
import { KategorieArtikelAbschnitt, ladeKategorieArtikel } from '@/components/shop/kategorie-artikel-abschnitt';
import { ZylinderKaufAbschnitt, kaufkarten, ladeKaufdaten, type Zylinderkaufweg } from '@/components/shop/zylinder-kauf-abschnitt';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { GlyphHaken } from '@/components/visual/glyphen/haken';
import { GlyphInfo } from '@/components/visual/glyphen/info';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';

import { HINWEIS_TON_UND_AUFZEICHNUNG } from '../rechtshinweis-ton';

const AREA = 'sicherheitstechnik';
const AREA_LABEL = 'Sicherheitstechnik';

/**
 * Kaufwege je Leistung (Plan „Direkt kaufen“ 12/2026): Zylinder, die direkt in den Warenkorb gehen, auf den
 * Seiten, die genau diese Bauteile beschreiben. Die Zuordnung steht im Code, weil die Leistungsseiten live aus
 * dem Backend kommen. Seiten ohne Eintrag bleiben ohne Kaufkarte (R3).
 */
const KAUFWEGE: Partial<Record<string, readonly Zylinderkaufweg[]>> = {
  // Kein BKS PZ 88: Er kommt ohne Sicherungskarte und wird nicht als Sicherheitszylinder beworben (R4).
  'mechanischer-schutz': ['gz'],
  aussenhautsicherung: ['gz'],
};

/** Shop-Kategorie je Leistung: Ihre veröffentlichten Artikel erscheinen auf der Seite, sobald es welche gibt (R4). */
const ARTIKEL_KATEGORIE: Partial<Record<string, string>> = {
  'mechanischer-schutz': 'sicherheitsbeschlaege',
  aussenhautsicherung: 'sicherheitsbeschlaege',
};

/** Bereiche, bei denen der rechtliche Hinweis unmittelbar zur Leistung gehört. */
const LEGAL_RELEVANT = [
  'videoueberwachung',
  'alarmtechnik',
  'smarte-funktionen',
  'panik-und-alarmtaster',
  'kombinierte-konzepte',
];

/** Kopfbild je Leistung (Bildregister). */
const KOPFBILD: Record<string, string> = {
  videoueberwachung: 'L40',
  alarmtechnik: 'L41',
  aussenhautsicherung: 'L42',
  'mechanischer-schutz': 'L43',
  'smarte-funktionen': 'L44',
  'panik-und-alarmtaster': 'L45',
  'kombinierte-konzepte': 'L46',
};

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const pages = await getServicePages(AREA);
  return pages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const { slug } = await props.params;
  const page = await getServicePage(AREA, slug);

  if (!page) {
    return { title: 'Leistung nicht gefunden' };
  }

  return {
    title: page.seo.title,
    description: page.seo.description,
    ...seoAdresse(page.seo, { canonical: `/${AREA}/${page.slug}` }),
    // Ohne eigene Angabe den Schlüssel weglassen, damit das Layout (Vorschau: noindex) gilt.
    ...(page.seo.noindex ? { robots: { index: false, follow: false } } : {}),
  };
}

export default async function SecurityDetailPage(props: PageProps) {
  const { slug } = await props.params;
  const [page, all, settings] = await Promise.all([getServicePage(AREA, slug), getServicePages(AREA), getSettings()]);

  if (!page) notFound();

  const kaufwege = KAUFWEGE[page.slug];
  const artikelKategorie = ARTIKEL_KATEGORIE[page.slug];
  const [kaufDaten, artikelTreffer] = await Promise.all([
    kaufwege ? ladeKaufdaten() : null,
    artikelKategorie ? ladeKategorieArtikel(artikelKategorie) : null,
  ]);

  const process = PROCESS_LABELS[page.process];
  const others = all.filter((item) => item.slug !== page.slug).slice(0, 4);
  const showLegal = LEGAL_RELEVANT.includes(page.slug);
  const crumbs = [
    { href: `/${AREA}`, label: AREA_LABEL },
    { href: `/${AREA}/${page.slug}`, label: page.title },
  ];

  // Interne Links aus der Datenschicht, ergänzt um die Bereichsübersicht — ohne Dopplung.
  const rawLinks = [
    ...page.seo.internalLinks,
    { href: `/${AREA}`, label: `Übersicht ${AREA_LABEL}` },
    { href: '/tuer-und-schliesstechnik', label: 'Mechanischer Grundschutz an der Tür' },
  ];

  const seen = new Set<string>();
  const links = rawLinks.filter((link) => {
    if (seen.has(link.href)) return false;
    seen.add(link.href);
    return true;
  });

  // Flächen wechseln: Umfang weiß, danach abwechselnd in der Folge, in der die Abschnitte wirklich erscheinen
  // (Kaufen, Artikel, Normen und Begriffe, Recht, Weitere, Passende Seiten; A-118, A-145).
  const zeigtKauf = !!(kaufwege && kaufDaten?.zeigen && kaufkarten(kaufwege, kaufDaten).length > 0);
  const wissen = leistungsWissen(page.slug);
  const [toneKauf, toneArtikel, toneWissen, toneRecht, toneWeitere, toneLinks] = wechselndeFlaechen([
    zeigtKauf,
    !!artikelTreffer,
    zeigtWissen(wissen),
    showLegal,
    others.length > 0,
    true,
  ]);
  const foto = page.image.bild?.url ? page.image.bild : undefined;

  return (
    <>
      <JsonLd
        data={pageGraphSchema({
          path: `/${AREA}/${page.slug}`,
          name: page.title,
          service: { name: page.title, description: page.summary },
          // Strukturdaten beschreiben, was sichtbar auf der Seite steht (R8): den Kurztext im Kopf.
          description: page.summary,
          crumbs,
        })}
      />

      <PageHeader
        eyebrow={AREA_LABEL}
        title={page.title}
        lead={page.summary}
        crumbs={crumbs}
        bild={{ bildId: KOPFBILD[page.slug], foto, ratio: '4/3' }}
        actions={
          <ButtonLink href={page.ctaHref} size="lg" pfeil className="w-full sm:w-auto">
            {page.ctaLabel}
          </ButtonLink>
        }
      />

      {/* Leistungsumfang */}
      <Section tight labelledBy="umfang-titel">
        <div className="max-w-[797px]">
          <SectionHeading id="umfang-titel" title="Das gehört dazu" />

          <ul className="mt-6 space-y-3">
            {page.bullets.map((bullet) => (
              <li key={bullet} className="flex gap-3">
                <GlyphHaken size={18} aria-hidden="true" className="mt-1 shrink-0 text-accent" />
                <span className="text-body leading-relaxed text-foreground-muted">{bullet}</span>
              </li>
            ))}
          </ul>

          {/* Motivbild der Leistung (A-186), am Telefon unter der Liste */}
          <SeitenMotiv seite={`/${AREA}/${page.slug}`} className="mt-8" />

          {/* Ablauf als Kasten: Schrittname, Erklärung und ein Textlink zur Anfrage */}
          <div className="mt-8 rounded-karte border border-border bg-surface-muted p-5">
            <p className="text-caption font-semibold text-foreground-muted">So läuft es ab</p>
            <p className="mt-2 text-body font-semibold text-foreground">{process.label}</p>
            <p className="mt-1 text-small leading-relaxed text-foreground-muted">{process.hint}</p>
            <div className="mt-5">
              <PfeilLink href={page.ctaHref} variante="sektion">
                {page.ctaLabel}
              </PfeilLink>
            </div>
          </div>
        </div>
      </Section>

      {/* Direkt bestellen (Plan „Direkt kaufen“ 12/2026): passende Zylinder mit Ab-Preis, nur mit bestellbarem Weg */}
      {kaufwege && kaufDaten && (
        <ZylinderKaufAbschnitt
          daten={kaufDaten}
          id="kaufen"
          wege={kaufwege}
          lead="Neue Zylinder nach Maß kommen mit neuen Schlüsseln. Sie wählen Bauform und Maße und legen die Zylinder direkt in den Warenkorb."
          ziehschutz
          tone={toneKauf}
        />
      )}

      {/* Artikel der passenden Shop-Kategorie, sobald veröffentlichte da sind */}
      <KategorieArtikelAbschnitt id="artikel" treffer={artikelTreffer} tone={toneArtikel} />

      {/* Normen und Fachbegriffe zur Leistung, nur wo die Zuordnung eindeutig ist (M2-T05) */}
      <LeistungsWissen wissen={wissen} tone={toneWissen} />

      {/* Recht und Verantwortung, wenn die Leistung es berührt: Kasten mit Haarlinien */}
      {showLegal && (
        <Section tone={toneRecht} tight labelledBy="recht-titel">
          <div role="note" className="flex gap-4 rounded-karte border border-border bg-surface p-5 sm:p-6">
            <GlyphInfo size={22} className="mt-1 shrink-0 text-accent" />
            <div className="min-w-0">
              <h2 id="recht-titel" className="text-title-sm font-semibold text-foreground">
                Recht und Verantwortung
              </h2>
              <p className="mt-3 max-w-measure text-small leading-relaxed text-foreground-muted">
                Für die rechtmäßige Nutzung von Video-, Audio- und Protokollfunktionen ist die
                Betreiberin oder der Betreiber der Anlage verantwortlich. Kameras dürfen öffentliche
                Flächen und Nachbargrundstücke nicht erfassen. Verdeckte Audioüberwachung bieten wir
                nicht als Standardprodukt an; Gegensprech- und Alarmfunktionen richten wir nur für
                zulässige Einsatzzwecke ein. Wir beraten technisch und leisten keine Rechtsberatung.
              </p>
              <p className="mt-3 max-w-measure text-small leading-relaxed text-foreground-muted">
                {HINWEIS_TON_UND_AUFZEICHNUNG}
              </p>
              <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
                <Link
                  href={`/${AREA}#recht-und-verantwortung`}
                  className="inline-flex min-h-touch items-center font-semibold text-accent hover:underline"
                >
                  Alle Punkte im Überblick
                </Link>
                <Link
                  href="/rechtliches/datenschutz"
                  className="inline-flex min-h-touch items-center font-semibold text-accent hover:underline"
                >
                  Hinweise zum Datenschutz
                </Link>
              </p>
            </div>
          </div>
        </Section>
      )}

      {/* Weitere Leistungen des Bereichs: Haarlinienliste, ganze Zeile ist der Link */}
      {others.length > 0 && (
        <Section tone={toneWeitere} tight labelledBy="weitere-titel">
          <SectionHeading id="weitere-titel" title={`Weitere Bereiche der ${AREA_LABEL}`} />

          <ul className="mt-8 border-t border-border">
            {others.map((item) => (
              <li key={item.id} className="border-b border-border">
                <Link
                  href={`/${AREA}/${item.slug}`}
                  className="group flex min-h-touch flex-col gap-3 py-6 transition-colors duration-quick hover:text-accent sm:flex-row sm:items-start sm:justify-between sm:gap-8"
                >
                  <span className="min-w-0">
                    <span className="block text-title-sm font-semibold text-foreground group-hover:text-accent">
                      {item.title}
                    </span>
                    <span className="mt-2 block max-w-measure text-small leading-relaxed text-foreground-muted">
                      {item.summary}
                    </span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-small font-semibold text-accent">
                    Ansehen
                    <GlyphPfeilRechts
                      size={16}
                      className="transition-transform duration-quick group-hover:translate-x-1"
                    />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {/* Interne Verlinkung */}
      <Section tone={toneLinks} tight labelledBy="passend-titel">
        <SectionHeading id="passend-titel" title="Passende Seiten" />
        <ul className="mt-6 flex flex-wrap gap-3">
          {links.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="inline-flex min-h-touch items-center gap-2 rounded-knopf border border-border bg-surface px-4 text-small font-semibold text-foreground transition-colors duration-quick ease-standard hover:border-accent hover:text-accent"
              >
                {link.label}
                <GlyphPfeilRechts size={16} />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <AbschlussBand settings={settings} anfrage={{ href: page.ctaHref, label: page.ctaLabel }} />
    </>
  );
}
