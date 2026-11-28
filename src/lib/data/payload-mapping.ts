/**
 * Übersetzung zwischen den Payload-Dokumenten (deutsche Feldnamen, Beträge in
 * Euro) und den Typen der Seite (`src/lib/types.ts`, Beträge in Cent).
 *
 * `…ZuSeite` liest Dokumente für die Seite, `…ZuPayload` erzeugt Daten für den
 * Seed. Beide Richtungen zusammen sind verlustfrei — das prüft
 * `payload-mapping.test.ts` mit allen bisherigen Inhalten.
 */
import type { RequiredDataFromCollectionSlug } from 'payload';

import type {
  AutoschluesselLeistungen,
  Bauformen,
  Einsatzgebiete,
  Einstellungen,
  Fahrzeugmarken,
  Hersteller,
  Kategorien,
  Leistungsseiten,
  Medien,
  Preisgruppen,
  Preisregeln,
  Produkte,
  Ratgeber,
  Fahrzeugreihen,
  Rubriken,
  Seiten,
  Sperrtage,
  Tutorials,
  UmbauBeispiele,
  Vorgaenge,
  Zylinderkatalog,
} from '@/payload-types';
import { istAuftragsweg, plzMusterAusText, restbetragCents } from '../auftragsweg';
import { fruehestensTag, istRestZahlart } from '../autoschluessel-anfrage';
import { istEinsendung } from '../einsenden/vorgang';
import { STANDARD_VARIANTEN, istVariantenKennung, variantenAus } from '../versand/varianten';
import { rabattAusPreis, staffelPreis } from '../staffel';
import { TEILEARTEN_MIT_MARKE } from './fahrzeugteile';
import { istTutorialOrt } from '../tutorials/orte';
import { istYoutubeKennung } from '../tutorials/youtube';
import type {
  ApprovalInfo,
  TerminFreigabeInfo,
  AreaKey,
  ArtikelMerkmal,
  ArtikelVariante,
  EinsendeVariante,
  BlockedDay,
  BusinessRecord,
  CarKeyService,
  CityPage,
  CodeLine,
  CylinderCatalog,
  Guide,
  ImageSlot,
  InfoHint,
  KeyKind,
  LegalTexts,
  MailLogEntry,
  MediaImage,
  PageContent,
  PaymentInfo,
  ProductSafetyInfo,
  RecordConsents,
  RichTextDocument,
  ShipmentInfo,
  EinsendeSendung,
  PricingGroup,
  PricingRule,
  ReferralInfo,
  RemainderInfo,
  PayoutInfo,
  RefundInfo,
  FahrzeugReihe,
  Rubrik,
  SeoFields,
  ServicePage,
  StandardArticle,
  Settings,
  ShopHersteller,
  ShopKategorie,
  VehicleMake,
  VehicleModelSeo,
  Verfuegbarkeit,
  FahrzeugTeil,
  GehaeuseBauform,
  UmbauBeispiel,
  VergleichsBild,
  Tutorial,
  TutorialSchritt,
  TutorialVideo,
} from '@/lib/types';

/* ---------- Grundbausteine ----------------------------------------------- */

export const zuCent = (euro: number | null | undefined): number => Math.round(Number(euro ?? 0) * 100);
export const zuEuro = (cent: number | null | undefined): number => Math.round(Number(cent ?? 0)) / 100;
const optCent = (euro: number | null | undefined) =>
  euro === null || euro === undefined ? undefined : zuCent(euro);
const optEuro = (cent: number | null | undefined) =>
  cent === null || cent === undefined ? undefined : zuEuro(cent);
const opt = <T>(value: T | null | undefined): T | undefined => (value === null ? undefined : value);
const optText = (value: string | null | undefined): string | undefined => (value ? value : undefined);

type BildGruppe = {
  motiv?: string | null;
  format?: ImageSlot['ratio'] | null;
  bild?: number | Medien | null;
  hinweis?: string | null;
} | null | undefined;

/** Payload liefert Bildverweise je nach Tiefe als Zahl oder als Dokument. */
const MEDIEN_PFAD = '/api/medien/file/';

/**
 * Pfad eines Fotos für next/image — immer relativ und nur unter
 * /api/medien/file/. Payload liefert mit gesetzter `serverURL` (Produktion)
 * absolute Adressen, das Ablage-Plugin hängt `?prefix=…` an. Next.js lehnt
 * Suchparameter bei lokalen Bildern ohne Freigabe ab, und fremde Hosts sind
 * nicht freigegeben. Ohne `prefix` findet die Auslieferung die Datei über
 * ihren Namen (@payloadcms/plugin-cloud-storage, getFilePrefix).
 */
export function medienPfad(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  try {
    const { pathname } = new URL(url, 'http://x');
    return pathname.startsWith(MEDIEN_PFAD) ? pathname : undefined;
  } catch {
    return undefined;
  }
}

function medienBild(bild: number | Medien | null | undefined, motiv: string): MediaImage | undefined {
  if (!bild || typeof bild === 'number') return undefined;
  const url = medienPfad(bild.sizes?.mittel?.url ?? bild.url);
  if (!url) return undefined;
  return {
    url,
    alt: bild.alt || motiv,
    width: bild.sizes?.mittel?.width ?? bild.width ?? undefined,
    height: bild.sizes?.mittel?.height ?? bild.height ?? undefined,
  };
}

export function bildZuSeite(gruppe: BildGruppe, fallbackMotiv: string, fallbackFormat: ImageSlot['ratio'] = '16/9'): ImageSlot {
  const motif = gruppe?.motiv || fallbackMotiv;
  const slot: ImageSlot = { motif, ratio: gruppe?.format || fallbackFormat };
  if (gruppe?.hinweis) slot.note = gruppe.hinweis;
  const bild = medienBild(gruppe?.bild, motif);
  if (bild) slot.bild = bild;
  return slot;
}

export function bildZuPayload(slot: ImageSlot | undefined) {
  if (!slot) return undefined;
  return { motiv: slot.motif, format: slot.ratio, hinweis: slot.note ?? null };
}

type SeoGruppe = {
  titel?: string | null;
  beschreibung?: string | null;
  interneLinks?: { href: string; label: string }[] | null;
  noindex?: boolean | null;
  canonical?: string | null;
  socialBild?: BildGruppe;
} | null | undefined;

export function seoZuSeite(seo: SeoGruppe, fallbackTitel: string): SeoFields {
  const result: SeoFields = {
    title: seo?.titel || fallbackTitel,
    description: seo?.beschreibung ?? '',
    internalLinks: (seo?.interneLinks ?? []).map(({ href, label }) => ({ href, label })),
  };
  if (seo?.socialBild?.motiv || (seo?.socialBild?.bild && typeof seo.socialBild.bild !== 'number')) {
    result.socialImage = bildZuSeite(seo.socialBild, fallbackTitel);
  }
  if (seo?.noindex) result.noindex = true;
  if (seo?.canonical) result.canonical = seo.canonical;
  return result;
}

/**
 * Eigene Suchmaschinen-Angaben — nur, wenn im Backend etwas eingetragen ist.
 * Nicht eingetragene Texte bleiben leer (kein Rückfall auf einen Titel), damit
 * die Seite erkennt, wo sie ihren eigenen Text erzeugt.
 */
export function eigeneSeoZuSeite(seo: SeoGruppe): SeoFields | undefined {
  const links = seo?.interneLinks ?? [];
  const bild = seo?.socialBild;
  const mitBild = Boolean(bild?.motiv || (bild?.bild && typeof bild.bild !== 'number'));
  if (!seo?.titel && !seo?.beschreibung && !seo?.noindex && !seo?.canonical && !links.length && !mitBild) return undefined;
  return seoZuSeite(seo, '');
}

export function seoZuPayload(seo: SeoFields) {
  return {
    titel: seo.title,
    beschreibung: seo.description,
    interneLinks: seo.internalLinks.map(({ href, label }) => ({ href, label })),
    noindex: seo.noindex ?? false,
    canonical: seo.canonical ?? null,
    socialBild: bildZuPayload(seo.socialImage),
  };
}

type InfoGruppe = { titel: string; text: string; grafik?: BildGruppe } | null | undefined;

function infoZuSeite(info: InfoGruppe): InfoHint {
  const hint: InfoHint = { title: info?.titel ?? '', body: info?.text ?? '' };
  if (info?.grafik?.motiv || (info?.grafik?.bild && typeof info.grafik.bild !== 'number')) {
    hint.figure = bildZuSeite(info.grafik, info.titel, '4/3');
  }
  return hint;
}

function infoZuPayload(info: InfoHint) {
  return { titel: info.title, text: info.body, grafik: bildZuPayload(info.figure) };
}

const kennung = (doc: { kennung?: string | null; slug?: string | null; id: number | string }) =>
  doc.kennung || doc.slug || String(doc.id);

/** Kennung eines Verweises, egal ob als Zahl oder als Dokument geliefert. */
function verweisKennung(
  wert: number | { kennung?: string | null; slug?: string | null; id: number } | null | undefined,
  kennungen?: Map<number, string>,
): string {
  if (!wert) return '';
  if (typeof wert === 'number') return kennungen?.get(wert) ?? String(wert);
  return kennung(wert);
}

type GpsrGruppe = {
  herstellerName?: string | null;
  herstellerAnschrift?: string | null;
  herstellerEmail?: string | null;
  herstellerWebsite?: string | null;
  produktkennung?: string | null;
  sicherheitshinweise?: string | null;
} | null | undefined;

/** Nur gefüllte Angaben; ohne Angaben `undefined`. */
export function gpsrZuSeite(gruppe: GpsrGruppe): ProductSafetyInfo | undefined {
  const felder: ProductSafetyInfo = {
    manufacturerName: optText(gruppe?.herstellerName),
    manufacturerAddress: optText(gruppe?.herstellerAnschrift),
    manufacturerEmail: optText(gruppe?.herstellerEmail),
    manufacturerWebsite: optText(gruppe?.herstellerWebsite),
    productId: optText(gruppe?.produktkennung),
    safetyNotes: optText(gruppe?.sicherheitshinweise),
  };
  const gesetzt = Object.entries(felder).filter(([, value]) => value !== undefined);
  return gesetzt.length ? (Object.fromEntries(gesetzt) as ProductSafetyInfo) : undefined;
}

export function gpsrZuPayload(info: ProductSafetyInfo | undefined) {
  if (!info) return undefined;
  return {
    herstellerName: info.manufacturerName,
    herstellerAnschrift: info.manufacturerAddress,
    herstellerEmail: info.manufacturerEmail,
    herstellerWebsite: info.manufacturerWebsite,
    produktkennung: info.productId,
    sicherheitshinweise: info.safetyNotes,
  };
}

/* ---------- Artikel: gemeinsame Felder (FA-SHOP-01) --------------------- */

/** Datenbank-IDs je Kennung für die Verweise eines Artikels (Seed und Import). */
export interface ProduktVerweise {
  kategorien?: Map<string, number>;
  hersteller?: Map<string, number>;
  /** Bauformen und Reihen des Fahrzeugkatalogs für Gehäuse und Ersatzteile (FA-SHOP-02). */
  bauformen?: Map<string, number>;
  fahrzeugreihen?: Map<string, number>;
}

type ShopVerweis = number | { id: number; kennung?: string | null; slug?: string | null; name?: string | null } | null | undefined;

/**
 * Felder, die alle Artikelarten teilen: Hersteller aus der Stammliste (sonst der
 * alte Freitext), Kategorie und Verfügbarkeit. Nur gesetzte Werte kommen zurück;
 * `lieferbar` ist der Normalfall und wird nicht eigens geführt.
 */
function shopFelderZuSeite(doc: Produkte): {
  manufacturer: string;
  extra: { availability?: Verfuegbarkeit; categoryId?: string; manufacturerId?: string };
} {
  const auswahl = doc.herstellerAuswahl as ShopVerweis;
  const extra: { availability?: Verfuegbarkeit; categoryId?: string; manufacturerId?: string } = {};
  let manufacturer = doc.hersteller ?? '';
  if (auswahl && typeof auswahl === 'object') {
    manufacturer = auswahl.name ?? manufacturer;
    extra.manufacturerId = kennung(auswahl);
  }
  const kategorie = doc.kategorie as ShopVerweis;
  if (kategorie && typeof kategorie === 'object') extra.categoryId = kennung(kategorie);
  if (doc.verfuegbarkeit && doc.verfuegbarkeit !== 'lieferbar') extra.availability = doc.verfuegbarkeit;
  return { manufacturer, extra };
}

function shopFelderZuPayload(
  item: { availability?: Verfuegbarkeit; categoryId?: string; manufacturerId?: string },
  verweise: ProduktVerweise = {},
) {
  return {
    verfuegbarkeit: item.availability ?? 'lieferbar',
    kategorie: item.categoryId ? (verweise.kategorien?.get(item.categoryId) ?? null) : null,
    herstellerAuswahl: item.manufacturerId ? (verweise.hersteller?.get(item.manufacturerId) ?? null) : null,
  } as const;
}

/* ---------- Artikel (Schlüssel nach Code) -------------------------------- */

