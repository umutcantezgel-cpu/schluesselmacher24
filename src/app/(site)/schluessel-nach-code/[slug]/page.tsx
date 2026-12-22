import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { notFound, permanentRedirect } from 'next/navigation';

import { getCodeLines } from '@/lib/data';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { formatCents, formatNumber } from '@/lib/format';
import { cn } from '@/lib/cn';
import { Accordion } from '@/components/ui/accordion';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { ImagePlaceholder } from '@/components/ui/image-placeholder';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { registerbild } from '@/components/ui/bildstelle-register';
import { JsonLd, codelinieSchema } from '@/components/seo/json-ld';
import { GpsrAngaben } from '@/components/recht/gpsr-angaben';
import { werkstattAngaben } from '@/components/vertrauen/werkstatt-zeile';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { Section, SectionHeading } from '@/components/layout/section';
import { EigenschaftenTabelle } from '@/components/shop/eigenschaften-tabelle';
import { GlyphOrt } from '@/components/visual/glyphen/ort';
import { GlyphHaken } from '@/components/visual/glyphen/haken';
import { CodeFundstelleInteraktiv } from '@/components/visual/interaktiv/code-fundstelle-interaktiv';

import { ArtikelGalerie, FOTO_RAHMEN, HAUPTBILD_SIZES, type GalerieFoto } from '../../artikel/[slug]/artikel-galerie';
import { WeiterLinks } from '../../artikel/artikel-ansicht';
import { BestellFormular } from './bestell-formular';
import { CodeAusAdresse } from './code-aus-adresse';
import { LinienListe } from '../linien-liste';
import { RATGEBER_FUNDSTELLE, shopDaten } from '../shop-daten';
import {
  codelinieAufloesen,
  codelinieIndexierbar,
  codelinienFamilie,
  codelinienKennung,
  eigeneAnwendung,
  eigeneFamilie,
  codelinienPfad,
  codelinienTitel,
  gepflegt,
  herstellerDerLinie,
  herstellerPfad,
  kategoriePfad,
} from '@/lib/codelinie';
import { codelinienTexte, staffelStufen } from '@/lib/codelinie-texte';
import { VERFUEGBARKEIT_LABEL, istBestellbar, verfuegbarkeitVon } from '@/lib/data/shop';
import { onlineZahlarten } from '@/lib/rechtliches/zahlarten';
import { versandpartnerSatz } from '@/lib/versand/versandpartner';
import { codeAnfragePfad } from '@/lib/wege/code-anfrage';
import { VerfuegbarkeitHinweis } from '../verfuegbarkeit-hinweis';

interface CodeLinePageProps {
  /** In Next.js 16 sind Routenparameter ein Promise. */
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const lines = await getCodeLines();
  return lines.map((line) => ({ slug: line.slug }));
}

/**
 * Adressen außerhalb von `generateStaticParams` werden bei Bedarf erzeugt:
 * eine neu angelegte Linie ebenso wie die frühere Adresse einer Linie, deren
 * Slug im Backend geändert wurde — sie leitet über die feste Kennung dauerhaft
 * auf die neue Adresse weiter. Unbekanntes führt auf die 404-Seite.
 */
export const dynamicParams = true;

/** Linie samt Texten; leitet eine frühere Adresse dauerhaft weiter. */
async function laden(slug: string) {
  const daten = await shopDaten();
  const treffer = codelinieAufloesen(daten.lines, slug);
  if (treffer?.weiterleitung) permanentRedirect(treffer.weiterleitung);
  if (!treffer?.line) return null;
  const line = treffer.line;
  const texte = codelinienTexte(line, {
    alle: daten.lines,
    versand: daten.settings.shipping,
    ratgeber: daten.ratgeber,
  });
  // Hersteller laut Stammliste (Seite nur, wenn er Linien hat) und die Unterkategorie aus den Daten, falls zugeordnet.
  const herstellerAngabe = herstellerDerLinie(line, daten.stamm);
  const herstellerSeite = daten.hersteller.find((h) => h.name === herstellerAngabe.name);
  const kategorie = daten.kategorien.find((k) => k.kategorie.id === line.categoryId)?.kategorie;
  return { ...daten, line, texte, herstellerName: herstellerAngabe.name, herstellerSeite, kategorie };
}

