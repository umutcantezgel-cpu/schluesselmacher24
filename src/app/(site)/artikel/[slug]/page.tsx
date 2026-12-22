import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';

import { EIGENE_ARTIKELSEITEN } from '@/lib/artikel-seiten';
import { artikelWissen } from '@/lib/shop/artikel-wissen';
import { HERSTELLERANGABEN_STAND, herstellerangaben } from '@/lib/shop/herstellerangaben';
import { PANIKSCHLOSS_SLUG } from '@/lib/shop/panikfunktionen';
import { LeistungsWissen } from '@/components/leistung/leistungs-wissen';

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
import { onlineZahlarten } from '@/lib/rechtliches/zahlarten';
import { GpsrAngaben } from '@/components/recht/gpsr-angaben';
import type { MediaImage, StandardArticle } from '@/lib/types';
import { cn } from '@/lib/cn';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { registerbild } from '@/components/ui/bildstelle-register';
import { DetailLupe } from '@/components/bild/detail-lupe';
import { bildAusRegister } from '@/bilder/register';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { Verfuegbarkeit } from '@/components/ui/verfuegbarkeit';
import { EigenschaftenTabelle } from '@/components/shop/eigenschaften-tabelle';
import { ZahlartenZeile } from '@/components/vertrauen/zahlarten-zeile';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { Section, SectionHeading } from '@/components/layout/section';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';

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
import { versandpartnerSatz } from '@/lib/versand/versandpartner';
import { typenZusammen } from '@/lib/wortfugen';

import { WeiterLinks } from '../artikel-ansicht';

import { ArtikelGalerie, FOTO_RAHMEN, HAUPTBILD_SIZES, type GalerieFoto } from './artikel-galerie';
import { ArtikelKauf } from './artikel-kauf';
import { ArtikelWahl } from './artikel-wahl';
import { PanikfunktionWahl } from './panikfunktion-wahl';

interface ArtikelSeiteProps {
  /** In Next.js 16 sind Routenparameter ein Promise. */
  params: Promise<{ slug: string }>;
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
  // Artikel mit eigener Produktseite (A-124) bekommen hier keine zweite Adresse.
  return articles.filter((a) => !Object.hasOwn(EIGENE_ARTIKELSEITEN, a.slug)).map((a) => ({ slug: a.slug }));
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
  // Eine Adresse je Produkt (A-124): Artikel mit eigener Seite leiten dauerhaft dorthin um.
  if (Object.hasOwn(EIGENE_ARTIKELSEITEN, slug)) permanentRedirect(EIGENE_ARTIKELSEITEN[slug]);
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