export function codeLineZuSeite(doc: Produkte): CodeLine {
  const shop = shopFelderZuSeite(doc);
  const priceCents = zuCent(doc.preis);
  const bulkPrices = [...(doc.staffeln ?? [])]
    .sort((a, b) => a.abMenge - b.abMenge)
    .map((s) => ({ minQty: s.abMenge, priceCents: staffelPreis(priceCents, s.rabattProzent) }));
  const line: CodeLine = {
    id: kennung(doc),
    slug: doc.slug,
    name: doc.name,
    manufacturer: shop.manufacturer,
    application: doc.einsatz ?? '',
    keyType: doc.schluesseltyp ?? '',
    description: doc.beschreibung,
    codeFormatLabel: doc.codeFormat ?? '',
    codePattern: doc.codeMuster ?? '^$',
    codeExample: doc.codeBeispiel ?? '',
    codeHint: doc.codeHinweis ?? '',
    codeLocationImage: bildZuSeite(doc.codeFundstelle, `Fundstelle des Codes: ${doc.name}`, '4/3'),
    productImage: bildZuSeite(doc.produktbild, doc.name, '1/1'),
    priceCents,
    scope: doc.umfang ?? '',
    maxQty: doc.maxMenge,
    photoUpload: doc.fotoUpload ?? 'optional',
    shippingClass: doc.versandklasse,
    active: doc._status === 'published' && !doc.deletedAt,
    tags: doc.schlagworte ?? [],
    seo: seoZuSeite(doc.seo, doc.name),
  };
  if (bulkPrices.length) line.bulkPrices = bulkPrices;
  const profile = optText(doc.profil);
  if (profile) line.profile = profile;
  const codeSeries = optText(doc.codeserie);
  if (codeSeries) line.codeSeries = codeSeries;
  const system = optText(doc.system);
  if (system) line.system = system;
  const codeRange = optText(doc.codebereich);
  if (codeRange) line.codeRange = codeRange;
  const deliveryTime = optText(doc.lieferzeit);
  if (deliveryTime) line.deliveryTime = deliveryTime;
  const gallery = (doc.weitereBilder ?? [])
    .map((bild) => medienBild(bild, doc.name))
    .filter((bild): bild is MediaImage => Boolean(bild));
  if (gallery.length) line.gallery = gallery;
  Object.assign(line, shop.extra);
  if (doc.fotoHinweis) line.photoUploadHint = doc.fotoHinweis;
  if (doc.beispiel) line.example = true;
  const gpsr = gpsrZuSeite(doc.gpsr);
  if (gpsr) line.gpsr = gpsr;
  if (doc.updatedAt) line.updatedAt = doc.updatedAt;
  return line;
}

export function codeLineZuPayload(line: CodeLine, verweise?: ProduktVerweise): RequiredDataFromCollectionSlug<'produkte'> {
  return {
    ...shopFelderZuPayload(line, verweise),
    typ: 'code_key',
    kennung: line.id,
    slug: line.slug,
    beispiel: line.example ?? false,
    name: line.name,
    beschreibung: line.description,
    hersteller: line.manufacturer,
    profil: line.profile ?? null,
    codeserie: line.codeSeries ?? null,
    system: line.system ?? null,
    codebereich: line.codeRange ?? null,
    lieferzeit: line.deliveryTime ?? null,
    einsatz: line.application,
    schluesseltyp: line.keyType,
    umfang: line.scope,
    schlagworte: line.tags,
    preis: zuEuro(line.priceCents),
    staffeln: (line.bulkPrices ?? []).map((tier) => ({
      abMenge: tier.minQty,
      rabattProzent: rabattAusPreis(line.priceCents, tier.priceCents),
    })),
    maxMenge: line.maxQty,
    versandklasse: line.shippingClass,
    codeFormat: line.codeFormatLabel,
    codeMuster: line.codePattern,
    codeBeispiel: line.codeExample,
    codeHinweis: line.codeHint,
    codeFundstelle: bildZuPayload(line.codeLocationImage),
    fotoUpload: line.photoUpload,
    fotoHinweis: line.photoUploadHint ?? null,
    produktbild: bildZuPayload(line.productImage),
    gpsr: gpsrZuPayload(line.gpsr),
    seo: seoZuPayload(line.seo),
    _status: line.active ? 'published' : 'draft',
  };
}

/* ---------- Artikel (Standardartikel) ----------------------------------- */

export function standardartikelZuSeite(doc: Produkte): StandardArticle {
  const shop = shopFelderZuSeite(doc);
  const priceCents = zuCent(doc.preis);
  const bulkPrices = [...(doc.staffeln ?? [])]
    .sort((a, b) => a.abMenge - b.abMenge)
    .map((s) => ({ minQty: s.abMenge, priceCents: staffelPreis(priceCents, s.rabattProzent) }));
  const example = Boolean(doc.beispiel);
  const seo = seoZuSeite(doc.seo, doc.name);
  if (example) seo.noindex = true;
  const article: StandardArticle = {
    id: kennung(doc),
    slug: doc.slug,
    name: doc.name,
    description: doc.beschreibung,
    manufacturer: shop.manufacturer,
    scope: doc.umfang ?? '',
    properties: (doc.eigenschaften ?? []).map((e) => ({ name: e.name, value: e.wert })),
    deliveryTime: doc.lieferzeit ?? '',
    priceCents,
    maxQty: doc.maxMenge,
    shippingClass: doc.versandklasse,
    image: bildZuSeite(doc.produktbild, doc.name, '1/1'),
    gallery: (doc.weitereBilder ?? [])
      .map((bild) => medienBild(bild, doc.name))
      .filter((bild): bild is MediaImage => Boolean(bild)),
    tags: doc.schlagworte ?? [],
    seo,
    example,
  };
  if (bulkPrices.length) article.bulkPrices = bulkPrices;
  const gpsr = gpsrZuSeite(doc.gpsr);
  if (gpsr) article.gpsr = gpsr;
  Object.assign(article, shop.extra);
  const fahrzeugteil = fahrzeugteilZuSeite(doc.fahrzeugteil);
  if (fahrzeugteil) article.fahrzeugteil = fahrzeugteil;
  const varianten = artikelVariantenZuSeite(doc);
  if (varianten) Object.assign(article, varianten);
  return article;
}

/* ---------- Varianten (B28-SHOP-01) -------------------------------------- */

/**
 * Merkmale und Varianten eines Standardartikels. Nur vollständige Zeilen: ein Wert je Merkmal, der zum
 * Merkmal gehört, und ein Preis (bei „auf Anfrage“ und „nicht lieferbar“ darf er fehlen und zählt dann 0).
 * Lieferbare Zeilen ohne Preis über 0 € entfallen, damit die Kasse nie 0 € berechnet. Die Staffeln des
 * Artikels gelten als Rabatt in Prozent auch für jede Variante. Ohne gültige Zeile: keine Varianten.
 */
export function artikelVariantenZuSeite(doc: Produkte): Pick<StandardArticle, 'merkmale' | 'varianten'> | undefined {
  const merkmale: ArtikelMerkmal[] = (doc.variantenMerkmale ?? [])
    .map((m) => ({ name: (m.name ?? '').trim(), werte: (m.werte ?? []).map((w) => w.trim()).filter(Boolean) }))
    .filter((m) => m.name && m.werte.length > 0)
    .slice(0, 3);
  if (merkmale.length === 0 || merkmale.length !== (doc.variantenMerkmale ?? []).length) return undefined;
  const staffeln = [...(doc.staffeln ?? [])].sort((a, b) => a.abMenge - b.abMenge);
  const gesehen = new Set<string>();
  const varianten: ArtikelVariante[] = [];
  for (const zeile of doc.varianten ?? []) {
    if (!zeile.id) continue;
    const werte = [zeile.wert1, zeile.wert2, zeile.wert3].slice(0, merkmale.length).map((w) => (w ?? '').trim());
    if (werte.some((w, i) => !w || !merkmale[i].werte.includes(w))) continue;
    const schluessel = werte.join('\u0000');
    if (gesehen.has(schluessel)) continue;
    const availability = zeile.verfuegbarkeit && zeile.verfuegbarkeit !== 'lieferbar' ? zeile.verfuegbarkeit : undefined;
    const priceCents = zuCent(zeile.preis);
    if (!availability && priceCents <= 0) continue;
    gesehen.add(schluessel);
    const variante: ArtikelVariante = { id: zeile.id, werte, priceCents };
    const artikelnummer = optText(zeile.artikelnummer?.trim());
    if (artikelnummer) variante.artikelnummer = artikelnummer;
    if (staffeln.length && priceCents > 0) {
      variante.bulkPrices = staffeln.map((s) => ({ minQty: s.abMenge, priceCents: staffelPreis(priceCents, s.rabattProzent) }));
    }
    if (availability) variante.availability = availability;
    const bild = medienBild(zeile.bild, `${doc.name}: ${werte.join(', ')}`);
    if (bild) variante.bild = bild;
    if (typeof zeile.maxMenge === 'number' && zeile.maxMenge >= 1) variante.maxQty = zeile.maxMenge;
    varianten.push(variante);
  }
  return varianten.length ? { merkmale, varianten } : undefined;
}

/** Merkmale und Varianten für den Seed; ohne Varianten leere Listen. Die Staffeln der Varianten folgen aus dem Artikel. */
export function artikelVariantenZuPayload(article: Pick<StandardArticle, 'merkmale' | 'varianten'>): Pick<
  RequiredDataFromCollectionSlug<'produkte'>,
  'variantenMerkmale' | 'varianten'
> {
  if (!article.merkmale?.length || !article.varianten?.length) return { variantenMerkmale: [], varianten: [] };
  return {
    variantenMerkmale: article.merkmale.map((m) => ({ name: m.name, werte: m.werte })),
    varianten: article.varianten.map((v) => ({
      id: v.id,
      wert1: v.werte[0] ?? null,
      wert2: v.werte[1] ?? null,
      wert3: v.werte[2] ?? null,
      preis: zuEuro(v.priceCents),
      verfuegbarkeit: v.availability ?? 'lieferbar',
      artikelnummer: v.artikelnummer ?? null,
      maxMenge: v.maxQty ?? null,
    })),
  };
}

export function standardartikelZuPayload(article: StandardArticle, verweise?: ProduktVerweise): RequiredDataFromCollectionSlug<'produkte'> {
  return {
    ...shopFelderZuPayload(article, verweise),
    typ: 'standard',
    kennung: article.id,
    slug: article.slug,
    beispiel: article.example,
    name: article.name,
    beschreibung: article.description,
    hersteller: article.manufacturer,
    umfang: article.scope,
    eigenschaften: article.properties.map((p) => ({ name: p.name, wert: p.value })),
    lieferzeit: article.deliveryTime,
    schlagworte: article.tags,
    preis: zuEuro(article.priceCents),
    staffeln: (article.bulkPrices ?? []).map((tier) => ({
      abMenge: tier.minQty,
      rabattProzent: rabattAusPreis(article.priceCents, tier.priceCents),
    })),
    maxMenge: article.maxQty,
    versandklasse: article.shippingClass,
    produktbild: bildZuPayload(article.image),
    gpsr: gpsrZuPayload(article.gpsr),
    seo: seoZuPayload(article.seo),
    fahrzeugteil: fahrzeugteilZuPayload(article.fahrzeugteil, verweise),
    ...artikelVariantenZuPayload(article),
    _status: 'published',
  };
}

/* ---------- Gehäuse und Ersatzteile (FA-SHOP-02) ------------------------ */

type Verweisliste = (number | { id: number; kennung?: string | null; slug?: string | null })[] | null | undefined;

/** Kennungen aus einer Verweisliste; nur aufgelöste Dokumente (Tiefe 1), sonst entfällt der Verweis. */
const verweisKennungen = (liste: Verweisliste): string[] =>
  (liste ?? []).flatMap((wert) => (wert && typeof wert === 'object' ? [kennung(wert)] : []));

/**
 * Merkmale eines Gehäuses oder Ersatzteils. Ohne Haken „Gehäuse oder Ersatzteil“ oder
 * ohne Pflichtangaben (Art, Kompatibilitätshinweis, Elektronik, bei Teilen mit Passform die Marke) kein Fahrzeugteil:
 * Die Seite verspricht dann nichts.
 */
export function fahrzeugteilZuSeite(gruppe: Produkte['fahrzeugteil']): FahrzeugTeil | undefined {
  if (!gruppe?.aktiv || !gruppe.teileart || !gruppe.elektronik || !gruppe.kompatibilitaet?.trim()) return undefined;
  // Teile mit Passform ohne Marke (vor der Pflichtregel gespeichert) passen nicht zu jedem Fahrzeug.
  if (TEILEARTEN_MIT_MARKE.includes(gruppe.teileart) && !gruppe.marke?.trim()) return undefined;
  const teil: FahrzeugTeil = {
    teileart: gruppe.teileart,
    bauformen: verweisKennungen(gruppe.bauformen),
    reihen: verweisKennungen(gruppe.reihen),
    schluesselarten: (gruppe.schluesselarten ?? []) as KeyKind[],
    kompatibilitaet: gruppe.kompatibilitaet,
    elektronik: gruppe.elektronik,
  };
  if (gruppe.marke?.trim()) teil.marke = gruppe.marke.trim();
  if (typeof gruppe.baujahrVon === 'number') teil.baujahrVon = gruppe.baujahrVon;
  if (typeof gruppe.baujahrBis === 'number') teil.baujahrBis = gruppe.baujahrBis;
  if (typeof gruppe.tastenzahl === 'number') teil.tastenzahl = gruppe.tastenzahl;
  return teil;
}

