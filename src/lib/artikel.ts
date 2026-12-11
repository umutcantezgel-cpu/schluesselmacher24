import type { Graph, Product } from 'schema-dts';

import { EIGENE_ARTIKELSEITEN } from '@/lib/artikel-seiten';
import { gepflegt } from '@/lib/codelinie';
import { istBestellbar, VERFUEGBARKEIT_LABEL } from '@/lib/data/shop';
import { formatCents, formatNumber } from '@/lib/format';
import { unitPriceForCodeLine } from '@/lib/pricing';
import { getSiteUrl } from '@/lib/site-url';
import { titelPasst } from '@/lib/titelbreite';
import { artikelVerfuegbarkeit, hatVarianten, lieferbareVarianten, variantePreisdaten } from '@/lib/varianten';
import {
  ELEKTRONIK_SATZ,
  SCHLUESSELTYP_LABEL,
  TEILEARTEN_MIT_MARKE,
  TEILEART_LABEL,
  bauformNamen,
} from '@/lib/data/fahrzeugteile';
import type { FahrzeugReihe, FahrzeugTeil, GehaeuseBauform, ShippingOption, StandardArticle, Verfuegbarkeit } from '@/lib/types';

/* ==========================================================================
   Standardartikel — reine Hilfsfunktionen für Übersicht, Detailseite,
   strukturierte Daten und Sitemap. Laufen im Browser wie auf dem Server.
   Preise kommen ausschließlich aus dem Artikel; es gilt dieselbe
   Staffelregel wie beim Absenden der Bestellung (`unitPriceForCodeLine`).
   ========================================================================== */

type Preisdaten = Pick<StandardArticle, 'priceCents' | 'bulkPrices' | 'maxQty'>;
/** Preisdaten eines Artikels, auf Wunsch mit Varianten (B28-SHOP-01). */
type ArtikelPreisdaten = Preisdaten & Partial<Pick<StandardArticle, 'merkmale' | 'varianten'>>;

export interface Preisstufe {
  minQty: number;
  priceCents: number;
}

/** Adresse eines Artikels; Artikel mit eigener Produktseite (A-124) zeigen dorthin. */
export function artikelPfad(slug: string): string {
  return Object.hasOwn(EIGENE_ARTIKELSEITEN, slug) ? EIGENE_ARTIKELSEITEN[slug] : `/artikel/${slug}`;
}

/**
 * Stückpreise nach Menge, aufsteigend ab 1 Stück.
 *
 * Jede Stufe wird mit derselben Regel berechnet wie im Warenkorb und beim
 * Absenden — so kann die Tabelle nie einen anderen Preis nennen als die
 * Kasse. Staffeln oberhalb der Höchstmenge sind nicht bestellbar und
 * entfallen; Stufen ohne Preisänderung ebenso.
 */
export function preisstufen(article: Preisdaten): Preisstufe[] {
  const schwellen = [
    ...new Set([1, ...(article.bulkPrices ?? []).map((s) => s.minQty)]),
  ]
    .filter((menge) => Number.isInteger(menge) && menge >= 1 && menge <= Math.max(1, article.maxQty))
    .sort((a, b) => a - b);

  const stufen: Preisstufe[] = [];
  for (const minQty of schwellen) {
    const priceCents = unitPriceForCodeLine(article, minQty);
    if (stufen[stufen.length - 1]?.priceCents === priceCents) continue;
    stufen.push({ minQty, priceCents });
  }
  return stufen;
}

/** Index der Stufe, die für die gewählte Menge gilt. */
export function aktiveStufe(stufen: Preisstufe[], menge: number): number {
  return stufen.reduce((treffer, stufe, index) => (menge >= stufe.minQty ? index : treffer), 0);
}

export interface PreisAb {
  /** Niedrigster bestellbarer Stückpreis. */
  cents: number;
  /** Preis für ein Stück. */
  einzelCents: number;
  /** Nur gesetzt, wenn eine Staffel tatsächlich günstiger ist als ein Stück. */
  ab: boolean;
  /** Ab welcher Stückzahl der niedrigste Preis gilt. */
  abMenge: number;
  /** Zahl der Varianten, aus denen der Preis stammt; fehlt ohne Varianten. */
  varianten?: number;
}

