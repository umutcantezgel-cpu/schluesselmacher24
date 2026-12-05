'use client';

import { useId, useState, type ReactNode } from 'react';
import Link from 'next/link';

import { aktiveStufe, artikelAnfragePfad, preisstufen, staffelText } from '@/lib/artikel';
import { VERFUEGBARKEIT_LABEL } from '@/lib/data/shop';
import {
  angeboteneWerte,
  kombinationVorhanden,
  startVariante,
  varianteBezeichnung,
  varianteKurztext,
  varianteNachId,
  varianteNachWahl,
  variantePreisdaten,
  varianteVerfuegbarkeit,
} from '@/lib/varianten';
import { useHydrated } from '@/lib/client-state';
import { formatCents, formatNumber } from '@/lib/format';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { cn } from '@/lib/cn';
import { unitPriceForCodeLine } from '@/lib/pricing';
import { useCartStore } from '@/lib/store/cart';
import type { StandardArticle } from '@/lib/types';
import { Alert } from '@/components/ui/alert';
import { Button, ButtonLink } from '@/components/ui/button';
import { Field } from '@/components/forms/field';
import { QuantityInput } from '@/components/forms/controls';
import { OptionCard } from '@/components/forms/option-card';
import { GlyphWarenkorb } from '@/components/visual/glyphen/warenkorb';

import { useArtikelWahl } from './artikel-wahl';
import { KaufLeiste } from './kauf-leiste';

/** Was der Kaufbereich vom Artikel braucht; Varianten nur, wenn gepflegt (B28-SHOP-01). */
export type KaufArtikel = Pick<
  StandardArticle,
  'id' | 'name' | 'priceCents' | 'bulkPrices' | 'maxQty' | 'shippingClass' | 'example'
> &
  Partial<Pick<StandardArticle, 'merkmale' | 'varianten'>>;

export interface ArtikelKaufProps {
  article: KaufArtikel;
  /** Liste, in der der Artikel steht (Knopf „Weitere Artikel“ nach dem Hinzufügen); ohne Angabe /artikel. */
  weiterePfad?: string;
  /** Inhalt direkt unter dem Kaufknopf, z. B. Verfügbarkeit und Lieferzeit (Dokument 10, Abschnitt 5.2, Punkt 8). */
  nachKnopf?: ReactNode;
}

/**
 * Stückzahl wählen und in den Warenkorb legen.
 *
 * Die Höchstmenge gilt für den ganzen Warenkorb: Liegt der Artikel schon
 * darin, lässt sich nur noch der Rest hinzufügen. Beispielartikel zeigen
 * Preise und Staffeln, lassen sich aber nicht in den Warenkorb legen — der
 * Server lehnt sie beim Absenden ohnehin ab.
 */