/** Verweise ohne bekannte ID entfallen (etwa eine im Backend gelöschte Bauform). */
export function fahrzeugteilZuPayload(teil: FahrzeugTeil | undefined, verweise: ProduktVerweise = {}): NonNullable<Produkte['fahrzeugteil']> {
  if (!teil) return { aktiv: false };
  const ids = (kennungen: string[], karte?: Map<string, number>) =>
    kennungen.map((k) => karte?.get(k)).filter((id): id is number => typeof id === 'number');
  return {
    aktiv: true,
    teileart: teil.teileart,
    elektronik: teil.elektronik,
    kompatibilitaet: teil.kompatibilitaet,
    bauformen: ids(teil.bauformen, verweise.bauformen),
    marke: teil.marke ?? null,
    reihen: ids(teil.reihen, verweise.fahrzeugreihen),
    baujahrVon: teil.baujahrVon ?? null,
    baujahrBis: teil.baujahrBis ?? null,
    tastenzahl: teil.tastenzahl ?? null,
    schluesselarten: teil.schluesselarten,
  };
}

export function bauformZuSeite(doc: Bauformen): GehaeuseBauform {
  const bauform: GehaeuseBauform = {
    id: kennung(doc),
    slug: doc.slug ?? kennung(doc),
    name: doc.name,
    reihenfolge: doc.reihenfolge,
  };
  if (doc.beschreibung?.trim()) bauform.beschreibung = doc.beschreibung.trim();
  return bauform;
}

export function bauformZuPayload(bauform: GehaeuseBauform): RequiredDataFromCollectionSlug<'bauformen'> {
  return {
    kennung: bauform.id,
    slug: bauform.slug,
    name: bauform.name,
    beschreibung: bauform.beschreibung ?? null,
    reihenfolge: bauform.reihenfolge,
  };
}

function vergleichsbildZuSeite(gruppe: UmbauBeispiele['vorher'] | null | undefined): VergleichsBild | undefined {
  const beschriftung = gruppe?.beschriftung?.trim();
  if (!beschriftung) return undefined;
  const bild = medienBild(gruppe?.bild, beschriftung);
  return bild ? { ...bild, beschriftung } : undefined;
}

/**
 * Umbau-Beispiel für die Seite. Nur mit Freigabe und mit beiden Fotos samt Beschriftung;
 * sonst `null` (keine Platzhalter, R4). Umbau-Beispiele kommen nie aus dem Seed.
 */
export function umbauBeispielZuSeite(doc: UmbauBeispiele): UmbauBeispiel | null {
  if (!doc.freigabe) return null;
  const vorher = vergleichsbildZuSeite(doc.vorher);
  const nachher = vergleichsbildZuSeite(doc.nachher);
  if (!vorher || !nachher || !doc.einsatz?.length) return null;
  const beispiel: UmbauBeispiel = {
    id: String(doc.id),
    titel: doc.titel,
    vorher,
    nachher,
    uebernommen: (doc.uebernommen ?? []) as UmbauBeispiel['uebernommen'],
    hinweis: doc.hinweis,
    einsatz: doc.einsatz,
    reihenfolge: doc.reihenfolge ?? 100,
  };
  if (doc.marke?.trim()) beispiel.marke = doc.marke.trim();
  const reihe = doc.reihe as ShopVerweis;
  if (beispiel.marke && reihe && typeof reihe === 'object') beispiel.reihe = kennung(reihe);
  if (doc.schluesselart) beispiel.schluesselart = doc.schluesselart;
  return beispiel;
}

/* ---------- Autoschlüssel ------------------------------------------------ */

export function preisgruppeZuSeite(doc: Preisgruppen): PricingGroup {
  return { id: kennung(doc), label: doc.label, description: doc.beschreibung ?? '' };
}

export function preisgruppeZuPayload(group: PricingGroup): RequiredDataFromCollectionSlug<'preisgruppen'> {
  return { kennung: group.id, slug: group.id, label: group.label, beschreibung: group.description };
}

export function leistungZuSeite(doc: AutoschluesselLeistungen): CarKeyService {
  return {
    id: kennung(doc),
    slug: doc.slug,
    label: doc.label,
    description: doc.beschreibung,
    requiresVehicleOnSite: Boolean(doc.fahrzeugVorOrt),
    keyKinds: (doc.schluesselarten ?? []) as KeyKind[],
    active: doc.aktiv !== false && !doc.deletedAt,
  };
}

export function leistungZuPayload(service: CarKeyService): RequiredDataFromCollectionSlug<'autoschluessel-leistungen'> {
  return {
    kennung: service.id,
    slug: service.slug,
    label: service.label,
    beschreibung: service.description,
    fahrzeugVorOrt: service.requiresVehicleOnSite,
    schluesselarten: service.keyKinds,
    aktiv: service.active,
  };
}

export function preisregelZuSeite(
  doc: Preisregeln,
  gruppen?: Map<number, string>,
  leistungen?: Map<number, string>,
): PricingRule {
  const rule: PricingRule = {
    id: doc.kennung ?? String(doc.id),
    pricingGroupId: verweisKennung(doc.preisgruppe, gruppen),
    serviceId: verweisKennung(doc.leistung, leistungen),
    keyKind: doc.schluesselart,
    mode: doc.modus,
  };
  const felder: Partial<PricingRule> = {
    priceCents: optCent(doc.preis),
    priceFromCents: optCent(doc.preisVon),
    priceToCents: optCent(doc.preisBis),
    depositCents: optCent(doc.anzahlung),
    slotMinutes: opt(doc.terminMinuten),
    leadTimeDays: opt(doc.vorlaufTage),
    note: optText(doc.hinweis),
  };
  for (const [key, value] of Object.entries(felder)) {
    if (value !== undefined) (rule as unknown as Record<string, unknown>)[key] = value;
  }
  return rule;
}

export function preisregelZuPayload(
  rule: PricingRule,
  gruppenIds: Map<string, number>,
  leistungIds: Map<string, number>,
): RequiredDataFromCollectionSlug<'preisregeln'> {
  const preisgruppe = gruppenIds.get(rule.pricingGroupId);
  const leistung = leistungIds.get(rule.serviceId);
  if (!preisgruppe || !leistung) {
    throw new Error(`Preisregel ${rule.id}: Preisgruppe oder Leistung fehlt.`);
  }
  return {
    kennung: rule.id,
    preisgruppe,
    leistung,
    schluesselart: rule.keyKind,
    modus: rule.mode,
    preis: optEuro(rule.priceCents),
    preisVon: optEuro(rule.priceFromCents),
    preisBis: optEuro(rule.priceToCents),
    anzahlung: optEuro(rule.depositCents),
    terminMinuten: rule.slotMinutes,
    vorlaufTage: rule.leadTimeDays,
    hinweis: rule.note,
  };
}

export function fahrzeugmarkeZuSeite(doc: Fahrzeugmarken, gruppen?: Map<number, string>): VehicleMake {
  const make: VehicleMake = {
    id: kennung(doc),
    slug: doc.slug,
    name: doc.name,
    pricingGroupId: verweisKennung(doc.preisgruppe, gruppen),
    models: (doc.modelle ?? []).map((m) => {
      const model: VehicleMake['models'][number] = {
        id: m.kennung || m.slug,
        slug: m.slug,
        name: m.name,
        yearFrom: m.baujahrVon,
        keyKinds: (m.schluesselarten ?? []) as KeyKind[],
        requiresVehicleOnSite: Boolean(m.fahrzeugVorOrt),
      };
      if (m.baujahrBis) model.yearTo = m.baujahrBis;
      const gruppe = verweisKennung(m.preisgruppe, gruppen);
      if (gruppe) model.pricingGroupId = gruppe;
      if (m.hinweise) model.notes = m.hinweise;
      if (m.einleitung) model.intro = m.einleitung;
      const seo = modellSeoZuSeite(m.seo);
      if (seo) model.seo = seo;
      return model;
    }),
  };
  if (doc.intro) make.intro = doc.intro;
  if (doc.bild?.motiv || (doc.bild?.bild && typeof doc.bild.bild !== 'number')) {
    make.image = bildZuSeite(doc.bild, doc.name);
  }
  const seo = eigeneSeoZuSeite(doc.seo);
  if (seo) make.seo = seo;
  if (doc.updatedAt) make.updatedAt = doc.updatedAt;
  return make;
}

type ModellSeoGruppe = { titel?: string | null; beschreibung?: string | null; noindex?: boolean | null } | null | undefined;

function modellSeoZuSeite(seo: ModellSeoGruppe): VehicleModelSeo | undefined {
  if (!seo?.titel && !seo?.beschreibung && !seo?.noindex) return undefined;
  const result: VehicleModelSeo = { title: seo.titel ?? '', description: seo.beschreibung ?? '' };
  if (seo.noindex) result.noindex = true;
  return result;
}

function modellSeoZuPayload(seo: VehicleModelSeo | undefined) {
  if (!seo) return undefined;
  return { titel: seo.title, beschreibung: seo.description, noindex: seo.noindex ?? false };
}

export function fahrzeugmarkeZuPayload(
  make: VehicleMake,
  gruppenIds: Map<string, number>,
): RequiredDataFromCollectionSlug<'fahrzeugmarken'> {
  const preisgruppe = gruppenIds.get(make.pricingGroupId);
  if (!preisgruppe) throw new Error(`Marke ${make.id}: Preisgruppe ${make.pricingGroupId} fehlt.`);
  return {
    kennung: make.id,
    slug: make.slug,
    name: make.name,
    preisgruppe,
    intro: make.intro,
    bild: bildZuPayload(make.image),
    seo: make.seo ? seoZuPayload(make.seo) : undefined,
    modelle: make.models.map((m) => ({
      kennung: m.id === m.slug ? null : m.id,
      slug: m.slug,
      name: m.name,
      baujahrVon: m.yearFrom,
      baujahrBis: m.yearTo ?? null,
      schluesselarten: m.keyKinds,
      fahrzeugVorOrt: m.requiresVehicleOnSite,
      preisgruppe: m.pricingGroupId ? (gruppenIds.get(m.pricingGroupId) ?? null) : null,
      hinweise: m.notes ?? null,
      einleitung: m.intro ?? null,
      seo: modellSeoZuPayload(m.seo),
    })),
    _status: 'published',
  };
}

/* ---------- Inhalte ------------------------------------------------------ */

export function fahrzeugreiheZuSeite(doc: Fahrzeugreihen): FahrzeugReihe {
  const reihe: FahrzeugReihe = {
    id: kennung(doc),
    klasse: (doc.klasse ?? 'pkw') as NonNullable<FahrzeugReihe['klasse']>,
    marke: doc.marke,
    reihe: doc.reihe,
    quelle: doc.quelle,
    klonbar: (doc.klonbar ?? 'unbekannt') as FahrzeugReihe['klonbar'],
    gehaeuse: (doc.gehaeuse ?? 'unbekannt') as FahrzeugReihe['gehaeuse'],
    leistungen: (doc.leistungen ?? []) as FahrzeugReihe['leistungen'],
    sichtbar: doc.sichtbar !== false,
  };
  if (doc.kbaName) reihe.kbaName = doc.kbaName;
  if (doc.segment) reihe.segment = doc.segment;
  if (typeof doc.bestand === 'number') reihe.bestand = doc.bestand;
  if (typeof doc.rang === 'number') reihe.rang = doc.rang;
  if (doc.bestandsModell) reihe.bestandsModell = doc.bestandsModell;
  if (typeof doc.baujahrVon === 'number') reihe.baujahrVon = doc.baujahrVon;
  if (typeof doc.baujahrBis === 'number') reihe.baujahrBis = doc.baujahrBis;
  if (doc.baujahrQuelle) reihe.baujahrQuelle = doc.baujahrQuelle;
  if (doc.transponder?.typ && doc.transponder.quelle) reihe.transponder = { typ: doc.transponder.typ, quelle: doc.transponder.quelle };
  const alias = (doc.alias ?? []).map((a) => a.begriff).filter((b): b is string => Boolean(b));
  if (alias.length) reihe.alias = alias;
  const generationen = (doc.generationen ?? [])
    .filter((g) => g.bezeichnung && g.quelle)
    .map((g) => ({
      bezeichnung: g.bezeichnung,
      ...(typeof g.baujahrVon === 'number' ? { baujahrVon: g.baujahrVon } : {}),
      ...(typeof g.baujahrBis === 'number' ? { baujahrBis: g.baujahrBis } : {}),
      quelle: g.quelle,
    }));
  if (generationen.length) reihe.generationen = generationen;
  return reihe;
}