  // Nur gepflegte Angaben — fehlende Werte werden nicht ergänzt. Technische Angaben des Herstellers (A-149) mit Quelle.
  const technik = herstellerangaben(article.slug);
  const eigenschaften = [
    ...teilAngaben,
    ...(hersteller ? [{ name: 'Hersteller', value: hersteller }] : []),
    ...article.properties.filter((p) => p.name.trim() && p.value.trim()),
    ...(technik?.angaben ?? []),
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

  // Verfügbarkeit und Lieferzeit direkt unter dem Kaufknopf; mit Varianten nennt die Kaufbox die gewählte Ausführung.
  const lieferzeit = bestellbar && article.deliveryTime.trim() ? article.deliveryTime : undefined;
  const hauptFoto = article.image.bild?.url ? article.image.bild : undefined;
  // Produkt-Symbolbild (Festartikel, A-130) nur ohne Foto und nur, wenn es im Bildregister steht; nie in den Strukturdaten (R8).
  const symbolbildId = !hauptFoto && article.image.bildId && bildAusRegister(article.image.bildId) ? article.image.bildId : undefined;
  // Zahlarten wie in Warenkorb und Kasse aus derselben Quelle; ohne Online-Zahlung bleibt die Zeile leer (A-110, E1-14).
  const zahlarten = onlineZahlarten();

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

      <div className="shell pt-2">
        <Breadcrumbs crumbs={crumbs} className="mb-2 lg:mb-4" />
      </div>

      <Section tight className="pt-4 lg:pt-6">
        {/* Zwei Spalten ab 1024 px (Dokument 10, Abschnitt 5.0): Galerie links, Kaufspalte rechts und fest beim
            Scrollen. Am Smartphone: Galerie, Kopfzeilen, Kaufbox, darunter die Abschnitte. */}
        <ArtikelWahl start={start?.id}>
          <div className="grid gap-8 lg:grid-cols-2 lg:gap-x-10">
            <div className="min-w-0">
              <ArtikelGalerie
                titel={article.name}
                hauptbild={
                  hauptFoto ? (
                    <div className={FOTO_RAHMEN}>
                      <DetailLupe foto={hauptFoto}>
                        <Bildrahmen
                          foto={{ ...hauptFoto, alt: hauptFoto.alt || article.name }}
                          ratio="1/1"
                          einpassen="contain"
                          radius="keiner"
                          className="bg-surface"
                          sizes={HAUPTBILD_SIZES}
                          lcp
                        />
                      </DetailLupe>
                    </div>
                  ) : symbolbildId ? (
                    // Ohne Foto das Produkt-Symbolbild des Festartikels mit der Zeile „Symbolbild“ (A-130, R7).
                    <div className={FOTO_RAHMEN}>
                      <Bildrahmen
                        bildId={symbolbildId}
                        kaufweg
                        ratio={article.image.ratio}
                        einpassen="contain"
                        radius="keiner"
                        className="bg-surface"
                        sizes={HAUPTBILD_SIZES}
                        lcp
                      />
                    </div>
                  ) : (
                    // Ohne Foto und Symbolbild die ruhige Fläche 16:10, kein Kategorie- oder Ersatzbild (Abschnitt 5.1).
                    <Bildrahmen ratio="16/10" sizes={HAUPTBILD_SIZES} />
                  )
                }
                hauptVorschau={article.image}
                hauptRegisterbild={registerbild(article.image.bildId)}
                fotos={fotos}
              />
            </div>

            <div className="min-w-0 lg:sticky lg:top-28 lg:self-start">
              {hersteller && <p className="text-small font-medium text-foreground-muted">{hersteller}</p>}
              <h1 className={cn('text-balance text-seitentitel font-bold text-foreground', hersteller && 'mt-1')}>
                {typenZusammen(article.name)}
              </h1>
              {article.tags.length > 0 && (
                <ul className="mt-4 flex flex-wrap gap-2" aria-label="Schlagworte">
                  {article.tags.slice(0, 3).map((tag) => (
                    <li key={tag}>
                      <Badge tone="neutral">{tag}</Badge>
                    </li>
                  ))}
                </ul>
              )}
              {article.example && (
                <Alert tone="info" title="Beispielartikel, nicht bestellbar" className="mt-4">
                  <p>
                    Dieser Artikel zeigt nur, wie Artikel im Shop dargestellt werden. Preis und
                    Angaben sind Beispielwerte. Sie können diesen Artikel nicht bestellen.
                  </p>
                </Alert>
              )}

              <div className="mt-6">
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
                    bildUrl={hauptFoto?.url}
                    nachKnopf={
                      <>
                        {!mitVarianten && <Verfuegbarkeit wert={verfuegbarkeit} lieferzeit={lieferzeit} />}
                        <ZahlartenZeile zahlarten={zahlarten} />
                        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-small">
                          <li>
                            <Link
                              href="/rechtliches/versand-und-zahlung"
                              prefetch={false}
                              className="inline-flex min-h-11 items-center font-semibold text-accent underline decoration-1 underline-offset-[3px] hover:decoration-2"
                            >
                              Versand und Zahlung
                            </Link>
                          </li>
                          <li>
                            <Link
                              href="/rechtliches/widerruf"
                              prefetch={false}
                              className="inline-flex min-h-11 items-center font-semibold text-accent underline decoration-1 underline-offset-[3px] hover:decoration-2"
                            >
                              Widerrufsrecht
                            </Link>
                          </li>
                        </ul>
                      </>
                    }
                  />
                ) : eigene === 'auf-anfrage' && article.slug === PANIKSCHLOSS_SLUG ? (
                  <PanikfunktionWahl artikel={article.name} uebersicht={uebersicht} />
                ) : (
                  <VerfuegbarkeitHinweis
                    verfuegbarkeit={eigene}
                    was="Diesen Artikel"
                    anfrage={{ href: artikelAnfragePfad(article.name), label: 'Artikel anfragen' }}
                    uebersicht={uebersicht}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Abschnitte untereinander in einer Spalte bis 797 px, ohne Nummern und Reiter (Abschnitt 5.3). */}
          <div className="mt-14 max-w-[797px] space-y-14">
            <section aria-labelledby="beschreibung-titel">
              <SectionHeading id="beschreibung-titel" title="Beschreibung" className="mb-4" />
              <p className="prose-sm24">{article.description}</p>
            </section>

            {mitVarianten && (
              <section aria-labelledby="varianten-titel">
                <SectionHeading id="varianten-titel" title="Varianten und Preise" className="mb-4" />
                <VariantenTabelle article={article} />
              </section>
            )}

