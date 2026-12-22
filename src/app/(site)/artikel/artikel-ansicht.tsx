import type { ShopKategorie, StandardArticle } from '@/lib/types';
import { istBestellbar, verfuegbarkeitVon } from '@/lib/data/shop';
import { formatNumber } from '@/lib/format';
import type { NavLink } from '@/lib/navigation';
import { kategorieBildId } from '@/lib/shop/kategorie-bild';
import { hatVarianten, variantenOhneBild } from '@/lib/varianten';
import { registerbild } from '@/components/ui/bildstelle-register';
import { ButtonLink } from '@/components/ui/button';
import { KategorieKachel } from '@/components/ui/kategorie-kachel';
import { KleineZeichnung } from '@/components/ui/kleine-zeichnung';
import { PfeilLink } from '@/components/ui/pfeil-link';
import { GlyphInfo } from '@/components/visual/glyphen/info';

import type { ListenArtikel } from './artikel-liste';

/* Gemeinsame Teile der Artikellisten `/artikel` und `/artikel/kategorie/…` (FA-10-10): dieselben Karten,
   derselbe Beispielhinweis, dieselben Verweise auf Unterkategorien. */

/** Nur die Felder, die die Karten brauchen, gehen an den Browser. */
export function zuListenArtikel(a: StandardArticle): ListenArtikel {
  const symbolbild = a.image?.bild?.url ? undefined : registerbild(a.image?.bildId);
  return {
    id: a.id,
    slug: a.slug,
    name: a.name,
    description: a.description,
    manufacturer: a.manufacturer,
    priceCents: a.priceCents,
    bulkPrices: a.bulkPrices,
    maxQty: a.maxQty,
    image: a.image,
    ...(symbolbild ? { registerbild: symbolbild } : {}),
    tags: a.tags,
    example: a.example,
    shippingClass: a.shippingClass,
    ...(a.fahrzeugteil ? { istFahrzeugteil: true } : {}),
    ...(a.availability ? { availability: a.availability } : {}),
    deliveryTime: a.deliveryTime,
    // Varianten (B28-SHOP-01) nur mit dem, was Preis und Verfügbarkeit der Karte brauchen.
    ...(hatVarianten(a)
      ? {
          merkmale: a.merkmale,
          varianten: variantenOhneBild(a.varianten),
        }
      : {}),
  };
}

/** Stehen in der Liste bestellbare Artikel neben Artikeln auf Anfrage? Dann nennen die Texte beide Wege (REQ-48, R9). */
export function istGemischt(artikel: ReadonlyArray<Pick<StandardArticle, 'availability' | 'example'>>): boolean {
  return artikel.some(istBestellbar) && artikel.some((a) => !a.example && verfuegbarkeitVon(a) === 'auf-anfrage');
}

/** Satz über den Karten: Staffelpreise und Stückzahl nur, wenn hier nichts auf Anfrage steht. */
export function listenSatz(artikel: ReadonlyArray<Pick<StandardArticle, 'availability' | 'example'>>): string {
  if (!artikel.some(istBestellbar)) return 'Öffnen Sie einen Artikel. Dort finden Sie Eigenschaften und Lieferumfang.';
  return istGemischt(artikel)
    ? 'Öffnen Sie einen Artikel. Dort finden Sie Eigenschaften und Lieferumfang und bestellen ihn direkt oder fragen ihn an.'
    : 'Öffnen Sie einen Artikel. Dort finden Sie Eigenschaften, Lieferumfang und Staffelpreise und wählen die Stückzahl.';
}

/** Beispielhinweis als Zeile mit Glyphe direkt über der Liste (K-006 „Flächen sparsam“), kein Kasten im Kopf. */
export function BeispielHinweis({ beispiele, gesamt }: { beispiele: number; gesamt: number }) {
  if (beispiele === 0) return null;
  const nurBeispiele = gesamt > 0 && beispiele === gesamt;
  return (
    <div role="note" className="flex max-w-measure gap-3 text-small leading-relaxed">
      <GlyphInfo size={18} className="mt-0.5 shrink-0 text-info" />
      <div className="min-w-0">
        <p className="font-semibold text-foreground">
          {nurBeispiele ? 'Derzeit nur Beispielartikel' : 'Beispielartikel sind gekennzeichnet'}
        </p>
        <p className="text-foreground-muted">
          Artikel mit dem Hinweis „Beispiel“ zeigen nur, wie Artikel hier dargestellt werden.
          Preise und Angaben sind Beispielwerte. Diese Artikel können Sie nicht bestellen.
        </p>
      </div>
    </div>
  );
}

