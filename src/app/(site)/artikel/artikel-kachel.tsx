import { artikelAnfragePfad, artikelPfad, preisAb, preisAbText } from '@/lib/artikel';
import { gepflegt } from '@/lib/codelinie';
import { formatCents, formatNumber } from '@/lib/format';
import { PANIKSCHLOSS_SLUG } from '@/lib/shop/panikfunktionen';
import type { StandardArticle } from '@/lib/types';
import { artikelVerfuegbarkeit } from '@/lib/varianten';
import { ButtonLink } from '@/components/ui/button';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { InDenWarenkorb } from '@/components/shop/in-den-warenkorb';
import { ProduktKarte } from '@/components/shop/produkt-karte';
import type { Registerbild } from '@/components/ui/bild-ansicht';

/*
 * Kachel der Artikellisten ohne `'use client'` (A-160): Startseite, /shop, Suche und Kategorieseiten setzen sie auf
 * dem Server. Stünde sie in der Client-Datei der Liste, lüde jede dieser Seiten die ganze Liste samt Bildregister.
 */

/** Was die Übersicht von einem Artikel braucht — der Rest bleibt auf dem Server. */
export type ListenArtikel = Pick<
  StandardArticle,
  | 'id'
  | 'slug'
  | 'name'
  | 'description'
  | 'manufacturer'
  | 'priceCents'
  | 'bulkPrices'
  | 'maxQty'
  | 'image'
  | 'tags'
  | 'example'
  | 'shippingClass'
> &
  Partial<Pick<StandardArticle, 'availability' | 'deliveryTime' | 'merkmale' | 'varianten'>> & {
    /** Fahrzeugteil (Autoschlüssel-Gehäuse, Ersatzteil): kein Schnellkauf, bis die Nachweisfrage geklärt ist (R13). */
    istFahrzeugteil?: boolean;
    /** Symbolbild aus dem Register zu `image.bildId`, vom Server nachgeschlagen; nur ohne eigenes Foto. */
    registerbild?: Registerbild;
  };

/** Staffel- und Variantenzeile unter dem Preis, Text wie bisher in der Zeile (Dokument 10, Abschnitt 4.2). */
function staffelZeile(preis: ReturnType<typeof preisAb>): string | null {
  if (preis.varianten !== undefined) {
    const varianten = preis.varianten === 1 ? '1\u00a0Variante' : `${formatNumber(preis.varianten)}\u00a0Varianten`;
    return preis.abMenge > 1 ? `${varianten} · Staffelpreise ab ${formatNumber(preis.abMenge)}\u00a0Stück` : varianten;
  }
  return preis.ab ? `ab ${formatNumber(preis.abMenge)}\u00a0Stück · einzeln ${formatCents(preis.einzelCents)}` : null;
}

/**
 * Handlung der Kaufkarte (A-110, Plan E1-02), allein aus den Daten: Schnellkauf mit einem Stück für lieferbare
 * Artikel ohne Ausführungswahl (Beispiele mit gesperrtem Knopf und Grund), „Ausführung wählen“ bei Varianten,
 * „Anfragen“ bei Artikeln auf Anfrage, „Panikfunktion wählen“ beim Panikschloss: Die Wahl steht auf seiner Seite und
 * geht von dort mit in die Anfrage (REQ-52). Fahrzeugteile führen zur Artikelseite, bis die Nachweisfrage geklärt ist
 * (R13); nicht Lieferbares zeigt nur die Verfügbarkeit.
 */
function kartenHandlung(article: ListenArtikel, verfuegbarkeit: ReturnType<typeof artikelVerfuegbarkeit>, bildUrl?: string) {
  const zurSeite = artikelPfad(article.slug);
  if (verfuegbarkeit === 'auf-anfrage' && article.slug === PANIKSCHLOSS_SLUG) {
    return (
      <ButtonLink href={zurSeite} variant="outline" size="lg" fullWidth aria-label={`Panikfunktion wählen: ${article.name}`}>
        Panikfunktion wählen
      </ButtonLink>
    );
  }
  if (verfuegbarkeit === 'auf-anfrage') {
    return (
      <ButtonLink href={artikelAnfragePfad(article.name)} variant="outline" size="lg" fullWidth prefetch={false}>
        Anfragen
      </ButtonLink>
    );
  }
  if (verfuegbarkeit !== 'lieferbar') return undefined;
  if ((article.varianten?.length ?? 0) > 0) {
    return (
      <ButtonLink href={zurSeite} variant="outline" size="lg" fullWidth aria-label={`Ausführung wählen: ${article.name}`}>
        Ausführung wählen
      </ButtonLink>
    );
  }
  if (article.istFahrzeugteil || article.shippingClass === 'code-schluessel') {
    return (
      <ButtonLink href={zurSeite} variant="outline" size="lg" fullWidth aria-label={`Zum Artikel: ${article.name}`}>
        Zum Artikel
      </ButtonLink>
    );
  }
  return (
    <InDenWarenkorb
      artikel={{
        id: article.id,
        name: article.name,
        priceCents: article.priceCents,
        bulkPrices: article.bulkPrices,
        maxQty: article.maxQty,
        shippingClass: article.shippingClass,
        example: article.example,
      }}
      bildUrl={bildUrl}
    />
  );
}

/**
 * Karte im Raster der Artikellisten (Dokument 10, Abschnitt 4.2): Foto, Symbolbild oder ruhiger Platzhalter, Hersteller
 * nur gepflegt, Titel als Link, Preis mit „je Stück“, Staffelzeile und Pflichtzusatz, Verfügbarkeit. Ohne
 * Lieferbarkeit kein Preis, nur die Verfügbarkeit (FA-22-10). Darunter die Handlung (A-110). Der Pflichtzusatz
 * steht in jeder Karte, weil die Karte auch außerhalb der Artikellisten steht (/shop, Startseite, Suche; R9).
 */
export function ArtikelKachel({ article }: { article: ListenArtikel }) {
  const preis = preisAb(article);
  const verfuegbarkeit = artikelVerfuegbarkeit(article);
  const lieferbar = verfuegbarkeit === 'lieferbar';
  const lieferzeit = lieferbar ? article.deliveryTime?.trim() || undefined : undefined;
  const staffel = lieferbar ? staffelZeile(preis) : null;
  const foto = article.image?.bild?.url ? article.image.bild : undefined;
  return (
    <ProduktKarte
      titel={article.name}
      href={artikelPfad(article.slug)}
      hersteller={gepflegt(article.manufacturer)}
      kennzeichen={article.example ? 'Beispiel' : undefined}
      foto={foto}
      // Ohne Foto das Produkt-Symbolbild der Festartikel mit der Zeile „Symbolbild“ (A-130); ein Foto bleibt vorn.
      bildId={foto ? undefined : article.image?.bildId}
      registerbild={foto ? undefined : article.registerbild}
      preis={lieferbar ? preisAbText(article) : undefined}
      preisHinweis={
        <>
          <p className="text-small text-foreground-muted">je Stück</p>
          {staffel && <p className="mt-1 text-small text-foreground-muted">{staffel}</p>}
          {/* Über dem Kartenlink (relative z-10), damit „Versandkosten“ klickbar bleibt (A-110). */}
          <PreisHinweis className="relative z-10 mt-1" />
        </>
      }
      verfuegbarkeit={verfuegbarkeit}
      lieferzeit={lieferzeit}
      handlung={kartenHandlung(article, verfuegbarkeit, foto?.url)}
    />
  );
}
