import type { Metadata } from 'next';

import { artikelAnfragePfad, istIndexierbar, sortiereArtikel } from '@/lib/artikel';
import { artikelDerKategorie, artikelUnterkategorien, ersteArtikelKategorie, istBestellbar } from '@/lib/data/shop';
import { getCollection, getKategorien, getPageContent, getSettings } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { PROCESS_LABELS } from '@/lib/navigation';
import type { NavLink } from '@/lib/navigation';
import { ButtonLink } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { KontaktKarte } from '@/components/shop/kontakt-karte';

import { ArtikelLeer, BeispielHinweis, UnterkategorienListe, WeiterLinks, zuListenArtikel } from './artikel-ansicht';
import { ZylinderKaufAbschnitt, ladeKaufdaten } from '@/components/shop/zylinder-kauf-abschnitt';
import { ArtikelListe, type ListenArtikel } from './artikel-liste';

const ROUTE = 'artikel';
const TITEL = 'Artikel';
const LEAD = 'Artikel rund um Schlüssel, Schloss und Tür zum direkten Bestellen.';
/**
 * Ohne bestellbaren Artikel verspricht der Kopf keine Bestellung (R4, R9): gar keine Artikel, nur
 * Beispiele oder nur Artikel „auf Anfrage“ oder „nicht lieferbar“ (FA-INHALT-03I, L-17).
 */
const LEAD_OHNE_ARTIKEL = 'Artikel rund um Schlüssel, Schloss und Tür. Zurzeit fragen Sie Artikel bei uns an.';
const BESCHREIBUNG =
  'Standardartikel rund um Schlüssel, Schloss und Tür direkt bestellen: Eigenschaften, '
  + 'Lieferumfang und Staffelpreise auf einen Blick.';
/** Suchbeschreibung ohne bestellbaren Artikel: wie der Kopf, ohne Bestellung und Staffelpreise (R4, R8). */
const BESCHREIBUNG_ANFRAGE =
  'Artikel rund um Schlüssel, Schloss und Tür. Zurzeit fragen Sie Artikel bei uns an. '
  + 'Wir beraten Sie und sagen Ihnen, was zu Ihrem Schloss passt.';

/** Interne Verlinkung am Seitenende — feste Ziele plus gepflegte Ziele aus der Datenschicht. */
const BASE_LINKS: NavLink[] = [
  {
    href: '/schluessel-nach-code',
    label: 'Schlüssel nach Code',
    description: 'Nachschlüssel nach dem Code, ohne dass Sie das Original einschicken.',
  },
  {
    href: '/gleichschliessende-zylinder',
    label: 'Mehrere Türen mit einem Schlüssel',
    description: 'Gleichschließende Zylinder selbst zusammenstellen. Ein Schlüssel öffnet alle diese Türen.',
  },
  {
    href: '/rechtliches/versand-und-zahlung',
    label: 'Zahlung und Versand',
    description: 'Welche Versandarten und Zahlungswege es gibt.',
  },
  {
    href: '/shop',
    label: 'Alle Shop-Kategorien',
    description: 'Was Sie bei uns direkt bestellen oder anfragen können.',
  },
];

/**
 * Artikel dieser Liste (FA-10-10): die erste sichtbare Hauptkategorie mit der Art „artikel“ („Schließtechnik
 * und Zubehör“) samt Unterkategorien, dazu Artikel ohne Kategorie. Fahrzeugteile stehen in ihrer eigenen
 * Liste. Dieselbe Regel zählt im Shop (`anzahlJeKategorie`).
 */
async function ladeArtikel() {
  const [page, alle, kategorien] = await Promise.all([
    getPageContent(ROUTE),
    getCollection('standardArticles'),
    getKategorien(),
  ]);
  const erste = ersteArtikelKategorie(kategorien);
  const artikel = artikelDerKategorie(kategorien, alle, erste?.id ?? '', true);
  const unter = erste ? artikelUnterkategorien(kategorien, erste.id, alle) : [];
  return { page, artikel, erste, unter };
}

