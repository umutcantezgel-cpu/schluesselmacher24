import type { MetadataRoute } from 'next';

import { eigeneSeiteAdresse } from '@/payload/hooks/seiten-adresse-pruefung';

import { artikelPfad, istIndexierbar } from '@/lib/artikel';
import { EIGENE_ARTIKELSEITEN } from '@/lib/artikel-seiten';
import {
  getCities,
  getCodeLines,
  getCollection,
  getGuides,
  getHersteller,
  getKategorien,
  getRubriken,
  getServicePages,
  getTutorials,
  getVehicleMakes,
} from '@/lib/data';
import {
  codeKategorien,
  codelinieIndexierbar,
  codelinienPfad,
  herstellerMitSeite,
  herstellerPfad,
  kategoriePfad,
} from '@/lib/codelinie';
import { fahrzeugteile } from '@/lib/data/fahrzeugteile';
import { artikelDerKategorie, artikelListePfad, artikelListenKategorien, ersteArtikelKategorie } from '@/lib/data/shop';
import { markeIndexierbar, modellIndexierbar } from '@/lib/fahrzeug-texte';
import { KLASSE_RUBRIK } from '@/components/fahrzeug-anfrage/rubrik';
import { ANFRAGE_FORMULAR, FORMULAR_KLASSEN, type FormularKlasse } from '@/lib/fahrzeuge/anfrage-klassen';
import { GEWINNUNG_SEITEN } from '@/lib/partner/gewinnung';
import { ZUTRITT_OBJEKTE } from '@/components/zutritt/objekte';
import { BRANCHEN_PFAD, branchePfad, branchen } from '@/lib/branchen';
import { stadtIndexierbar } from '@/lib/rechtliches/indexierung';
import { istZweitfassung, type CanonicalAngaben } from '@/lib/seo/kanonisch';
import { tutorialsVerlinkt } from '@/lib/tutorials/erreichbar';
import { KUNDENSERVICE_SEITEN, kundenservicePfad } from '@/lib/kundenservice/seiten';
import { PORTAL_BEREICHE } from '@/lib/portal/seiten';
import { tutorialIndexierbar, tutorialPfad } from '@/lib/tutorials/tutorials';
import { getSiteUrl } from '@/lib/site-url';
import { motivAdresse } from '@/lib/seo/motiv-schema';
import { alleMotiveDerSeite } from '@/bilder/motive';
import type { CodeLine } from '@/lib/types';

const siteUrl = getSiteUrl();

/**
 * Steht die Seite unter dieser Adresse in der Sitemap? Nicht mit „Nicht in Suchmaschinen aufnehmen“ und nicht als
 * Zweitfassung, deren Canonical aus dem Admin auf eine andere Adresse zeigt (FA-SEO-01D). Dieselbe Regel wie
 * `seoAdresse` in den Metadaten der Seite.
 */
function eigeneHauptadresse(seo: CanonicalAngaben, pfad: string): boolean {
  return !seo?.noindex && !istZweitfassung(seo, pfad);
}

/**
 * Feste Seiten. Neue Routen hier ergänzen. Seiten mit noindex (Impressum,
 * Datenschutz, AGB, Widerruf, Cookie-Einstellungen, Terminstatus, Kasse)
 * gehören nicht hierher — sonst widersprechen sich Sitemap und Seite.
 * `/artikel` und die Listen je Artikel-Kategorie kommen nur hinzu, wenn sie echte (indexierbare) Artikel zeigen.
 */