export function fahrzeugreiheZuPayload(reihe: FahrzeugReihe): RequiredDataFromCollectionSlug<'fahrzeugreihen'> {
  return {
    kennung: reihe.id,
    klasse: reihe.klasse ?? 'pkw',
    marke: reihe.marke,
    reihe: reihe.reihe,
    kbaName: reihe.kbaName,
    segment: reihe.segment,
    bestand: reihe.bestand,
    rang: reihe.rang,
    quelle: reihe.quelle,
    bestandsModell: reihe.bestandsModell,
    baujahrVon: reihe.baujahrVon,
    baujahrBis: reihe.baujahrBis,
    baujahrQuelle: reihe.baujahrQuelle,
    transponder: reihe.transponder ? { typ: reihe.transponder.typ, quelle: reihe.transponder.quelle } : undefined,
    klonbar: reihe.klonbar,
    gehaeuse: reihe.gehaeuse,
    leistungen: reihe.leistungen,
    alias: (reihe.alias ?? []).map((begriff) => ({ begriff })),
    generationen: (reihe.generationen ?? []).map((g) => ({ bezeichnung: g.bezeichnung, baujahrVon: g.baujahrVon, baujahrBis: g.baujahrBis, quelle: g.quelle })),
    sichtbar: reihe.sichtbar,
  };
}

export function rubrikZuSeite(doc: Rubriken): Rubrik {
  const rubrik: Rubrik = {
    id: kennung(doc),
    name: doc.name,
    laienname: doc.laienname,
    erklaerung: doc.erklaerung,
    icon: doc.icon,
    ziel: doc.ziel,
    ablauf: (doc.ablauf ?? []).map((s) => ({ titel: s.titel, text: s.text, icon: s.icon })),
    abschluss: doc.abschluss,
    pflichtUploads: [...(doc.pflichtUploads ?? [])],
    nachweis: doc.nachweis,
    status: doc.status,
    reihenfolge: doc.reihenfolge,
    navigation: doc.navigation,
    imHub: Boolean(doc.imHub),
    bereich: doc.bereich as AreaKey,
  };
  if (doc.zusatz) rubrik.zusatz = doc.zusatz;
  return rubrik;
}

export function rubrikZuPayload(rubrik: Rubrik): RequiredDataFromCollectionSlug<'rubriken'> {
  return {
    kennung: rubrik.id,
    name: rubrik.name,
    laienname: rubrik.laienname,
    zusatz: rubrik.zusatz ?? null,
    erklaerung: rubrik.erklaerung,
    icon: rubrik.icon as Rubriken['icon'],
    ziel: rubrik.ziel,
    ablauf: rubrik.ablauf.map((s) => ({ titel: s.titel, text: s.text, icon: s.icon as NonNullable<Rubriken['ablauf']>[number]['icon'] })),
    abschluss: rubrik.abschluss,
    pflichtUploads: rubrik.pflichtUploads as Rubriken['pflichtUploads'],
    nachweis: rubrik.nachweis,
    status: rubrik.status,
    reihenfolge: rubrik.reihenfolge,
    navigation: rubrik.navigation,
    imHub: rubrik.imHub,
    bereich: rubrik.bereich,
  };
}

/* ---------- Shop-Kategorien und Hersteller (FA-SHOP-01) ----------------- */

export function kategorieZuSeite(doc: Kategorien): ShopKategorie {
  const kategorie: ShopKategorie = {
    id: kennung(doc),
    slug: doc.slug ?? kennung(doc),
    name: doc.name,
    beschreibung: doc.beschreibung,
    reihenfolge: doc.reihenfolge,
    art: doc.art,
    ziel: doc.ziel,
    sichtbar: doc.imShop !== false,
    fruehereAdressen: (doc.fruehereAdressen ?? []).map((z) => z.adresse).filter(Boolean),
  };
  const eltern = doc.eltern as ShopVerweis;
  if (eltern && typeof eltern === 'object') kategorie.eltern = kennung(eltern);
  if (doc.hinweis) kategorie.hinweis = doc.hinweis;
  if (doc.bild?.motiv || (doc.bild?.bild && typeof doc.bild.bild !== 'number')) {
    kategorie.bild = bildZuSeite(doc.bild, doc.name, '4/3');
  }
  const seo = eigeneSeoZuSeite(doc.seo);
  if (seo) kategorie.seo = seo;
  return kategorie;
}

/** `ids`: Datenbank-ID je Kennung, für die übergeordnete Kategorie. Fehlt sie, bleibt das Feld leer. */
export function kategorieZuPayload(kategorie: ShopKategorie, ids?: Map<string, number>): RequiredDataFromCollectionSlug<'kategorien'> {
  return {
    kennung: kategorie.id,
    slug: kategorie.slug,
    name: kategorie.name,
    beschreibung: kategorie.beschreibung,
    eltern: kategorie.eltern ? (ids?.get(kategorie.eltern) ?? null) : null,
    reihenfolge: kategorie.reihenfolge,
    art: kategorie.art,
    ziel: kategorie.ziel,
    hinweis: kategorie.hinweis ?? null,
    imShop: kategorie.sichtbar,
    bild: bildZuPayload(kategorie.bild),
    seo: kategorie.seo ? seoZuPayload(kategorie.seo) : undefined,
    fruehereAdressen: kategorie.fruehereAdressen.map((adresse) => ({ adresse })),
  };
}

/** Logo nur mit Freigabe (R12): ohne Haken „Freigabe liegt vor“ kommt es nicht auf die Seite. */
export function herstellerZuSeite(doc: Hersteller): ShopHersteller {
  const hersteller: ShopHersteller = {
    id: kennung(doc),
    slug: doc.slug ?? kennung(doc),
    name: doc.name,
    einsatz: doc.einsatz ?? '',
    angeboten: Boolean(doc.angeboten),
    reihenfolge: doc.reihenfolge,
  };
  // Bereiche (FA-SHOP-04) nur, wenn welche gepflegt sind; ohne Bereich erscheint der Hersteller nur auf der Startseite.
  if (doc.bereiche?.length) hersteller.bereiche = doc.bereiche.map((b) => ({ art: b.art, einsatz: b.einsatz }));
  if (doc.logo?.freigabe) {
    const bild = medienBild(doc.logo.bild, `Logo ${doc.name}`);
    if (bild) hersteller.logo = { motif: `Logo ${doc.name}`, ratio: '1/1', bild };
  }
  return hersteller;
}

/** Logos kommen nie aus dem Inhalt: Sie brauchen eine Datei und die Freigabe im Backend. */
export function herstellerZuPayload(hersteller: ShopHersteller): RequiredDataFromCollectionSlug<'hersteller'> {
  return {
    kennung: hersteller.id,
    slug: hersteller.slug,
    name: hersteller.name,
    einsatz: hersteller.einsatz,
    angeboten: hersteller.angeboten,
    reihenfolge: hersteller.reihenfolge,
    bereiche: (hersteller.bereiche ?? []).map((b) => ({ art: b.art, einsatz: b.einsatz })),
  };
}

export function leistungsseiteZuSeite(doc: Leistungsseiten): ServicePage {
  return {
    id: kennung(doc),
    slug: doc.slug,
    area: doc.bereich as AreaKey,
    title: doc.titel,
    summary: doc.zusammenfassung,
    bullets: (doc.stichpunkte ?? []).map((s) => s.text),
    image: bildZuSeite(doc.bild, doc.titel),
    process: doc.prozess,
    ctaHref: doc.ctaHref,
    ctaLabel: doc.ctaLabel,
    seo: seoZuSeite(doc.seo, doc.titel),
    active: doc._status === 'published' && !doc.deletedAt,
  };
}

export function leistungsseiteZuPayload(page: ServicePage): RequiredDataFromCollectionSlug<'leistungsseiten'> {
  return {
    kennung: page.id,
    slug: page.slug,
    bereich: page.area,
    titel: page.title,
    zusammenfassung: page.summary,
    stichpunkte: page.bullets.map((text) => ({ text })),
    bild: bildZuPayload(page.image),
    prozess: page.process,
    ctaHref: page.ctaHref,
    ctaLabel: page.ctaLabel,
    seo: seoZuPayload(page.seo),
    _status: page.active ? 'published' : 'draft',
  };
}

export function seiteZuSeite(doc: Seiten): PageContent {
  return {
    route: doc.route ?? '',
    headline: doc.headline,
    subline: doc.subline ?? '',
    intro: doc.intro ?? '',
    sections: (doc.abschnitte ?? []).map((a) => {
      const section: PageContent['sections'][number] = { heading: a.ueberschrift, body: a.text };
      if (a.bild?.motiv || (a.bild?.bild && typeof a.bild.bild !== 'number')) {
        section.image = bildZuSeite(a.bild, a.ueberschrift);
      }
      return section;
    }),
    faq: (doc.faq ?? []).map((f) => ({ question: f.frage, answer: f.antwort })),
    seo: seoZuSeite(doc.seo, doc.headline),
    updatedAt: doc.updatedAt,
  };
}

export function seiteZuPayload(page: PageContent): RequiredDataFromCollectionSlug<'seiten'> {
  return {
    route: page.route,
    headline: page.headline,
    subline: page.subline,
    intro: page.intro,
    abschnitte: page.sections.map((s) => ({ ueberschrift: s.heading, text: s.body, bild: bildZuPayload(s.image) })),
    faq: page.faq.map((f) => ({ frage: f.question, antwort: f.answer })),
    seo: seoZuPayload(page.seo),
    _status: 'published',
  };
}

export function ratgeberZuSeite(doc: Ratgeber): Guide {
  return {
    id: kennung(doc),
    slug: doc.slug,
    title: doc.titel,
    excerpt: doc.auszug,
    topic: doc.thema as AreaKey,
    body: (doc.abschnitte ?? []).map((a) => ({ heading: a.ueberschrift, text: a.text })),
    image: bildZuSeite(doc.bild, doc.titel),
    nextStep: { href: doc.naechsterSchritt?.href ?? '/', label: doc.naechsterSchritt?.label ?? 'Zur Startseite' },
    seo: seoZuSeite(doc.seo, doc.titel),
    updatedAt: doc.updatedAt,
  };
}

export function ratgeberZuPayload(guide: Guide): RequiredDataFromCollectionSlug<'ratgeber'> {
  return {
    kennung: guide.id,
    slug: guide.slug,
    titel: guide.title,
    auszug: guide.excerpt,
    thema: guide.topic,
    abschnitte: guide.body.map((b) => ({ ueberschrift: b.heading, text: b.text })),
    bild: bildZuPayload(guide.image),
    naechsterSchritt: { href: guide.nextStep.href, label: guide.nextStep.label },
    seo: seoZuPayload(guide.seo),
    _status: 'published',
  };
}

export function einsatzgebietZuSeite(doc: Einsatzgebiete): CityPage {
  return {
    id: kennung(doc),
    slug: doc.slug,
    city: doc.stadt,
    state: doc.bundesland,
    localIntro: doc.lokalIntro,
    localFacts: (doc.lokaleFakten ?? []).map((f) => ({ label: f.label, value: f.wert })),
    servicesOffered: (doc.leistungen ?? []) as AreaKey[],
    onSiteRadiusKm: doc.radiusKm ?? 0,
    seo: seoZuSeite(doc.seo, doc.stadt),
    updatedAt: doc.updatedAt,
    // Ortsstamm und Veröffentlichung (FA-PLATTFORM-03B): nur gesetzte Werte, damit leere Felder nichts behaupten.
    ...(doc.gemeindeschluessel ? { gemeindeschluessel: doc.gemeindeschluessel } : {}),
    ...(typeof doc.prioritaet === 'number' ? { prioritaet: doc.prioritaet } : {}),
    ...(doc.stufeAnhangA ? { stufeAnhangA: true } : {}),
    ...(typeof doc.suchvolumen === 'number' ? { suchvolumen: doc.suchvolumen } : {}),
    ...(typeof doc.fahrzeitMinuten === 'number' ? { fahrzeitMinuten: doc.fahrzeitMinuten } : {}),
    // Nur Kennungen: Name und Kontakt eines Partners gehören nie auf die öffentliche Seite.
    ...(doc.partnerregion?.length
      ? { partnerregion: doc.partnerregion.map((p) => String(typeof p === 'object' && p !== null ? p.id : p)) }
      : {}),
    ...(doc.verfuegbarkeit ? { verfuegbarkeit: doc.verfuegbarkeit } : {}),
  };
}

export function einsatzgebietZuPayload(city: CityPage): RequiredDataFromCollectionSlug<'einsatzgebiete'> {
  return {
    kennung: city.id,
    slug: city.slug,
    stadt: city.city,
    bundesland: city.state,
    lokalIntro: city.localIntro,
    lokaleFakten: city.localFacts.map((f) => ({ label: f.label, wert: f.value })),
    leistungen: city.servicesOffered,
    radiusKm: city.onSiteRadiusKm,
    seo: seoZuPayload(city.seo),
    // Verweis auf den Ortsstamm; Priorität, Suchvolumen, Fahrzeit, Partnerregion und Verfügbarkeit pflegt der Betrieb.
    ...(city.gemeindeschluessel ? { gemeindeschluessel: city.gemeindeschluessel } : {}),
    ...(typeof city.prioritaet === 'number' ? { prioritaet: city.prioritaet } : {}),
    ...(city.verfuegbarkeit ? { verfuegbarkeit: city.verfuegbarkeit } : {}),
    _status: 'published',
  };
}

/* ---------- Termine ------------------------------------------------------ */

