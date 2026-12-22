import type { Metadata } from 'next';

import { artikelAnfragePfad, istIndexierbar, sortiereArtikel } from '@/lib/artikel';
import { artikelDerKategorie, artikelUnterkategorien, ersteArtikelKategorie, istBestellbar } from '@/lib/data/shop';
import { getCollection, getKategorien, getPageContent, getSettings } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { PROCESS_LABELS } from '@/lib/navigation';
import type { NavLink } from '@/lib/navigation';
import type { StandardArticle } from '@/lib/types';
import { ButtonLink } from '@/components/ui/button';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { KontaktKarte } from '@/components/shop/kontakt-karte';

import { ArtikelLeer, BeispielHinweis, UnterkategorienListe, WeiterLinks, istGemischt, listenSatz, zuListenArtikel } from './artikel-ansicht';
import { ZylinderKaufAbschnitt, ladeKategorieKauf } from '@/components/shop/zylinder-kauf-abschnitt';
import { HINWEIS_ZYLINDER } from '../shop/kategorie-weg';
import { ArtikelListe, type ListenArtikel } from './artikel-liste';

const ROUTE = 'artikel';
const TITEL = 'Artikel';
const LEAD = 'Artikel rund um Schlüssel, Schloss und Tür zum direkten Bestellen.';
/** Bestellbare Artikel neben Artikeln auf Anfrage (REQ-48): Kopf und Suchbeschreibung nennen beide Wege (R1, R9). */
const LEAD_GEMISCHT =
  'Artikel rund um Schlüssel, Schloss und Tür. Artikel mit Preis bestellen Sie direkt, alle anderen fragen Sie bei uns an.';
/**
 * Ohne bestellbaren Artikel verspricht der Kopf keine Bestellung (R4, R9): gar keine Artikel, nur
 * Beispiele oder nur Artikel „auf Anfrage“ oder „nicht lieferbar“ (FA-INHALT-03I, L-17).
 */
const LEAD_OHNE_ARTIKEL = 'Artikel rund um Schlüssel, Schloss und Tür. Zurzeit fragen Sie Artikel bei uns an.';
/**
 * Ohne bestellbaren Artikel, aber mit sofort bestellbaren Zylindern (A-120): Der Kopf sagt, was direkt geht und was
 * eine Anfrage bleibt. Kein Versprechen über die Zylinder hinaus (R4).
 */
const LEAD_ZYLINDER = `Artikel rund um Schlüssel, Schloss und Tür. ${HINWEIS_ZYLINDER}`;
/** Einleitung der Zylinderkarten; Bauform und Maße wählt der Kunde im Konfigurator. */
const BESCHREIBUNG =
  'Standardartikel rund um Schlüssel, Schloss und Tür direkt bestellen: Eigenschaften, '
  + 'Lieferumfang und Staffelpreise auf einen Blick.';
/** Suchbeschreibung ohne bestellbaren Artikel: wie der Kopf, ohne Bestellung und Staffelpreise (R4, R8). */
const BESCHREIBUNG_ANFRAGE =
  'Artikel rund um Schlüssel, Schloss und Tür. Zurzeit fragen Sie Artikel bei uns an. '
  + 'Wir beraten Sie und sagen Ihnen, was zu Ihrem Schloss passt.';
/** Suchbeschreibung mit sofort bestellbaren Zylindern ohne bestellbaren Artikel: wortgleich mit dem Kopf (R1), ohne Staffelpreise. */
const BESCHREIBUNG_ZYLINDER = LEAD_ZYLINDER;