const STATIC_ROUTES: Array<{ path: string; priority: number }> = [
  { path: '', priority: 1 },
  { path: '/autoschluessel', priority: 0.9 },
  { path: '/autoschluessel/nachmachen', priority: 0.8 },
  { path: '/autoschluessel/programmieren', priority: 0.8 },
  { path: '/autoschluessel/kopieren', priority: 0.7 },
  { path: '/autoschluessel/funkschluessel', priority: 0.7 },
  { path: '/autoschluessel/smart-key', priority: 0.7 },
  { path: '/autoschluessel/schluesselbart-fraesen', priority: 0.7 },
  { path: '/autoschluessel/fahrzeugoeffnung', priority: 0.7 },
  { path: '/autoschluessel/schluesselverlust', priority: 0.7 },
  { path: '/autoschluessel/marken', priority: 0.7 },
  { path: '/autoschluessel/anfrage', priority: 0.9 },
  { path: '/schluessel-nach-vorlage', priority: 0.8 },
  { path: '/schluessel-nach-vorlage/anfrage', priority: 0.7 },
  { path: '/schluessel-einschicken/anmelden', priority: 0.7 },
  { path: '/motorradschluessel', priority: 0.7 },
  { path: '/motorradschluessel/anfrage', priority: 0.6 },
  { path: '/autoschluessel/gehaeuse', priority: 0.7 },
  { path: '/autoschluessel/gehaeuse/anfrage', priority: 0.6 },
  // Rubrik Customizing (FA-SHOP-02B); die Liste der Gehäuse und Ersatzteile nur mit echten Teilen, siehe unten.
  { path: '/autoschluessel/customizing', priority: 0.6 },
  { path: '/beratung', priority: 0.6 },
  // KI-Berater (A-125): Antworten aus den eigenen Seiten, Modell nur im Browser.
  { path: '/ki-berater', priority: 0.5 },
  { path: '/schluessel-einschicken', priority: 0.7 },
  { path: '/schluessel-nach-code', priority: 0.8 },
  { path: '/gleichschliessende-zylinder', priority: 0.8 },
  { path: '/gleichschliessende-zylinder/konfigurator', priority: 0.7 },
  // BKS PZ 88 (B28-PZ88-01): Übersicht und die zwei Bestellwege.
  { path: '/bks-pz-88', priority: 0.7 },
  { path: '/bks-pz-88/einzelschliessung', priority: 0.6 },
  { path: '/bks-pz-88/sperrschliessung', priority: 0.6 },
  // ABUS Magtec.1500 (B28-MAGTEC-01): Übersicht und die zwei Wege.
  { path: '/abus-magtec', priority: 0.7 },
  { path: '/abus-magtec/einzelschliessung', priority: 0.6 },
  { path: '/abus-magtec/gleichschliessend', priority: 0.6 },
  { path: '/schliessanlagen', priority: 0.8 },
  { path: '/schliessanlagen/konfigurator', priority: 0.7 },
  { path: '/schliessanlagen/konfigurator/schliessplan', priority: 0.7 },
  { path: '/elektronische-zutrittsloesungen', priority: 0.8 },
  // Objektseiten (B28-OBJEKT-02): Hotels, Klinik und Pflege, Behörden und Verwaltung, Gewerbe; Pfade aus den Seitendaten.
  ...ZUTRITT_OBJEKTE.map((objekt) => ({ path: objekt.href, priority: 0.7 })),
  { path: '/elektronische-zutrittsloesungen/konfigurator', priority: 0.7 },
  { path: '/tuer-und-schliesstechnik', priority: 0.8 },
  { path: '/sicherheitstechnik', priority: 0.8 },
  { path: '/sicherheitstechnik/sicherheitscheck', priority: 0.7 },
  { path: '/service-und-termin', priority: 0.6 },
  { path: '/service-und-termin/anfrage', priority: 0.6 },
  { path: '/service-und-termin/kontakt', priority: 0.6 },
  { path: '/service-und-termin/vor-ort', priority: 0.6 },
  { path: '/partner-werden', priority: 0.4 },
  // Partnergewinnung (FA-08-05 bis FA-08-08): Pfade aus den Seitendaten.
  ...GEWINNUNG_SEITEN.map((seite) => ({ path: seite.pfad, priority: 0.4 })),
  { path: '/ratgeber', priority: 0.6 },
  // Informationsportal (M1-T03) und Kundenservice (M1-T02): Übersichten und eigene Unterseiten aus den Seitendaten.
  { path: BRANCHEN_PFAD, priority: 0.6 },
  ...branchen().map((branche) => ({ path: branchePfad(branche.slug), priority: 0.6 })),
  { path: '/informationsportal', priority: 0.6 },
  ...PORTAL_BEREICHE.filter((bereich) => bereich.eigen).map((bereich) => ({ path: bereich.href, priority: 0.5 })),
  { path: '/kundenservice', priority: 0.5 },
  ...KUNDENSERVICE_SEITEN.map((seite) => ({ path: kundenservicePfad(seite.slug), priority: 0.4 })),
  { path: '/rechtliches/versand-und-zahlung', priority: 0.3 },
  // Übersicht der Shop-Kategorien (FA-SHOP-01B).
  { path: '/shop', priority: 0.7 },
];

