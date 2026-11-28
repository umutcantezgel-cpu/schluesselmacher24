import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import {
  artikelAnfragePfad,
  artikelPfad,
  fahrzeugteilAngaben,
  fahrzeugteilHinweise,
  istIndexierbar,
  kurztext,
  produktJsonLd,
  versandartenFuer,
} from '@/lib/artikel';
import { getBauformen, getCollection, getFahrzeugkatalog, getKategorien, getSettings } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { formatCents } from '@/lib/format';
import { GpsrAngaben } from '@/components/recht/gpsr-angaben';
import { PROCESS_LABELS } from '@/lib/navigation';
import type { MediaImage, StandardArticle } from '@/lib/types';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { ImagePlaceholder } from '@/components/ui/image-placeholder';
import { PageHeader } from '@/components/layout/page-header';
import { Section, SectionHeading } from '@/components/layout/section';
import { monoTeile } from '@/components/layout/summary-list';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { IconLieferung } from '@/components/visual/icons/lieferung';
import { IconRueckgabe } from '@/components/visual/icons/rueckgabe';
import { IconVersandPaket } from '@/components/visual/icons/versand-paket';
import { IconWarenkorb } from '@/components/visual/icons/warenkorb';

import {
  VERFUEGBARKEIT_LABEL,
  artikelKategorieKette,
  artikelListePfad,
  artikelUebersicht,
  ersteArtikelKategorie,
  verfuegbarkeitVon,
} from '@/lib/data/shop';
import { VerfuegbarkeitHinweis } from '../../schluessel-nach-code/verfuegbarkeit-hinweis';
import { GEHAEUSE_ANFRAGE_PFAD, TEILE_PFAD } from '../../autoschluessel/gehaeuse/teile/ansicht';

import { artikelVerfuegbarkeit, hatVarianten, startVariante, variantenOhneBild, varianteVerfuegbarkeit } from '@/lib/varianten';

import { ArtikelGalerie, type GalerieFoto } from './artikel-galerie';
import { ArtikelKauf } from './artikel-kauf';
import { ArtikelWahl } from './artikel-wahl';

interface ArtikelSeiteProps {
  /** In Next.js 16 sind Routenparameter ein Promise. */
  params: Promise<{ slug: string }>;
}

/** Fach-Icon je Ziel der Weiterlesen-Liste; ohne eigenes Motiv der Warenkorb. */
function WeiterIcon({ href }: { href: string }) {
  switch (href) {
    case '/rechtliches/versand-und-zahlung':
      return <IconVersandPaket size={32} />;
    case '/rechtliches/widerruf':
      return <IconRueckgabe size={32} />;
    default:
      return <IconWarenkorb size={32} />;
  }
}

/** Nach dem Build veröffentlichte Artikel werden beim ersten Aufruf erzeugt. */
export const dynamicParams = true;

async function artikelNachSlug(slug: string) {
  const articles = await getCollection('standardArticles');
  return articles.find((a) => a.slug === slug) ?? null;
}

/** Hersteller nur zeigen, wenn er gepflegt ist — Platzhalter stehen in eckigen Klammern. */
function herstellerVon(manufacturer: string): string | null {
  const wert = manufacturer.trim();
  return wert && !wert.startsWith('[') ? wert : null;
}

