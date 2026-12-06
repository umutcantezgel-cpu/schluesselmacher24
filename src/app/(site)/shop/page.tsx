import type { Metadata } from 'next';
import Link from 'next/link';

import { getCodeLines, getCollection, getKategorien, getRubrik, getSettings, getShopKategorien } from '@/lib/data';
import { MAGTEC_POSITION } from '@/lib/abus-magtec/kern';
import { PZ88_POSITION } from '@/lib/bks-pz88/kern';
import { codeKategorien, kategoriePfad } from '@/lib/codelinie';
import { formatNumber } from '@/lib/format';
import { PageHeader } from '@/components/layout/page-header';
import { RubrikAblaufAbschnitt } from '@/components/rubrik/rubrik-ablauf';
import { Section, SectionHeading } from '@/components/layout/section';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { KompaktBild } from '@/components/ui/bild-flaeche';
import { ButtonLink } from '@/components/ui/button';
import { GlyphInfo } from '@/components/visual/glyphen/info';

import { SHOP_SEO, anzahlJeKategorie, kategorieWeg } from './kategorie-weg';

export const metadata: Metadata = {
  title: SHOP_SEO.title,
  description: SHOP_SEO.description,
  alternates: { canonical: '/shop' },
};

const CRUMBS = [{ href: '/shop', label: 'Shop' }];

/**
 * BKS PZ 88 (Einzel- und Sperrschließung) und ABUS Magtec.1500 (Einzelschließung, gleichschließend, B28-MAGTEC-01)
 * als eigene Einstiege bei den gleichschließenden Zylindern.
 */
const SYSTEM_EINSTIEGE = [...Object.values(PZ88_POSITION), ...Object.values(MAGTEC_POSITION)].map((weg) => ({
  href: weg.konfigurator,
  label: weg.label,
}));

/**
 * Einstieg in den Shop nach Kategorien (FA-10, FA-SHOP-01B Punkt 1): die
 * sichtbaren Hauptkategorien des Inhabers aus den Daten, in seiner
 * Reihenfolge, jede mit ihrem Weg. Ohne Produkte sagt die Kategorie das
 * ehrlich und führt in die passende Anfrage. Verborgene Kategorien erscheinen
 * nicht. Der Termin für Autoschlüssel bleibt ein eigener Weg.
 */