/** Niedrigster bestellbarer Stückpreis und ab welcher Menge er gilt. */
function preisAbOhneVarianten(article: Preisdaten): PreisAb {
  const stufen = preisstufen(article);
  const einzel = stufen[0] ?? { minQty: 1, priceCents: article.priceCents };
  const guenstigste = stufen.reduce((best, s) => (s.priceCents < best.priceCents ? s : best), einzel);
  return {
    cents: guenstigste.priceCents,
    einzelCents: einzel.priceCents,
    ab: guenstigste.priceCents < einzel.priceCents,
    abMenge: guenstigste.minQty,
  };
}

/**
 * Niedrigster bestellbarer Stückpreis und ab welcher Menge er gilt. Mit Varianten (B28-SHOP-01) zählen die
 * lieferbaren Varianten (ohne lieferbare alle mit Preis): „ab“ gilt, wenn ihre Preise verschieden sind oder eine
 * Staffel günstiger ist; `einzelCents` ist dann der niedrigste Preis für ein Stück, `varianten` ihre Zahl.
 */
export function preisAb(article: ArtikelPreisdaten): PreisAb {
  if (!hatVarianten(article)) return preisAbOhneVarianten(article);
  const lieferbar = lieferbareVarianten(article);
  const basis = (lieferbar.length ? lieferbar : (article.varianten ?? [])).filter((v) => v.priceCents > 0);
  if (basis.length === 0) return preisAbOhneVarianten(article);
  const je = basis.map((v) => preisAbOhneVarianten(variantePreisdaten(article, v)));
  const guenstigste = je.reduce((best, p) => (p.cents < best.cents ? p : best), je[0]);
  const hoechsterEinzel = Math.max(...je.map((p) => p.einzelCents));
  return {
    cents: guenstigste.cents,
    einzelCents: Math.min(...je.map((p) => p.einzelCents)),
    ab: guenstigste.cents < hoechsterEinzel,
    abMenge: guenstigste.abMenge,
    varianten: basis.length,
  };
}

/** Preis für die Artikelkarte, z. B. „ab 36,00 €“. */
export function preisAbText(article: ArtikelPreisdaten): string {
  const { cents, ab } = preisAb(article);
  return ab ? `ab ${formatCents(cents)}` : formatCents(cents);
}

/**
 * Staffelpreise als Satz, z. B. „Einzelpreis 40,00 € je Stück, ab 5 Stück
 * 36,00 € je Stück.“ — `null`, wenn es keine Staffel gibt.
 */
export function staffelText(article: Preisdaten, beispiel = false): string | null {
  const stufen = preisstufen(article);
  if (stufen.length < 2) return null;
  const [einzel, ...staffeln] = stufen;
  const teile = staffeln.map(
    (s) => `ab ${formatNumber(s.minQty)} Stück ${formatCents(s.priceCents)} je Stück`,
  );
  const anfang = beispiel ? 'Beispielpreise: Einzelpreis' : 'Einzelpreis';
  return `${anfang} ${formatCents(einzel.priceCents)} je Stück, ${teile.join(', ')}.`;
}

/**
 * Text gekürzt an einer Wortgrenze, z. B. für die Meta-Beschreibung, wenn
 * im Backend keine eigene gepflegt ist.
 */
export function kurztext(text: string, max = 160): string {
  const sauber = text.replace(/\s+/g, ' ').trim();
  if (sauber.length <= max) return sauber;
  const schnitt = sauber.slice(0, max - 1);
  const grenze = schnitt.lastIndexOf(' ');
  const basis = grenze > max * 0.6 ? schnitt.slice(0, grenze) : schnitt;
  return `${basis.replace(/[\s,;:.–—-]+$/, '')}…`;
}

/** Versandarten, die für diesen Artikel allein in Frage kommen. */
export function versandartenFuer(
  article: Pick<StandardArticle, 'shippingClass'>,
  shipping: ShippingOption[],
): ShippingOption[] {
  return shipping.filter((option) => option.productClasses.includes(article.shippingClass));
}

/* ---------- Übersicht: Reihenfolge und Filter --------------------------- */

/**
 * Echte Artikel vor Beispielartikeln, sonst in der gepflegten Reihenfolge.
 * So verdrängen die Beispiele keine bestellbaren Artikel.
 */
export function sortiereArtikel<T extends Pick<StandardArticle, 'example'>>(articles: T[]): T[] {
  return [
    ...articles.filter((a) => !a.example),
    ...articles.filter((a) => a.example),
  ];
}

