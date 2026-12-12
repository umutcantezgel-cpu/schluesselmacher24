'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';

import {
  ARTIKEL_SEITENGROESSE,
  artikelAnfragePfad,
  artikelPfad,
  LISTEN_STANDARD,
  listenAdresse,
  listenBesitzt,
  listenWerte,
  listenZustandAusAdresse,
  preisAb,
  preisAbText,
  SORTIERUNGEN,
  sortiereListe,
  trefferListe,
  type ListenFilter,
  type ListenGruppe,
  type ListenWert,
  type ListenZustand,
} from '@/lib/artikel';
import { formatCents, formatNumber } from '@/lib/format';
import { cn } from '@/lib/cn';
import type { StandardArticle } from '@/lib/types';
import { artikelVerfuegbarkeit } from '@/lib/varianten';
import { Button, ButtonLink } from '@/components/ui/button';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { InDenWarenkorb } from '@/components/shop/in-den-warenkorb';
import { ProduktKarte } from '@/components/shop/produkt-karte';
import { gepflegt } from '@/lib/codelinie';
import { Field } from '@/components/forms/field';
import { TextInput } from '@/components/forms/controls';
import { FilterLeiste, type FilterGruppe } from '@/components/ui/filter-leiste';
import { Leerzustand } from '@/components/ui/leerzustand';
import { Seitenzahlen } from '@/components/ui/seitenzahlen';
import { Werkzeugleiste } from '@/components/ui/werkzeugleiste';
import { useHydrated } from '@/lib/client-state';
import { GlyphZuruecksetzen } from '@/components/visual/glyphen/zuruecksetzen';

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
  };

export interface ArtikelListeProps {
  articles: ListenArtikel[];
  /** Beispielhinweis als Zeile mit Glyphe; steht nach der Werkzeugleiste über der Liste. */
  hinweis?: ReactNode;
  className?: string;
}

/** Der Zustand der Adresse ändert sich nur durch die Liste selbst; darum gibt es nichts zu abonnieren. */
function keinAbo() {
  return () => {};
}

/** Gruppen der Filter-Seitenleiste, in dieser Reihenfolge (A-110). Kennung = Adressparameter. */
const GRUPPEN: ReadonlyArray<{ id: ListenGruppe; titel: string }> = [
  { id: 'hersteller', titel: 'Hersteller' },
  { id: 'stand', titel: 'Verfügbarkeit' },
  { id: 'tag', titel: 'Schlagworte' },
];

/**
 * Liste aller Artikel (A-110, Plan E1-03, E2-04): Werkzeugleiste mit Trefferzahl, Sortierung und „Nur sofort
 * lieferbar“ über dem Raster, Filter-Seitenleiste ab 1024 px (darunter der Knopf „Filter“ mit demselben Inhalt),
 * Seitenzahlen zu je 24 Artikeln und ein Leerzustand mit einer Aktion.
 *
 * Sortierung, Filter, Suche und Seite stehen nach jeder Änderung in der Adresse (`history.replaceState`). Nach dem
 * Hydrieren übernimmt die Liste die Adresse einmal. Die Seite bleibt statisch: ohne JavaScript steht die vollständige
 * Liste im Quelltext, mit JavaScript wird sie seitenweise gezeigt.
 */
