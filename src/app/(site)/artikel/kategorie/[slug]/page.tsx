import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';

import { artikelAnfragePfad, artikelKategorieBeschreibung, artikelKategorieTitel, istIndexierbar, sortiereArtikel } from '@/lib/artikel';
import { getCollection, getKategorien, getSettings } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { HINWEIS_PRODUKTE_FOLGEN } from '@/lib/data/defaults/kategorien';
import {
  ARTIKEL_PFAD,
  artikelDerKategorie,
  artikelListePfad,
  artikelListenKategorien,
  artikelUnterkategorien,
  ersteArtikelKategorie,
  istBestellbar,
  kategorieAufloesen,
  kategorieKette,
} from '@/lib/data/shop';
import { PROCESS_LABELS } from '@/lib/navigation';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { KontaktKarte } from '@/components/shop/kontakt-karte';
import { ButtonLink } from '@/components/ui/button';

import { ArtikelLeer, BeispielHinweis, UnterkategorienListe, WeiterLinks, zuListenArtikel } from '../../artikel-ansicht';
import { ZylinderKaufAbschnitt, ladeKaufdaten, type Zylinderkaufweg } from '@/components/shop/zylinder-kauf-abschnitt';
import { ArtikelListe } from '../../artikel-liste';


/**
 * Leere Kategorien mit einem passenden, sofort bestellbaren Zylinder (Plan „Direkt kaufen“ 12/2026). Panikschlösser,
 * Türgarnituren und Zutritt bekommen keinen Ersatz: Dazu passt kein bestellbarer Artikel (R4; BKS PZ 88 hat keine
 * Freilauf-Variante).
 */
const ERSATZ_KAUFWEGE: Partial<Record<string, { wege: readonly Zylinderkaufweg[]; lead: string; ziehschutz?: boolean }>> = {
  'schliesstechnik-und-zubehoer': {
    wege: ['bks-einzel', 'bks-sperr', 'gz'],
    lead: 'Zylinder nach Maß bestellen Sie direkt: Bauform und Maße wählen, dann in den Warenkorb.',
  },
  sicherheitsbeschlaege: {
    wege: ['gz'],
    lead: 'Den passenden Zylinder zum Beschlag stellen Sie im Konfigurator zusammen.',
    ziehschutz: true,
  },
};

interface ArtikelKategorieProps {
  /** In Next.js 16 sind Routenparameter ein Promise. */
  params: Promise<{ slug: string }>;
}

/**
 * Artikelliste je Kategorie (FA-10-10, FA-10-11): jede weitere sichtbare Hauptkategorie mit der Art
 * „artikel“ und jede Unterkategorie einer Artikel-Kategorie. Die erste Artikel-Kategorie hat ihre Liste
 * unter `/artikel`. Vorab erzeugt werden nur Kategorien mit Artikeln.
 */
export async function generateStaticParams() {
  const [kategorien, artikel] = await Promise.all([getKategorien(), getCollection('standardArticles')]);
  return artikelListenKategorien(kategorien)
    .filter((k) => artikelDerKategorie(kategorien, artikel, k.id, false).length > 0)
    .map((k) => ({ slug: k.slug }));
}

/** Neue oder umbenannte Kategorien aus dem Backend erscheinen ohne neuen Build; Unbekanntes führt auf die 404-Seite. */
export const dynamicParams = true;

async function laden(slug: string) {
  const [kategorien, alle] = await Promise.all([getKategorien(), getCollection('standardArticles')]);
  const erste = ersteArtikelKategorie(kategorien);
  const treffer = kategorieAufloesen(kategorien, slug);
  const gefunden = treffer?.kategorie ?? treffer?.weiterleitung;
  if (!gefunden) return null;
  // Die erste Artikel-Kategorie hat ihre Liste unter /artikel; keine zweite Adresse für dieselbe Liste.
  if (gefunden.id === erste?.id) permanentRedirect(ARTIKEL_PFAD);
  if (!artikelListenKategorien(kategorien).some((k) => k.id === gefunden.id)) return null;
  if (treffer?.weiterleitung) permanentRedirect(artikelListePfad(gefunden, erste?.id));
  const kategorie = gefunden;
  const artikel = sortiereArtikel(artikelDerKategorie(kategorien, alle, kategorie.id, false));
  const unter = artikelUnterkategorien(kategorien, kategorie.id, alle);
  const kette = kategorieKette(kategorien, kategorie.id);
  // Zahl der Artikel der übergeordneten Liste, aus denselben Daten und mit derselben Regel wie dort (E2-07).
  const eltern = kette.length > 1 ? kette[kette.length - 2] : undefined;
  const elternAnzahl = eltern
    ? artikelDerKategorie(kategorien, alle, eltern.id, eltern.id === erste?.id).length
    : undefined;
  return { kategorie, artikel, unter, kette, ersteId: erste?.id, elternAnzahl };
}

