import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { getCodeLines, getHersteller, getRubrik } from '@/lib/data';
import { codelinieIndexierbar, gepflegt, herstellerMitSeite, herstellerPfad } from '@/lib/codelinie';
import { gruppeLieferbar, gruppenKopfzeile, herstellerTexte } from '@/lib/codelinie-texte';
import { codeAnfragePfad } from '@/lib/wege/code-anfrage';
import { PageHeader } from '@/components/layout/page-header';
import { RubrikAblaufAbschnitt } from '@/components/rubrik/rubrik-ablauf';
import { Section, SectionHeading } from '@/components/layout/section';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { JsonLd, pageGraphSchema } from '@/components/seo/json-ld';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';

import { anfrageAblauf } from '../../ablauf';
import { HerstellerMarke } from '../../hersteller-marke';
import { HerstellerWeg } from '../../hersteller-weg';
import { LinienListe } from '../../linien-liste';
import { shopDaten } from '../../shop-daten';

interface HerstellerPageProps {
  params: Promise<{ hersteller: string }>;
}

/**
 * Herstellerebene (FA-11-05, FA-11-06): eine Seite je Hersteller, der
 * mindestens eine Linie hat; unter ihm stehen nur seine Linien, nach System
 * gruppiert. Ein Hersteller der Stammliste ohne Linien hat keine Seite.
 */
export async function generateStaticParams() {
  const [lines, stamm] = await Promise.all([getCodeLines(), getHersteller()]);
  return herstellerMitSeite(lines, stamm).map((h) => ({ hersteller: h.adresse }));
}

/** Im Backend neu eingetragene Hersteller erscheinen ohne neuen Build. */
export const dynamicParams = true;

async function laden(adresse: string) {
  const daten = await shopDaten();
  const eintrag = daten.hersteller.find((h) => h.adresse === adresse);
  if (!eintrag) return null;
  return { ...daten, eintrag, texte: herstellerTexte(eintrag.name, eintrag.lines) };
}

export async function generateMetadata(props: HerstellerPageProps): Promise<Metadata> {
  const { hersteller: adresse } = await props.params;
  const geladen = await laden(adresse);
  if (!geladen) return { title: 'Hersteller nicht gefunden', robots: { index: false, follow: true } };
  const { eintrag, texte } = geladen;
  return {
    title: texte.metaTitel,
    description: texte.metaBeschreibung,
    alternates: { canonical: herstellerPfad(eintrag.adresse) },
    ...(eintrag.lines.some(codelinieIndexierbar) ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function HerstellerPage(props: HerstellerPageProps) {
  const { hersteller: adresse } = await props.params;
  const geladen = await laden(adresse);
  if (!geladen) notFound();
  const { eintrag, hersteller, texte, lines, settings, ratgeber } = geladen;
  // Bestellweg wie auf der Übersicht (M3-T04): Kaufschritte nur mit lieferbarem Produkt, sonst die Anfrage.
  const rubrik = await getRubrik('schluessel-nach-code');
  const direktkauf = gruppeLieferbar(eintrag.lines);
  const ablaufRubrik = direktkauf || !rubrik ? rubrik : { id: rubrik.id, ablauf: anfrageAblauf(rubrik) };

  const pfad = herstellerPfad(eintrag.adresse);
  const crumbs = [
    { href: '/schluessel-nach-code', label: 'Schlüssel nach Code' },
    { href: pfad, label: eintrag.name },
  ];
  const andere = hersteller.filter((h) => h.adresse !== eintrag.adresse);
  const einsatz = gepflegt(eintrag.stamm?.einsatz);

  return (
    <>
      <JsonLd data={pageGraphSchema({ path: pfad, name: eintrag.name, description: texte.metaBeschreibung, crumbs })} />

      <PageHeader
        // Drei Zustände (FA-INHALT-03I): Direktkauf, Auf Anfrage oder Derzeit nicht lieferbar.
        eyebrow={gruppenKopfzeile('Hersteller', eintrag.lines)}
        title={`Schlüssel nach Code für ${eintrag.name}`}
        lead={texte.einleitung}
        crumbs={crumbs}
        bereich="schluessel-nach-code"
      >
        {/* Logo nur mit Freigabe des Herstellers (R12), sonst der Name als Text. */}
        <HerstellerMarke name={eintrag.name} logo={eintrag.stamm?.logo} />
      </PageHeader>

      <Section tight labelledBy="hersteller-linien">
        <SectionHeading id="hersteller-linien" title={`Schlüssel für Schlösser von ${eintrag.name}`} />
        <div className="prose-sm24 mt-4">
          {einsatz && <p>{einsatz}</p>}
          {texte.absaetze.map((absatz) => (
            <p key={absatz}>{absatz}</p>
          ))}
        </div>
        <PreisHinweis alle className="mt-4" />
        {/* Nach System gruppiert (FA-11-04); nur die Linien dieses Herstellers (FA-11-06). */}
        <div className="mt-8 grid gap-10">
          {eintrag.systeme.map((system) => (
            <section key={system.name ?? 'ohne-system'} aria-label={system.name ? `System ${system.name}` : 'Weitere Produkte'}>
              {system.name && <h2 className="text-caption font-semibold text-foreground-muted">System {system.name}</h2>}
              <LinienListe lines={system.lines} className={system.name ? 'mt-4' : undefined} />
            </section>
          ))}
        </div>
        {/* Code passt zu keiner Linie (FA-11-17): die Anfrage steht auf jeder Liste. */}
        <p className="mt-6 text-small text-foreground-muted">
          Passt Ihr Code zu keinem Produkt, prüfen wir ihn gern.{' '}
          <Link
            href={codeAnfragePfad({ schloss: eintrag.name })}
            prefetch={false}
            className="font-semibold text-accent hover:underline"
          >
            Code anfragen
          </Link>
        </p>
      </Section>

      {/* Fundstelle des Codes und Berechtigungsnachweis (M3-T04, R13), dann der Bestellweg */}
      <HerstellerWeg name={eintrag.name} lines={eintrag.lines} kontext={{ alle: lines, versand: settings.shipping, ratgeber }} />
      <RubrikAblaufAbschnitt rubrik={ablaufRubrik} titel={direktkauf ? 'Vom Code zum fertigen Schlüssel' : 'Vom Code zur Anfrage'} />

      <Section tone="muted" tight>
        <nav aria-label="Weitere Hersteller">
          <p className="text-caption font-semibold text-foreground-muted">
            {andere.length > 0 ? 'Weitere Hersteller' : 'Weiter im Shop'}
          </p>
          <ul className="mt-3 border-t border-border">
            {[
              ...andere.map((h) => ({ href: herstellerPfad(h.adresse), label: h.name })),
              { href: '/schluessel-nach-code', label: 'Alle Schlüssel nach Code, mit Suche und Filter' },
            ].map((link) => (
              <li key={link.href} className="border-b border-border">
                <Link
                  href={link.href}
                  prefetch={false}
                  className="group flex min-h-touch items-center justify-between gap-4 py-3 text-body font-semibold text-foreground hover:text-accent"
                >
                  {link.label}
                  <GlyphPfeilRechts size={16} className="shrink-0 text-foreground-muted" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Section>
    </>
  );
}