/**
 * Seiten einer Klasse mit ausgeschaltetem Schalter `indexierbar` oder mit einer Rubrik, die nicht live ist
 * (noindex, FA-KERN-05): Sie fehlen in der Sitemap, auch wenn sie unter den festen Seiten stehen (Motorrad).
 */
function gesperrteKlassenSeiten(nichtLive: ReadonlySet<FormularKlasse>): Set<string> {
  return new Set(
    FORMULAR_KLASSEN.filter((klasse) => !ANFRAGE_FORMULAR[klasse].indexierbar || nichtLive.has(klasse)).flatMap((klasse) => {
      const { einstieg, anfrage } = ANFRAGE_FORMULAR[klasse];
      return [...(einstieg ? [einstieg] : []), anfrage];
    }),
  );
}

/**
 * Seiten der gemeinsamen Fahrzeugschlüssel-Anfrage (FA-KERN-02B): Einstiegsseite und Anfrage je Klasse, nur
 * wenn ihr Schalter `indexierbar` an ist (sonst noindex). Was schon unter den festen Seiten steht (Motorrad),
 * kommt nicht doppelt.
 */
function klassenSeiten(nichtLive: ReadonlySet<FormularKlasse>): Array<{ path: string; priority: number }> {
  const fest = new Set(STATIC_ROUTES.map((route) => route.path));
  return FORMULAR_KLASSEN.filter((klasse) => ANFRAGE_FORMULAR[klasse].indexierbar && !nichtLive.has(klasse))
    .flatMap((klasse) => {
      const { einstieg, anfrage } = ANFRAGE_FORMULAR[klasse];
      return [...(einstieg ? [{ path: einstieg, priority: 0.7 }] : []), { path: anfrage, priority: 0.6 }];
    })
    .filter((route) => !fest.has(route.path));
}

/**
 * Letzte Änderung aus `updatedAt`, wo die Daten sie kennen; sonst keine
 * Angabe (ein erfundenes „heute“ hilft Suchmaschinen nicht).
 */
function geaendert(...werte: Array<string | undefined>): { lastModified: Date } | Record<string, never> {
  const zeiten = werte
    .map((wert) => (wert ? Date.parse(wert) : Number.NaN))
    .filter((zeit) => Number.isFinite(zeit));
  return zeiten.length ? { lastModified: new Date(Math.max(...zeiten)) } : {};
}

const zuletzt = (lines: CodeLine[]) => geaendert(...lines.map((line) => line.updatedAt));

/**
 * Bild-Sitemap (A-186): Je Seite die Master der Motivbilder, die sie sichtbar zeigt. Der Master trägt die
 * IPTC-Kennzeichnung der KI-Herkunft; nur Seiten, die selbst in der Sitemap stehen, nennen Bilder.
 */