export async function generateMetadata(props: ArtikelKategorieProps): Promise<Metadata> {
  const { slug } = await props.params;
  const geladen = await laden(slug);
  if (!geladen) return { title: 'Kategorie nicht gefunden', robots: { index: false, follow: true } };
  const { kategorie, artikel, ersteId } = geladen;
  // Ohne indexierbaren Artikel (leer, nur Beispiele oder ausgeschlossen) nicht in Suchmaschinen (R2, R3).
  const indexierbar = artikel.some(istIndexierbar) && !kategorie.seo?.noindex;
  return {
    title: kategorie.seo?.title || artikelKategorieTitel(kategorie.name),
    description: kategorie.seo?.description || artikelKategorieBeschreibung(kategorie.name, artikel.some(istBestellbar)),
    ...seoAdresse(kategorie.seo, { canonical: artikelListePfad(kategorie, ersteId) }),
    ...(indexierbar ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function ArtikelKategorieSeite(props: ArtikelKategorieProps) {
  const { slug } = await props.params;
  const [geladen, settings] = await Promise.all([laden(slug), getSettings()]);
  if (!geladen) notFound();
  const { kategorie, artikel, unter, kette, ersteId, elternAnzahl } = geladen;

  const pfad = artikelListePfad(kategorie, ersteId);
  const crumbs = [
    { href: '/shop', label: 'Shop' },
    ...kette.map((glied) => ({ href: artikelListePfad(glied, ersteId), label: glied.name })),
  ];
  const direktkauf = artikel.some(istBestellbar);
  const beispiele = artikel.filter((a) => a.example).length;
  const ersatz = artikel.length === 0 ? ERSATZ_KAUFWEGE[kategorie.id] : undefined;
  const kaufDaten = ersatz ? await ladeKaufdaten() : null;
  const anfrage = artikelAnfragePfad(kategorie.name);
  const beschreibung = kategorie.seo?.description || artikelKategorieBeschreibung(kategorie.name, direktkauf);
  // Übergeordnete Liste für den Rückweg, wenn es eine gibt; sonst die Übersicht des Shops.
  const eltern = kette.length > 1 ? kette[kette.length - 2] : undefined;
  const weiter = [
    ...(eltern ? [{ href: artikelListePfad(eltern, ersteId), label: `Zurück zu ${eltern.name}`, anzahl: elternAnzahl }] : []),
    { href: '/shop', label: 'Alle Shop-Kategorien' },
  ];

  return (
    <>
      <JsonLd data={pageGraphSchema({ path: pfad, name: kategorie.name, description: beschreibung, crumbs })} />

      <PageHeader
        eyebrow={direktkauf ? PROCESS_LABELS.direktkauf.label : 'Auf Anfrage'}
        title={kategorie.name}
        lead={kategorie.beschreibung}
        crumbs={crumbs}
        funktion={<KontaktKarte settings={settings} />}
      />

      <Section tight breite="shop" labelledBy="artikel-titel">
        {artikel.length > 0 ? (
          <>
            <SectionHeading
              id="artikel-titel"
              title="Artikel auswählen"
              lead={
                direktkauf
                  ? 'Öffnen Sie einen Artikel. Dort finden Sie Eigenschaften, Lieferumfang und Staffelpreise und wählen die Stückzahl.'
                  : 'Öffnen Sie einen Artikel. Dort finden Sie Eigenschaften und Lieferumfang.'
              }
            />
            {!direktkauf && (
              <div className="mb-6">
                <ButtonLink href={anfrage} variant="outline">
                  Individuelle Anfrage
                </ButtonLink>
              </div>
            )}
            <UnterkategorienListe eintraege={unter} />
            <PreisHinweis alle className="mt-8" />
            <ArtikelListe
              articles={artikel.map(zuListenArtikel)}
              hinweis={beispiele > 0 ? <BeispielHinweis beispiele={beispiele} gesamt={artikel.length} /> : null}
              className="mt-6"
            />
          </>
        ) : (
          /* Noch keine Artikel: der Hinweis der Kategorie als Satz über dem Leerzustand (Dokument 10, Abschnitt 4.3). */
          <>
            <p role="note" className="mb-6 max-w-[797px] text-lead text-foreground">
              {kategorie.hinweis?.trim() || HINWEIS_PRODUKTE_FOLGEN}
            </p>
            <ArtikelLeer anfrage={anfrage} titelId="artikel-titel" />
            {ersatz && kaufDaten && (
              <ZylinderKaufAbschnitt
                daten={kaufDaten}
                als="block"
                id="sofort"
                titel="Sofort bestellbar"
                wege={ersatz.wege}
                lead={ersatz.lead}
                ziehschutz={ersatz.ziehschutz}
                className="max-w-[797px]"
              />
            )}
          </>
        )}
      </Section>

      <Section tone="muted" tight labelledBy="weiter-titel">
        <SectionHeading id="weiter-titel" title="Weiter im Shop" />
        <WeiterLinks links={weiter} />
      </Section>
    </>
  );
}
