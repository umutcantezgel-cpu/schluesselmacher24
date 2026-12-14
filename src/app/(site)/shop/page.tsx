import type { Metadata } from 'next';
import Link from 'next/link';

import {
  getAbusMagtec,
  getBildstellen,
  getBksPz88,
  getCodeLines,
  getCollection,
  getKategorien,
  getRubrik,
  getSettings,
  getShopKategorien,
} from '@/lib/data';
import { ARTIKEL_PFAD, artikelDerKategorie } from '@/lib/data/shop';
import { MAGTEC_PFAD, MAGTEC_POSITION } from '@/lib/abus-magtec/kern';
import { PZ88_POSITION } from '@/lib/bks-pz88/kern';
import type { BksPz88Daten } from '@/lib/bks-pz88/typen';
import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';
import { PREISE_IN_ABSTIMMUNG, preiseBestaetigt } from '@/lib/zylindersystem/kern';
import { codeKategorien, kategoriePfad } from '@/lib/codelinie';
import { formatCents, formatNumber } from '@/lib/format';
import { SYSTEM_BILD, kategorieBildId } from '@/lib/shop/kategorie-bild';
import type { ShopKategorie, StandardArticle } from '@/lib/types';
import { PageHeader } from '@/components/layout/page-header';
import {
  ZylinderKaufAbschnitt,
  kaufkarten,
  zeigtKategorieKauf,
  type Kaufdaten,
  type Zylinderkaufweg,
} from '@/components/shop/zylinder-kauf-abschnitt';
import { RubrikAblaufAbschnitt } from '@/components/rubrik/rubrik-ablauf';
import { Section, SectionHeading } from '@/components/layout/section';
import { SeitenDaten } from '@/components/seo/seiten-daten';
import { AbschlussBand } from '@/components/leistung/abschluss-band';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { KompaktBild } from '@/components/ui/bild-flaeche';
import { ButtonLink } from '@/components/ui/button';
import { KategorieKachel } from '@/components/ui/kategorie-kachel';
import { Wischleiste } from '@/components/ui/wischleiste';
import { GlyphInfo } from '@/components/visual/glyphen/info';

import { ArtikelKachel } from '../artikel/artikel-kachel';
import { zuListenArtikel } from '../artikel/artikel-ansicht';
import { SHOP_SEO, abPreisJeSystem, abPreisKatalog, pz88SeitenAb, anzahlJeKategorie, istKaufweg, kategorieWeg, sofortLieferbare, zeigtZylinderSysteme } from './kategorie-weg';

export const metadata: Metadata = {
  title: SHOP_SEO.title,
  description: SHOP_SEO.description,
  alternates: { canonical: '/shop' },
};

const CRUMBS = [{ href: '/shop', label: 'Shop' }];

/** Wie viele Artikel das Band „Sofort lieferbar“ zeigt (A-110). */
const BAND_MAX = 8;

/**
 * Zylinder als einzelne Produkte im Band „Sofort bestellbar“ (A-120). Ohne Schließplan und ABUS Magtec: Beide haben
 * in „Direkt bestellen“ schon ihre Kachel, der Schließplan ohne Betrag, Magtec mit „Preise in Abstimmung“.
 */
const SHOP_KAUFWEGE: readonly Zylinderkaufweg[] = ['bks-einzel', 'bks-sperr', 'bks-gefahrenfunktion', 'gz', 'gz-gefahrenfunktion'];

/** Zahl mit Wort hinter der Kachel („8 Produkte“, „1 Produkt“, „8 Artikel“); ohne Produkte keine Zeile. */
function zahlText(kategorie: Pick<ShopKategorie, 'art'>, zahl: number): string | undefined {
  if (zahl <= 0) return undefined;
  if (kategorie.art === 'codeprodukte') return zahl === 1 ? '1 Produkt' : `${formatNumber(zahl)} Produkte`;
  return `${formatNumber(zahl)} Artikel`;
}

/** Konfigurator-Kategorie der gleichschließenden Zylinder (wie `zeigtZylinderSysteme`). */
function istZylinderKonfigurator(kategorie: Pick<ShopKategorie, 'art' | 'ziel'>): boolean {
  return kategorie.art === 'konfigurator' && kategorie.ziel.startsWith('/gleichschliessende-zylinder');
}