/** Tage werden mittags UTC gespeichert, damit keine Zeitzone das Datum verschiebt. */
export const tagZuZeitpunkt = (date: string) => `${date}T12:00:00.000Z`;
export const zeitpunktZuTag = (value: string) => value.slice(0, 10);

export function sperrtagZuSeite(doc: Sperrtage): BlockedDay {
  const day: BlockedDay = { id: String(doc.id), date: zeitpunktZuTag(doc.datum), reason: doc.grund };
  if (doc.zeitfenster?.length) day.spans = doc.zeitfenster.map((z) => ({ from: z.von, to: z.bis }));
  return day;
}

export function sperrtagZuPayload(day: BlockedDay): RequiredDataFromCollectionSlug<'sperrtage'> {
  return {
    datum: tagZuZeitpunkt(day.date),
    grund: day.reason,
    zeitfenster: (day.spans ?? []).map((s) => ({ von: s.from, bis: s.to })),
  };
}

/* ---------- Globale Einstellungen ---------------------------------------- */

type EinstellungenDaten = Omit<Einstellungen, 'id' | 'updatedAt' | 'createdAt'>;

const RECHTSTEXTE = [
  ['agb', 'terms'],
  ['widerruf', 'withdrawal'],
  ['datenschutz', 'privacy'],
  ['versandUndZahlung', 'shippingAndPayment'],
] as const;

type RechtstexteGruppe = Partial<Record<(typeof RECHTSTEXTE)[number][0], unknown>> | null | undefined;

/** Ein Richtext gilt als gefüllt, sobald er sichtbaren Text enthält. */
function richtextGefuellt(wert: unknown): wert is RichTextDocument {
  const kinder = (wert as RichTextDocument | null | undefined)?.root?.children;
  if (!Array.isArray(kinder)) return false;
  // Ein geleerter Editor speichert einen leeren Absatz — das ist kein Eigentext.
  return /"text":"\s*[^"\s]/.test(JSON.stringify(kinder));
}

export function rechtstexteZuSeite(gruppe: RechtstexteGruppe): LegalTexts | undefined {
  const texte: LegalTexts = {};
  for (const [feld, schluessel] of RECHTSTEXTE) {
    const wert = gruppe?.[feld];
    if (richtextGefuellt(wert)) texte[schluessel] = wert;
  }
  return Object.keys(texte).length ? texte : undefined;
}

/** Einsenden aus dem Global; fehlende Werte nehmen die Standardwerte (ältere Datenbankstände). */
function einsendenZuSeite(e: Partial<Record<string, unknown>> | null | undefined): Settings['sendIn'] {
  const zahl = (wert: unknown, ersatz: number) => (typeof wert === 'number' && Number.isFinite(wert) ? wert : ersatz);
  return {
    labelAktiv: e?.labelAktiv === true,
    aufpreisVersichertCents: zuCent(zahl(e?.aufpreisVersichert, 0)),
    aufpreisUnversichertCents: zuCent(zahl(e?.aufpreisUnversichert, 0)),
    portoVersichertCents: zuCent(zahl(e?.portoVersichert, 4.45)),
    portoUnversichertCents: zuCent(zahl(e?.portoUnversichert, 1.8)),
    haftungVersichertEuro: zahl(e?.haftungVersichert, 25),
    portoStand: typeof e?.portoStand === 'string' && e.portoStand ? e.portoStand : 'Deutsche Post, Preise ab 1.1.2026: Einschreiben 4,45 €, Großbrief 1,80 €',
    varianten: variantenZuSeite(e?.varianten, {
      aufpreisVersichertCents: zuCent(zahl(e?.aufpreisVersichert, 0)),
      aufpreisUnversichertCents: zuCent(zahl(e?.aufpreisUnversichert, 0)),
    }),
  };
}

/**
 * Einsende-Varianten aus dem Global (A-050). Leer oder ohne gültige Zeile (ältere Datenbankstände):
 * die Startwerte. Unbekannte Kennungen fallen weg; leeres Porto oder leere Haftung bleibt „nicht belegt“.
 */
function variantenZuSeite(roh: unknown, alt: { aufpreisVersichertCents: number; aufpreisUnversichertCents: number }): EinsendeVariante[] {
  const zeilen = Array.isArray(roh) ? (roh as Array<Record<string, unknown>>) : [];
  const liste = (wert: unknown, erlaubt: readonly string[]) => (Array.isArray(wert) ? wert.filter((x): x is string => erlaubt.includes(x as string)) : []);
  const zahlOderNull = (wert: unknown) => (typeof wert === 'number' && Number.isFinite(wert) ? wert : null);
  const varianten = zeilen.flatMap((z): EinsendeVariante[] => {
    if (!istVariantenKennung(z.kennung)) return [];
    const porto = zahlOderNull(z.porto);
    const standard = STANDARD_VARIANTEN.find((v) => v.kennung === z.kennung)!;
    return [{
      kennung: z.kennung,
      bezeichnung: typeof z.bezeichnung === 'string' && z.bezeichnung.trim() ? z.bezeichnung.trim() : standard.bezeichnung,
      einsatz: typeof z.einsatz === 'string' ? z.einsatz.trim() : '',
      haftungEuro: zahlOderNull(z.haftung),
      sendungsverfolgung: z.sendungsverfolgung === true,
      einlieferung: liste(z.einlieferung, ['briefkasten', 'filiale', 'paketshop']) as EinsendeVariante['einlieferung'],
      portoCents: porto === null ? null : zuCent(porto),
      portoStand: typeof z.portoStand === 'string' ? z.portoStand.trim() : '',
      aufpreisCents: zuCent(zahlOderNull(z.aufpreis) ?? 0),
      empfohlenFuer: liste(z.empfohlenFuer, ['originalschluessel', 'autoschluessel']) as EinsendeVariante['empfohlenFuer'],
      nurSonderfall: z.nurSonderfall === true,
      aktiv: z.aktiv !== false,
    }];
  });
  // Ohne gepflegte Liste: Startwerte mit dem bisherigen Aufpreis (G9).
  return varianten.length ? varianten : variantenAus({ varianten: [], ...alt });
}

const variantenZuPayload = (varianten: EinsendeVariante[] | undefined) =>
  (varianten ?? []).map((v) => ({
    kennung: v.kennung,
    bezeichnung: v.bezeichnung,
    einsatz: v.einsatz,
    haftung: v.haftungEuro,
    sendungsverfolgung: v.sendungsverfolgung,
    einlieferung: v.einlieferung,
    porto: v.portoCents === null ? null : zuEuro(v.portoCents),
    portoStand: v.portoStand,
    aufpreis: zuEuro(v.aufpreisCents),
    empfohlenFuer: v.empfohlenFuer,
    nurSonderfall: v.nurSonderfall,
    aktiv: v.aktiv,
  }));

/** Erreichbarkeit aus dem Global; ohne Kernaussage (ältere Datenbankstände) gilt der Standard der Seite. */
function erreichbarkeitZuSeite(e: Partial<Record<string, unknown>> | null | undefined): Settings['reachability'] {
  const kernaussage = typeof e?.kernaussage === 'string' ? e.kernaussage.trim() : '';
  if (!kernaussage) return undefined;
  const zeilen = typeof e?.zeilen === 'string' ? e.zeilen.split(/\r?\n/).map((zeile) => zeile.trim()).filter(Boolean) : [];
  return { kernaussage, zeilen, rundUmDieUhr: e?.rundUmDieUhr === true };
}

/** Regionaler Eigenbereich (FA-KERN-03); ohne gültiges Muster `undefined`, dann gilt der Rückfall 35*. */
function eigenbereichZuSeite(e: { bezeichnung?: string | null; postleitzahlen?: string | null } | null | undefined): Settings['booking']['ownArea'] {
  const postalPatterns = plzMusterAusText(e?.postleitzahlen);
  if (!postalPatterns.length) return undefined;
  return { label: e?.bezeichnung?.trim() || 'Eigenbereich', postalPatterns };
}

export function einstellungenZuSeite(doc: Einstellungen): Settings {
  const f = doc.firma;
  const company: Settings['company'] = {
    legalName: f.rechtlicherName,
    brandName: f.marke,
    legalForm: f.rechtsform ?? 'einzelunternehmen',
    owner: f.inhaber ?? '',
    street: f.strasse,
    postalCode: f.plz,
    city: f.ort,
    country: f.land,
    phone: f.telefon,
    email: f.email,
    vatId: f.ustId ?? '',
    registerCourt: f.registergericht ?? '',
    registerNumber: f.registernummer ?? '',
    managingDirector: f.geschaeftsfuehrung ?? '',
    profession: f.berufsbezeichnung ?? '',
    chamber: f.kammer ?? '',
    isPlaceholder: Boolean(f.platzhalter),
  };
  const contentResponsible = optText(f.inhaltlichVerantwortlich);
  if (contentResponsible) company.contentResponsible = contentResponsible;
  const taxNumber = optText(f.steuernummer);
  if (taxNumber) company.taxNumber = taxNumber;
  const s = f.standort;
  if (s?.bezeichnung || s?.strasse || s?.plz || s?.ort) {
    company.location = { label: s.bezeichnung ?? '', street: s.strasse ?? '', postalCode: s.plz ?? '', city: s.ort ?? '' };
  }
  const settings: Settings = {
    company,
    openingHours: (doc.oeffnungszeiten ?? []).map((o) => ({
      day: Number(o.tag),
      spans: (o.zeiten ?? []).map((z) => ({ from: z.von, to: z.bis })),
    })),
    booking: {
      leadTimeDays: doc.buchung.vorlaufTage,
      depositCents: zuCent(doc.buchung.anzahlung),
      depositMinCents: zuCent(doc.buchung.anzahlungMin),
      depositMaxCents: zuCent(doc.buchung.anzahlungMax),
      slotMinutes: doc.buchung.terminMinuten,
      bookingHorizonDays: doc.buchung.horizontTage,
      slotsPerWindow: doc.buchung.termineJeFenster,
      windows: (doc.buchung.fenster ?? []).map((z) => ({ from: z.von, to: z.bis })),
      reminderDaysBefore: doc.buchung.erinnerungTageVorher ?? 1,
    },
    shipping: (doc.versand ?? []).map((v) => {
      const option: Settings['shipping'][number] = {
        id: v.kennung,
        label: v.label,
        description: v.beschreibung,
        priceCents: zuCent(v.preis),
        tracked: Boolean(v.verfolgt),
        insured: Boolean(v.versichert),
        productClasses: v.produktklassen,
      };
      if (v.lieferzeit) option.deliveryTime = v.lieferzeit;
      return option;
    }),
    retentionDays: {
      vehicleRegistration: doc.aufbewahrung.fahrzeugschein,
      keyPhotos: doc.aufbewahrung.schluesselfotos,
      floorPlans: doc.aufbewahrung.grundrisse,
      projectDocuments: doc.aufbewahrung.projektunterlagen,
    },
    sendIn: einsendenZuSeite(doc.einsenden),
    updatedAt: doc.updatedAt ?? new Date(0).toISOString(),
  };
  const reachability = erreichbarkeitZuSeite(doc.erreichbarkeit);
  if (reachability) settings.reachability = reachability;
  if (doc.buchung.bundesland) settings.booking.federalState = doc.buchung.bundesland;
  const ownArea = eigenbereichZuSeite(doc.buchung.eigenbereich);
  if (ownArea) settings.booking.ownArea = ownArea;
  const legalTexts = rechtstexteZuSeite(doc.rechtstexte);
  if (legalTexts) settings.legalTexts = legalTexts;
  return settings;
}

