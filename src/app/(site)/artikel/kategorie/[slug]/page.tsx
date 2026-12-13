import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';

import { artikelAnfragePfad, artikelKategorieBeschreibung, artikelKategorieTitel, istIndexierbar, sortiereArtikel } from '@/lib/artikel';
import { getCollection, getKategorien, getSettings } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { hinweisOhneArtikel } from '@/app/(site)/shop/kategorie-weg';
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
import { kategorieWissen } from '@/lib/leistungen/wissen';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { LeistungsWissen } from '@/components/leistung/leistungs-wissen';
import { KontaktKarte } from '@/components/shop/kontakt-karte';
import { ButtonLink } from '@/components/ui/button';

import { ArtikelLeer, BeispielHinweis, UnterkategorienListe, WeiterLinks, zuListenArtikel } from '../../artikel-ansicht';
import { ZylinderKaufAbschnitt, ladeKategorieKauf } from '@/components/shop/zylinder-kauf-abschnitt';
import { ArtikelListe } from '../../artikel-liste';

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
  // Passende, sofort bestellbare Zylinder je Kategorie (KAUFWEGE_JE_KATEGORIE, A-120); ohne Zuordnung oder bei einem
  // Ladefehler null, die Liste der Artikel bleibt dann unberührt.
  const zylinder = await ladeKategorieKauf(kategorie.id);
  const zylinderKauf = zylinder?.zeigt ?? false;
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
          /* Noch keine Artikel: der Hinweis der Kategorie als Satz über dem Leerzustand (Dokument 10, Abschnitt 4.3).
             Stehen passende Zylinder bereit, kommen ihre Karten zuerst; der Kasten darunter nennt dann nur noch den
             Weg zur Anfrage für alles andere (A-120). */
          <>
            <p role="note" className="mb-6 max-w-[797px] text-lead text-foreground">
              {hinweisOhneArtikel(kategorie.hinweis, zylinderKauf && zylinder ? zylinder.kauf.hinweis : undefined)}
            </p>
            {zylinder && (
              <ZylinderKaufAbschnitt
                daten={zylinder.daten}
                als="block"
                id="sofort"
                titel="Sofort bestellbar"
                wege={zylinder.kauf.wege}
                lead={zylinder.kauf.lead}
                ziehschutz={zylinder.kauf.ziehschutz}
                className="mt-0 mb-10 max-w-[797px]"
              />
            )}
            <ArtikelLeer
              anfrage={anfrage}
              titelId="artikel-titel"
              titel={zylinderKauf && zylinder ? zylinder.kauf.leerTitel : undefined}
            />
          </>
        )}
      </Section>

      {/* Mit Artikeln stehen die passenden Zylinder nach der Liste (A-120): Sie gehören fachlich dazu. */}
      {artikel.length > 0 && zylinder && (
        <ZylinderKaufAbschnitt
          daten={zylinder.daten}
          id="sofort"
          titel="Passende Zylinder"
          wege={zylinder.kauf.wege}
          lead={zylinder.kauf.lead}
          ziehschutz={zylinder.kauf.ziehschutz}
          breite="shop"
        />
      )}

      {/* Normen und Fachbegriffe aus dem Informationsportal, wo sie die Kategorie genau treffen (A-164, Z-04). */}
      <LeistungsWissen wissen={kategorieWissen(kategorie.slug)} />

      <Section tone="muted" tight labelledBy="weiter-titel">
        <SectionHeading id="weiter-titel" title="Weiter im Shop" />
        <WeiterLinks links={weiter} />
      </Section>
    </>
  );
}