/**
 * Einstiege für die gleichschließenden Systeme (A-110): BKS PZ 88 und ABUS Magtec mit ihrer Übersicht als Ziel
 * und den Wegen Einzel- und Sperrschließung als Links. Preise und Freigabe kommen aus den Daten.
 */
function systemEinstiege(bks: BksPz88Daten, magtec: AbusMagtecDaten, artikel: readonly StandardArticle[]) {
  return [
    {
      id: 'bks-pz-88',
      titel: 'BKS PZ 88',
      href: '/bks-pz-88',
      bildId: SYSTEM_BILD['bks-pz-88'],
      // Seite /bks-pz-88 mit Artikel nach Größe (A-124): kleinster Preis der Seite.
      ab: pz88SeitenAb(bks, artikel),
      bestaetigt: preiseBestaetigt(bks) || pz88SeitenAb(bks, artikel) !== null,
      wege: Object.values(PZ88_POSITION).map((w) => ({ href: w.konfigurator, label: w.label })),
    },
    {
      id: 'abus-magtec',
      titel: 'ABUS Magtec.1500',
      href: MAGTEC_PFAD,
      bildId: SYSTEM_BILD['abus-magtec'],
      ab: abPreisJeSystem(magtec),
      bestaetigt: preiseBestaetigt(magtec),
      wege: Object.values(MAGTEC_POSITION).map((w) => ({ href: w.konfigurator, label: w.label })),
    },
  ];
}

/**
 * Shop-Übersicht (FA-10, FA-SHOP-01B Punkt 1; A-110, Plan E1-11): oben „Direkt bestellen“ mit den Kaufwegen,
 * darunter das Band „Sofort lieferbar“, dann „Auf Anfrage“ für alle übrigen Kategorien. Ob ein Weg ein Kaufweg
 * oder eine Anfrage ist, entscheidet `kategorieWeg` mit der Zahl der Produkte. Verborgene Kategorien erscheinen
 * nicht. Der Termin für Autoschlüssel bleibt ein eigener Weg.
 */