export function einstellungenZuPayload(s: Settings): EinstellungenDaten {
  const c = s.company;
  return {
    firma: {
      platzhalter: c.isPlaceholder,
      rechtlicherName: c.legalName,
      marke: c.brandName,
      rechtsform: c.legalForm,
      inhaber: c.owner,
      strasse: c.street,
      plz: c.postalCode,
      ort: c.city,
      land: c.country,
      telefon: c.phone,
      email: c.email,
      ustId: c.vatId,
      steuernummer: c.taxNumber,
      registergericht: c.registerCourt,
      registernummer: c.registerNumber,
      geschaeftsfuehrung: c.managingDirector,
      berufsbezeichnung: c.profession,
      kammer: c.chamber,
      inhaltlichVerantwortlich: c.contentResponsible,
      standort: c.location
        ? { bezeichnung: c.location.label, strasse: c.location.street, plz: c.location.postalCode, ort: c.location.city }
        : undefined,
    },
    erreichbarkeit: s.reachability
      ? {
          kernaussage: s.reachability.kernaussage,
          zeilen: s.reachability.zeilen.join('\n'),
          rundUmDieUhr: s.reachability.rundUmDieUhr,
        }
      : undefined,
    oeffnungszeiten: s.openingHours.map((o) => ({
      tag: String(o.day) as '1',
      zeiten: o.spans.map((z) => ({ von: z.from, bis: z.to })),
    })),
    buchung: {
      vorlaufTage: s.booking.leadTimeDays,
      horizontTage: s.booking.bookingHorizonDays,
      terminMinuten: s.booking.slotMinutes,
      anzahlung: zuEuro(s.booking.depositCents),
      anzahlungMin: zuEuro(s.booking.depositMinCents),
      anzahlungMax: zuEuro(s.booking.depositMaxCents),
      termineJeFenster: s.booking.slotsPerWindow,
      bundesland: s.booking.federalState,
      fenster: s.booking.windows.map((z) => ({ von: z.from, bis: z.to })),
      erinnerungTageVorher: s.booking.reminderDaysBefore,
      eigenbereich: s.booking.ownArea
        ? { bezeichnung: s.booking.ownArea.label, postleitzahlen: s.booking.ownArea.postalPatterns.join(', ') }
        : undefined,
    },
    versand: s.shipping.map((v) => ({
      kennung: v.id,
      label: v.label,
      beschreibung: v.description,
      preis: zuEuro(v.priceCents),
      verfolgt: v.tracked,
      versichert: v.insured,
      lieferzeit: v.deliveryTime,
      produktklassen: v.productClasses,
    })),
    einsenden: s.sendIn
      ? {
          labelAktiv: s.sendIn.labelAktiv,
          aufpreisVersichert: zuEuro(s.sendIn.aufpreisVersichertCents),
          aufpreisUnversichert: zuEuro(s.sendIn.aufpreisUnversichertCents),
          portoVersichert: zuEuro(s.sendIn.portoVersichertCents),
          portoUnversichert: zuEuro(s.sendIn.portoUnversichertCents),
          haftungVersichert: s.sendIn.haftungVersichertEuro,
          portoStand: s.sendIn.portoStand,
          varianten: variantenZuPayload(s.sendIn.varianten),
        }
      : undefined,
    aufbewahrung: {
      fahrzeugschein: s.retentionDays.vehicleRegistration,
      schluesselfotos: s.retentionDays.keyPhotos,
      grundrisse: s.retentionDays.floorPlans,
      projektunterlagen: s.retentionDays.projectDocuments,
    },
    rechtstexte: s.legalTexts
      ? {
          agb: s.legalTexts.terms,
          widerruf: s.legalTexts.withdrawal,
          datenschutz: s.legalTexts.privacy,
          versandUndZahlung: s.legalTexts.shippingAndPayment,
        } as EinstellungenDaten['rechtstexte']
      : undefined,
  };
}

type ZylinderDaten = Omit<Zylinderkatalog, 'id' | 'updatedAt' | 'createdAt'>;

/** Haken „Preis nicht bestätigt“ nur übernehmen, wenn er gesetzt ist; sonst bleibt das Feld weg wie im Bestand. */
function unbestaetigt<T extends object>(eintrag: T, haken: boolean | null | undefined): T & { priceUnconfirmed?: boolean } {
  return haken === true ? { ...eintrag, priceUnconfirmed: true } : eintrag;
}

/** Hersteller aus der Liste (FA-SHOP-04): Name und Kennung aus dem Stamm, sonst die eigenen Felder älterer Einträge. */
function zylinderHerstellerZuSeite(h: NonNullable<Zylinderkatalog['hersteller']>[number]): CylinderCatalog['manufacturers'][number] {
  const stamm = h.stamm && typeof h.stamm === 'object' ? h.stamm : undefined;
  const stammId = stamm ? stamm.kennung || stamm.slug || undefined : undefined;
  const eintrag: CylinderCatalog['manufacturers'][number] = {
    id: stammId ?? h.kennung ?? '',
    name: stamm?.name ?? h.name ?? '',
    // Ohne Haken nicht angeboten — anders als bei Bauformen und Funktionen.
    active: h.aktiv === true,
    description: h.beschreibung ?? '',
    surchargeCentsPerCylinder: zuCent(h.aufpreisJeZylinder),
    forms: h.bauformen ?? [],
    components: (h.zusatzkomponenten ?? []).map((k) => ({
      name: k.name,
      priceCents: zuCent(k.preis),
      description: k.beschreibung ?? '',
    })),
  };
  if (stammId) eintrag.stammId = stammId;
  return unbestaetigt(eintrag, h.preisNichtBestaetigt);
}

export function zylinderkatalogZuSeite(doc: Zylinderkatalog): CylinderCatalog {
  const katalog: CylinderCatalog = {
    keyPriceCents: zuCent(doc.schluesselPreis),
    includedKeys: doc.inklusiveSchluessel,
    maxKeys: doc.maxSchluessel,
    maxCylinders: doc.maxZylinder,
    measuringInfo: infoZuSeite(doc.messInfo),
    measuringFigure: bildZuSeite(doc.messGrafik, 'So wird ein Zylinder gemessen'),
    forms: (doc.bauformen ?? []).map((b) => {
      const measureLabels: CylinderCatalog['forms'][number]['measureLabels'] = { a: b.massLabelA };
      if (b.massLabelB) measureLabels.b = b.massLabelB;
      return unbestaetigt({
        id: b.kennung,
        label: b.label,
        description: b.beschreibung,
        measures: b.masse,
        measureLabels,
        info: infoZuSeite(b.info),
        figure: bildZuSeite(b.grafik, b.label, '4/3'),
        minMm: b.minMm,
        maxMm: b.maxMm,
        stepMm: b.schrittMm,
        basePriceCents: zuCent(b.grundpreis),
        lengthSurchargeCents: zuCent(b.laengenAufpreis),
        baseLengthMm: b.grundlaengeMm,
        active: b.aktiv !== false,
      }, b.preisNichtBestaetigt);
    }),
    functions: (doc.funktionen ?? []).map((f) => unbestaetigt({
      id: f.kennung,
      label: f.label,
      description: f.beschreibung,
      surchargeCents: zuCent(f.aufpreis),
      info: infoZuSeite(f.info),
      forms: f.bauformen,
      active: f.aktiv !== false,
    }, f.preisNichtBestaetigt)),
    extras: (doc.extras ?? []).map((e) => unbestaetigt({
      id: e.kennung,
      label: e.label,
      description: e.beschreibung,
      priceCents: zuCent(e.preis),
      unit: e.einheit,
      info: infoZuSeite(e.info),
      active: e.aktiv !== false,
    }, e.preisNichtBestaetigt)),
    manufacturers: (doc.hersteller ?? []).map(zylinderHerstellerZuSeite),
  };
  if (doc.schluesselPreisNichtBestaetigt === true) katalog.keyPriceUnconfirmed = true;
  const gpsr = gpsrZuSeite(doc.gpsr);
  if (gpsr) katalog.gpsr = gpsr;
  return katalog;
}

/**
 * `hersteller`: Kennung → ID der Hersteller-Liste. Mit ihr wird ein Eintrag mit `stammId` wieder mit
 * dem Stamm verknüpft; ohne Karte oder ohne Treffer bleibt er ein älterer Eintrag mit eigenem Namen.
 */
export function zylinderkatalogZuPayload(c: CylinderCatalog, verweise: { hersteller?: Map<string, number> } = {}): ZylinderDaten {
  return {
    schluesselPreis: zuEuro(c.keyPriceCents),
    schluesselPreisNichtBestaetigt: c.keyPriceUnconfirmed === true,
    inklusiveSchluessel: c.includedKeys,
    maxSchluessel: c.maxKeys,
    maxZylinder: c.maxCylinders,
    messInfo: infoZuPayload(c.measuringInfo),
    messGrafik: bildZuPayload(c.measuringFigure),
    bauformen: c.forms.map((f) => ({
      kennung: f.id,
      label: f.label,
      aktiv: f.active,
      beschreibung: f.description,
      masse: f.measures,
      massLabelA: f.measureLabels.a,
      massLabelB: f.measureLabels.b ?? null,
      minMm: f.minMm,
      maxMm: f.maxMm,
      schrittMm: f.stepMm,
      grundlaengeMm: f.baseLengthMm,
      grundpreis: zuEuro(f.basePriceCents),
      laengenAufpreis: zuEuro(f.lengthSurchargeCents),
      preisNichtBestaetigt: f.priceUnconfirmed === true,
      info: infoZuPayload(f.info),
      grafik: bildZuPayload(f.figure),
    })),
    funktionen: c.functions.map((f) => ({
      kennung: f.id,
      label: f.label,
      aktiv: f.active,
      beschreibung: f.description,
      aufpreis: zuEuro(f.surchargeCents),
      bauformen: f.forms,
      preisNichtBestaetigt: f.priceUnconfirmed === true,
      info: infoZuPayload(f.info),
    })),
    extras: c.extras.map((e) => ({
      kennung: e.id,
      label: e.label,
      aktiv: e.active,
      beschreibung: e.description,
      preis: zuEuro(e.priceCents),
      einheit: e.unit,
      preisNichtBestaetigt: e.priceUnconfirmed === true,
      info: infoZuPayload(e.info),
    })),
    hersteller: (c.manufacturers ?? []).map((h) => ({
      stamm: (h.stammId ? verweise.hersteller?.get(h.stammId) : undefined) ?? null,
      kennung: h.id,
      name: h.name,
      aktiv: h.active,
      preisNichtBestaetigt: h.priceUnconfirmed === true,
      beschreibung: h.description,
      aufpreisJeZylinder: zuEuro(h.surchargeCentsPerCylinder),
      bauformen: h.forms,
      zusatzkomponenten: h.components.map((k) => ({ name: k.name, preis: zuEuro(k.priceCents), beschreibung: k.description })),
    })),
    gpsr: gpsrZuPayload(c.gpsr),
  };
}

/* ---------- Vorgänge ----------------------------------------------------- */

type VorgangDaten = RequiredDataFromCollectionSlug<'vorgaenge'>;

/**
 * Alles, was sich an einem bestehenden Vorgang ändern lässt, ohne das ganze
 * Dokument zurückzuschreiben (`vorgangAendern` in `./index.ts`).
 */
export type VorgangsAenderung = Partial<
  Pick<
    BusinessRecord,
    | 'status'
    | 'appointment'
    | 'payment'
    | 'timeline'
    | 'internalNotes'
    | 'mailLog'
    | 'shipment'
    | 'einsendeSendung'
    | 'consents'
    | 'accessTokenHash'
    | 'approval'
    | 'terminFreigabe'
    | 'referral'
    | 'auftragsweg'
    | 'remainder'
    | 'payout'
    | 'refund'
  >
>;

const eintragZuSeite = (n: { am: string; von: 'kunde' | 'team' | 'system'; text: string }) =>
  ({ at: n.am, actor: n.von, message: n.text });

const eintragZuPayload = (n: BusinessRecord['timeline'][number]) => ({ am: n.at, von: n.actor, text: n.message });

function zahlungZuSeite(zahlung: Vorgaenge['zahlung']): PaymentInfo | undefined {
  if (!zahlung?.umfang) return undefined;
  const payment: PaymentInfo = {
    scope: zahlung.umfang,
    amountCents: zahlung.betragCent ?? 0,
    status: zahlung.status ?? 'offen',
  };
  if (zahlung.anbieterRef) payment.providerRef = zahlung.anbieterRef;
  if (zahlung.checkoutSitzung) payment.checkoutSessionId = zahlung.checkoutSitzung;
  if (zahlung.erstattetCent !== null && zahlung.erstattetCent !== undefined) {
    payment.refundedCents = Number(zahlung.erstattetCent);
  }
  if (zahlung.bezahltAm) payment.paidAt = zahlung.bezahltAm;
  if (zahlung.ablaufAm) payment.expiresAt = zahlung.ablaufAm;
  return payment;
}

/**
 * Immer die ganze Gruppe. Fehlende Angaben bleiben `undefined` — Payload
 * behält dann den gespeicherten Wert, statt ihn zu leeren.
 */
function zahlungZuPayload(payment: PaymentInfo): NonNullable<VorgangDaten['zahlung']> {
  return {
    umfang: payment.scope,
    betragCent: payment.amountCents,
    status: payment.status,
    anbieterRef: payment.providerRef,
    checkoutSitzung: payment.checkoutSessionId,
    erstattetCent: payment.refundedCents,
    bezahltAm: payment.paidAt,
    ablaufAm: payment.expiresAt,
  };
}

const mailZuPayload = (m: MailLogEntry) => ({
  art: m.kind,
  an: m.to,
  am: m.at,
  ergebnis: m.result,
  anbieterId: m.providerId,
  fehler: m.error,
  // Betreff und Text (FA-KERN-05): beim erneuten Schreiben des Protokolls nie verlieren.
  betreff: m.subject,
  text: m.body,
});

function mailsZuSeite(mails: Vorgaenge['mails']): MailLogEntry[] | undefined {
  if (!mails?.length) return undefined;
  return mails.map((m) => {
    const eintrag: MailLogEntry = { kind: m.art, to: m.an, at: m.am, result: m.ergebnis };
    if (m.anbieterId) eintrag.providerId = m.anbieterId;
    if (m.fehler) eintrag.error = m.fehler;
    if (m.betreff) eintrag.subject = m.betreff;
    if (m.text) eintrag.body = m.text;
    return eintrag;
  });
}

function versandZuSeite(versand: Vorgaenge['versand']): ShipmentInfo | undefined {
  if (!versand?.dienstleister && !versand?.sendungsnummer) return undefined;
  const shipment: ShipmentInfo = {};
  if (versand.dienstleister) shipment.carrier = versand.dienstleister;
  if (versand.sendungsnummer) shipment.trackingNumber = versand.sendungsnummer;
  return shipment;
}