/**
 * Unterkategorien mit Artikeln als Kategorie-Kacheln (Dokument 10, Abschnitt 4.1, Punkt 4): Bild der Familie K,
 * sonst der ruhige Platzhalter; die Anzahl steht in der Kachel als Zusatz. Ohne Unterkategorie erscheint nichts.
 */
export function UnterkategorienListe({ eintraege }: { eintraege: Array<{ kategorie: ShopKategorie; href: string; anzahl: number }> }) {
  if (eintraege.length === 0) return null;
  return (
    <nav aria-labelledby="unterkategorien-titel" className="mt-8">
      <h3 id="unterkategorien-titel" className="text-title-sm font-semibold text-foreground">
        Unterkategorien
      </h3>
      <ul className="kachel-raster mt-4 grid grid-cols-2 gap-kachel sm:grid-cols-3 lg:grid-cols-6 lg:gap-6">
        {eintraege.map(({ kategorie, href, anzahl }) => (
          <li key={kategorie.id}>
            <KategorieKachel
              titel={kategorie.name}
              href={href}
              bildId={kategorieBildId(kategorie.slug)}
              hinweis={`${anzahl}\u00a0Artikel`}
            />
          </li>
        ))}
      </ul>
    </nav>
  );
}

/**
 * Leerzustand der Artikellisten (Dokument 10, Abschnitt 4.3): Kasten bis 797 px, linksbündig, ein Hauptknopf
 * „Individuelle Anfrage“, daneben der Textlink zur Beratung. Texte aus dem Bestand. Stehen darüber sofort bestellbare
 * Zylinder, nennt `titel` die Lage richtig (A-120), sonst „Hier gibt es gerade keine Artikel.“
 */
export function ArtikelLeer({ anfrage, titelId, titel }: { anfrage: string; titelId?: string; titel?: string }) {
  return (
    <div className="flex max-w-[797px] items-start gap-8 rounded-karte bg-surface-muted px-5 py-8 sm:px-12 sm:py-11">
      <div className="min-w-0">
        <h2 id={titelId} className="text-title font-bold text-foreground">
          {titel ?? 'Hier gibt es gerade keine Artikel.'}
        </h2>
        <p className="mt-3 text-body text-foreground-muted">
          Suchen Sie Zubehör oder ein Ersatzteil für Schlüssel, Schloss oder Tür, fragen Sie uns. Wir beraten Sie und
          sagen Ihnen, was passt.
        </p>
        <div className="mt-6 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center sm:gap-x-6">
          <ButtonLink href={anfrage} pfeil className="w-full sm:w-auto">
            Individuelle Anfrage
          </ButtonLink>
          <PfeilLink href="/beratung" variante="sektion">
            Zur Beratung
          </PfeilLink>
        </div>
      </div>
      {/* Leerzustand als kleine Zeichnung (DE-08, Runde 5), ab 640 px; ohne Bild im Register steht nichts */}
      <KleineZeichnung bildId="DE-08" groesse={120} className="ml-auto self-center" />
    </div>
  );
}

/**
 * Weiterführende Ziele am Seitenende als Textlinks mit Pfeil (Dokument 10, Abschnitt 4.1, Punkt 8); ohne Nummern und
 * Icons. Ist die Zahl der Artikel des Ziels aus denselben Daten bekannt, steht sie in Klammern (A-110, Plan E2-07).
 */
export function WeiterLinks({ links }: { links: Array<NavLink & { anzahl?: number }> }) {
  return (
    <ul className="grid gap-x-12 gap-y-6 md:grid-cols-2">
      {links.map((link) => (
        <li key={link.href}>
          <PfeilLink href={link.href} variante="sektion" className="text-lead">
            {link.label}
            {link.anzahl !== undefined ? <span className="tabular-nums"> ({formatNumber(link.anzahl)})</span> : null}
          </PfeilLink>
          {link.description && <p className="mt-1 max-w-measure text-body text-foreground-muted">{link.description}</p>}
        </li>
      ))}
    </ul>
  );
}