export default async function ShopSeite() {
  const [sichtbar, alle, lines, artikel, settings, bks, magtec, zylinderKatalog, fotos] = await Promise.all([
    getShopKategorien(),
    getKategorien(),
    getCodeLines(),
    getCollection('standardArticles'),
    getSettings(),
    getBksPz88(),
    getAbusMagtec(),
    getCollection('cylinderCatalog'),
    getBildstellen(),
  ]);
  // Ab-Preis des Konfigurators für gleichschließende Zylinder, wie bei den Systemen (Plan „Direkt kaufen“ 12/2026).
  const gzAb = abPreisKatalog(zylinderKatalog);
  // Rubrik „Onlineshop“ (B28-SHOP-01): Ziel der Hub-Kachel; Übergang und Ablauf aus ihren Daten.
  const rubrik = await getRubrik('onlineshop');
  const haupt = sichtbar.filter((k) => !k.eltern);
  // Unterkategorien der Codeprodukte mit Linien; ohne Linien hätten sie nichts zu zeigen.
  const unterCode = codeKategorien(alle, lines).filter((k) => k.lines.length > 0);
  // Je Kategorie nur ihre eigenen Produkte, Unterkategorien eingeschlossen.
  const anzahlen = anzahlJeKategorie(alle, haupt, { codeprodukte: lines, artikel });
  // Die erste Artikel-Kategorie hat ihre Liste unter /artikel, weitere ihre eigene (FA-10-11).
  const ersteArtikelId = haupt.find((k) => k.art === 'artikel')?.id;
  // Die Systeme nur mit sichtbarer Konfigurator-Kategorie für gleichschließende Zylinder (wie früher ihre Einstiege).
  const zeigtZylinder = zeigtZylinderSysteme(haupt);
  // Daten der Zylinderkarten, wie `ladeKaufdaten()` sie liefert, aus den schon geladenen Daten (A-120).
  const kaufDaten: Kaufdaten = { zeigen: zeigtZylinder, bks, katalog: zylinderKatalog, fotos };
  // Zeigt /artikel sofort bestellbare Zylinder, führt die erste Artikel-Kategorie ohne Artikel dorthin (A-120); dieselbe
  // Regel wie die Liste selbst und das Menü (KAUFWEGE_JE_KATEGORIE nach ihrer Kennung).
  const artikelZylinder = zeigtKategorieKauf(ersteArtikelId, { ...kaufDaten, magtec });

  const wege = haupt.map((kategorie) => {
    const zahl = anzahlen.get(kategorie.id) ?? 0;
    return {
      kategorie,
      zahl,
      weg: kategorieWeg(kategorie, zahl, kategorie.id === ersteArtikelId, { zylinder: artikelZylinder }),
      kauf: istKaufweg(kategorie, zahl),
    };
  });
  const kaufwege = wege.filter((w) => w.kauf);
  const anfragen = wege.filter((w) => !w.kauf);
  // Band und Zähler beziehen sich auf die Liste, zu der „Alle Artikel“ führt (/artikel): die erste Artikel-Kategorie
  // mit ihren Unterkategorien und den Artikeln ohne Kategorie (A-110). Der Zähler ist die Zahl dieser Liste.
  const artikelListe = artikelDerKategorie(alle, artikel, ersteArtikelId ?? '', true);
  const sofort = sofortLieferbare(artikelListe);
  const band = sofort.slice(0, BAND_MAX);
  const systeme = zeigtZylinder ? systemEinstiege(bks, magtec, artikel) : [];
  // Schließplan (A-119, L-05): unter denselben Bedingungen wie seine Kaufkarte und wie die Systeme, ohne Betrag, weil
  // der Preis erst im Plan entsteht. Er steht direkt hinter der Kachel des Zylinder-Konfigurators.
  const [plan] = zeigtZylinder ? kaufkarten(['schliessplan'], { bks, katalog: zylinderKatalog }) : [];
  const planNach = plan ? kaufwege.findIndex((w) => istZylinderKonfigurator(w.kategorie)) : -1;
  const mitPlan = planNach >= 0 ? 1 : 0;
  /** Position im Raster für die Bento-Welle: Hinter dem Konfigurator rückt alles um die Schließplan-Kachel weiter. */
  const rasterIndex = (index: number) => index + (mitPlan && index > planNach ? 1 : 0);

  // Kacheln „Direkt bestellen“: Kategorien mit Kaufweg in der Reihenfolge der Daten (hinter dem Konfigurator der
  // Schließplan), danach BKS PZ 88 und ABUS Magtec.
  const kacheln = [
    ...kaufwege.flatMap(({ kategorie, zahl, weg }, index) => [
      <li key={kategorie.id} id={kategorie.slug} className="min-w-0 scroll-mt-28">
        <KategorieKachel
          titel={kategorie.name}
          href={weg.href}
          bildId={kategorieBildId(kategorie.slug)}
          kaufweg
          hinweis={zahlText(kategorie, zahl)}
          ueberschrift="h3"
          className="min-w-0"
          index={rasterIndex(index)}
          zusatz={
            kategorie.art === 'konfigurator' && kategorie.ziel.startsWith('/gleichschliessende-zylinder') && gzAb !== null ? (
              <>
                <p className="text-body text-foreground-muted">
                  ab <span className="font-bold tabular-nums text-foreground">{formatCents(gzAb)}</span>
                </p>
                <PreisHinweis alle className="mt-1" />
              </>
            ) : undefined
          }
        />
      </li>,
      ...(plan && index === planNach
        ? [
            <li key={plan.weg} id="schliessplan" className="min-w-0 scroll-mt-28">
              <KategorieKachel
                titel={plan.titel}
                href={plan.href}
                bildId={plan.bildId}
                kaufweg
                ueberschrift="h3"
                className="min-w-0"
                index={index + 1}
                hinweis={plan.text}
                zusatz={plan.hinweis ? <p className="text-small font-semibold text-foreground">{plan.hinweis}</p> : undefined}
              />
            </li>,
          ]
        : []),
    ]),
    ...systeme.map((system, i) => (
      <li key={system.id} className="min-w-0">
        <KategorieKachel
          titel={system.titel}
          href={system.href}
          bildId={system.bildId}
          kaufweg
          ueberschrift="h3"
          className="min-w-0"
          index={kaufwege.length + mitPlan + i}
          zusatz={
            <>
              {system.ab !== null ? (
                <>
                  <p className="text-body text-foreground-muted">
                    ab <span className="font-bold tabular-nums text-foreground">{formatCents(system.ab)}</span>
                  </p>
                  <PreisHinweis alle className="mt-1" />
                </>
              ) : (
                <p className="text-small font-semibold text-foreground">{PREISE_IN_ABSTIMMUNG}.</p>
              )}
              <ul className="mt-2 flex flex-col">
                {system.wege.map((weg) => (
                  <li key={weg.href}>
                    <Link
                      href={weg.href}
                      prefetch={false}
                      className="inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline"
                    >
                      {weg.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          }
        />
      </li>
    )),
  ];

  return (
    <>
      <SeitenDaten pfad="/shop" name="Shop" beschreibung={SHOP_SEO.description} crumbs={CRUMBS} />

      {/* Kopfbild H03 aus der Hero-Familie (A-121): Autoschlüssel, Hausschlüssel und Transponder, das Sortiment des Shops. */}
      <PageHeader
        art="themenwelt"
        bild={{ bildId: 'H03' }}
        bildAuftritt="iris"
        eyebrow="Shop"
        title="Was möchten Sie bestellen?"
        lead="Hier sehen Sie alle Kategorien. Manches bestellen Sie direkt, anderes fragen Sie bei uns an."
        crumbs={CRUMBS}
        bereich="schluessel-nach-code"
        rubrik={rubrik}
      />

      {kacheln.length > 0 && (
        <Section tight labelledBy="direkt-titel">
          {/* Neutral gefasst: ABUS Magtec ohne freigegebene Preise endet in einer Anfrage (Gegenprüfung P9, R4). */}
          <SectionHeading
            id="direkt-titel"
            title="Direkt bestellen"
            lead={systeme.length > 0 ? 'Diese Kategorien und Systeme wählen Sie direkt im Shop aus.' : 'Diese Kategorien wählen Sie direkt im Shop aus.'}
          />
          <ul className="grid grid-cols-2 gap-kachel lg:grid-cols-4 lg:gap-6">{kacheln}</ul>
        </Section>
      )}

      {/* Zylinder als einzelne Produkte mit Ab-Preis und Pflichtzusatz (A-120): jeder Weg, der heute in den Warenkorb
          führt. Ohne bestellbaren Weg entfällt der Abschnitt; keine Strukturdaten (R8). */}
      <ZylinderKaufAbschnitt
        daten={kaufDaten}
        id="zylinder"
        titel="Sofort bestellbar"
        wege={SHOP_KAUFWEGE}
        lead="Zylinder nach Maß: Bauform und Maße wählen, dann in den Warenkorb."
      />

      {band.length > 0 && (
        <Section
          tight
          labelledBy="sofort-titel"
          link={{ href: ARTIKEL_PFAD, label: 'Alle Artikel', anzahl: artikelListe.length }}
        >
          <SectionHeading
            id="sofort-titel"
            title="Sofort lieferbar"
            lead="Standardartikel, die lieferbar sind und sich direkt in den Warenkorb legen lassen."
            link={{ href: ARTIKEL_PFAD, label: 'Alle Artikel', anzahl: artikelListe.length }}
          />
          <Wischleiste labelledBy="sofort-titel" spalten={4}>
            {band.map((artikelDaten) => (
              <ArtikelKachel key={artikelDaten.id} article={zuListenArtikel(artikelDaten)} />
            ))}
          </Wischleiste>
          {/* Pflichtzusatz zu den Artikelpreisen im Band, wie auf /artikel (R9, G9). */}
          <PreisHinweis alle className="mt-6" />
        </Section>
      )}

      {anfragen.length > 0 && (
        <Section tight labelledBy="anfrage-titel">
          <SectionHeading id="anfrage-titel" title="Auf Anfrage" lead="Diese Kategorien fragen Sie bei uns an." />
          <ol className="border-t border-border">
            {anfragen.map(({ kategorie, zahl, weg }) => {
              const unter = kategorie.art === 'codeprodukte' ? unterCode.filter((k) => k.kategorie.eltern === kategorie.id) : [];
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
                      <ButtonLink href={weg.href} variant="outline" prefetch={false} pfeil>
                        {weg.label}
                        <span className="sr-only">: {kategorie.name}</span>
                      </ButtonLink>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </Section>
      )}

      {/* Vorgabe des Inhabers (Abschnitt 10): Der Terminbereich für Autoschlüssel bleibt getrennt. */}
      <Section tight>
        <p className="flex max-w-measure items-start gap-2 text-small text-foreground-muted">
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