            {teilHinweise && (
              <section aria-labelledby="passung-titel">
                <SectionHeading id="passung-titel" title="Passt das Teil zu Ihrem Schlüssel?" className="mb-4" />
                <p className="prose-sm24">{teilHinweise.kompatibilitaet}</p>
                <p className="prose-sm24 mt-4 font-semibold text-foreground">{teilHinweise.elektronik}</p>
                {/* Die Klärung vor dem Kauf läuft über die Anfrage; der Kassenweg hat keinen Prüfschritt. */}
                {teilHinweise.anfrage && (
                  <p className="mt-4">
                    <PfeilLink href={GEHAEUSE_ANFRAGE_PFAD} variante="sektion">
                      Zur Gehäuse-Anfrage mit Fahrzeug und Fotos
                    </PfeilLink>
                  </p>
                )}
              </section>
            )}

            {eigenschaften.length > 0 && (
              <section aria-labelledby="eigenschaften-titel">
                <SectionHeading id="eigenschaften-titel" title="Eigenschaften" className="mb-4" />
                {/* Zwei Spalten: Begriff und Wert, Zahlen mit Tabellenziffern (Abschnitt 5.3). */}
                <EigenschaftenTabelle
                  titel={`Eigenschaften von ${article.name}`}
                  titelVerborgen
                  zeilen={eigenschaften.map((eintrag) => ({ name: eintrag.name, wert: eintrag.value }))}
                />
                {technik && (
                  <p className="mt-3 text-sm text-foreground-muted">
                    Technische Angaben nach der Produktseite von {technik.hersteller}, Stand {HERSTELLERANGABEN_STAND}.
                  </p>
                )}
              </section>
            )}

            {article.scope.trim() && (
              <section aria-labelledby="lieferumfang-titel">
                <SectionHeading id="lieferumfang-titel" title="Lieferumfang" className="mb-4" />
                <p className="prose-sm24">{article.scope}</p>
              </section>
            )}

            <section aria-labelledby="versand-titel">
              <SectionHeading id="versand-titel" title="Versand" className="mb-4" />
              <p className="prose-sm24">
                {/* DHL steht unabhängig davon, was die Beschreibungen der Versandarten sagen (REQ-49). */}
                {bestellbar
                  ? [versandpartnerSatz(versandarten), 'Die Versandart wählen Sie im Warenkorb.'].filter(Boolean).join(' ')
                  : verfuegbarkeit === 'auf-anfrage'
                    ? 'Diesen Artikel legen Sie nicht in den Warenkorb. Sie fragen ihn bei uns an.'
                    : 'Diesen Artikel können Sie zurzeit nicht bestellen. Ist er lieferbar, wählen Sie die Versandart im Warenkorb.'}
                {versandarten.length > 0 && ' Für diesen Artikel kommen folgende Versandarten in Frage:'}
              </p>
              {versandarten.length > 0 && (
                /* Name und Betrag je Versandart, Betrag mit Tabellenziffern */
                <ul className="mt-4 border-t border-border">
                  {versandarten.map((option) => (
                    <li key={option.id} className="border-b border-border py-4">
                      <span className="flex flex-wrap items-baseline justify-between gap-x-3">
                        <span className="text-body font-semibold text-foreground">{option.label}</span>
                        <span className="text-body font-semibold tabular-nums text-foreground">
                          {formatCents(option.priceCents)}
                        </span>
                      </span>
                      {option.description && (
                        <span className="mt-1 block max-w-measure text-small text-foreground-muted">
                          {option.description}
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
              <p className="prose-sm24 mt-4">
                Liegen mehrere Artikel im Warenkorb, stehen die Versandarten zur Wahl, die zu allen
                passen. Kosten, Zahlungswege und Bedingungen stehen unter{' '}
                <Link href="/rechtliches/versand-und-zahlung">Zahlung und Versand</Link>.
              </p>
            </section>

            <GpsrAngaben info={article.gpsr} />
          </div>
        </ArtikelWahl>
      </Section>

      {/* Fachbegriffe aus Name und Merkmalen des Artikels, im Wortlaut des Lexikons (M2-T02) */}
      <LeistungsWissen wissen={artikelWissen(article.slug)} />

      <Section tone="muted" tight labelledBy="weiter-titel">
        <SectionHeading id="weiter-titel" title="Weiter im Shop" />
        <WeiterLinks links={links} />
      </Section>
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
    <div className="table-scroll mt-6" tabIndex={0} role="region" aria-label={`Varianten von ${article.name}, seitlich rollbar`}>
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
                {mitNummer && <td className="py-2 pr-4 font-mono text-caption tabular-nums text-foreground-muted">{v.artikelnummer ?? ''}</td>}
                <td className="whitespace-nowrap py-2 pr-4 text-right font-semibold tabular-nums text-foreground">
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
