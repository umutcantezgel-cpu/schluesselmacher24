'use client';

import { useId, useMemo, useState, type ReactNode } from 'react';
import Link from 'next/link';

import { artikelPfad, filterArtikel, preisAb, preisAbText, schlagworte } from '@/lib/artikel';
import { VERFUEGBARKEIT_LABEL } from '@/lib/data/shop';
import { formatCents, formatNumber } from '@/lib/format';
import { cn } from '@/lib/cn';
import type { StandardArticle } from '@/lib/types';
import { artikelVerfuegbarkeit } from '@/lib/varianten';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { KompaktBild } from '@/components/ui/bild-flaeche';
import { ProduktKarte } from '@/components/shop/produkt-karte';
import { gepflegt } from '@/lib/codelinie';
import { Field } from '@/components/forms/field';
import { TextInput } from '@/components/forms/controls';
import { GlyphFilter } from '@/components/visual/glyphen/filter';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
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
> &
  Partial<Pick<StandardArticle, 'availability' | 'deliveryTime' | 'merkmale' | 'varianten'>>;

export interface ArtikelListeProps {
  articles: ListenArtikel[];
  /** Beispielhinweis als Zeile mit Glyphe; steht nach dem Suchformular über der Liste. */
  hinweis?: ReactNode;
  className?: string;
}

/**
 * Liste aller Artikel mit Suche und Schlagwortfilter.
 *
 * Filter erscheinen erst, wenn es etwas zu filtern gibt. Am Smartphone sind
 * die Schlagworte eingeklappt, damit die Liste gleich unter der Suche beginnt.
 * Der Hinweis steht zwischen Zählerzeile und Liste, auch ohne Filterformular.
 */