/** Beschreibung für Suchmaschinen und Strukturdaten, nach demselben Maßstab wie der Kopf. */
function beschreibungFuer(artikel: StandardArticle[], zylinderKauf: boolean, gepflegt: string | undefined): string {
  if (artikel.some(istBestellbar)) return gepflegt || (istGemischt(artikel) ? LEAD_GEMISCHT : BESCHREIBUNG);
  return zylinderKauf ? BESCHREIBUNG_ZYLINDER : BESCHREIBUNG_ANFRAGE;
}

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
  const { page, artikel: alle, erste } = await ladeArtikel();
  // Dieselbe Entscheidung wie die Seite (Kopf, JSON-LD), samt ABUS Magtec (R1).
  const zylinder = await ladeKategorieKauf(erste?.id);
  // Nur mit mindestens einem echten (indexierbaren) Artikel in Suchmaschinen — Beispielartikel
  // allein ergeben keine eigene Seite (Erg. Leitfaden §4, MENSCHEN M-25). Wie in der Sitemap.
  const indexierbar = !page?.seo.noindex && alle.some(istIndexierbar);
  return {
    title: page?.seo.title || TITEL,
    description: beschreibungFuer(alle, zylinder?.zeigt ?? false, page?.seo.description),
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
  // Zylinder gehören zu Schließtechnik und Zubehör (A-120): Die bestellbaren Zylinderwege der ersten Artikel-Kategorie
  // stehen hier, mit und ohne Artikel, gebunden an ihre Kennung (Zutritt bekommt keine); ABUS Magtec ohne Freigabe nur
  // unter „Bald bestellbar“. Fällt ohne bestellbaren Weg oder bei einem Ladefehler von selbst weg (R4).
  const zylinder = await ladeKategorieKauf(erste?.id);
  const zylinderKauf = zylinder?.zeigt ?? false;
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
          description: beschreibungFuer(articles, zylinderKauf, page?.seo.description),
          crumbs,
        })}
      />

      <PageHeader
        eyebrow={direktkauf || zylinderKauf ? PROCESS_LABELS.direktkauf.label : 'Auf Anfrage'}
        title={titel}
        lead={direktkauf ? page?.subline || (istGemischt(articles) ? LEAD_GEMISCHT : LEAD) : zylinderKauf ? LEAD_ZYLINDER : LEAD_OHNE_ARTIKEL}
        crumbs={crumbs}
        funktion={<KontaktKarte settings={settings} />}
      />

      {/* Ohne Artikel stehen die sofort bestellbaren Zylinder vor dem Anfragekasten (A-120): erst, was geht. */}
      {articles.length === 0 && zylinder && (
        <ZylinderKaufAbschnitt
          daten={zylinder.daten}
          id="sofort"
          titel="Sofort bestellbar"
          wege={zylinder.kauf.wege}
          lead={zylinder.kauf.lead}
          ziehschutz={zylinder.kauf.ziehschutz}
          breite="shop"
        />
      )}

      <Section tight breite="shop" labelledBy="artikel-titel">
        {articles.length > 0 ? (
          <>
            <SectionHeading
              id="artikel-titel"
              title="Artikel auswählen"
              lead={(direktkauf && page?.intro) || listenSatz(articles)}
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
            {/* Nur wo Preise stehen (REQ-48): Eine Liste ganz auf Anfrage nennt keine. */}
            {direktkauf && <PreisHinweis alle className="mt-8" />}
            <ArtikelListe articles={liste} hinweis={beispielHinweis} className="mt-6" />
          </>
        ) : (
          // Mit bestellbaren Zylindern darüber ist die Lage nicht „keine Artikel“, sondern „Weiteres fragen Sie an“ (A-120).
          <ArtikelLeer
            anfrage={anfragePfad}
            titelId="artikel-titel"
            titel={zylinderKauf && zylinder ? zylinder.kauf.leerTitel : undefined}
          />
        )}
      </Section>

      {/* Mit Artikeln stehen die Zylinder nach der Liste, unter demselben Sprungziel (A-120). */}
      {articles.length > 0 && zylinder && (
        <ZylinderKaufAbschnitt
          daten={zylinder.daten}
          id="sofort"
          titel="Zylinder nach Maß"
          wege={zylinder.kauf.wege}
          lead={zylinder.kauf.lead}
          ziehschutz={zylinder.kauf.ziehschutz}
          breite="shop"
        />
      )}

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