export function ArtikelKauf({ article, weiterePfad = '/artikel', nachKnopf }: ArtikelKaufProps) {
  const [wunsch, setWunsch] = useState(1);
  const [hinzugefuegt, setHinzugefuegt] = useState<{ menge: number; bezeichnung: string } | null>(null);
  const hinweisId = useId();
  const wahlId = useId();
  const knopfId = useId();
  const boxId = useId();

  // Varianten (B28-SHOP-01): Die Wahl teilt sich der Kaufbereich mit der Galerie. Ohne Seite drumherum
  // (Tests) gilt die erste lieferbare Variante.
  const wahl = useArtikelWahl();
  const mitVarianten = (article.merkmale?.length ?? 0) > 0 && (article.varianten?.length ?? 0) > 0;
  const variante = mitVarianten
    ? (varianteNachId(article, wahl?.variantId) ?? startVariante(article.varianten))
    : undefined;
  const [eigeneWahl, setEigeneWahl] = useState<string | undefined>(undefined);
  const gewaehlt = mitVarianten && !wahl && eigeneWahl ? (varianteNachId(article, eigeneWahl) ?? variante) : variante;
  const waehlen = (id: string) => {
    if (wahl) wahl.waehlen(id);
    else setEigeneWahl(id);
    setHinzugefuegt(null);
  };
  const preisdaten = gewaehlt ? variantePreisdaten(article, gewaehlt) : article;
  const varianteStand = gewaehlt ? varianteVerfuegbarkeit(gewaehlt) : 'lieferbar';
  const bezeichnung = gewaehlt ? varianteBezeichnung(article.name, gewaehlt) : article.name;
  // Nur Varianten können ohne Preis sein (auf Anfrage); ein Artikel ohne Varianten verhält sich wie bisher.
  const ohnePreis = Boolean(gewaehlt) && preisdaten.priceCents <= 0;

  const addStandard = useCartStore((state) => state.addStandard);
  const imWarenkorb = useCartStore((state) =>
    state.items.reduce(
      (summe, item) =>
        item.kind === 'standard' && item.productId === article.id && item.variantId === gewaehlt?.id ? summe + item.qty : summe,
      0,
    ),
  );

  // Der Warenkorb liegt im Browser; vor dem Hydrieren zählt er als leer,
  // damit Server- und Browserausgabe übereinstimmen.
  const geladen = useHydrated();
  const vorhanden = geladen ? imWarenkorb : 0;
  const frei = Math.max(0, preisdaten.maxQty - vorhanden);
  const menge = Math.min(Math.max(1, wunsch), Math.max(1, frei));

  const stufen = preisstufen(preisdaten);
  const aktiv = aktiveStufe(stufen, menge);
  const stueckpreis = unitPriceForCodeLine(preisdaten, menge);
  const summe = stueckpreis * menge;
  const beispiel = article.example;
  const bestellbar = !beispiel && frei > 0 && varianteStand === 'lieferbar' && !ohnePreis;
  const preisLabel = beispiel ? 'Beispielpreis je Stück' : 'Preis je Stück';
  const staffel = staffelText(preisdaten, beispiel);
  // Preise je Wert nur, wenn sich die Varianten im Preis unterscheiden.
  const preiseVerschieden = new Set((article.varianten ?? []).map((v) => v.priceCents)).size > 1;

  function hinzufuegen() {
    if (!bestellbar) return;
    addStandard({
      productId: article.id,
      ...(gewaehlt ? { variantId: gewaehlt.id } : {}),
      label: bezeichnung,
      shippingClass: article.shippingClass,
      qty: menge,
      // Staffel nach der Gesamtmenge im Warenkorb; maßgeblich bleibt die
      // Berechnung beim Absenden.
      unitPriceCents: unitPriceForCodeLine(preisdaten, vorhanden + menge),
    });
    setHinzugefuegt({ menge, bezeichnung });
  }

  const sperrgrund = beispiel
    ? 'Beispielartikel können nicht bestellt werden. Preis und Angaben sind Beispielwerte.'
    : varianteStand === 'auf-anfrage'
      ? 'Diese Ausführung gibt es nur auf Anfrage. Sie legen sie nicht in den Warenkorb, sondern fragen sie bei uns an.'
      : varianteStand === 'nicht-lieferbar' || ohnePreis
        ? 'Diese Ausführung ist derzeit nicht lieferbar. Bitte wählen Sie eine andere Ausführung.'
        : frei === 0
          ? `Die Höchstmenge von ${formatNumber(preisdaten.maxQty)} Stück liegt bereits im Warenkorb.`
          : null;

  return (
    <div className="flex flex-col gap-6">
      {/* Preis (Dokument 10, Abschnitt 5.2, Punkt 5): groß in Plex mit Tabellenziffern, direkt darunter der
          Pflichtzusatz. Ohne Animation. */}
      <div>
        <p className="flex flex-wrap items-baseline gap-x-2">
          {ohnePreis ? (
            <span className="text-title font-bold text-foreground">Preis auf Anfrage</span>
          ) : (
            <>
              <span className="text-[1.75rem] font-bold leading-8 tabular-nums text-foreground sm:text-[2.25rem] sm:leading-10">
                {formatCents(stufen[0]?.priceCents ?? preisdaten.priceCents)}
              </span>
              <span className="text-small text-foreground-muted">{preisLabel}</span>
            </>
          )}
        </p>
        {!ohnePreis && <PreisHinweis className="mt-1 text-small leading-normal" />}
        {gewaehlt && (
          <dl className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-small text-foreground-muted">
            <div className="flex gap-1">
              <dt>Verfügbarkeit:</dt>
              <dd className={cn('font-semibold', varianteStand === 'lieferbar' ? 'text-success' : 'text-foreground-muted')}>
                {VERFUEGBARKEIT_LABEL[varianteStand]}
              </dd>
            </div>
            {gewaehlt.artikelnummer && (
              <div className="flex gap-1">
                <dt>Artikelnummer:</dt>
                <dd className="font-mono text-caption leading-5 tabular-nums text-foreground-muted">{gewaehlt.artikelnummer}</dd>
              </div>
            )}
          </dl>
        )}
      </div>

      {/* Optionsbox (Punkt 6 und 7): Ausführung, Stückzahl, Staffel, Rechnung und Kaufknopf auf einer Fläche.
          Die feste Kaufleiste am Smartphone springt hierher. */}
      <div id={boxId} tabIndex={-1} className="scroll-mt-28 rounded-karte bg-surface-muted p-5 focus:outline-none sm:p-6">
        <h2 className="text-title-sm font-semibold text-foreground">
          {beispiel ? 'Beispielartikel, nicht bestellbar' : mitVarianten ? 'Ausführung und Stückzahl wählen' : 'Stückzahl wählen'}
        </h2>

        <div className="mt-5 flex flex-col gap-6">
          {mitVarianten && gewaehlt && (
            <div className="flex flex-col gap-5">
              {(article.merkmale ?? []).map((merkmal, index) => {
                const werte = angeboteneWerte(article.merkmale, article.varianten, index);
                if (werte.length === 0) return null;
                return (
                  <fieldset key={`${index}-${merkmal.name}`}>
                    <legend className="text-small font-semibold text-foreground">{merkmal.name}</legend>
                    <div className="mt-2 grid gap-2 sm:grid-cols-2">
                      {werte.map((wert) => {
                        const ziel = varianteNachWahl(article.varianten, gewaehlt, index, wert);
                        const passt = kombinationVorhanden(article.varianten, gewaehlt, index, wert);
                        const zielStand = ziel ? varianteVerfuegbarkeit(ziel) : 'nicht-lieferbar';
                        // Was sich an der übrigen Wahl ändert, wenn es die Kombination so nicht gibt.
                        const aenderung = ziel && !passt
                          ? varianteKurztext({ werte: ziel.werte.filter((w, i) => i !== index && w !== gewaehlt.werte[i]) })
                          : '';
                        const beschreibung = [
                          aenderung ? `nur mit ${aenderung}` : '',
                          zielStand !== 'lieferbar' ? VERFUEGBARKEIT_LABEL[zielStand] : '',
                        ].filter(Boolean).join(', ');
                        return (
                          <OptionCard
                            key={wert}
                            name={`${wahlId}-${index}`}
                            value={wert}
                            checked={gewaehlt.werte[index] === wert}
                            onSelect={() => ziel && waehlen(ziel.id)}
                            title={wert}
                            description={beschreibung || undefined}
                            meta={preiseVerschieden && ziel && ziel.priceCents > 0 && zielStand === 'lieferbar' ? formatCents(ziel.priceCents) : undefined}
                          />
                        );
                      })}
                    </div>
                  </fieldset>
                );
              })}
              <p className="sr-only" aria-live="polite">
                {`Gewählt: ${varianteKurztext(gewaehlt)}. ${ohnePreis ? 'Preis auf Anfrage' : `${formatCents(preisdaten.priceCents)} je Stück`}. ${VERFUEGBARKEIT_LABEL[varianteStand]}.`}
              </p>
            </div>
          )}

          <div>
            <Field
              label="Stückzahl"
              hint={`Höchstens ${formatNumber(preisdaten.maxQty)} Stück je Bestellung.`}
              info={
                staffel
                  ? {
                      title: 'Staffelpreise',
                      body:
                        `Ab bestimmten Stückzahlen sinkt der Preis je Stück. ${staffel} `
                        + 'Der Gesamtpreis wird sofort neu berechnet.',
                    }
                  : undefined
              }
            >
              {({ id }) => (
                <div>
                  <QuantityInput
                    id={id}
                    label="Stückzahl"
                    value={menge}
                    min={1}
                    max={Math.max(1, frei)}
                    onChange={(next) => {
                      setWunsch(next);
                      setHinzugefuegt(null);
                    }}
                  />
                </div>
              )}
            </Field>

            {vorhanden > 0 && (
              <p className="mt-2 text-small text-foreground-muted">
                Bereits im Warenkorb: {formatNumber(vorhanden)} Stück. Der Staffelpreis richtet sich
                nach der Gesamtmenge.
              </p>
            )}

            {stufen.length > 1 && (
              <div className="table-scroll mt-4">
                <table className="w-full border-collapse text-small">
                  <caption className="sr-only">
                    Staffelpreise für {bezeichnung}: {preisLabel} nach Stückzahl.
                  </caption>
                  <thead>
                    <tr className="h-10 border-b border-border-strong text-left">
                      <th scope="col" className="pr-4 font-semibold text-foreground-muted">
                        Ab Stückzahl
                      </th>
                      <th scope="col" className="text-right font-semibold text-foreground-muted">
                        {preisLabel}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {stufen.map((stufe, index) => (
                      <tr
                        key={stufe.minQty}
                        className={cn(
                          'h-10 border-b border-border last:border-0',
                          index === aktiv && 'bg-accent-soft',
                        )}
                      >
                        <th
                          scope="row"
                          className={cn(
                            'pl-2 pr-4 text-left font-medium tabular-nums text-foreground-muted',
                            index === aktiv && 'font-bold text-accent',
                          )}
                        >
                          {formatNumber(stufe.minQty)} Stück
                          {index === aktiv && <span className="sr-only">, gilt für Ihre Auswahl</span>}
                        </th>
                        <td
                          className={cn(
                            'pr-2 text-right tabular-nums text-foreground',
                            index === aktiv && 'font-bold text-accent',
                          )}
                        >
                          {formatCents(stufe.priceCents)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Preis; ohne Preis (Ausführung auf Anfrage) entfällt die Rechnung. */}
          {!ohnePreis && (
          <div className="border-t border-border pt-4">
            <dl className="space-y-2 text-small">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-foreground-muted">{preisLabel}</dt>
                <dd className="font-semibold tabular-nums text-foreground">{formatCents(stueckpreis)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-foreground-muted">Stückzahl</dt>
                <dd className="font-semibold tabular-nums text-foreground">{formatNumber(menge)}</dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-t border-border pt-2">
                <dt className="font-bold text-foreground">
                  {beispiel ? 'Zwischensumme (Beispiel)' : 'Zwischensumme'}
                </dt>
                {/* Summe blendet bei jeder Änderung neu ein (B-20) */}
                <dd
                  key={summe}
                  className="animate-schleier-ein text-[1.25rem] font-bold leading-7 tabular-nums text-foreground sm:text-[1.5rem] sm:leading-8"
                >
                  {formatCents(summe)}
                </dd>
              </div>
            </dl>
            {/* Kurze Ansage bei jeder Mengenänderung statt der ganzen Aufstellung. */}
            <p className="sr-only" aria-live="polite">
              {`${formatNumber(menge)} Stück zu je ${formatCents(stueckpreis)}, zusammen ${formatCents(summe)}.`}
            </p>
            <PreisHinweis className="mt-2" />
            <p className="mt-1 text-caption leading-snug text-foreground-muted">
              Die Versandart wählen Sie im Warenkorb.
            </p>
          </div>
          )}

          <div>
            <Button
              id={knopfId}
              type="button"
              size="lg"
              fullWidth
              onClick={hinzufuegen}
              disabled={!bestellbar}
              aria-describedby={sperrgrund ? hinweisId : undefined}
            >
              <GlyphWarenkorb size={18} />
              In den Warenkorb
            </Button>

            {sperrgrund && (
              <p id={hinweisId} className="mt-2 text-center text-small text-foreground-muted">
                {sperrgrund}
              </p>
            )}
            {/* Ausführung auf Anfrage: der Weg in die bestehende Anfrage, mit Artikel und Ausführung vorbelegt. */}
            {!beispiel && gewaehlt && varianteStand === 'auf-anfrage' && (
              <p className="mt-2 text-center text-small">
                <Link href={artikelAnfragePfad(bezeichnung)} prefetch={false} className="font-semibold text-accent underline decoration-1 underline-offset-[3px] hover:decoration-2">
                  Diese Ausführung anfragen
                </Link>
              </p>
            )}
            {/* Verfügbarkeit und Lieferzeit des Artikels direkt unter dem Knopf (Punkt 8), von der Seite gesetzt. */}
            {nachKnopf}
          </div>
        </div>
      </div>

      {/* Bestätigung */}
      <div aria-live="polite">
        {hinzugefuegt !== null && (
          <Alert tone="success" title="Im Warenkorb" role="status">
            <p>
              {formatNumber(hinzugefuegt.menge)} × {hinzugefuegt.bezeichnung} wurde in den Warenkorb gelegt.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <ButtonLink href="/warenkorb">Zum Warenkorb</ButtonLink>
              <ButtonLink href={weiterePfad} variant="outline">
                Weitere Artikel
              </ButtonLink>
            </div>
          </Alert>
        )}
      </div>

      {/* Feste Kaufleiste am Smartphone (Punkt 5.4): springt nur zur Optionsbox, legt nichts selbst in den Warenkorb. */}
      <KaufLeiste
        knopfId={knopfId}
        zielId={boxId}
        preis={ohnePreis ? null : formatCents(stufen[0]?.priceCents ?? preisdaten.priceCents)}
      />
    </div>
  );
}