export async function generateStaticParams() {
  const articles = await getCollection('standardArticles');
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata(props: ArtikelSeiteProps): Promise<Metadata> {
  const { slug } = await props.params;
  const article = await artikelNachSlug(slug);

  if (!article) {
    return { title: 'Artikel nicht gefunden', robots: { index: false, follow: true } };
  }

  return {
    title: article.seo.title || article.name,
    description: article.seo.description || kurztext(article.description),
    ...seoAdresse(article.seo, { canonical: artikelPfad(article.slug) }),
    // Beispielartikel und bewusst ausgeschlossene Artikel nicht in Suchmaschinen.
    ...(istIndexierbar(article) ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function ArtikelSeite(props: ArtikelSeiteProps) {
  const { slug } = await props.params;
  const [article, settings, kategorien] = await Promise.all([artikelNachSlug(slug), getSettings(), getKategorien()]);

  if (!article) notFound();

  const pfad = artikelPfad(article.slug);
  // Gehäuse und Ersatzteile (FA-SHOP-02B): Brotkrume über die Liste, Merkmale und Pflichtsätze sichtbar.
  const teil = article.fahrzeugteil;
  const [bauformen, katalog] = teil ? await Promise.all([getBauformen(), getFahrzeugkatalog()]) : [[], []];
  const teilAngaben = teil ? fahrzeugteilAngaben(teil, { bauformen, katalog }) : [];
  const teilHinweise = teil ? fahrzeugteilHinweise(teil) : null;
  // Andere Artikel (FA-10-10): die Kategorie des Artikels über den Shop, ohne sichtbare Artikel-Kategorie wie bisher.
  const erste = ersteArtikelKategorie(kategorien);
  const ersteId = erste?.id;
  const kette = teil ? [] : artikelKategorieKette(kategorien, article.categoryId);
  // Die Liste, in der der Artikel steht: Ziel der Weiterlesen-Liste, des Hinweises ohne Kauf und des Knopfs nach dem Hinzufügen.
  const uebersicht = artikelUebersicht(kategorien, article, TEILE_PFAD);
  // Ohne Kette: über /artikel (gleicher Name wie dort), wenn der Artikel dort steht, sonst nur über den Shop.
  const kategorieCrumbs = [
    { href: '/shop', label: 'Shop' },
    ...(kette.length
      ? kette.map((glied) => ({ href: artikelListePfad(glied, ersteId), label: glied.name }))
      : uebersicht.href === '/artikel'
        ? [{ href: '/artikel', label: erste?.name ?? 'Artikel' }]
        : []),
  ];
  const crumbs = [
    ...(teil ? [{ href: TEILE_PFAD, label: 'Gehäuse und Ersatzteile' }] : kategorieCrumbs),
    { href: pfad, label: article.name },
  ];
  const produkt = produktJsonLd(article);
  const versandarten = versandartenFuer(article, settings.shipping);
  const hersteller = herstellerVon(article.manufacturer);
  // Verfügbarkeit (FA-22-10): „auf Anfrage“ und „nicht lieferbar“ ersetzen den Kaufbereich; der Server sperrt die Bestellung.
  // Mit Varianten (B28-SHOP-01) bleibt der Kaufbereich, solange der Artikel selbst lieferbar ist: Kunden sehen dort
  // jede Ausführung, auch die auf Anfrage. Kopf und Versand nennen die Verfügbarkeit über alle Varianten.
  const eigene = verfuegbarkeitVon(article);
  const kaufbereich = eigene === 'lieferbar';
  const verfuegbarkeit = artikelVerfuegbarkeit(article);
  const bestellbar = verfuegbarkeit === 'lieferbar';
  const mitVarianten = hatVarianten(article);
  const start = mitVarianten ? startVariante(article.varianten) : undefined;

  // Nur gepflegte Angaben — fehlende Werte werden nicht ergänzt.
  const eigenschaften = [
    ...teilAngaben,
    ...(hersteller ? [{ name: 'Hersteller', value: hersteller }] : []),
    ...article.properties.filter((p) => p.name.trim() && p.value.trim()),
    // Lieferzeit nur, solange der Artikel bestellbar ist.
    ...(bestellbar && article.deliveryTime.trim() ? [{ name: 'Lieferzeit', value: article.deliveryTime }] : []),
  ];

  // Galerie (B28-SHOP-01): weitere Fotos und Fotos der Varianten, jedes Foto nur einmal.
  const fotos: GalerieFoto[] = [];
  const fotoNach = new Map<string, GalerieFoto>();
  const fotoAufnehmen = (bild: MediaImage, variante?: string) => {
    const vorhanden = fotoNach.get(bild.url);
    if (vorhanden) {
      if (variante) vorhanden.varianten.push(variante);
      return;
    }
    const foto: GalerieFoto = { schluessel: `foto-${fotos.length + 1}`, bild, varianten: variante ? [variante] : [] };
    fotoNach.set(bild.url, foto);
    fotos.push(foto);
  };
  for (const bild of article.gallery) fotoAufnehmen(bild);
  if (mitVarianten) for (const v of article.varianten ?? []) if (v.bild) fotoAufnehmen(v.bild, v.id);

  const baseLinks = [
    uebersicht,
    { href: '/warenkorb', label: 'Zum Warenkorb' },
    { href: '/rechtliches/versand-und-zahlung', label: 'Zahlung und Versand' },
    { href: '/rechtliches/widerruf', label: 'Widerruf und Rückgabe' },
  ];
  const links = [
    ...baseLinks,
    ...article.seo.internalLinks.filter(
      (link) => link.href !== pfad && !baseLinks.some((b) => b.href === link.href),
    ),
  ];

  // Laufende Nummern der Abschnitte; fehlt ein Abschnitt, rücken die folgenden nach.
  const reihe = [
    'beschreibung',
    ...(mitVarianten ? ['varianten'] : []),
    ...(teilHinweise ? ['passung'] : []),
    ...(eigenschaften.length > 0 ? ['eigenschaften'] : []),
    ...(article.scope.trim() ? ['lieferumfang'] : []),
    'versand',
    'weiter',
  ];
  const nr = (abschnitt: string) => String(reihe.indexOf(abschnitt) + 1).padStart(2, '0');

  return (
    <>
      <JsonLd
        data={pageGraphSchema({
          path: pfad,
          name: article.name,
          description: article.seo.description || kurztext(article.description),
          crumbs,
        })}
      />
      {produkt && <JsonLd data={produkt} />}

      <PageHeader
        eyebrow={
          article.example
            ? 'Beispielartikel'
            : bestellbar
              ? PROCESS_LABELS.direktkauf.label
              : VERFUEGBARKEIT_LABEL[verfuegbarkeit]
        }
        title={article.name}
        crumbs={crumbs}
      >
        {(article.example || article.tags.length > 0) && (
          <div className="grid gap-4">
            {article.example && (
              <Alert tone="info" title="Beispielartikel, nicht bestellbar">
                <p>
                  Dieser Artikel zeigt nur, wie Artikel im Shop dargestellt werden. Preis und
                  Angaben sind Beispielwerte. Sie können diesen Artikel nicht bestellen.
                </p>
              </Alert>
            )}
            {article.tags.length > 0 && (
              <ul className="flex flex-wrap gap-2" aria-label="Schlagworte">
                {article.tags.map((tag) => (
                  <li key={tag}>
                    <Badge tone="outline">{tag}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </PageHeader>

      <Section tight>
        {/* Am Smartphone: Bild, Bestellung, Angaben. Ab Desktop steht die
            Bestellung rechts neben Bild und Angaben. */}
        <ArtikelWahl start={start?.id}>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-x-gutter">
          <div className="min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-1">
            <ArtikelGalerie
              titel={article.name}
              hauptbild={<ImagePlaceholder slot={article.image} sizes="(min-width: 1024px) 58vw, 100vw" />}
              hauptVorschau={article.image}
              fotos={fotos}
            />
          </div>

          <div className="lg:sticky lg:top-28 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:self-start">
            {kaufbereich ? (
              <ArtikelKauf
                article={{
                  id: article.id,
                  name: article.name,
                  priceCents: article.priceCents,
                  bulkPrices: article.bulkPrices,
                  maxQty: article.maxQty,
                  shippingClass: article.shippingClass,
                  example: article.example,
                  ...(mitVarianten
                    ? { merkmale: article.merkmale, varianten: variantenOhneBild(article.varianten) }
                    : {}),
                }}
                weiterePfad={uebersicht.href}
              />
            ) : (
              <VerfuegbarkeitHinweis
                verfuegbarkeit={eigene}
                was="Diesen Artikel"
                anfrage={{ href: artikelAnfragePfad(article.name), label: 'Artikel anfragen' }}
                uebersicht={uebersicht}
              />
            )}
          </div>

          <div className="min-w-0 lg:col-span-7 lg:col-start-1 lg:row-start-2">
            <div className="border-t border-border pt-8">
              <SectionHeading nummer={nr('beschreibung')} eyebrow="Artikel" title="Beschreibung" />
            </div>
            <p className="prose-sm24 mt-4">{article.description}</p>

            {mitVarianten && (
              <div className="mt-12 border-t border-border pt-8">
                <SectionHeading nummer={nr('varianten')} eyebrow="Ausführungen" title="Varianten und Preise" />
                <VariantenTabelle article={article} />
              </div>
            )}

            {teilHinweise && (
              <div className="mt-12 border-t border-border pt-8">
                <SectionHeading nummer={nr('passung')} eyebrow="Kompatibilität" title="Passt das Teil zu Ihrem Schlüssel?" />
                <p className="prose-sm24 mt-4">{teilHinweise.kompatibilitaet}</p>
                <p className="prose-sm24 mt-4 font-semibold text-foreground">{teilHinweise.elektronik}</p>
                {/* Die Klärung vor dem Kauf läuft über die Anfrage; der Kassenweg hat keinen Prüfschritt. */}
                {teilHinweise.anfrage && (
                  <p className="prose-sm24 mt-4">
                    <Link href={GEHAEUSE_ANFRAGE_PFAD} className="font-semibold text-primary hover:underline">
                      Zur Gehäuse-Anfrage mit Fahrzeug und Fotos
                    </Link>
                  </p>
                )}
              </div>
            )}

            {eigenschaften.length > 0 && (
              <div className="mt-12 border-t border-border pt-8">
                <SectionHeading nummer={nr('eigenschaften')} eyebrow="Angaben" title="Eigenschaften" />
                {/* Schriftfeld statt Tabelle: untereinander auch am Smartphone */}
                <dl aria-label={`Eigenschaften von ${article.name}`} className="mt-6">
                  {eigenschaften.map((eintrag, index) => (
                    <div
                      key={`${index}-${eintrag.name}`}
                      className="grid gap-1 border-b border-border py-3 sm:grid-cols-12 sm:gap-4"
                    >
                      <dt className="font-mono text-caption uppercase tracking-label text-foreground-muted max-sm:tracking-label-eng sm:col-span-4">
                        {eintrag.name}
                      </dt>
                      <dd className="text-body text-foreground sm:col-span-8">
                        <EigenschaftWert wert={eintrag.value} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {article.scope.trim() && (
              <div className="mt-12 border-t border-border pt-8">
                <SectionHeading nummer={nr('lieferumfang')} eyebrow="Umfang" title="Lieferumfang" />
                <p className="prose-sm24 mt-4">{article.scope}</p>
              </div>
            )}

            <div className="mt-12 border-t border-border pt-8">
              <SectionHeading nummer={nr('versand')} eyebrow="Lieferung" title="Versand" />
              <p className="prose-sm24 mt-4">
                {bestellbar
                  ? 'Die Versandart wählen Sie im Warenkorb.'
                  : verfuegbarkeit === 'auf-anfrage'
                    ? 'Diesen Artikel legen Sie nicht in den Warenkorb. Sie fragen ihn bei uns an.'
                    : 'Diesen Artikel können Sie zurzeit nicht bestellen. Ist er lieferbar, wählen Sie die Versandart im Warenkorb.'}
                {versandarten.length > 0 && ' Für diesen Artikel kommen folgende Versandarten in Frage:'}
              </p>
              {versandarten.length > 0 && (
                /* Stückliste mit Haarlinien: Name und Betrag je Versandart, Betrag in Mono */
                <ul className="mt-4 border-t border-border">
                  {versandarten.map((option) => (
                    <li key={option.id} className="flex items-start gap-4 border-b border-border py-4">
                      <span className="shrink-0 text-primary">
                        <IconLieferung size={24} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                          <span className="text-body font-semibold text-foreground">{option.label}</span>
                          <span className="font-mono text-body tabular-nums text-foreground">
                            {formatCents(option.priceCents)}
                          </span>
                        </span>
                        {option.description && (
                          <span className="mt-1 block max-w-measure text-small text-foreground-muted">
                            {option.description}
                          </span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <p className="prose-sm24 mt-4">
                Liegen mehrere Artikel im Warenkorb, stehen die Versandarten zur Wahl, die zu allen
                passen. Kosten, Zahlungswege und Bedingungen stehen unter{' '}
                <Link
                  href="/rechtliches/versand-und-zahlung"
                  className="font-semibold text-primary hover:underline"
                >
                  Zahlung und Versand
                </Link>
                .
              </p>
            </div>

            <GpsrAngaben info={article.gpsr} className="mt-12 border-t border-border pt-8" />
          </div>
        </div>
        </ArtikelWahl>
      </Section>

      <Section tone="muted" tight labelledBy="weiter-titel">
        <SectionHeading
          id="weiter-titel"
          nummer={nr('weiter')}
          eyebrow="Weiter im Shop"
          title="Passende Seiten zu diesem Artikel"
        />

        {/* Stückliste mit Fach-Icons: die ganze Zeile ist der Link */}
        <ol className="mt-8 border-t border-border">
          {links.map((link) => (
            <li key={link.href} className="border-b border-border">
              <Link
                href={link.href}
                className="group flex min-h-touch items-center gap-4 py-5 transition-colors duration-quick ease-standard sm:gap-6"
              >
                <span className="shrink-0 text-primary">
                  <WeiterIcon href={link.href} />
                </span>
                <span className="min-w-0 flex-1 text-title-sm font-semibold text-foreground group-hover:text-primary">
                  {link.label}
                </span>
                <GlyphPfeilRechts
                  size={18}
                  className="shrink-0 text-foreground-muted transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1 group-hover:text-primary"
                />
              </Link>
            </li>
          ))}
        </ol>
      </Section>
    </>
  );
}

/** Wert einer Eigenschaft: reine Zahlen ganz in Mono, sonst Zahlen mit Einheit in Mono und Text in der Grundschrift (K-006). */
function EigenschaftWert({ wert }: { wert: string }) {
  if (/^[\d.,\s×x/–-]+$/.test(wert)) return <span className="font-mono tabular-nums">{wert}</span>;
  return (
    <>
      {monoTeile(wert).map((teil, index) =>
        teil.mono ? (
          <span key={index} className="whitespace-nowrap font-mono tabular-nums">
            {teil.text}
          </span>
        ) : (
          teil.text
        ),
      )}
    </>
  );
}

/**
 * Alle Varianten mit Merkmalen, Artikelnummer, Preis und Verfügbarkeit (B28-SHOP-01): auf einen Blick und ohne
 * Skript lesbar. Die Preise der Strukturdaten stehen damit sichtbar auf der Seite (R8).
 */
function VariantenTabelle({ article }: { article: StandardArticle }) {
  const merkmale = article.merkmale ?? [];
  const varianten = article.varianten ?? [];
  const mitNummer = varianten.some((v) => v.artikelnummer);
  return (
    <div className="table-scroll mt-6">
      <table className="w-full border-collapse text-small">
        <caption className="sr-only">Varianten von {article.name} mit Preis je Stück und Verfügbarkeit.</caption>
        <thead>
          <tr className="border-b border-border text-left">
            {merkmale.map((m) => (
              <th key={m.name} scope="col" className="py-2 pr-4 font-semibold text-foreground-muted">
                {m.name}
              </th>
            ))}
            {mitNummer && (
              <th scope="col" className="py-2 pr-4 font-semibold text-foreground-muted">
                Artikelnummer
              </th>
            )}
            <th scope="col" className="py-2 pr-4 text-right font-semibold text-foreground-muted">
              Preis je Stück
            </th>
            <th scope="col" className="py-2 font-semibold text-foreground-muted">
              Verfügbarkeit
            </th>
          </tr>
        </thead>
        <tbody>
          {varianten.map((v) => {
            const stand = varianteVerfuegbarkeit(v);
            return (
              <tr key={v.id} className="border-b border-border last:border-0">
                {merkmale.map((m, index) => (
                  <td key={m.name} className="py-2 pr-4 text-foreground">
                    {v.werte[index]}
                  </td>
                ))}
                {mitNummer && <td className="py-2 pr-4 font-mono tabular-nums text-foreground-muted">{v.artikelnummer ?? ''}</td>}
                <td className="whitespace-nowrap py-2 pr-4 text-right font-mono tabular-nums text-foreground">
                  {v.priceCents > 0 ? formatCents(v.priceCents) : 'auf Anfrage'}
                </td>
                <td className="py-2 text-foreground-muted">{VERFUEGBARKEIT_LABEL[stand]}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