/** Alle Schlagworte, alphabetisch und ohne Doppelungen. */
export function schlagworte(articles: Pick<StandardArticle, 'tags'>[]): string[] {
  const alle = articles.flatMap((a) => a.tags.map((tag) => tag.trim()).filter(Boolean));
  return [...new Set(alle)].sort((a, b) => a.localeCompare(b, 'de'));
}

export interface ArtikelFilter {
  suche?: string;
  /** Ausgewählte Schlagworte — ein Treffer genügt. */
  schlagworte?: string[];
}

type FilterDaten = Pick<StandardArticle, 'name' | 'description' | 'manufacturer' | 'tags'>;

/**
 * Freitext und Schlagworte. Mehrere Suchwörter müssen alle passen, von den
 * gewählten Schlagworten genügt eines — so grenzt die Suche ein, während die
 * Schlagworte das Angebot thematisch öffnen.
 */
export function filterArtikel<T extends FilterDaten>(articles: T[], filter: ArtikelFilter): T[] {
  const woerter = (filter.suche ?? '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  const gewaehlt = new Set(filter.schlagworte ?? []);

  return articles.filter((article) => {
    if (gewaehlt.size > 0 && !article.tags.some((tag) => gewaehlt.has(tag.trim()))) return false;
    if (woerter.length === 0) return true;
    const heuhaufen = [article.name, article.description, article.manufacturer, ...article.tags]
      .join(' ')
      .toLowerCase();
    return woerter.every((wort) => heuhaufen.includes(wort));
  });
}

/* ---------- Artikelliste einer Kategorie (FA-10-10, FA-10-11) ------------ */

/**
 * Suchtitel der Artikelliste einer Kategorie, wenn kein eigener gepflegt ist: der Name der Kategorie. Passt er
 * samt Markenzusatz nicht in die Breite, fallen Wörter vom Ende weg (ohne Auslassungszeichen).
 */
export function artikelKategorieTitel(name: string): string {
  const woerter = name.replace(/\s+/g, ' ').trim().split(' ');
  while (woerter.length > 1 && !titelPasst(woerter.join(' '))) woerter.pop();
  // Kein Bindewort am Ende („Zubehör für“).
  while (woerter.length > 1 && /^(und|oder|für|mit|von|zu|der|die|das|den|im|in|am)$/i.test(woerter[woerter.length - 1])) woerter.pop();
  return woerter.join(' ').replace(/[\s,;:.]+$/, '');
}

/**
 * Suchbeschreibung der Artikelliste einer Kategorie, wenn keine eigene gepflegt ist: mit bestellbarem
 * Artikel der Direktkauf, sonst die Anfrage (R4, R8). Höchstens 160 Zeichen, bei kurzen Namen mindestens 120.
 */
export function artikelKategorieBeschreibung(name: string, direktkauf: boolean): string {
  const kopf = name.replace(/\s+/g, ' ').trim();
  const text = direktkauf
    ? `${kopf}: Artikel direkt bei uns bestellen. Eigenschaften, Lieferumfang und Staffelpreise sehen Sie auf einen Blick. Wir beraten Sie gern.`
    : `${kopf}: Artikel rund um Schlüssel, Schloss und Tür. Zurzeit fragen Sie diese Artikel bei uns an. Wir sagen Ihnen, was zu Ihrem Schloss passt.`;
  return kurztext(text, 160);
}

/* ---------- Suchmaschinen ----------------------------------------------- */

/** Darf der Artikel in Suchmaschinen und in die Sitemap? */
export function istIndexierbar(article: Pick<StandardArticle, 'example' | 'seo'>): boolean {
  return !article.example && !article.seo.noindex;
}

function absoluteUrl(url: string, siteUrl: string): string {
  if (/^https?:\/\//.test(url)) return url;
  return `${siteUrl}${url.startsWith('/') ? '' : '/'}${url}`;
}

/**
 * Produkt mit Angebot für die strukturierten Daten — nur für echte Artikel.
 * Beispielartikel sind nicht bestellbar; ein Angebot wäre eine falsche
 * Aussage. Bewertungen und Marken werden nicht ergänzt: Eine Marke erscheint
 * nur, wenn ein Hersteller gepflegt ist.
 */
export function produktJsonLd(
  article: StandardArticle,
  siteUrl: string = getSiteUrl(),
): Graph | null {
  // Nur bestellbare Artikel tragen ein Angebot: Beispiele, „auf Anfrage“ und „nicht lieferbar“ nicht (R8).
  if (!istBestellbar(article)) return null;
  // Mit Varianten (B28-SHOP-01) zählen nur die lieferbaren; ihre Preise stehen sichtbar in der Tabelle der Seite.
  const mitVarianten = hatVarianten(article);
  const lieferbar = mitVarianten ? lieferbareVarianten(article) : [];
  if (mitVarianten && lieferbar.length === 0) return null;
  const preise = lieferbar.map((v) => unitPriceForCodeLine(variantePreisdaten(article, v), 1));
  const tief = mitVarianten ? Math.min(...preise) : unitPriceForCodeLine(article, 1);
  const hoch = mitVarianten ? Math.max(...preise) : tief;

  const pageUrl = `${siteUrl}${artikelPfad(article.slug)}`;
  const bilder = [
    article.image.bild?.url,
    ...article.gallery.map((bild) => bild.url),
    ...(article.varianten ?? []).map((v) => v.bild?.url),
  ]
    .filter((url): url is string => Boolean(url))
    .map((url) => absoluteUrl(url, siteUrl));
  const hersteller = article.manufacturer.trim();

  const produkt: Product = {
    '@type': 'Product',
    '@id': `${pageUrl}#product`,
    name: article.name,
    description: article.description,
    url: pageUrl,
    mainEntityOfPage: { '@id': `${pageUrl}#webpage` },
    ...(bilder.length ? { image: bilder } : {}),
    // Platzhalter stehen in eckigen Klammern und sind keine Marke.
    ...(hersteller && !hersteller.startsWith('[')
      ? { brand: { '@type': 'Brand', name: hersteller } }
      : {}),
    offers:
      tief === hoch
        ? {
            '@type': 'Offer',
            // Preis für ein Stück, so wie ihn die Kasse berechnet.
            price: (tief / 100).toFixed(2),
            priceCurrency: 'EUR',
            availability: 'https://schema.org/InStock',
            url: pageUrl,
            seller: { '@id': `${siteUrl}/#organization` },
          }
        : {
            // Varianten mit verschiedenen Preisen: Spanne der lieferbaren Varianten für ein Stück.
            '@type': 'AggregateOffer',
            lowPrice: (tief / 100).toFixed(2),
            highPrice: (hoch / 100).toFixed(2),
            offerCount: lieferbar.length,
            priceCurrency: 'EUR',
            availability: 'https://schema.org/InStock',
            url: pageUrl,
            seller: { '@id': `${siteUrl}/#organization` },
          },
  };

  return { '@context': 'https://schema.org', '@graph': [produkt] };
}

/* ---------- Anfrage zu einem Artikel oder einer Kategorie (FA-SHOP-01B) ----- */

/** Adresse der Anfrage zu einer Leistung. */
export const LEISTUNGS_ANFRAGE_PFAD = '/service-und-termin/anfrage';

/** Höchstlänge des Artikel- oder Kategorienamens in der Adresse (wie die Vorbelegung des Felds). */
export const ARTIKEL_ANFRAGE_LAENGE = 80;

/**
 * Anfrage mit dem Namen eines Artikels oder einer Kategorie als Vorbelegung (`artikel=`), damit der Kunde
 * ihn nicht selbst nennen muss. Eine gegebene Anfrage-Adresse (etwa mit `thema` und `anliegen`) bleibt,
 * der Name kommt dazu. Die Anfrage bereinigt ihn wie bei „Code anfragen“ (`vorbelegungAusAdresse`).
 */
export function artikelAnfragePfad(name: string, basis: string = LEISTUNGS_ANFRAGE_PFAD): string {
  const wert = name.replace(/\s+/g, ' ').trim().slice(0, ARTIKEL_ANFRAGE_LAENGE);
  if (!wert) return basis;
  return `${basis}${basis.includes('?') ? '&' : '?'}artikel=${encodeURIComponent(wert)}`;
}

/* ---------- Gehäuse und Ersatzteile (FA-SHOP-02B) ------------------------ */

/** Text für ein Teil mit Passform ohne gepflegte Marke. */
export const FAHRZEUG_FEHLT = 'Fahrzeug nicht angegeben, bitte anfragen';

/** Name einer Reihe aus dem Fahrzeugkatalog; unbekannte Kennungen entfallen. */
export function reiheName(id: string, katalog: ReadonlyArray<Pick<FahrzeugReihe, 'id' | 'reihe'>>): string | undefined {
  return katalog.find((r) => r.id === id)?.reihe;
}

/** „Baujahr 2005 bis 2012“, „ab Baujahr 2005“, „bis Baujahr 2012“ oder nichts. */
export function baujahrText(teil: Pick<FahrzeugTeil, 'baujahrVon' | 'baujahrBis'>): string | undefined {
  const { baujahrVon: von, baujahrBis: bis } = teil;
  if (von && bis) return von === bis ? `Baujahr ${von}` : `Baujahr ${von} bis ${bis}`;
  if (von) return `ab Baujahr ${von}`;
  if (bis) return `bis Baujahr ${bis}`;
  return undefined;
}

/**
 * Fahrzeug eines Teils als Text, so wie gepflegt: Marke mit Reihen und Baujahren. Ohne Marke steht bei
 * markenübergreifenden Teilen „Passt zu jedem Fahrzeug“. Ein Teil mit Passform ohne Marke (unvollständig
 * gepflegt, etwa aus dem JSON-Rückfall) passt laut `fahrzeugPassung` zu keinem Fahrzeug und verspricht
 * darum nichts.
 */
export function fahrzeugText(teil: FahrzeugTeil, katalog: ReadonlyArray<Pick<FahrzeugReihe, 'id' | 'reihe'>>): string {
  if (!teil.marke) return TEILEARTEN_MIT_MARKE.includes(teil.teileart) ? FAHRZEUG_FEHLT : 'Passt zu jedem Fahrzeug';
  const reihen = teil.reihen.map((id) => reiheName(id, katalog)).filter((n): n is string => Boolean(n));
  const basis = reihen.length ? `${teil.marke} ${reihen.join(', ')}` : `${teil.marke}, alle Modelle`;
  const jahre = baujahrText(teil);
  return jahre ? `${basis}, ${jahre}` : basis;
}

/**
 * Angaben eines Fahrzeugteils für die Seite des Artikels, nur was gepflegt ist (R4, R8). Der
 * Kompatibilitätshinweis und der Satz zur Elektronik stehen eigens (`fahrzeugteilHinweise`).
 */
export function fahrzeugteilAngaben(
  teil: FahrzeugTeil,
  quellen: { bauformen: GehaeuseBauform[]; katalog: ReadonlyArray<Pick<FahrzeugReihe, 'id' | 'reihe'>> },
): Array<{ name: string; value: string }> {
  const bauformen = bauformNamen(teil.bauformen, quellen.bauformen);
  return [
    { name: 'Art des Teils', value: TEILEART_LABEL[teil.teileart] },
    { name: 'Fahrzeug', value: fahrzeugText(teil, quellen.katalog) },
    ...(bauformen.length ? [{ name: 'Bauform', value: bauformen.join(', ') }] : []),
    ...(typeof teil.tastenzahl === 'number' ? [{ name: 'Tasten', value: String(teil.tastenzahl) }] : []),
    ...(teil.schluesselarten.length ? [{ name: 'Schlüsseltyp', value: teil.schluesselarten.map((s) => SCHLUESSELTYP_LABEL[s]).join(', ') }] : []),
  ];
}

/**
 * Pflichtsätze eines Fahrzeugteils: Kompatibilitätshinweis und Elektronik. Bei „nur nach Prüfung“
 * verspricht der Satz eine Klärung vor dem Kauf; die Seite zeigt ihn darum nur mit dem Verweis in die
 * Gehäuse-Anfrage (`anfrage: true`), denn der Kassenweg hat keinen Prüfschritt.
 */
export function fahrzeugteilHinweise(teil: Pick<FahrzeugTeil, 'kompatibilitaet' | 'elektronik'>): {
  kompatibilitaet: string;
  elektronik: string;
  anfrage: boolean;
} {
  return { kompatibilitaet: teil.kompatibilitaet.trim(), elektronik: ELEKTRONIK_SATZ[teil.elektronik], anfrage: teil.elektronik === 'pruefung' };
}

/* ---------- Artikelliste: Sortierung, Filter, Adresse (A-110, Plan E1-03, E2-04) ---------- */

/** Artikel je Seite der Artikellisten (A-110). */
export const ARTIKEL_SEITENGROESSE = 24;

/** Felder, die Sortierung, Filter und Zähler der Artikelliste brauchen. */
export type ListenDaten = Pick<StandardArticle, 'name' | 'description' | 'manufacturer' | 'tags' | 'priceCents' | 'bulkPrices' | 'maxQty'> &
  Partial<Pick<StandardArticle, 'availability' | 'merkmale' | 'varianten'>>;

export type Sortierung = 'empfohlen' | 'preis-aufsteigend' | 'preis-absteigend' | 'name';

/** Auswahl „Sortieren nach“; „Empfohlen“ ist die Reihenfolge der Daten. */
export const SORTIERUNGEN: ReadonlyArray<{ wert: Sortierung; label: string }> = [
  { wert: 'empfohlen', label: 'Empfohlen' },
  { wert: 'preis-aufsteigend', label: 'Preis aufsteigend' },
  { wert: 'preis-absteigend', label: 'Preis absteigend' },
  { wert: 'name', label: 'Name A bis Z' },
];

/** Einzelpreis je Stück eines Artikels, wie ihn die Karte zeigt (`preisAb`); 0, wenn es keinen gibt. */
function einzelpreis(artikel: ListenDaten): number {
  return preisAb(artikel).einzelCents;
}

/** Hat der Artikel bei einer Preissortierung einen Platz vorn? Nur lieferbare Artikel mit Preis. */
function sortierbarMitPreis(artikel: ListenDaten): boolean {
  return artikelVerfuegbarkeit(artikel) === 'lieferbar' && einzelpreis(artikel) > 0;
}

/**
 * Reihenfolge der Artikelliste (A-110). „Empfohlen“ bleibt die Reihenfolge der Daten. Preise sortieren nach dem
 * Einzelpreis je Stück (`preisAb`); Artikel ohne Preis, auf Anfrage oder nicht lieferbar stehen dabei immer am
 * Ende, in ihrer Reihenfolge. Namen nach `localeCompare(…, 'de')`. Die Sortierung ist stabil.
 */
export function sortiereListe<T extends ListenDaten>(artikel: T[], sortierung: Sortierung): T[] {
  if (sortierung === 'name') return [...artikel].sort((a, b) => a.name.localeCompare(b.name, 'de'));
  if (sortierung === 'preis-aufsteigend' || sortierung === 'preis-absteigend') {
    const richtung = sortierung === 'preis-aufsteigend' ? 1 : -1;
    const mitPreis = artikel.filter(sortierbarMitPreis).sort((a, b) => (einzelpreis(a) - einzelpreis(b)) * richtung);
    const ohnePreis = artikel.filter((a) => !sortierbarMitPreis(a));
    return [...mitPreis, ...ohnePreis];
  }
  return [...artikel];
}

/** Hersteller als Filterwert: nur gepflegte Namen zählen (`gepflegt`). */
export function herstellerWert(artikel: Pick<StandardArticle, 'manufacturer'>): string | undefined {
  return gepflegt(artikel.manufacturer);
}

/** Gruppen der Filter-Seitenleiste; die Kennung ist zugleich der Name des Adressparameters (`tag`, `hersteller`, `stand`). */
export type ListenGruppe = 'tag' | 'hersteller' | 'stand';

/**
 * Auswahl der Filter. Innerhalb einer Gruppe genügt ein Treffer, zwischen den Gruppen müssen alle passen. Die
 * Suche verlangt alle Wörter, wie bisher (`filterArtikel`). `nurLieferbar` zeigt nur `artikelVerfuegbarkeit` = lieferbar.
 */
export interface ListenFilter {
  suche?: string;
  schlagworte?: string[];
  hersteller?: string[];
  /** Werte aus `artikelVerfuegbarkeit`: lieferbar, auf-anfrage, nicht-lieferbar. */
  stand?: string[];
  nurLieferbar?: boolean;
}

/** Die Artikel, die zur Auswahl passen. Mit `ohne` bleibt die Auswahl einer Gruppe außen vor, z. B. für ihre Zählung. */
export function trefferListe<T extends ListenDaten>(artikel: T[], filter: ListenFilter, ohne?: ListenGruppe): T[] {
  const tags = ohne === 'tag' ? [] : (filter.schlagworte ?? []);
  const hersteller = ohne === 'hersteller' ? [] : (filter.hersteller ?? []);
  const stand = ohne === 'stand' ? [] : (filter.stand ?? []);
  return filterArtikel(artikel, { suche: filter.suche, schlagworte: tags }).filter((a) => {
    if (hersteller.length > 0 && !hersteller.includes(herstellerWert(a) ?? '')) return false;
    if (stand.length > 0 && !stand.includes(artikelVerfuegbarkeit(a))) return false;
    if (filter.nurLieferbar && artikelVerfuegbarkeit(a) !== 'lieferbar') return false;
    return true;
  });
}

/** Gehört der Artikel zu diesem Wert der Gruppe? */
export function listenBesitzt(artikel: ListenDaten, gruppe: ListenGruppe, wert: string): boolean {
  if (gruppe === 'tag') return artikel.tags.some((tag) => tag.trim() === wert);
  if (gruppe === 'hersteller') return herstellerWert(artikel) === wert;
  return artikelVerfuegbarkeit(artikel) === wert;
}

export interface ListenWert {
  wert: string;
  label: string;
}

/**
 * Werte einer Gruppe, wie sie in den Daten vorkommen (nie erfunden): Schlagworte alphabetisch, Hersteller alphabetisch,
 * Verfügbarkeit in der Reihenfolge von `VERFUEGBARKEIT_LABEL`.
 */
export function listenWerte(artikel: ListenDaten[], gruppe: ListenGruppe): ListenWert[] {
  if (gruppe === 'tag') return schlagworte(artikel).map((tag) => ({ wert: tag, label: tag }));
  if (gruppe === 'hersteller') {
    const namen = [...new Set(artikel.map(herstellerWert).filter((n): n is string => Boolean(n)))];
    return namen.sort((a, b) => a.localeCompare(b, 'de')).map((name) => ({ wert: name, label: name }));
  }
  const vorhanden = new Set(artikel.map((a) => artikelVerfuegbarkeit(a)));
  return (Object.keys(VERFUEGBARKEIT_LABEL) as Verfuegbarkeit[])
    .filter((v) => vorhanden.has(v))
    .map((v) => ({ wert: v, label: VERFUEGBARKEIT_LABEL[v] }));
}

/** Zustand der Artikelliste, wie er in der Adresse steht (`sort`, `lieferbar`, `tag`, `hersteller`, `stand`, `q`, `seite`). */
export interface ListenZustand {
  suche: string;
  sortierung: Sortierung;
  nurLieferbar: boolean;
  schlagworte: string[];
  hersteller: string[];
  stand: string[];
  seite: number;
}

export const LISTEN_STANDARD: ListenZustand = {
  suche: '',
  sortierung: 'empfohlen',
  nurLieferbar: false,
  schlagworte: [],
  hersteller: [],
  stand: [],
  seite: 1,
};

const STAND_WERTE = Object.keys(VERFUEGBARKEIT_LABEL);

/** Liest den Zustand aus einer Adresse. Unbekanntes wird verworfen; so bleibt jede Adresse lesbar. */
export function listenZustandAusAdresse(suchteil: string): ListenZustand {
  const parameter = new URLSearchParams(suchteil);
  const sortierung = SORTIERUNGEN.find((s) => s.wert === parameter.get('sort'))?.wert ?? LISTEN_STANDARD.sortierung;
  const seite = Number.parseInt(parameter.get('seite') ?? '', 10);
  return {
    suche: parameter.get('q') ?? '',
    sortierung,
    nurLieferbar: parameter.get('lieferbar') === '1',
    schlagworte: [...new Set(parameter.getAll('tag'))],
    hersteller: [...new Set(parameter.getAll('hersteller'))],
    stand: [...new Set(parameter.getAll('stand'))].filter((s) => STAND_WERTE.includes(s)),
    seite: Number.isInteger(seite) && seite >= 1 ? seite : 1,
  };
}

/** Adresse (Suchteil mit `?`) für einen Zustand; Standardwerte stehen nicht drin. Leer, wenn alles Standard ist. */
export function listenAdresse(zustand: ListenZustand): string {
  const parameter = new URLSearchParams();
  if (zustand.suche.trim()) parameter.set('q', zustand.suche.trim());
  if (zustand.sortierung !== LISTEN_STANDARD.sortierung) parameter.set('sort', zustand.sortierung);
  if (zustand.nurLieferbar) parameter.set('lieferbar', '1');
  zustand.schlagworte.forEach((tag) => parameter.append('tag', tag));
  zustand.hersteller.forEach((name) => parameter.append('hersteller', name));
  zustand.stand.forEach((wert) => parameter.append('stand', wert));
  if (zustand.seite > 1) parameter.set('seite', String(zustand.seite));
  const text = parameter.toString();
  return text ? `?${text}` : '';
}