export default async function ShopSeite() {
  const [sichtbar, alle, lines, artikel, settings] = await Promise.all([
    getShopKategorien(),
    getKategorien(),
    getCodeLines(),
    getCollection('standardArticles'),
    getSettings(),
  ]);
  // Rubrik „Onlineshop“ (B28-SHOP-01): Ziel der Hub-Kachel; Übergang und Ablauf aus ihren Daten.
  const rubrik = await getRubrik('onlineshop');
  const haupt = sichtbar.filter((k) => !k.eltern);
  // Unterkategorien der Codeprodukte mit Linien; ohne Linien hätten sie nichts zu zeigen.
  const unterCode = codeKategorien(alle, lines).filter((k) => k.lines.length > 0);
  // Je Kategorie nur ihre eigenen Produkte, Unterkategorien eingeschlossen.
  const anzahlen = anzahlJeKategorie(alle, haupt, { codeprodukte: lines, artikel });
  // Die erste Artikel-Kategorie hat ihre Liste unter /artikel, weitere ihre eigene (FA-10-11).
  const ersteArtikelId = haupt.find((k) => k.art === 'artikel')?.id;

  return (
    <>
      <SeitenDaten pfad="/shop" name="Shop" beschreibung={SHOP_SEO.description} crumbs={CRUMBS} />

      <PageHeader
        art="themenwelt"
        eyebrow="Shop"
        title="Was möchten Sie bestellen?"
        lead="Hier sehen Sie alle Kategorien. Manches bestellen Sie direkt, anderes fragen Sie bei uns an."
        crumbs={CRUMBS}
        bereich="schluessel-nach-code"
        rubrik={rubrik}
      />

      <Section tight labelledBy="kategorien-titel">
        <SectionHeading id="kategorien-titel" title="Alle Kategorien" />
        <ol className="mt-8 border-t border-border">
          {haupt.map((kategorie) => {
            const zahl = anzahlen.get(kategorie.id) ?? 0;
            const weg = kategorieWeg(kategorie, zahl, kategorie.id === ersteArtikelId);
            const unter = kategorie.art === 'codeprodukte' ? unterCode.filter((k) => k.kategorie.eltern === kategorie.id) : [];
            // Eigene Einstiege neben dem Konfigurator (B28-SHOP-01, B28-MAGTEC-01): die Wege für BKS PZ 88 und ABUS Magtec.
            const einstiege = kategorie.art === 'konfigurator' && kategorie.ziel.startsWith('/gleichschliessende-zylinder') ? SYSTEM_EINSTIEGE : [];
            // Foto der Kategorie nur, wenn die Inhaberin eines hinterlegt hat; ohne Foto bleibt die Zeile wie bisher.
            const foto = kategorie.bild?.bild ? kategorie.bild : undefined;
            return (
              <li key={kategorie.id} id={kategorie.slug} className="scroll-mt-28 border-b border-border py-6">
                <div className="grid gap-4 md:grid-cols-12 md:items-start md:gap-gutter">
                  <div className="min-w-0 md:col-span-8">
                    {foto && <KompaktBild slot={foto} className="mb-3 max-w-48" sizes="12rem" />}
                    <h3 className="text-title-sm font-semibold text-foreground">{kategorie.name}</h3>
                    <p className="mt-1 max-w-measure text-body text-foreground-muted">{kategorie.beschreibung}</p>
                    {zahl > 0 && (
                      <p className="mt-2 text-caption tabular-nums text-foreground-muted">
                        {formatNumber(zahl)} {kategorie.art === 'codeprodukte' ? (zahl === 1 ? 'Produkt' : 'Produkte') : 'Artikel'}
                      </p>
                    )}
                    {weg.hinweis && (
                      <p className="mt-3 flex max-w-measure items-start gap-2 text-small text-foreground-muted">
                        <GlyphInfo size={16} className="mt-0.5 shrink-0" />
                        <span>{weg.hinweis}</span>
                      </p>
                    )}
                    {einstiege.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-x-6" aria-label={`Weitere Einstiege: ${kategorie.name}`}>
                        {einstiege.map((einstieg) => (
                          <li key={einstieg.href}>
                            <Link
                              href={einstieg.href}
                              prefetch={false}
                              className="inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline"
                            >
                              {einstieg.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                    {unter.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-x-6">
                        {unter.map(({ kategorie: k }) => (
                          <li key={k.id}>
                            <Link
                              href={kategoriePfad(k.slug)}
                              prefetch={false}
                              className="inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline"
                            >
                              {k.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="md:col-span-4 md:justify-self-end">
                    <ButtonLink href={weg.href} variant={zahl > 0 || kategorie.art === 'konfigurator' ? 'primary' : 'outline'} prefetch={false} pfeil>
                      {weg.label}
                      <span className="sr-only">: {kategorie.name}</span>
                    </ButtonLink>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Vorgabe des Inhabers (Abschnitt 10): Der Terminbereich für Autoschlüssel bleibt getrennt. */}
        <p className="mt-8 flex max-w-measure items-start gap-2 text-small text-foreground-muted">
          <GlyphInfo size={16} className="mt-0.5 shrink-0" />
          <span>
            Einen Termin für Ihren Autoschlüssel in unserer Werkstatt fragen Sie getrennt vom Shop an, im
            Bereich{' '}
            <Link href="/autoschluessel" className="font-semibold text-accent hover:underline">
              Autoschlüssel
            </Link>
            .
          </span>
        </p>
      </Section>

      <RubrikAblaufAbschnitt rubrik={rubrik} titel="So bestellen Sie im Shop" tone="muted" />

      <AbschlussBand settings={settings} anfrage={{ href: '/service-und-termin/anfrage', label: 'Anfrage zu einer Leistung' }} />
    </>
  );
}