const versandZuPayload = (shipment: ShipmentInfo) => ({
  dienstleister: shipment.carrier,
  sendungsnummer: shipment.trackingNumber,
});

/** Sendung des Kunden zur Werkstatt (FA-SHOP-03B); die Labeldatei pflegt nur das Team im Admin. */
function einsendeSendungZuSeite(s: Vorgaenge['einsendeSendung']): EinsendeSendung | undefined {
  if (!s) return undefined;
  const sendung: EinsendeSendung = {};
  if (s.sendungsnummer) sendung.trackingNumber = s.sendungsnummer;
  if (s.dienstleister) sendung.carrier = s.dienstleister;
  if (s.variante) sendung.variant = s.variante;
  if (s.eingetragenAm) sendung.enteredAt = s.eingetragenAm;
  if (s.eingetragenVon) sendung.enteredBy = s.eingetragenVon;
  return Object.keys(sendung).length ? sendung : undefined;
}

/** Nur die Angaben dieser Gruppe; die Labeldatei fehlt in den Daten und bleibt, wie sie ist. */
const einsendeSendungZuPayload = (s: EinsendeSendung) => ({
  sendungsnummer: s.trackingNumber ?? null,
  dienstleister: s.carrier ?? null,
  variante: s.variant ?? null,
  eingetragenAm: s.enteredAt ?? null,
  eingetragenVon: s.enteredBy ?? null,
});

function freigabeZuSeite(f: Vorgaenge['freigabe'], einsendung = false): ApprovalInfo | undefined {
  if (!f) return undefined;
  const approval: ApprovalInfo = {};
  if (f.preisCent !== null && f.preisCent !== undefined) approval.priceCents = Number(f.preisCent);
  // Einsendung (E6-OPUS-02): Das Original liegt schon vor; das Häkchen gilt dort nie.
  if (typeof f.einsendenNoetig === 'boolean') approval.sendInRequired = einsendung ? false : f.einsendenNoetig;
  if (f.sonderfallVersand === true) approval.sendInSpecialAllowed = true;
  if (f.hinweis) approval.note = f.hinweis;
  if (f.freigegebenAm) approval.approvedAt = f.freigegebenAm;
  return Object.keys(approval).length ? approval : undefined;
}

/**
 * Immer die ganze Gruppe, so wie sie danach gelten soll: Fehlende Angaben
 * werden geleert. Nur der Zeitpunkt der Freigabe (vom System gesetzt) bleibt
 * bei `undefined` gespeichert.
 */
function freigabeZuPayload(approval: ApprovalInfo): NonNullable<VorgangDaten['freigabe']> {
  return {
    preisCent: approval.priceCents ?? null,
    einsendenNoetig: approval.sendInRequired ?? null,
    sonderfallVersand: approval.sendInSpecialAllowed ?? null,
    hinweis: approval.note ?? null,
    freigegebenAm: approval.approvedAt,
  };
}

/** Terminfreigabe der kostenlosen Autoschlüssel-Anfrage (B28-AUTO-01). Nur gefüllte Angaben. */
function terminfreigabeZuSeite(f: Vorgaenge['terminfreigabe']): TerminFreigabeInfo | undefined {
  if (!f) return undefined;
  const info: TerminFreigabeInfo = {};
  if (typeof f.gesamtpreisCent === 'number') info.totalCents = Number(f.gesamtpreisCent);
  if (typeof f.anzahlungCent === 'number') info.depositCents = Number(f.anzahlungCent);
  const tag = fruehestensTag(f.fruehestensAb);
  if (tag) info.earliestDate = tag;
  const arten = (f.restZahlarten ?? []).filter(istRestZahlart);
  if (arten.length) info.restMethods = arten;
  if (f.hinweis) info.note = f.hinweis;
  if (f.freigegebenAm) info.approvedAt = f.freigegebenAm;
  if (f.terminNummer) info.bookedReference = f.terminNummer;
  if (f.gebuchtAm) info.bookedAt = f.gebuchtAm;
  return Object.keys(info).length ? info : undefined;
}

/**
 * Immer die ganze Gruppe (wie `freigabeZuPayload`). Das Datum „frühestens ab“ wird zur Mittagszeit
 * gespeichert, damit es in deutscher Zeit derselbe Tag bleibt.
 */
function terminfreigabeZuPayload(info: TerminFreigabeInfo): NonNullable<VorgangDaten['terminfreigabe']> {
  return {
    gesamtpreisCent: info.totalCents ?? null,
    anzahlungCent: info.depositCents ?? null,
    fruehestensAb: info.earliestDate ? `${info.earliestDate}T12:00:00.000Z` : null,
    restZahlarten: info.restMethods ?? null,
    hinweis: info.note ?? null,
    freigegebenAm: info.approvedAt,
    terminNummer: info.bookedReference ?? null,
    gebuchtAm: info.bookedAt ?? null,
  };
}

function vermittlungZuSeite(v: Vorgaenge['vermittlung']): ReferralInfo | undefined {
  if (!v) return undefined;
  const referral: ReferralInfo = {};
  if (v.status) referral.status = v.status;
  const partner = typeof v.partner === 'number' ? v.partner : v.partner?.id;
  if (partner !== null && partner !== undefined) referral.partnerId = String(partner);
  const betrieb = typeof v.partnerbetrieb === 'number' ? v.partnerbetrieb : v.partnerbetrieb?.id;
  if (betrieb !== null && betrieb !== undefined) referral.partnerBetriebId = String(betrieb);
  if (v.provisionCent !== null && v.provisionCent !== undefined) referral.commissionCents = Number(v.provisionCent);
  if (v.notiz) referral.note = v.notiz;
  // Vermittlung und Auszahlung (FA-KERN-04).
  if (v.auftragsart) referral.orderType = v.auftragsart;
  if (typeof v.gesamtCent === 'number') referral.totalCents = v.gesamtCent;
  if (typeof v.plattformanteilCent === 'number') referral.platformCents = v.plattformanteilCent;
  if (typeof v.partnerbetragCent === 'number') referral.partnerCents = v.partnerbetragCent;
  if (v.anteilHinweis) referral.platformHint = v.anteilHinweis;
  if (v.festgeschriebenAm) referral.fixedAt = v.festgeschriebenAm;
  if (v.kundeBestaetigtAm) referral.customerConfirmedAt = v.kundeBestaetigtAm;
  if (v.teamBestaetigungGrund) referral.teamConfirmReason = v.teamBestaetigungGrund;
  if (v.bestaetigungGesendetAm) referral.confirmSentAt = v.bestaetigungGesendetAm;
  if (v.bestaetigungHash) referral.confirmTokenHash = v.bestaetigungHash;
  return Object.keys(referral).length ? referral : undefined;
}

/**
 * Immer die ganze Gruppe, so wie sie danach gelten soll: Fehlende Angaben
 * werden geleert (ohne Stand = keine Vermittlung). Änderungen daher aus dem
 * frisch gelesenen Vorgang bilden: `{ referral: { ...v.referral, status } }`.
 */
function vermittlungZuPayload(referral: ReferralInfo): NonNullable<VorgangDaten['vermittlung']> {
  return {
    status: referral.status ?? null,
    partner: referral.partnerId ? Number(referral.partnerId) : null,
    partnerbetrieb: referral.partnerBetriebId ? Number(referral.partnerBetriebId) : null,
    provisionCent: referral.commissionCents ?? null,
    notiz: referral.note ?? null,
    auftragsart: (referral.orderType ?? null) as NonNullable<VorgangDaten['vermittlung']>['auftragsart'],
    gesamtCent: referral.totalCents ?? null,
    plattformanteilCent: referral.platformCents ?? null,
    partnerbetragCent: referral.partnerCents ?? null,
    anteilHinweis: referral.platformHint ?? null,
    festgeschriebenAm: referral.fixedAt ?? null,
    kundeBestaetigtAm: referral.customerConfirmedAt ?? null,
    teamBestaetigungGrund: referral.teamConfirmReason ?? null,
    bestaetigungGesendetAm: referral.confirmSentAt ?? null,
    bestaetigungHash: referral.confirmTokenHash ?? null,
  };
}

/** Partnerauszahlung (FA-KERN-04); ohne Angaben `undefined`. */
function auszahlungZuSeite(a: Vorgaenge['auszahlung']): PayoutInfo | undefined {
  if (!a) return undefined;
  const payout: PayoutInfo = {};
  if (a.stand) payout.status = a.stand;
  if (a.freigegebenAm) payout.releasedAt = a.freigegebenAm;
  if (a.freigegebenVon) payout.releasedBy = a.freigegebenVon;
  if (a.ausgezahltAm) payout.paidAt = a.ausgezahltAm;
  if (a.weg) payout.method = a.weg;
  if (a.referenz) payout.reference = a.referenz;
  if (a.notiz) payout.note = a.notiz;
  return Object.keys(payout).length ? payout : undefined;
}

/** Immer die ganze Gruppe, so wie sie danach gelten soll. */
function auszahlungZuPayload(payout: PayoutInfo): NonNullable<VorgangDaten['auszahlung']> {
  return {
    stand: payout.status ?? null,
    freigegebenAm: payout.releasedAt ?? null,
    freigegebenVon: payout.releasedBy ?? null,
    ausgezahltAm: payout.paidAt ?? null,
    weg: payout.method ?? null,
    referenz: payout.reference ?? null,
    notiz: payout.note ?? null,
  };
}

/** Vom Team dokumentierte Erstattung (FA-KERN-04); ohne Angaben `undefined`. */
function erstattungZuSeite(e: Vorgaenge['erstattung']): RefundInfo | undefined {
  if (!e) return undefined;
  const refund: RefundInfo = {};
  if (e.art) refund.kind = e.art;
  if (typeof e.betragCent === 'number') refund.amountCents = e.betragCent;
  if (e.am) refund.at = e.am;
  if (e.grund) refund.reason = e.grund;
  // Weg und Beleg (FA-KERN-05).
  if (e.weg) refund.method = e.weg;
  if (e.beleg) refund.receipt = e.beleg;
  return Object.keys(refund).length ? refund : undefined;
}

function erstattungZuPayload(refund: RefundInfo): NonNullable<VorgangDaten['erstattung']> {
  return {
    art: refund.kind ?? null,
    betragCent: refund.amountCents ?? null,
    am: refund.at ?? null,
    grund: refund.reason ?? null,
    weg: refund.method ?? null,
    beleg: refund.receipt ?? null,
  };
}

/** Gesamtpreis und Rest (FA-KERN-03); ohne Angaben `undefined`. */
function restzahlungZuSeite(r: Vorgaenge['restzahlung']): RemainderInfo | undefined {
  if (!r) return undefined;
  const remainder: RemainderInfo = {};
  if (r.gesamtpreisCent !== null && r.gesamtpreisCent !== undefined) remainder.totalCents = Number(r.gesamtpreisCent);
  if (r.restCent !== null && r.restCent !== undefined) remainder.remainderCents = Number(r.restCent);
  if (r.restBezahltAm) remainder.paidAt = r.restBezahltAm;
  if (r.restZahlart) remainder.method = r.restZahlart;
  return Object.keys(remainder).length ? remainder : undefined;
}

/**
 * Immer die ganze Gruppe. Mit Zahlung wird der Rest aus Gesamtpreis und Zahlung neu berechnet; ohne gilt
 * der übergebene Rest. Beim Speichern in der Datenbank rechnet der Hook `auftragswegVorAenderung` (src/payload/hooks/auftragsweg.ts) ihn ohnehin neu.
 */
function restzahlungZuPayload(remainder: RemainderInfo, payment?: PaymentInfo): NonNullable<VorgangDaten['restzahlung']> {
  const rest = payment ? (restbetragCents(remainder.totalCents, payment) ?? remainder.remainderCents) : remainder.remainderCents;
  return {
    gesamtpreisCent: remainder.totalCents ?? null,
    restCent: rest ?? null,
    restBezahltAm: remainder.paidAt ?? null,
    restZahlart: remainder.method ?? null,
  };
}

const ZUSTIMMUNGEN = [
  ['agb', 'terms'],
  ['widerrufsbelehrung', 'withdrawalNotice'],
  ['vorzeitigerBeginn', 'earlyStart'],
  ['sonderanfertigung', 'customMade'],
  ['anzahlung', 'deposit'],
  ['berechtigung', 'authorization'],
] as const;

function zustimmungenZuSeite(z: Vorgaenge['zustimmungen']): RecordConsents | undefined {
  if (!z) return undefined;
  const consents: RecordConsents = {};
  for (const [feld, schluessel] of ZUSTIMMUNGEN) {
    const wert = z[feld];
    if (typeof wert === 'boolean') consents[schluessel] = wert;
  }
  if (z.am) consents.at = z.am;
  if (z.fassung) consents.version = z.fassung;
  return Object.keys(consents).length ? consents : undefined;
}

function zustimmungenZuPayload(consents: RecordConsents): NonNullable<VorgangDaten['zustimmungen']> {
  const daten: NonNullable<VorgangDaten['zustimmungen']> = { am: consents.at, fassung: consents.version };
  for (const [feld, schluessel] of ZUSTIMMUNGEN) daten[feld] = consents[schluessel];
  return daten;
}