function mitBildern(eintrag: MetadataRoute.Sitemap[number]): MetadataRoute.Sitemap[number] {
  const pfad = eintrag.url.slice(siteUrl.length) || '/';
  const bilder = alleMotiveDerSeite(pfad).map(motivAdresse);
  return bilder.length > 0 ? { ...eintrag, images: bilder } : eintrag;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [makes, codeLines, articles, servicePages, guides, cities, pages, rubriken, kategorien, stamm, tutorials] = await Promise.all([
    getVehicleMakes(),
    getCodeLines(),
    getCollection('standardArticles'),
    getServicePages(),
    getGuides(),
    getCities(),
    getCollection('pages'),
    getRubriken(),
    getKategorien(),
    getHersteller(),
    getTutorials(),
  ]);

  // Klassen, deren Rubrik nicht live ist (FA-KERN-05). „Nicht gefunden“ gehört zu den Autoschlüsseln.
  const live = new Set(rubriken.filter((r) => r.status === 'live').map((r) => r.id));
  const nichtLive = new Set(FORMULAR_KLASSEN.filter((klasse) => !live.has(KLASSE_RUBRIK[klasse])));

  const seitenStand = new Map(pages.map((page) => [page.route, page.updatedAt]));
  // SEO-Angaben der Seitentexte je fester Seite: Haken und Canonical aus dem Admin gelten auch hier (FA-SEO-01D).
  const seitenSeo = new Map(pages.map((page) => [page.route, page.seo]));

  const gesperrt = gesperrteKlassenSeiten(nichtLive);
  const entries: MetadataRoute.Sitemap = [...STATIC_ROUTES.filter((route) => !gesperrt.has(route.path)), ...klassenSeiten(nichtLive)]
    .filter((route) => eigeneHauptadresse(seitenSeo.get(route.path.replace(/^\//, '')), route.path || '/'))
    .map((route) => ({
      url: `${siteUrl}${route.path}`,
      ...geaendert(seitenStand.get(route.path.replace(/^\//, ''))),
      changeFrequency: 'weekly',
      priority: route.priority,
    }));

  // Eigene Inhaltsseiten des Betreibers (FA-KERN-05): nur, wenn „Nicht in Suchmaschinen aufnehmen“ aus ist.
  for (const page of pages) {
    if (eigeneSeiteAdresse([page.route]) && eigeneHauptadresse(page.seo, `/${page.route}`)) {
      entries.push({ url: `${siteUrl}/${page.route}`, ...geaendert(page.updatedAt), changeFrequency: 'monthly', priority: 0.4 });
    }
  }

  for (const make of makes) {
    if (markeIndexierbar(make) && !istZweitfassung(make.seo, `/autoschluessel/marken/${make.slug}`)) {
      entries.push({
        url: `${siteUrl}/autoschluessel/marken/${make.slug}`,
        ...geaendert(make.updatedAt),
        changeFrequency: 'monthly',
        priority: 0.6,
      });
    }
    // `noindex` je Modell aus dem Backend: Seite und Sitemap.
    for (const model of make.models.filter(modellIndexierbar)) {
      entries.push({
        url: `${siteUrl}/autoschluessel/marken/${make.slug}/${model.slug}`,
        ...geaendert(make.updatedAt),
        changeFrequency: 'monthly',
        priority: 0.5,
      });
    }
  }

  // Seiten mit noindex gehören nicht in die Sitemap — Beispiele nie.
  const indexierbareLinien = codeLines.filter(codelinieIndexierbar);
  for (const line of indexierbareLinien.filter((l) => !istZweitfassung(l.seo, codelinienPfad(l)))) {
    entries.push({
      url: `${siteUrl}${codelinienPfad(line)}`,
      ...geaendert(line.updatedAt),
      changeFrequency: 'monthly',
      priority: 0.6,
    });
  }

  // Unterkategorien aus den Daten und Hersteller: nur sichtbare mit mindestens einer indexierbaren Linie
  // (keine leeren Seiten, keine Beispiele); eigenes noindex der Kategorie gilt auch hier.
  for (const { kategorie, lines } of codeKategorien(kategorien, indexierbareLinien)) {
    if (lines.length === 0 || !eigeneHauptadresse(kategorie.seo, kategoriePfad(kategorie.slug))) continue;
    entries.push({
      url: `${siteUrl}${kategoriePfad(kategorie.slug)}`,
      ...zuletzt(lines),
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }
  for (const hersteller of herstellerMitSeite(indexierbareLinien, stamm)) {
    entries.push({
      url: `${siteUrl}${herstellerPfad(hersteller.adresse)}`,
      ...zuletzt(hersteller.lines),
      changeFrequency: 'monthly',
      priority: 0.6,
    });
  }

  const echteArtikel = articles.filter(istIndexierbar);
  // Artikellisten je Kategorie (FA-10-10, FA-10-11): dieselbe Regel wie die Seiten; ohne indexierbaren Artikel keine Adresse.
  const ersteArtikel = ersteArtikelKategorie(kategorien);
  const artikelSeite = pages.find((page) => page.route === 'artikel');
  if (artikelDerKategorie(kategorien, echteArtikel, ersteArtikel?.id ?? '', true).length > 0 && eigeneHauptadresse(artikelSeite?.seo, '/artikel')) {
    entries.push({ url: `${siteUrl}/artikel`, changeFrequency: 'weekly', priority: 0.7 });
  }
  for (const kategorie of artikelListenKategorien(kategorien)) {
    const pfad = artikelListePfad(kategorie, ersteArtikel?.id);
    if (!eigeneHauptadresse(kategorie.seo, pfad) || artikelDerKategorie(kategorien, echteArtikel, kategorie.id, false).length === 0) continue;
    entries.push({ url: `${siteUrl}${pfad}`, changeFrequency: 'weekly', priority: 0.6 });
  }
  // Liste der Gehäuse und Ersatzteile (FA-SHOP-02B): nur mit mindestens einem indexierbaren Teil, wie die Seite.
  const teileSeite = pages.find((page) => page.route === 'autoschluessel/gehaeuse/teile');
  if (fahrzeugteile(echteArtikel).length > 0 && eigeneHauptadresse(teileSeite?.seo, '/autoschluessel/gehaeuse/teile')) {
    entries.push({ url: `${siteUrl}/autoschluessel/gehaeuse/teile`, changeFrequency: 'weekly', priority: 0.6 });
  }
  // Artikel mit eigener Seite (A-124, etwa BKS PZ88 → /bks-pz-88) stehen schon mit ihrer Seite oben, nicht doppelt.
  for (const article of echteArtikel.filter((a) => !Object.hasOwn(EIGENE_ARTIKELSEITEN, a.slug) && !istZweitfassung(a.seo, artikelPfad(a.slug)))) {
    entries.push({
      url: `${siteUrl}${artikelPfad(article.slug)}`,
      changeFrequency: 'monthly',
      priority: 0.6,
    });
  }

  for (const page of servicePages.filter((p) => eigeneHauptadresse(p.seo, `/${p.area}/${p.slug}`))) {
    entries.push({
      url: `${siteUrl}/${page.area}/${page.slug}`,
      changeFrequency: 'monthly',
      priority: 0.6,
    });
  }

  // Ratgeber: „Nicht in Suchmaschinen aufnehmen“ wirkt auch hier (FA-SEO-01D; vorher stand jeder Ratgeber in der Sitemap).
  for (const guide of guides.filter((g) => eigeneHauptadresse(g.seo, `/ratgeber/${g.slug}`))) {
    entries.push({
      url: `${siteUrl}/ratgeber/${guide.slug}`,
      ...geaendert(guide.updatedAt),
      changeFrequency: 'monthly',
      priority: 0.5,
    });
  }

  // Tutorials (FA-INHALT-01): erst, wenn Menü oder Fuß auf die Rubrik verweisen (`tutorialsVerlinkt`), sonst wäre
  // sie eine Insel. Dann die Übersicht, sobald eines veröffentlicht ist, und jede Seite mit belegtem eigenem Inhalt
  // (`tutorialIndexierbar`, dieselbe Regel wie das noindex der Seite).
  if (tutorialsVerlinkt() && tutorials.length > 0) {
    entries.push({ url: `${siteUrl}/tutorials`, ...geaendert(...tutorials.map((t) => t.updatedAt)), changeFrequency: 'monthly', priority: 0.5 });
    for (const tutorial of tutorials.filter((t) => tutorialIndexierbar(t) && !istZweitfassung(t.seo, tutorialPfad(t)))) {
      entries.push({ url: `${siteUrl}${tutorialPfad(tutorial)}`, ...geaendert(tutorial.updatedAt), changeFrequency: 'monthly', priority: 0.5 });
    }
  }

  // Ortsseiten nur mit Substanz (eigener Text und Leistungsweg, FA-09-05, `stadtIndexierbar` über die Lage aus
  // getCities); die Übersicht nur, wenn es mindestens eine gibt. Nie Gemeinden des Ortsstamms ohne Ortsseite.
  const gebiete = cities.filter(stadtIndexierbar);
  if (gebiete.length > 0) {
    entries.push({
      url: `${siteUrl}/standorte`,
      ...geaendert(...gebiete.map((city) => city.updatedAt)),
      changeFrequency: 'weekly',
      priority: 0.6,
    });
  }
  for (const city of gebiete.filter((c) => !istZweitfassung(c.seo, `/standorte/${c.slug}`))) {
    entries.push({
      url: `${siteUrl}/standorte/${city.slug}`,
      ...geaendert(city.updatedAt),
      changeFrequency: 'monthly',
      priority: 0.5,
    });
  }

  return entries.map(mitBildern);
}