export async function generateMetadata(props: CodeLinePageProps): Promise<Metadata> {
  const { slug } = await props.params;
  const geladen = await laden(slug);

  if (!geladen) {
    return { title: 'Schlüssel nicht gefunden', robots: { index: false, follow: true } };
  }
  const { line, texte } = geladen;

  return {
    title: texte.metaTitel,
    description: texte.metaBeschreibung,
    ...seoAdresse(line.seo, { canonical: codelinienPfad(line) }),
    ...(codelinieIndexierbar(line) ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function CodeLinePage(props: CodeLinePageProps) {
  const { slug } = await props.params;
  const geladen = await laden(slug);

  if (!geladen) notFound();
  const { line, texte, settings, ratgeber, herstellerName, herstellerSeite, kategorie } = geladen;

  const kennung = codelinienKennung(line);
  const familie = codelinienFamilie(line);
  const hersteller = herstellerName;
  const system = gepflegt(line.system);
  const stufen = staffelStufen(line);
  // Verfügbarkeit (FA-22-10): Nur lieferbare Linien zeigen den Kaufbereich, Bestellangaben und ein Angebot in den Strukturdaten (R8).
  const verfuegbarkeit = verfuegbarkeitVon(line);
  const bestellbar = verfuegbarkeit === 'lieferbar';

  // Nur gepflegte Angaben: Platzhalter (etwa „[Hersteller eintragen]“) und leere Felder entfallen.
  const facts: Array<{ label: string; value: string | undefined; mono?: boolean }> = [
    { label: 'Hersteller', value: hersteller },
    { label: 'System', value: system },
    { label: 'Codebereich', value: gepflegt(line.codeRange), mono: true },
    // Verfügbarkeit ausdrücklich, bei lieferbaren Linien gleich mit der Lieferzeit dahinter (FA-22-10).
    { label: 'Verfügbarkeit', value: VERFUEGBARKEIT_LABEL[verfuegbarkeit] },
    { label: 'Lieferzeit', value: bestellbar ? gepflegt(line.deliveryTime) : undefined },
    { label: 'Profil', value: gepflegt(line.profile) },
    { label: 'Codeserie', value: gepflegt(line.codeSeries) },
    // Anwendung und Einsatzbereich nur, wenn sie nicht Hersteller und System wiederholen (Linien aus dem Import).
    // „Einsatzbereich“ statt des Pflegeworts „Anwendungsfamilie“ (FA-INHALT-03I, L-03, L-27).
    { label: 'Anwendung', value: eigeneAnwendung(line) },
    { label: 'Einsatzbereich', value: eigeneFamilie(line) },
    { label: 'Schlüsseltyp', value: gepflegt(line.keyType) },
    {
      label: 'Aufbau des Codes',
      value: gepflegt(line.codeFormatLabel) && `${line.codeFormatLabel} (Beispiel: ${line.codeExample})`,
      mono: true,
    },
    { label: 'Lieferumfang', value: gepflegt(line.scope) },
    { label: 'Stückzahl je Bestellung', value: bestellbar ? `1 bis ${formatNumber(line.maxQty)} Stück` : undefined },
    {
      label: 'Staffelpreise',
      value: bestellbar && stufen.length
        ? stufen.map((s) => `ab ${formatNumber(s.minQty)} Stück: ${formatCents(s.priceCents)}`).join(' · ')
        : undefined,
    },
    {
      label: 'Versand',
      value: bestellbar && texte.versand.length
        ? [
            texte.versand
              .map((o) => `${o.label}: ${o.priceCents > 0 ? formatCents(o.priceCents) : 'ohne Versandkosten'}`)
              .join(' · '),
            versandpartnerSatz(texte.versand),
          ]
            .filter(Boolean)
            .join('. ')
        : undefined,
    },
  ];
  const technik = facts.filter((fact): fact is { label: string; value: string; mono?: boolean } => Boolean(fact.value));

  // Pflichtlinks laut Leitfaden, ergänzt um Kategorie, Hersteller und die gepflegten Ziele der Codelinie.
  const baseLinks = [
    ...(herstellerSeite ? [{ href: herstellerPfad(herstellerSeite.adresse), label: `Alle Produkte für ${herstellerSeite.name}` }] : []),
    ...(kategorie ? [{ href: kategoriePfad(kategorie.slug), label: `Alle Produkte der Kategorie ${kategorie.name}` }] : []),
    { href: '/schluessel-nach-code', label: 'Alle Schlüssel nach Code' },
    { href: codeAnfragePfad({ schloss: line.name }), label: 'Code anfragen, wenn er nicht sicher passt' },
    { href: '/schluessel-nach-vorlage', label: 'Ohne Code zum Schlüssel nach Vorlage' },
    { href: `/ratgeber/${RATGEBER_FUNDSTELLE}`, label: 'Ratgeber: Wo finde ich den Code?' },
  ];
  // Die Startwerte führen die Übersicht ein zweites Mal; doppelte Ziele entfallen.
  const links = [
    ...baseLinks,
    ...line.seo.internalLinks.filter((link) => !baseLinks.some((b) => b.href === link.href)),
  ];
  // Brotkrumen: Schlüssel nach Code › Hersteller (oder Kategorie) › Produkt; nur Stufen mit eigener Seite.
  const crumbs = [
    { href: '/schluessel-nach-code', label: 'Schlüssel nach Code' },
    ...(herstellerSeite
      ? [{ href: herstellerPfad(herstellerSeite.adresse), label: herstellerSeite.name }]
      : kategorie
        ? [{ href: kategoriePfad(kategorie.slug), label: kategorie.name }]
        : []),
    { href: codelinienPfad(line), label: codelinienTitel(line) },
  ];
  const titel = codelinienTitel(line);
  const produktfoto = line.productImage.bild?.url ? line.productImage.bild : undefined;
  // Derselbe Text zur Fundstelle wie im Abschnitt „Wo steht der Code?“, für das Info-Feld im Bestellformular.
  const fundstellenText = [texte.fundstelle, texte.codeHinweis].filter(Boolean).join(' ') || undefined;
  // Weitere Fotos aus dem Backend (FA-11-11): Vorschaubilder unter dem Produktfoto, nur wenn hinterlegt.
  const fotos: GalerieFoto[] = (line.gallery ?? []).map((bild, index) => ({ schluessel: `foto-${index + 1}`, bild, varianten: [] }));
  const verwandtTitel = system && hersteller ? `${hersteller} ${system}` : familie;
  const ratgeberVorhanden = Boolean(ratgeber);
  // Daten der Bestellbox (A-110, Plan E1-06): Verfügbarkeit, Lieferzeit (nur gepflegt) und Zahlarten wie im Checkout.
  const bestellDaten = {
    line,
    werkstatt: werkstattAngaben(settings.company),
    fundstelle: fundstellenText,
    verfuegbarkeit,
    lieferzeit: bestellbar ? gepflegt(line.deliveryTime) || undefined : undefined,
    zahlarten: onlineZahlarten(),
  };

  return (
    <>
      {/* Ein Graph je Seite (FA-SHOP-01B, 4a): Webseite, Brotkrumen, Fragen; Produkt mit Angebot nur bei echtem Preis (R8). */}
      <JsonLd
        data={codelinieSchema({
          line,
          beschreibung: texte.beschreibung,
          crumbs,
          faq: texte.faq,
          hersteller,
          angebot: istBestellbar(line),
        })}
      />

      <div className="shell pt-2">
        <Breadcrumbs crumbs={crumbs} className="mb-2 lg:mb-4" />
      </div>

      <Section tight className="pt-4 lg:pt-6">
        {/* Raster wie die Artikelseite (A-092-37, A-110 Plan E1-06): ab 1024 px Erklärteil links, Bestellbox rechts und klebend.
            Auf dem Smartphone folgt die Box direkt auf Titel und Preis; die Galerie kommt danach. */}
        <div className="grid gap-8 lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-10">
          {/* Titel und Merkmale (A-110): links oben, am Smartphone zuerst */}
          <div className="min-w-0 lg:col-start-1 lg:row-start-1">
            {hersteller && <p className="text-small font-medium text-foreground-muted">{hersteller}</p>}
            <h1 className={cn('text-balance text-seitentitel font-bold text-foreground', hersteller && 'mt-1')}>{titel}</h1>
            {texte.einleitung && <p className="mt-3 max-w-[38rem] text-body text-foreground-muted">{texte.einleitung}</p>}
            <ul className="mt-4 flex flex-wrap gap-2" aria-label="Merkmale">
              <li>
                <Badge tone="neutral">
                  <GlyphHaken size={14} className="shrink-0" />
                  Ohne Einsendung des Originalschlüssels
                </Badge>
              </li>
              {gepflegt(line.keyType) && (
                <li>
                  <Badge tone="neutral">{line.keyType}</Badge>
                </li>
              )}
              <li>
                {/* Lange Codeformate brechen am Telefon um, statt die Seite zu verbreitern. */}
                <Badge tone="neutral" className="h-auto min-h-7 whitespace-normal py-1">
                  Aufbau des Codes: <span className="font-mono font-medium tabular-nums text-foreground">{line.codeFormatLabel}</span>
                </Badge>
              </li>
            </ul>
          </div>

          {/* Bestellbox: ab 1024 px rechts neben Titel und Galerie und klebend unter dem Kopf; die Höhe bleibt im Bildschirm. */}
          <div className="mt-6 min-w-0 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:mt-0 lg:sticky lg:top-28 lg:max-h-[calc(100svh-8.5rem)] lg:self-start lg:overflow-y-auto">
            {bestellbar ? (
              /* Code aus der Adresse (?code=) liest eine Client-Komponente; die Grenze hält die Seite statisch. */
              <>
                <Suspense fallback={<BestellFormular {...bestellDaten} />}>
                  <CodeAusAdresse {...bestellDaten} />
                </Suspense>
                {/* Code passt nicht eindeutig (FA-11-17): die Anfrage steht unter der Box. */}
                <p className="mt-4 text-small text-foreground-muted">
                  Passt Ihr Code nicht sicher zu diesem Schlüssel, prüfen wir ihn gern.{' '}
                  <Link
                    href={codeAnfragePfad({ schloss: line.name })}
                    prefetch={false}
                    className="font-semibold text-accent underline decoration-1 underline-offset-[3px] hover:decoration-2"
                  >
                    Code anfragen
                  </Link>
                </p>
              </>
            ) : (
              <VerfuegbarkeitHinweis
                verfuegbarkeit={verfuegbarkeit}
                was="Diesen Schlüssel"
                anfrage={{ href: codeAnfragePfad({ schloss: line.name }), label: 'Code anfragen' }}
                uebersicht={{ href: '/schluessel-nach-code', label: 'Alle Schlüssel nach Code' }}
              />
            )}
          </div>

          {/* Galerie (A-110) links unter dem Titel */}
          <div className="min-w-0 lg:col-start-1 lg:row-start-2 lg:self-start">
            <ArtikelGalerie
              titel={titel}
              hauptbild={
                produktfoto ? (
                  <div className={FOTO_RAHMEN}>
                    <Bildrahmen
                      foto={{ ...produktfoto, alt: produktfoto.alt || titel }}
                      ratio="1/1"
                      einpassen="contain"
                      radius="keiner"
                      className="bg-surface"
                      sizes={HAUPTBILD_SIZES}
                      lcp
                    />
                  </div>
                ) : (
                  // Ohne Foto die ruhige Fläche 16:10, kein Ersatzbild und keine Zeichnung (Abschnitt 5.1).
                  <Bildrahmen ratio="16/10" sizes={HAUPTBILD_SIZES} />
                )
              }
              hauptVorschau={line.productImage}
              hauptRegisterbild={registerbild(line.productImage.bildId)}
              fotos={fotos}
            />
          </div>
        </div>

        {/* Abschnitte untereinander in einer Spalte bis 797 px, ohne Nummern (Abschnitt 5.3). */}
        <div className="mt-14 max-w-[797px] space-y-14">
          {/* Großer Moment (B-16): Fundstelle als Zeichnung, solange kein Foto hinterlegt ist */}
          <section aria-labelledby="fundstelle-titel">
            <SectionHeading id="fundstelle-titel" title="Wo steht der Code?" className="mb-4" />
            {texte.fundstelle && <p className="prose-sm24">{texte.fundstelle}</p>}
            {/* Hinweis der Linie: gepflegt immer, der Startwert nur ohne Ratgebersatz (L-09) */}
            {texte.codeHinweis && <p className="prose-sm24 mt-4">{texte.codeHinweis}</p>}

            {line.codeLocationImage.bild ? (
              <figure className="m-0 mt-6 sm:max-w-md">
                <ImagePlaceholder slot={line.codeLocationImage} />
                <figcaption className="mt-2 flex items-start gap-1.5 text-caption leading-snug text-foreground-muted">
                  <GlyphOrt size={16} className="mt-0.5 shrink-0" />
                  <span>So finden Sie den Code an Schloss und Schlüssel.</span>
                </figcaption>
              </figure>
            ) : (
              <CodeFundstelleInteraktiv className="mt-6" />
            )}

            <p className="prose-sm24 mt-4">
              Sie finden den Code nicht?{' '}
              {ratgeberVorhanden && (
                <>
                  <Link href={`/ratgeber/${RATGEBER_FUNDSTELLE}`}>Der Ratgeber zeigt die üblichen Fundstellen.</Link>{' '}
                </>
              )}
              Ohne Code ist <Link href="/schluessel-nach-vorlage">Schlüssel nach Vorlage</Link> der passende Weg.
            </p>
          </section>

          {/* Technische Angaben im Baustein der Artikelseite (A-110, E2-05): Begriff und Wert, Mono nur für Codeangaben. */}
          <section aria-labelledby="technik-titel">
            <SectionHeading id="technik-titel" title="Technische Angaben" className="mb-4" />
            <p className="prose-sm24">{texte.beschreibung}</p>
            <div className="mt-6">
              {/* Beschriftung nur für Bildschirmleser; die sichtbare Überschrift steht darüber. Codeangaben in Mono. */}
              <EigenschaftenTabelle
                titel={`Technische Angaben zu ${titel}`}
                titelVerborgen
                zeilen={technik.map((fact) => ({ name: fact.label, wert: fact.value, mono: fact.mono }))}
              />
            </div>
          </section>

          <GpsrAngaben info={line.gpsr} />

          <Alert tone="legal" title="Anfertigung nach Ihrer Codeangabe">
            <p>
              Dieser Schlüssel wird eigens für Sie nach dem Code gefertigt, den Sie angeben. Ein
              falsch eingegebener Code führt zu einem nicht passenden Schlüssel.
              {bestellbar && ' Bitte prüfen Sie Ihre Eingabe deshalb vor dem Absenden.'}
            </p>
            <p className="mt-2">
              Weil der Schlüssel nach Ihrer Angabe angefertigt wird, besteht nach § 312g Abs. 2
              Nr. 1 BGB kein Widerrufsrecht. Einzelheiten stehen unter{' '}
              <Link
                href="/rechtliches/widerruf"
                className="font-semibold text-accent underline decoration-1 underline-offset-[3px] hover:decoration-2"
              >
                Widerruf und Rückgabe
              </Link>
              .
            </p>
          </Alert>

          {/* Häufige Fragen: Antworten aus den Daten genau dieser Linie */}
          {texte.faq.length > 0 && (
            <section aria-labelledby="fragen-titel">
              <SectionHeading id="fragen-titel" title={`Häufige Fragen zu ${kennung}`} className="mb-4" />
              <Accordion items={texte.faq} />
            </section>
          )}

          {/* Verwandte Linien desselben Systems oder Einsatzbereichs als echte Links */}
          {texte.verwandte.length > 0 && (
            <section aria-labelledby="verwandte-titel">
              <SectionHeading id="verwandte-titel" title={`Weitere Schlüssel für ${verwandtTitel}`} className="mb-4" />
              <LinienListe lines={texte.verwandte} />
            </section>
          )}
        </div>
      </Section>

      <Section tone="muted" tight labelledBy="weiter-titel">
        <SectionHeading id="weiter-titel" title="Weitere passende Seiten" />
        <WeiterLinks links={links} />
      </Section>
    </>
  );
}