export function ArtikelListe({ articles, hinweis, className }: ArtikelListeProps) {
  const hydriert = useHydrated();
  // Die Adresse gilt beim Laden: Vor dem Hydrieren (und im Quelltext) der Standard, danach die Adresse selbst.
  // Sie wird nicht mehr gelesen, sobald der Zustand geändert wurde; dann schreibt die Liste die Adresse mit.
  const adresseBeimLaden = useSyncExternalStore(keinAbo, () => window.location.search, () => '');
  const adresseZustand = useMemo(() => listenZustandAusAdresse(adresseBeimLaden), [adresseBeimLaden]);
  const [geaendert, setGeaendert] = useState<ListenZustand | null>(null);
  const zustand = geaendert ?? adresseZustand;
  const anfangRef = useRef<HTMLParagraphElement>(null);
  const seitenwechsel = useRef(false);

  // Nach einem Seitenwechsel beginnt der Fokus am Listenanfang: auf der Trefferzeile (A-110), nicht auf der ganzen Leiste.
  useEffect(() => {
    if (!seitenwechsel.current) return;
    seitenwechsel.current = false;
    anfangRef.current?.focus();
  }, [zustand.seite]);

  const zeigeFilter = articles.length > 1;

  const werte: Record<ListenGruppe, ListenWert[]> = useMemo(
    () => ({
      hersteller: listenWerte(articles, 'hersteller'),
      stand: listenWerte(articles, 'stand'),
      tag: listenWerte(articles, 'tag'),
    }),
    [articles],
  );

  // Nur Werte, die es in den Daten gibt; eine veraltete Adresse fällt so still weg.
  const auswahl: Record<ListenGruppe, string[]> = useMemo(
    () => ({
      hersteller: zustand.hersteller.filter((w) => werte.hersteller.some((o) => o.wert === w)),
      stand: zustand.stand.filter((w) => werte.stand.some((o) => o.wert === w)),
      tag: zustand.schlagworte.filter((w) => werte.tag.some((o) => o.wert === w)),
    }),
    [zustand, werte],
  );

  const filter: ListenFilter = useMemo(
    () => ({
      suche: zustand.suche,
      schlagworte: auswahl.tag,
      hersteller: auswahl.hersteller,
      stand: auswahl.stand,
      nurLieferbar: zustand.nurLieferbar,
    }),
    [zustand, auswahl],
  );

  const treffer = useMemo(
    () => sortiereListe(trefferListe(articles, filter), zustand.sortierung),
    [articles, filter, zustand.sortierung],
  );

  // Je Option die Trefferzahl: Artikel, die zur übrigen Auswahl passen und diesen Wert haben.
  const gruppen: FilterGruppe[] = useMemo(
    () =>
      GRUPPEN.flatMap(({ id, titel }) => {
        const optionen = werte[id];
        if (optionen.length < 2) return [];
        const ohneEigene = trefferListe(articles, filter, id);
        return [
          {
            id,
            titel,
            optionen: optionen.map((option) => ({
              wert: option.wert,
              label: option.label,
              anzahl: ohneEigene.filter((a) => listenBesitzt(a, id, option.wert)).length,
              gewaehlt: auswahl[id].includes(option.wert),
            })),
          },
        ];
      }),
    [articles, filter, werte, auswahl],
  );

  const aktiv =
    (zustand.suche.trim() ? 1 : 0) +
    (zustand.nurLieferbar ? 1 : 0) +
    auswahl.tag.length +
    auswahl.hersteller.length +
    auswahl.stand.length;

  // Seiten gibt es erst nach dem Hydrieren; davor steht die vollständige Liste im Quelltext.
  const gesamtSeiten = hydriert ? Math.max(1, Math.ceil(treffer.length / ARTIKEL_SEITENGROESSE)) : 1;
  const seite = Math.min(zustand.seite, gesamtSeiten);
  const sichtbar = hydriert
    ? treffer.slice((seite - 1) * ARTIKEL_SEITENGROESSE, seite * ARTIKEL_SEITENGROESSE)
    : treffer;

  /** Ändert den Zustand und schreibt ihn in die Adresse; Filter und Sortierung beginnen auf Seite 1. */
  function aendern(teil: Partial<ListenZustand>, aufErsteSeite = true) {
    const naechst: ListenZustand = { ...zustand, seite: aufErsteSeite ? 1 : zustand.seite, ...teil };
    setGeaendert(naechst);
    window.history.replaceState(null, '', `${window.location.pathname}${listenAdresse(naechst)}${window.location.hash}`);
  }

  function wahl(gruppe: string, wert: string, an: boolean) {
    const neu = (liste: string[]) => (an ? [...new Set([...liste, wert])] : liste.filter((w) => w !== wert));
    if (gruppe === 'tag') aendern({ schlagworte: neu(auswahl.tag) });
    else if (gruppe === 'hersteller') aendern({ hersteller: neu(auswahl.hersteller) });
    else aendern({ stand: neu(auswahl.stand) });
  }

  function zuruecksetzen() {
    aendern({ suche: '', nurLieferbar: false, schlagworte: [], hersteller: [], stand: [] });
  }

  function beiSortierung(wert: string) {
    aendern({ sortierung: SORTIERUNGEN.find((s) => s.wert === wert)?.wert ?? LISTEN_STANDARD.sortierung });
  }

  function seiteWaehlen(ziel: number) {
    seitenwechsel.current = true;
    aendern({ seite: ziel }, false);
  }

  const suchfeld = (
    <Field label="Suche" hint="Zum Beispiel Schlüsselkasten, Briefkasten oder Pflege.">
      {({ id, describedBy }) => (
        <TextInput
          id={id}
          aria-describedby={describedBy}
          type="search"
          inputMode="search"
          autoComplete="off"
          value={zustand.suche}
          placeholder="Name, Einsatz oder Schlagwort"
          onChange={(event) => aendern({ suche: event.currentTarget.value })}
        />
      )}
    </Field>
  );

  const lieferbarSchalter = zeigeFilter ? (
    <label className="inline-flex min-h-touch cursor-pointer items-center gap-3 text-body text-foreground">
      <input
        type="checkbox"
        className="size-6 shrink-0 cursor-pointer accent-accent"
        checked={zustand.nurLieferbar}
        onChange={(event) => aendern({ nurLieferbar: event.currentTarget.checked })}
      />
      Nur sofort lieferbar
    </label>
  ) : undefined;

  return (
    <div className={cn('grid gap-6', className)}>
      {/* Mobil steht der Knopf „Filter“ mit Abstand über der Werkzeugleiste; ab 1024 px die Seitenleiste daneben. */}
      <div className={zeigeFilter ? 'grid gap-4 lg:grid-cols-[264px_minmax(0,1fr)] lg:items-start lg:gap-8' : undefined}>
        {zeigeFilter ? (
          <FilterLeiste
            className="lg:self-start"
            kopf={suchfeld}
            gruppen={gruppen}
            aktiv={aktiv}
            beiWahl={wahl}
            beiZuruecksetzen={zuruecksetzen}
          />
        ) : null}

        <div className="grid min-w-0 content-start gap-6">
          {/* Die Trefferzeile ist das Fokusziel nach einem Seitenwechsel (trefferRef). */}
          <Werkzeugleiste
            treffer={`${formatNumber(treffer.length)} Artikel`}
            sortierung={zeigeFilter ? { aktuell: zustand.sortierung, optionen: [...SORTIERUNGEN] } : undefined}
            beiSortierung={beiSortierung}
            zusatz={lieferbarSchalter}
            trefferRef={anfangRef}
          />

          {hinweis}

          {sichtbar.length > 0 ? (
            // Raster in der Shop-Breite: neben der Seitenleiste 3 Spalten ab 1024 px, 4 ab 1536 px; sonst 4 ab 1280 px.
            <ul
              className={cn(
                'grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-6',
                zeigeFilter ? 'lg:grid-cols-3 2xl:grid-cols-4' : 'xl:grid-cols-4',
              )}
            >
              {sichtbar.map((article) => (
                <li key={article.id}>
                  <ArtikelKachel article={article} />
                </li>
              ))}
            </ul>
          ) : (
            <Leerzustand
              titel="Keine Artikel mit diesen Filtern"
              satz="Passen Sie die Auswahl an oder setzen Sie die Filter zurück."
              aktion={
                <Button type="button" variant="outline" onClick={zuruecksetzen}>
                  <GlyphZuruecksetzen size={16} />
                  Filter zurücksetzen
                </Button>
              }
            />
          )}

          {gesamtSeiten > 1 ? (
            <Seitenzahlen
              aktuell={seite}
              gesamt={gesamtSeiten}
              hrefFuer={(ziel) => listenAdresse({ ...zustand, seite: ziel }) || '?'}
              beiSeite={seiteWaehlen}
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}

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
 * „Anfragen“ bei Artikeln auf Anfrage. Fahrzeugteile führen zur Artikelseite, bis die Nachweisfrage geklärt ist
 * (R13); nicht Lieferbares zeigt nur die Verfügbarkeit.
 */
function kartenHandlung(article: ListenArtikel, verfuegbarkeit: ReturnType<typeof artikelVerfuegbarkeit>, bildUrl?: string) {
  const zurSeite = artikelPfad(article.slug);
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