export async function generateMetadata(): Promise<Metadata> {
  const { page, artikel: alle } = await ladeArtikel();
  // Nur mit mindestens einem echten (indexierbaren) Artikel in Suchmaschinen — Beispielartikel
  // allein ergeben keine eigene Seite (Erg. Leitfaden §4, MENSCHEN M-25). Wie in der Sitemap.
  const indexierbar = !page?.seo.noindex && alle.some(istIndexierbar);
  const direktkauf = alle.some(istBestellbar);
  return {
    title: page?.seo.title || TITEL,
    description: direktkauf ? page?.seo.description || BESCHREIBUNG : BESCHREIBUNG_ANFRAGE,
    ...seoAdresse(page?.seo, { canonical: `/${ROUTE}` }),
    ...(indexierbar ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function ArtikelPage() {
  const [{ page, artikel: alle, erste, unter }, settings] = await Promise.all([ladeArtikel(), getSettings()]);

  // Beispielartikel kennt die Datenschicht hier nicht (A-046); ohne echte Artikel bleibt der Leerzustand.
  const articles = sortiereArtikel(alle);
  const beispiele = articles.filter((a) => a.example).length;
  // Direktkauf in Kopfzeile, Unterzeile und Abschnitt nur mit mindestens einem bestellbaren Artikel (kein Beispiel, lieferbar).
  const direktkauf = articles.some(istBestellbar);

  // Nur die Felder, die die Karten brauchen, gehen an den Browser.
  const liste: ListenArtikel[] = articles.map(zuListenArtikel);
  // Leerzustand ohne Sackgasse: sofort bestellbare Zylinder (Plan „Direkt kaufen“ 12/2026).
  const kaufDaten = articles.length === 0 ? await ladeKaufdaten() : null;
  const anfragePfad = artikelAnfragePfad(erste?.name ?? 'Schließtechnik und Zubehör');

  const extraLinks: NavLink[] = (page?.seo.internalLinks ?? []).filter(
    (link) => link.href !== `/${ROUTE}` && !BASE_LINKS.some((base) => base.href === link.href),
  );
  const links = [...BASE_LINKS, ...extraLinks];
  // Die Seite zeigt die erste Artikel-Kategorie: ihr Name auch hier, wie auf Artikel- und Unterkategorie-Seiten.
  const name = erste?.name || TITEL;
  const titel = page?.headline || name;
  const crumbs = [{ href: '/shop', label: 'Shop' }, { href: `/${ROUTE}`, label: name }];

  const beispielHinweis = beispiele > 0 ? <BeispielHinweis beispiele={beispiele} gesamt={articles.length} /> : null;

  return (
    <>
      <JsonLd
        data={pageGraphSchema({
          path: `/${ROUTE}`,
          name: titel,
          description: direktkauf ? page?.seo.description || BESCHREIBUNG : BESCHREIBUNG_ANFRAGE,
          crumbs,
        })}
      />

      <PageHeader
        eyebrow={direktkauf ? PROCESS_LABELS.direktkauf.label : 'Auf Anfrage'}
        title={titel}
        lead={direktkauf ? page?.subline || LEAD : LEAD_OHNE_ARTIKEL}
        crumbs={crumbs}
        funktion={<KontaktKarte settings={settings} />}
      />

      <Section tight breite="shop" labelledBy="artikel-titel">
        {articles.length > 0 ? (
          <>
            <SectionHeading
              id="artikel-titel"
              title="Artikel auswählen"
              lead={
                direktkauf
                  ? page?.intro
                    || 'Öffnen Sie einen Artikel. Dort finden Sie Eigenschaften, Lieferumfang und '
                      + 'Staffelpreise und wählen die Stückzahl.'
                  : 'Öffnen Sie einen Artikel. Dort finden Sie Eigenschaften und Lieferumfang.'
              }
            />
            {/* Ohne bestellbaren Artikel sagt der Kopf „fragen Sie an“: der Weg dorthin steht hier (keine Sackgasse). */}
            {!direktkauf && (
              <div className="mb-6">
                <ButtonLink href={anfragePfad} variant="outline">
                  Individuelle Anfrage
                </ButtonLink>
              </div>
            )}
            <UnterkategorienListe eintraege={unter} />
            <PreisHinweis alle className="mt-8" />
            <ArtikelListe articles={liste} hinweis={beispielHinweis} className="mt-6" />
          </>
        ) : (
          <>
            <ArtikelLeer anfrage={anfragePfad} titelId="artikel-titel" />
            {/* Keine Sackgasse (Plan „Direkt kaufen“ 12/2026): Zylinder aus demselben Themenfeld sind sofort bestellbar.
                Fällt mit echten Artikeln von selbst weg (R4). */}
            {kaufDaten && (
            <ZylinderKaufAbschnitt
              daten={kaufDaten}
              als="block"
              id="sofort"
              titel="Sofort bestellbar"
              wege={['bks-einzel', 'bks-sperr', 'gz']}
              lead="Zylinder nach Maß bestellen Sie direkt: Bauform und Maße wählen, dann in den Warenkorb."
              className="max-w-[797px]"
            />
            )}
          </>
        )}
      </Section>

      <Section tone="muted" tight labelledBy="weiter-titel">
        <SectionHeading
          id="weiter-titel"
          title="Passende Bereiche und Hinweise"
          lead="Hier geht es weiter zu Schlüssel nach Code, zu gleichschließenden Zylindern und zu Zahlung und Versand."
        />
        <WeiterLinks links={links} />
      </Section>
    </>
  );
}