export function ArtikelListe({ articles, hinweis, className }: ArtikelListeProps) {
  const [suche, setSuche] = useState('');
  const [gewaehlt, setGewaehlt] = useState<string[]>([]);
  const [filterOffen, setFilterOffen] = useState(false);
  const panelId = useId();

  const alleSchlagworte = useMemo(() => schlagworte(articles), [articles]);
  const treffer = useMemo(
    () => filterArtikel(articles, { suche, schlagworte: gewaehlt }),
    [articles, suche, gewaehlt],
  );

  const zeigeFilter = articles.length > 1;
  const aktiv = (suche.trim() ? 1 : 0) + gewaehlt.length;

  function umschalten(tag: string) {
    setGewaehlt((jetzt) => (jetzt.includes(tag) ? jetzt.filter((t) => t !== tag) : [...jetzt, tag]));
  }

  function zuruecksetzen() {
    setSuche('');
    setGewaehlt([]);
  }

  return (
    <div className={cn('grid gap-6', className)}>
      {zeigeFilter && (
        <form
          role="search"
          aria-label="Artikel durchsuchen und filtern"
          onSubmit={(event) => event.preventDefault()}
        >
          <Field label="Suche" hint="Zum Beispiel Schlüsselkasten, Briefkasten oder Pflege.">
            {({ id, describedBy }) => (
              <TextInput
                id={id}
                aria-describedby={describedBy}
                type="search"
                inputMode="search"
                autoComplete="off"
                value={suche}
                placeholder="Name, Einsatz oder Schlagwort"
                onChange={(event) => setSuche(event.target.value)}
              />
            )}
          </Field>

          {alleSchlagworte.length > 0 && (
            <>
              {/* Am Smartphone einklappbar, ab Tablet immer sichtbar */}
              <div className="mt-4 md:hidden">
                <Button
                  type="button"
                  variant="outline"
                  fullWidth
                  aria-expanded={filterOffen}
                  aria-controls={panelId}
                  onClick={() => setFilterOffen((offen) => !offen)}
                >
                  <GlyphFilter size={17} />
                  {filterOffen ? 'Schlagworte ausblenden' : 'Schlagworte anzeigen'}
                  {gewaehlt.length > 0 && <Badge tone="accent">{gewaehlt.length} aktiv</Badge>}
                </Button>
              </div>

              <fieldset id={panelId} className={cn('mt-4 md:block', filterOffen ? 'block' : 'hidden')}>
                <legend className="text-small font-semibold text-foreground">Schlagworte</legend>
                <p className="mt-1 text-small leading-snug text-foreground-muted">
                  Jedes weitere Schlagwort zeigt zusätzliche Artikel.
                </p>
                {/* Schlagwort-Kästchen: 24 px in 44 px Trefferfläche, gewählt in Markenblau (Dokument 10, Abschnitt 4.1) */}
                <ul className="mt-3 flex flex-wrap gap-x-6">
                  {alleSchlagworte.map((tag) => (
                    <li key={tag}>
                      <label className="flex min-h-touch cursor-pointer items-center gap-3 text-body text-foreground">
                        <input
                          type="checkbox"
                          className="size-6 shrink-0 cursor-pointer rounded-[4px] border-border-strong accent-accent"
                          checked={gewaehlt.includes(tag)}
                          onChange={() => umschalten(tag)}
                        />
                        {tag}
                      </label>
                    </li>
                  ))}
                </ul>
              </fieldset>
            </>
          )}

          <div className="mt-4 flex min-h-touch flex-wrap items-center justify-between gap-3">
            <p className="text-small tabular-nums text-foreground-muted" aria-live="polite">
              <strong className="font-bold text-foreground">{formatNumber(treffer.length)}</strong>
              {'\u00a0'}Artikel von {formatNumber(articles.length)}
            </p>

            {/* „Filter zurücksetzen“ erscheint nur, wenn ein Filter aktiv ist */}
            {aktiv > 0 && (
              <Button type="button" variant="ghost" onClick={zuruecksetzen}>
                <GlyphZuruecksetzen size={15} />
                Filter zurücksetzen
              </Button>
            )}
          </div>
        </form>
      )}

      {hinweis}

      {treffer.length > 0 ? (
        // Raster in der Shop-Breite: 4 Spalten ab 1280 px, 2 ab 768 px, mobil eine (Dokument 10, Abschnitt 4.1).
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-6 xl:grid-cols-4">
          {treffer.map((article) => (
            <li key={article.id}>
              <ArtikelKachel article={article} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="max-w-[797px] rounded-karte bg-surface-muted px-5 py-8 sm:px-12 sm:py-11">
          <p className="text-title font-bold text-foreground">Zu Ihrer Auswahl passt kein Artikel.</p>
          <p className="mt-2 text-body text-foreground-muted">
            Setzen Sie die Filter zurück oder suchen Sie mit einem anderen Begriff.
          </p>
          <Button type="button" variant="outline" onClick={zuruecksetzen} className="mt-6">
            <GlyphZuruecksetzen size={16} />
            Filter zurücksetzen
          </Button>
        </div>
      )}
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
 * Karte im Raster der Artikellisten (Dokument 10, Abschnitt 4.2): Foto oder ruhiger Platzhalter, Hersteller
 * nur gepflegt, Titel als Link, Preis mit „je Stück“ und Staffelzeile, Verfügbarkeit. Ohne Lieferbarkeit kein
 * Preis, nur die Verfügbarkeit (FA-22-10). Kein Warenkorbknopf.
 */
function ArtikelKachel({ article }: { article: ListenArtikel }) {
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
      preis={lieferbar ? preisAbText(article) : undefined}
      preisHinweis={
        <>
          <p className="text-small text-foreground-muted">je Stück</p>
          {staffel && <p className="mt-1 text-small text-foreground-muted">{staffel}</p>}
        </>
      }
      verfuegbarkeit={verfuegbarkeit}
      lieferzeit={lieferzeit}
    />
  );
}

/** Eine Zeile der Artikelliste; auch für Abschnitte auf Bereichsseiten (B28-SHOP-01). */
export function ArtikelKarte({ article }: { article: ListenArtikel }) {
  // Beim Preis „ab“ steht dabei, ab welcher Menge er gilt und was ein Stück kostet.
  const preis = preisAb(article);
  // Verfügbarkeit (FA-22-10): Nur lieferbare Artikel zeigen Preis und Lieferzeit zum Bestellen. Mit Varianten
  // (B28-SHOP-01) zählt, ob eine Variante lieferbar ist.
  const verfuegbarkeit = artikelVerfuegbarkeit(article);
  const lieferbar = verfuegbarkeit === 'lieferbar';
  const lieferzeit = lieferbar ? article.deliveryTime?.trim() : undefined;

  // Eine Zeile der Liste (Stückliste): Fach-Icon ohne Kachel, Name und Kurzangabe, Preis rechts mit „je Stück“, Pfeil als Hinweis.
  return (
    <Link
      href={artikelPfad(article.slug)}
      className="group flex items-center gap-4 py-4 transition-colors duration-quick ease-standard sm:gap-6 sm:py-5"
    >
      <KompaktBild slot={article.image} frei className="w-10 shrink-0" sizes="40px" />

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <h3 className="text-body font-semibold leading-snug text-foreground transition-colors duration-quick ease-standard group-hover:text-accent">
            {article.name}
          </h3>
          {article.example && <Badge tone="neutral">Beispiel</Badge>}
        </div>

        <p className="mt-1 line-clamp-2 max-w-measure text-small leading-relaxed text-foreground-muted md:line-clamp-3">
          {article.description}
        </p>
        {/* Staffel nur bei Mengenpreisen; „je Stück“ steht bereits unter dem Preis. */}
        {lieferbar && preis.varianten !== undefined && (
          <p className="mt-1 text-caption text-foreground-muted">
            {preis.varianten === 1 ? '1\u00a0Variante' : `${formatNumber(preis.varianten)}\u00a0Varianten`}
            {preis.abMenge > 1 && <> · Staffelpreise ab {formatNumber(preis.abMenge)}{'\u00a0'}Stück</>}
          </p>
        )}
        {lieferbar && preis.varianten === undefined && preis.ab && (
          <p className="mt-1 text-caption text-foreground-muted">
            ab {formatNumber(preis.abMenge)}{'\u00a0'}Stück · einzeln {formatCents(preis.einzelCents)}
          </p>
        )}
        {lieferzeit && <p className="mt-1 text-caption text-foreground-muted">Lieferzeit {lieferzeit}</p>}
      </div>

      {/* Preis rechts in Plex mit Tabellenziffern, darunter die Einheit; ohne Lieferbarkeit die Verfügbarkeit */}
      {lieferbar ? (
        <p className="shrink-0 text-right">
          <span className="block whitespace-nowrap text-body font-semibold tabular-nums text-foreground">
            {preisAbText(article)}
          </span>
          <span className="block text-caption text-foreground-muted">je Stück</span>
        </p>
      ) : (
        <p className="shrink-0 text-right text-small font-semibold text-foreground-muted">{VERFUEGBARKEIT_LABEL[verfuegbarkeit]}</p>
      )}

      <GlyphPfeilRechts
        size={16}
        className="shrink-0 text-foreground-muted transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1 group-hover:text-accent group-focus-visible:text-accent"
      />
    </Link>
  );
}
