import type { CylinderCatalog, ShopKategorie, StandardArticle } from '@/lib/types';
import { BKS_PZ88_ARTIKEL_ID } from '@/lib/artikel-seiten';
import { abPreisCents as pz88AbPreisCents } from '@/lib/bks-pz88/produkt';
import { LEISTUNGS_ANFRAGE_PFAD, artikelAnfragePfad } from '@/lib/artikel';
import { HINWEIS_PRODUKTE_FOLGEN } from '@/lib/data/defaults/kategorien';
import { oeffentlicheEintraege } from '@/lib/beispiele';
import { abPreisCents, preiseBestaetigt } from '@/lib/zylindersystem/kern';
import type { SystemAusfuehrung, ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { aktiveHersteller } from '@/lib/cylinder-rules';
import { ARTIKEL_PFAD, artikelDerKategorie, artikelListePfad, istBestellbar, kategorieKette } from '@/lib/data/shop';
import type { Verfuegbarkeit } from '@/lib/types';
import { CODE_ANFRAGE_PFAD } from '@/lib/wege/code-anfrage';

/* ==========================================================================
   Weg einer Shop-Kategorie (FA-SHOP-01B, Punkt 1 und 4): wohin der Verweis
   führt und was die Kategorie sagt, solange sie keine Produkte hat. Reine
   Funktion, ohne Server-Abhängigkeiten.
   ========================================================================== */

/** Titel und Beschreibung der Übersicht `/shop`; Längen geprüft in `kategorie-weg.test.ts`. */
export const SHOP_SEO = {
  title: 'Shop: alle Kategorien im Überblick',
  description:
    'Schlüssel nach Code, Schlüssel nach Vorlage, Zylinder und Zubehör: Hier sehen Sie, was Sie direkt bestellen und was Sie bei uns anfragen können.',
} as const;

/**
 * Anfrage zu einer Leistung, Thema Autoschlüssel, Anliegen „Frage“. Steht als Ziel in den Daten
 * („Autoschlüssel als Produkte“); die frühere Sonderregel für Autoschlüssel-Kategorien ohne Thema
 * entfällt, seit Gehäuse, Reparatur und Customizing eigene Seiten haben (FA-SHOP-02B, Punkt 5).
 */
export const AUTOSCHLUESSEL_FRAGE_PFAD = `${LEISTUNGS_ANFRAGE_PFAD}?thema=autoschluessel&anliegen=frage`;

/** Liste der Gehäuse und Ersatzteile (FA-SHOP-02B): Ziel einer Anfrage-Kategorie, das Produkte zeigen kann. */
export const TEILELISTE_PFAD = '/autoschluessel/gehaeuse/teile';

/** Führt die Adresse auf die Liste der Gehäuse und Ersatzteile (mit oder ohne Filter dahinter)? */
export function istTeileliste(ziel: string): boolean {
  return ziel.split(/[?#]/)[0] === TEILELISTE_PFAD;
}

/**
 * Hinweis der ersten Artikel-Kategorie ohne Artikel, solange ihre Liste sofort bestellbare Zylinder zeigt (A-120):
 * statt „Direkt bestellen können Sie hier derzeit nicht“ der Satz, der stimmt. Kein Versprechen über die Zylinder hinaus.
 */
export const HINWEIS_ZYLINDER = 'Zylinder nach Maß bestellen Sie direkt, weiteres Zubehör fragen Sie bei uns an.';

/**
 * Satz über einer Kategorie ohne Artikel (A-120). Stehen dort sofort bestellbare Zylinder, gilt der Satz, der sie
 * nennt (`zylinderHinweis`): Der Standardsatz „Direkt bestellen können Sie hier derzeit nicht“ würde den Karten
 * widersprechen, auch wenn die Inhaberin ihn wörtlich übernommen hat. Ein davon abweichender eigener Satz geht vor.
 */
export function hinweisOhneArtikel(eigen: string | undefined, zylinderHinweis?: string): string {
  const text = eigen?.trim();
  if (zylinderHinweis && (!text || text === HINWEIS_PRODUKTE_FOLGEN)) return zylinderHinweis;
  return text || HINWEIS_PRODUKTE_FOLGEN;
}

/** Sprungziel der Zylinderkarten auf der Artikelliste (`id="sofort"`, A-120). */
export const ARTIKEL_ZYLINDER_PFAD = `${ARTIKEL_PFAD}#sofort`;

export interface KategorieWeg {
  href: string;
  label: string;
  /** Satz über den Zustand, nur ohne Produkte (und nicht beim Konfigurator). */
  hinweis?: string;
}

/** Ist die Adresse die Anfrage zu einer Leistung (mit oder ohne Angaben dahinter)? */
function istLeistungsAnfrage(ziel: string): boolean {
  return ziel === LEISTUNGS_ANFRAGE_PFAD || ziel.startsWith(`${LEISTUNGS_ANFRAGE_PFAD}?`);
}

/**
 * Weg einer Kategorie mit `anzahl` sichtbaren Produkten:
 * - Codeprodukte: mit Produkten die Produktliste, sonst „Code anfragen“.
 * - Artikel: mit Produkten die Artikelliste, sonst „Individuelle Anfrage“ mit dem Kategorienamen (Begriff der Inhaberin, Briefing 28.11.2026). Eine weitere
 *   Artikel-Kategorie (nicht die erste, `ersteArtikel` falsch), deren Ziel leer ist oder auf `/artikel` zeigt,
 *   führt auf ihre eigene Liste unter `/artikel/kategorie/…` (FA-10-11). Zeigt die Liste der ersten Artikel-Kategorie
 *   sofort bestellbare Zylinder (`optionen.zylinder`, A-120), führt sie ohne Artikel dorthin statt in die Anfrage;
 *   die Anfrage bleibt auf der Liste erreichbar. Das weicht bewusst von FA-SHOP-01B Punkt 1 ab (keine Sackgasse).
 * - Konfigurator: immer der Konfigurator.
 * - Anfrage: das gepflegte Ziel; führt es in die Anfrage zu einer Leistung, übernimmt sie den
 *   Kategorienamen.
 */
export function kategorieWeg(
  kategorie: Pick<ShopKategorie, 'id' | 'name' | 'art' | 'ziel' | 'hinweis'> & Partial<Pick<ShopKategorie, 'slug'>>,
  anzahl: number,
  ersteArtikel = true,
  /** `zylinder`: Die Liste der ersten Artikel-Kategorie zeigt sofort bestellbare Zylinder (`zeigtKaufabschnitt`). */
  optionen: { zylinder?: boolean } = {},
): KategorieWeg {
  const hinweis = anzahl > 0 ? undefined : kategorie.hinweis?.trim() || HINWEIS_PRODUKTE_FOLGEN;
  switch (kategorie.art) {
    case 'codeprodukte':
      return anzahl > 0
        ? { href: kategorie.ziel, label: 'Zu den Produkten' }
        : { href: CODE_ANFRAGE_PFAD, label: 'Code anfragen', hinweis };
    case 'artikel':
      if (anzahl > 0) return { href: artikelZiel(kategorie, ersteArtikel), label: 'Zu den Artikeln' };
      // Ein eigener Hinweis der Inhaberin geht vor; sonst der Satz, der die Zylinder nennt.
      if (ersteArtikel && optionen.zylinder) {
        return { href: ARTIKEL_ZYLINDER_PFAD, label: 'Zu den Zylindern', hinweis: hinweisOhneArtikel(kategorie.hinweis, HINWEIS_ZYLINDER) };
      }
      return { href: artikelAnfragePfad(kategorie.name), label: 'Individuelle Anfrage', hinweis };
    case 'konfigurator':
      return { href: kategorie.ziel, label: 'Zum Konfigurator' };
    default: {
      if (!istLeistungsAnfrage(kategorie.ziel)) {
        // Der Hinweis („Bitte fragen Sie bei uns an.“) gilt nur, solange das Ziel keine bestellbaren Produkte
        // zeigt (Liste der Gehäuse und Ersatzteile); danach heißt der Knopf „Ansehen“.
        const mitHinweis = Boolean(kategorie.hinweis) && anzahl === 0;
        const label = mitHinweis || kategorie.ziel.endsWith('/anfrage') ? 'Anfragen' : 'Ansehen';
        return { href: kategorie.ziel, label, ...(mitHinweis ? { hinweis: kategorie.hinweis } : {}) };
      }
      return { href: artikelAnfragePfad(kategorie.name, kategorie.ziel), label: 'Anfragen', ...(kategorie.hinweis ? { hinweis: kategorie.hinweis } : {}) };
    }
  }
}

/** Ziel einer Artikel-Kategorie mit Artikeln: das gepflegte Ziel, für weitere Kategorien statt `/artikel` die eigene Liste. */
function artikelZiel(kategorie: { id: string; ziel: string; slug?: string }, ersteArtikel: boolean): string {
  const ziel = kategorie.ziel.trim();
  if (ersteArtikel || !kategorie.slug) return ziel || ARTIKEL_PFAD;
  return ziel && ziel.split(/[?#]/)[0] !== ARTIKEL_PFAD ? ziel : artikelListePfad({ id: kategorie.id, slug: kategorie.slug }, undefined);
}

/**
 * Zahl der Produkte je Hauptkategorie: Produkte dieser Kategorie und ihrer Unterkategorien. Ein Produkt
 * ohne Kategorie zählt zur ersten Hauptkategorie seiner Art (Codeprodukte oder Artikel), so wie die
 * Listen es zeigen. Fahrzeugteile zählen nie zu einer Artikel-Kategorie; sie stehen in der Liste der Gehäuse
 * und Ersatzteile (dieselbe Regel wie `/artikel`, `artikelDerKategorie`). Eine Anfrage-Kategorie mit der Liste der Gehäuse und Ersatzteile als Ziel zählt die
 * bestellbaren Fahrzeugteile (ohne Beispiele), so wie die Liste sie zeigt. Andere Arten haben keine Produkte.
 */
export function anzahlJeKategorie(
  kategorien: ShopKategorie[],
  haupt: Array<Pick<ShopKategorie, 'id' | 'art'> & Partial<Pick<ShopKategorie, 'ziel'>>>,
  produkte: {
    codeprodukte: Array<{ categoryId?: string }>;
    artikel: Array<{ categoryId?: string; fahrzeugteil?: unknown; example?: boolean; availability?: Verfuegbarkeit | null }>;
  },
): Map<string, number> {
  const ergebnis = new Map<string, number>();
  for (const kategorie of haupt) {
    if (kategorie.art === 'anfrage' && kategorie.ziel && istTeileliste(kategorie.ziel)) {
      ergebnis.set(kategorie.id, produkte.artikel.filter((a) => Boolean(a.fahrzeugteil) && istBestellbar(a)).length);
      continue;
    }
    if (kategorie.art !== 'codeprodukte' && kategorie.art !== 'artikel') {
      ergebnis.set(kategorie.id, 0);
      continue;
    }
    const erste = haupt.find((k) => k.art === kategorie.art)?.id === kategorie.id;
    const zahl =
      kategorie.art === 'artikel'
        ? artikelDerKategorie(kategorien, produkte.artikel, kategorie.id, erste).length
        : produkte.codeprodukte.filter((p) =>
            p.categoryId ? kategorieKette(kategorien, p.categoryId).some((glied) => glied.id === kategorie.id) : erste,
          ).length;
    ergebnis.set(kategorie.id, zahl);
  }
  return ergebnis;
}

/**
 * Ist der Weg dieser Kategorie ein Kaufweg (Kachel „Direkt bestellen“, A-110) statt einer Anfrage? Derselbe
 * Maßstab wie `kategorieWeg`: der Konfigurator immer, Codeprodukte und Artikel nur mit Produkten. Eine
 * Anfrage-Kategorie mit der Liste der Gehäuse und Ersatzteile als Ziel führt mit bestellbaren Teilen zu
 * Produkten („Ansehen“ ohne Hinweis); dann ist auch sie ein Kaufweg (Gegenprüfung P9).
 */
export function istKaufweg(kategorie: Pick<ShopKategorie, 'art'> & Partial<Pick<ShopKategorie, 'ziel'>>, anzahl: number): boolean {
  if (kategorie.art === 'konfigurator') return true;
  if (kategorie.art === 'anfrage') return Boolean(kategorie.ziel && istTeileliste(kategorie.ziel)) && anzahl > 0;
  return (kategorie.art === 'codeprodukte' || kategorie.art === 'artikel') && anzahl > 0;
}

/**
 * Zeigt der Shop die gleichschließenden Systeme BKS PZ 88 und ABUS Magtec? Nur mit einer sichtbaren
 * Konfigurator-Kategorie für gleichschließende Zylinder, so wie früher die Einstiege unter dieser Kategorie
 * standen (Gegenprüfung P9). Verbirgt die Inhaberin die Kategorie, entfallen die Systeme auf /shop und auf der
 * Startseite.
 */
export function zeigtZylinderSysteme(haupt: ReadonlyArray<Pick<ShopKategorie, 'art' | 'ziel'>>): boolean {
  return haupt.some((k) => k.art === 'konfigurator' && k.ziel.startsWith('/gleichschliessende-zylinder'));
}

/**
 * Öffentliche, bestellbare Standardartikel ohne Fahrzeugteile in der Reihenfolge der Daten (A-110, Band
 * „Sofort lieferbar“ im Shop und Abschnitt „Direkt bestellen“ der Startseite). Beispiele bleiben draußen.
 */
export function sofortLieferbare<T extends { availability?: Verfuegbarkeit | null; example?: boolean; fahrzeugteil?: unknown }>(
  artikel: readonly T[],
): T[] {
  return oeffentlicheEintraege(artikel).filter((a) => !a.fahrzeugteil && istBestellbar(a));
}

/**
 * Ab-Preis eines gleichschließenden Systems (A-110): der günstigste Stückpreis aller Ausführungen aus der
 * Preisliste. Sind die Preise nicht freigegeben oder fehlen Ausführungen, `null`; dann steht kein Betrag da.
 */
export function abPreisJeSystem<A extends SystemAusfuehrung>(
  daten: Pick<ZylinderSystemDaten, 'regeln' | 'preiseBestaetigt'> & { ausfuehrungen: A[] },
  /** Nur diese Ausführungen, z. B. die mit Gefahrenfunktion; ohne Angabe alle. */
  auswahl?: (ausfuehrung: A) => boolean,
): number | null {
  const ausfuehrungen = auswahl ? daten.ausfuehrungen.filter(auswahl) : daten.ausfuehrungen;
  if (!preiseBestaetigt(daten) || ausfuehrungen.length === 0) return null;
  return Math.min(...ausfuehrungen.map((a) => abPreisCents(daten, a)));
}

/**
 * Ab-Preis der Seite /bks-pz-88 (A-124): Dort stehen der Artikel „BKS PZ88 Profilzylinder“ nach Größe und, weiter
 * unten, die Servicezylinder-Wege. Eine Karte, die zur Seite führt, nennt den Ab-Preis des Artikels wie der Kopf der
 * Seite, damit „ab“ auf Karte und Seite derselbe Betrag ist (R9): Der Halbzylinder der Servicezylinder ist günstiger,
 * steht dort aber nicht im Kopf (REQ-23). Fehlt der Artikel, gilt die freigegebene Preisliste, sonst `null`.
 */
export function pz88SeitenAb(
  bks: Parameters<typeof abPreisJeSystem>[0],
  artikel: readonly Pick<StandardArticle, 'id' | 'name' | 'merkmale' | 'varianten' | 'maxQty' | 'shippingClass' | 'availability'>[],
): number | null {
  const pz88 = artikel.find((a) => a.id === BKS_PZ88_ARTIKEL_ID && (a.availability ?? 'lieferbar') === 'lieferbar');
  return (pz88 && pz88AbPreisCents(pz88)) ?? abPreisJeSystem(bks);
}

/**
 * Ab-Preis des Konfigurators für gleichschließende Zylinder (Kaufabschnitte, Plan „Direkt kaufen“ 12/2026): die
 * günstigste aktive Bauform mit bestätigtem Grundpreis. Führt der Katalog Hersteller, ist deren Wahl Pflicht
 * (`herstellerModus` „katalog“); dann kommt der kleinste bestätigte Aufpreis eines passenden Herstellers dazu, wie
 * die Bauformwahl im Konfigurator rechnet. Ohne bestellbare Kombination `null`, dann steht kein Betrag da (G9).
 *
 * Mit `sonderfunktion` zählen nur Bauformen, für die es eine aktive Funktion außer „standard“ mit bestätigtem
 * Aufpreis gibt (Not- und Gefahrenfunktion); deren kleinster Aufpreis kommt dazu, wie `priceCylinderOrder` rechnet.
 * Sonst stünde auf einer Seite zur Gefahrenfunktion der Preis des Halbzylinders ohne sie (R9, A-118).
 */
export function abPreisKatalog(
  catalog: Pick<CylinderCatalog, 'forms' | 'manufacturers'> & Partial<Pick<CylinderCatalog, 'functions'>>,
  optionen: { sonderfunktion?: boolean } = {},
): number | null {
  const grundpreise = catalog.forms
    .filter((f) => f.active && !f.priceUnconfirmed)
    .flatMap((f) => {
      if (!optionen.sonderfunktion) return [{ form: f.id, cents: f.basePriceCents }];
      const aufpreise = (catalog.functions ?? [])
        .filter((fn) => fn.id !== 'standard' && fn.active && !fn.priceUnconfirmed && fn.forms.includes(f.id))
        .map((fn) => fn.surchargeCents);
      return aufpreise.length > 0 ? [{ form: f.id, cents: f.basePriceCents + Math.min(...aufpreise) }] : [];
    });
  if (grundpreise.length === 0) return null;
  const hersteller = aktiveHersteller(catalog);
  if (hersteller.length === 0) return Math.min(...grundpreise.map((g) => g.cents));
  const preise = grundpreise.flatMap((g) =>
    hersteller
      .filter((h) => !h.priceUnconfirmed && (h.forms.length === 0 || h.forms.includes(g.form)))
      .map((h) => g.cents + h.surchargeCentsPerCylinder),
  );
  return preise.length > 0 ? Math.min(...preise) : null;
}