export function vorgangZuSeite(doc: Vorgaenge): BusinessRecord {
  const k = doc.kontakt;
  const record: BusinessRecord = {
    id: String(doc.id),
    reference: doc.nummer,
    kind: doc.art,
    area: doc.bereich as AreaKey,
    process: doc.prozess,
    status: doc.status,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
    contact: {
      firstName: k.vorname,
      lastName: k.nachname,
      email: k.email,
      phone: k.telefon,
      country: k.land,
    },
    payload: (doc.daten as Record<string, unknown> | null) ?? {},
    summary: (doc.zusammenfassung ?? []).map((s) => ({
      title: s.titel ?? '',
      rows: (s.zeilen ?? []).map((z) => ({ label: z.label ?? '', value: z.wert ?? '' })),
    })),
    uploads: (doc.uploads as unknown as BusinessRecord['uploads'] | null) ?? [],
    internalNotes: (doc.notizen ?? []).map(eintragZuSeite),
    timeline: (doc.verlauf ?? []).map(eintragZuSeite),
  };
  const kontaktOptional = {
    salutation: optText(k.anrede),
    company: optText(k.firma),
    street: optText(k.strasse),
    postalCode: optText(k.plz),
    city: optText(k.ort),
  };
  for (const [key, value] of Object.entries(kontaktOptional)) {
    if (value !== undefined) (record.contact as unknown as Record<string, unknown>)[key] = value;
  }
  if (doc.angebot) record.quote = doc.angebot as unknown as BusinessRecord['quote'];
  if (doc.termin?.datum && doc.termin.uhrzeit) {
    record.appointment = {
      date: doc.termin.datum,
      time: doc.termin.uhrzeit,
      durationMinutes: doc.termin.dauerMinuten ?? 60,
      location: doc.termin.ort ?? 'werkstatt',
    };
  }
  const payment = zahlungZuSeite(doc.zahlung);
  if (payment) record.payment = payment;
  if (doc.zugriffsHash) record.accessTokenHash = doc.zugriffsHash;
  if (doc.positionen?.length) {
    record.lines = doc.positionen.map((p) => ({
      kind: p.art,
      productId: p.kennung,
      label: p.bezeichnung,
      details: p.details ?? '',
      qty: p.menge,
      unitPriceCents: p.einzelpreisCent,
      totalCents: p.summeCent,
      vatPercent: p.steuersatz,
    }));
  }
  if (doc.summen?.gesamtCent !== null && doc.summen?.gesamtCent !== undefined) {
    record.totals = {
      itemsCents: doc.summen.artikelCent ?? 0,
      shippingCents: doc.summen.versandCent ?? 0,
      totalCents: doc.summen.gesamtCent,
      vatCents: doc.summen.steuerCent ?? 0,
      shippingLabel: doc.summen.versandart ?? '',
    };
  }
  const mailLog = mailsZuSeite(doc.mails);
  if (mailLog) record.mailLog = mailLog;
  const shipment = versandZuSeite(doc.versand);
  if (shipment) record.shipment = shipment;
  const einsendeSendung = einsendeSendungZuSeite(doc.einsendeSendung);
  if (einsendeSendung) record.einsendeSendung = einsendeSendung;
  const consents = zustimmungenZuSeite(doc.zustimmungen);
  if (consents) record.consents = consents;
  const approval = freigabeZuSeite(doc.freigabe, istEinsendung(record));
  if (approval) record.approval = approval;
  const terminFreigabe = terminfreigabeZuSeite(doc.terminfreigabe);
  if (terminFreigabe) record.terminFreigabe = terminFreigabe;
  const referral = vermittlungZuSeite(doc.vermittlung);
  if (referral) record.referral = referral;
  if (istAuftragsweg(doc.auftragsweg)) record.auftragsweg = doc.auftragsweg;
  const remainder = restzahlungZuSeite(doc.restzahlung);
  if (remainder) record.remainder = remainder;
  const payout = auszahlungZuSeite(doc.auszahlung);
  if (payout) record.payout = payout;
  const refund = erstattungZuSeite(doc.erstattung);
  if (refund) record.refund = refund;
  return record;
}

/**
 * Ganzes Dokument für Anlage und Seed. Fehlende Angaben bleiben `undefined`
 * (nie `?? []`): Beim Zurückschreiben behält Payload so gespeicherte Werte —
 * etwa das Mailprotokoll oder die Dateien —, statt sie zu leeren.
 */
export function vorgangZuPayload(record: BusinessRecord): VorgangDaten {
  const c = record.contact;
  return {
    nummer: record.reference,
    art: record.kind,
    bereich: record.area,
    prozess: record.process,
    status: record.status,
    kontakt: {
      anrede: c.salutation,
      vorname: c.firstName,
      nachname: c.lastName,
      firma: c.company,
      email: c.email,
      telefon: c.phone,
      strasse: c.street,
      plz: c.postalCode,
      ort: c.city,
      land: c.country,
    },
    zusammenfassung: record.summary.map((s) => ({
      titel: s.title,
      zeilen: s.rows.map((r) => ({ label: r.label, wert: r.value })),
    })),
    termin: record.appointment
      ? {
          datum: record.appointment.date,
          uhrzeit: record.appointment.time,
          dauerMinuten: record.appointment.durationMinutes,
          ort: record.appointment.location,
        }
      : undefined,
    zahlung: record.payment ? zahlungZuPayload(record.payment) : undefined,
    notizen: record.internalNotes.map(eintragZuPayload),
    verlauf: record.timeline.map(eintragZuPayload),
    daten: record.payload,
    angebot: (record.quote ?? null) as unknown as Record<string, unknown> | null,
    uploads: record.uploads as unknown as Record<string, unknown>[],
    zugriffsHash: record.accessTokenHash,
    positionen: record.lines?.map((l) => ({
      art: l.kind,
      kennung: l.productId,
      bezeichnung: l.label,
      details: l.details,
      menge: l.qty,
      einzelpreisCent: l.unitPriceCents,
      summeCent: l.totalCents,
      steuersatz: l.vatPercent,
    })),
    summen: record.totals
      ? {
          artikelCent: record.totals.itemsCents,
          versandCent: record.totals.shippingCents,
          gesamtCent: record.totals.totalCents,
          steuerCent: record.totals.vatCents,
          versandart: record.totals.shippingLabel,
        }
      : undefined,
    mails: record.mailLog?.map(mailZuPayload),
    versand: record.shipment ? versandZuPayload(record.shipment) : undefined,
    einsendeSendung: record.einsendeSendung ? einsendeSendungZuPayload(record.einsendeSendung) : undefined,
    zustimmungen: record.consents ? zustimmungenZuPayload(record.consents) : undefined,
    freigabe: record.approval ? freigabeZuPayload(record.approval) : undefined,
    terminfreigabe: record.terminFreigabe ? terminfreigabeZuPayload(record.terminFreigabe) : undefined,
    vermittlung: record.referral ? vermittlungZuPayload(record.referral) : undefined,
    auftragsweg: record.auftragsweg,
    restzahlung: record.remainder ? restzahlungZuPayload(record.remainder, record.payment) : undefined,
    auszahlung: record.payout ? auszahlungZuPayload(record.payout) : undefined,
    erstattung: record.refund ? erstattungZuPayload(record.refund) : undefined,
  };
}

/**
 * Nur die geänderten Gruppen — alles andere fehlt in den Daten und bleibt in
 * der Datenbank, wie es ist. Die Zahlung wird immer als ganze Gruppe
 * geschrieben.
 */
export function vorgangAenderungZuPayload(aenderung: VorgangsAenderung): Partial<VorgangDaten> {
  const daten: Partial<VorgangDaten> = {};
  if (aenderung.status !== undefined) daten.status = aenderung.status;
  if (aenderung.appointment !== undefined) {
    daten.termin = {
      datum: aenderung.appointment.date,
      uhrzeit: aenderung.appointment.time,
      dauerMinuten: aenderung.appointment.durationMinutes,
      ort: aenderung.appointment.location,
    };
  }
  if (aenderung.payment !== undefined) daten.zahlung = zahlungZuPayload(aenderung.payment);
  if (aenderung.timeline !== undefined) daten.verlauf = aenderung.timeline.map(eintragZuPayload);
  if (aenderung.internalNotes !== undefined) daten.notizen = aenderung.internalNotes.map(eintragZuPayload);
  if (aenderung.mailLog !== undefined) daten.mails = aenderung.mailLog.map(mailZuPayload);
  if (aenderung.shipment !== undefined) daten.versand = versandZuPayload(aenderung.shipment);
  if (aenderung.einsendeSendung !== undefined) daten.einsendeSendung = einsendeSendungZuPayload(aenderung.einsendeSendung);
  if (aenderung.consents !== undefined) daten.zustimmungen = zustimmungenZuPayload(aenderung.consents);
  if (aenderung.accessTokenHash !== undefined) daten.zugriffsHash = aenderung.accessTokenHash;
  if (aenderung.approval !== undefined) daten.freigabe = freigabeZuPayload(aenderung.approval);
  if (aenderung.terminFreigabe !== undefined) daten.terminfreigabe = terminfreigabeZuPayload(aenderung.terminFreigabe);
  if (aenderung.referral !== undefined) daten.vermittlung = vermittlungZuPayload(aenderung.referral);
  if (aenderung.auftragsweg !== undefined) daten.auftragsweg = aenderung.auftragsweg;
  if (aenderung.remainder !== undefined) daten.restzahlung = restzahlungZuPayload(aenderung.remainder, aenderung.payment);
  if (aenderung.payout !== undefined) daten.auszahlung = auszahlungZuPayload(aenderung.payout);
  if (aenderung.refund !== undefined) daten.erstattung = erstattungZuPayload(aenderung.refund);
  return daten;
}

/* ---------- Tutorials (FA-INHALT-01) ------------------------------------- */

type SchrittZeile = NonNullable<Tutorials['schritte']>[number];

function schrittZuSeite(zeile: SchrittZeile): TutorialSchritt {
  const schritt: TutorialSchritt = { heading: zeile.ueberschrift, text: zeile.text };
  const gruppe = zeile.bild;
  if (gruppe?.motiv || (gruppe?.bild && typeof gruppe.bild !== 'number')) {
    schritt.image = bildZuSeite(gruppe, zeile.ueberschrift, '4/3');
  }
  return schritt;
}

/** Video nur mit gültiger Kennung; leere Angaben fallen weg. */
function videoZuSeite(video: Tutorials['video']): TutorialVideo | undefined {
  if (!istYoutubeKennung(video?.youtube)) return undefined;
  const ergebnis: TutorialVideo = { youtubeId: video.youtube };
  if (video.titel) ergebnis.title = video.titel;
  if (video.dauer) ergebnis.duration = video.dauer;
  if (video.datum) ergebnis.date = video.datum.slice(0, 10);
  if (video.transkript) ergebnis.transcript = video.transkript;
  const vorschaubild = medienBild(video.vorschaubild, video.titel || 'Vorschaubild des Videos');
  if (vorschaubild) ergebnis.thumbnail = vorschaubild;
  return ergebnis;
}

export function tutorialZuSeite(doc: Tutorials): Tutorial {
  const tutorial: Tutorial = {
    id: kennung(doc),
    slug: doc.slug,
    title: doc.titel,
    answer: doc.kurzantwort,
    topic: doc.thema as AreaKey,
    steps: (doc.schritte ?? []).map(schrittZuSeite),
    places: (doc.erscheintAuf ?? []).filter(istTutorialOrt),
    order: Number(doc.reihenfolge ?? 100),
    published: doc._status === 'published',
    seo: seoZuSeite(doc.seo, doc.titel),
    updatedAt: doc.updatedAt,
  };
  const video = videoZuSeite(doc.video);
  if (video) tutorial.video = video;
  if (doc.ratgeber && typeof doc.ratgeber !== 'number' && doc.ratgeber.slug) tutorial.guideSlug = doc.ratgeber.slug;
  return tutorial;
}

/** Verweise des Seeds: Ratgeber nach Kennung. */
export interface TutorialVerweise {
  ratgeber: Map<string, number>;
}

export function tutorialZuPayload(
  tutorial: Tutorial,
  verweise: TutorialVerweise = { ratgeber: new Map() },
): RequiredDataFromCollectionSlug<'tutorials'> {
  const ratgeber = tutorial.guideSlug ? verweise.ratgeber.get(tutorial.guideSlug) : undefined;
  return {
    kennung: tutorial.id,
    slug: tutorial.slug,
    titel: tutorial.title,
    kurzantwort: tutorial.answer,
    thema: tutorial.topic,
    schritte: tutorial.steps.map((schritt) => ({
      ueberschrift: schritt.heading,
      text: schritt.text,
      ...(schritt.image ? { bild: bildZuPayload(schritt.image) } : {}),
    })),
    video: tutorial.video
      ? {
          youtube: tutorial.video.youtubeId,
          titel: tutorial.video.title ?? null,
          dauer: tutorial.video.duration ?? null,
          datum: tutorial.video.date ?? null,
          transkript: tutorial.video.transcript ?? null,
        }
      : {},
    erscheintAuf: [...tutorial.places],
    ratgeber: ratgeber ?? null,
    reihenfolge: tutorial.order,
    seo: seoZuPayload(tutorial.seo),
    _status: tutorial.published ? 'published' : 'draft',
  };
}
