'use client';

import Link from 'next/link';
import { useId, useMemo, useRef, useState, useSyncExternalStore } from 'react';

import { Field } from '@/components/forms/field';
import { Select } from '@/components/forms/controls';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { useStandardHinzufuegen, useStandardImWarenkorb } from '@/components/shop/in-den-warenkorb';
import { Kaufbox } from '@/components/shop/kaufbox';
import { KaufLeiste } from '@/components/shop/kauf-leiste';
import { Alert } from '@/components/ui/alert';
import { Button, ButtonLink } from '@/components/ui/button';
import { GlyphWarenkorb } from '@/components/visual/glyphen/warenkorb';
import { MengenHinweis, type Sonderanfrage } from '@/components/zylindersystem/mengen-dialog';
import {
  PZ88_SPEICHER,
  abPreisFuerWahl,
  gefahrFuer,
  gefahrenfunktionen,
  groessen,
  gueltigeWahl,
  hat27er,
  istStartStand,
  schliessarten,
  standAlsText,
  standAusSpeicher,
  startStand,
  varianteZurWahl,
  wahlAlsParameter,
  wahlAusParametern,
  type Pz88Artikel,
  type Pz88Stand,
  type Pz88Wahl,
} from '@/lib/bks-pz88/produkt';
import { removeStoredValue, useStoredValue, writeStoredValue } from '@/lib/client-state';
import { formatCents, formatNumber } from '@/lib/format';
import { varianteBezeichnung, zusatzschluesselAufpreis, zusatzschluesselText } from '@/lib/varianten';

/*
 * Kaufbereich der BKS-PZ88-Produktseite (Shopvorgabe vom 10.12.2026, A-124): Auswahlfelder in der Reihenfolge der
 * Vorgabe, Preis bei jeder Auswahl neu, Stückzahl und ein klarer Knopf. Wie bei eBay-Variantenangeboten muss die
 * Größe bewusst gewählt werden, bevor etwas in den Warenkorb kommt; Schließart und Gefahrenfunktion starten mit
 * „Verschiedenschließend“ und „Ohne“ (keine teurere Vorauswahl). Die Gefahrenfunktion ist seit der Vorgabe vom
 * 30.12.2026 wieder wählbar; bei 27 mm steht nur „Ohne“ zur Wahl. Die Wahl steht in der Adresse, damit geteilte Links
 * sie behalten. Warenkorb und Kasse sind dieselben wie bei jedem Artikel; der Server prüft Variante und Preis beim
 * Absenden aus den Daten.
 *
 * Preisliste vom 11.12.2026 (A-129): Feld 4 wählt Zusatzschlüssel je Zylinder bei beiden Schließarten; ihr Aufpreis
 * geht in den Stückpreis ein, jede Anzahl ist eine eigene Warenkorbposition.
 *
 * Zwischenspeicher (REQ-35): Die ganze Auswahl samt Zusatzschlüsseln und Stückzahl liegt im Browser (`PZ88_SPEICHER`)
 * und übersteht Neuladen und Rückkehr. Die Adresse geht vor; nach dem Hinzufügen zum Warenkorb ist er leer.
 */

export interface Pz88KaufProps {
  artikel: Pz88Artikel;
  /** Ziel nach dem Hinzufügen („Weiter einkaufen“). */
  weiterePfad?: string;
  /** Lieferzeit im Wortlaut der Preisliste, nur wenn gepflegt. */
  lieferzeit?: string;
  /** E-Mail und WhatsApp für mehr als die Höchstmenge (REQ-30), aus den Einstellungen. */
  sonderanfrage?: Sonderanfrage;
}

/** Kurze Hilfetexte direkt am Feld (Vorgabe Punkt 3), Wortlaut aus der Shopvorgabe. */
const HILFE_SCHLIESSART: Record<string, string> = {
  Verschiedenschließend: 'Jeder Zylinder hat eigene Schlüssel. Andere Zylinder lassen sich damit normalerweise nicht öffnen.',
  Gleichschließend:
    'Mehrere gemeinsam bestellte Zylinder lassen sich mit demselben Schlüssel öffnen und schließen. Bei einer späteren Nachbestellung stimmen wir die passende Schließung vorab mit Ihnen ab.',
};

const HILFE_GEFAHR: Record<string, string> = {
  'Ohne Gefahrenfunktion': 'Ein innen steckender Schlüssel kann das Aufschließen von außen verhindern.',
  'Mit beidseitiger Gefahrenfunktion':
    'Die Tür kann auch dann von außen aufgeschlossen werden, wenn innen ein Schlüssel steckt.',
};

/** Hilfe zu Feld 4 je Schließart (Preisliste vom 11.12.2026). */
function hilfeZusatz(schliessart: string, inklusive: number, preis: number): string {
  const grund = `${formatNumber(inklusive)} Schlüssel je Zylinder sind im Preis enthalten, jeder Zusatzschlüssel kostet ${formatCents(preis)}.`;
  return schliessart === 'Gleichschließend'
    ? `${grund} Alle Schlüssel schließen jeden gleichschließend bestellten Zylinder dieser Bestellung, auch in verschiedenen Größen.`
    : `${grund} Die Schlüsselanzahl gilt für jeden Zylinder dieser Position separat; für andere Anzahlen legen Sie den Zylinder einfach noch einmal mit anderer Wahl in den Warenkorb.`;
}

function gleicheWahl(a: Pz88Wahl, b: Pz88Wahl): boolean {
  return a.groesse === b.groesse && a.schliessart === b.schliessart && a.gefahr === b.gefahr;
}

/** Die Adresse ändert sich nur durch diese Seite selbst; ein Abonnement braucht es nicht. */
function keinAbo(): () => void {
  return () => {};
}

/** Trefferfläche von 44 px ohne höhere Zeile (DESIGN.md, Verweise im Satz). */
const VERWEIS = '-my-3 inline-block py-3 font-semibold text-accent hover:underline';

export function Pz88Kauf({ artikel, weiterePfad = '/shop', lieferzeit, sonderanfrage }: Pz88KaufProps) {
  // Vor dem Hydrieren (und im Quelltext) steht die Startwahl, danach die Wahl aus der Adresse, sonst der gemerkte
  // Stand. Nach der ersten Änderung zählt nur noch der eigene Zustand; er schreibt Adresse und Speicher mit.
  const adresse = useSyncExternalStore(keinAbo, () => window.location.search, () => '');
  const gemerkt = useStoredValue(PZ88_SPEICHER);
  const { stand: standBeimLaden, wiederhergestellt } = useMemo(() => {
    const parameter = new URLSearchParams(adresse);
    const ausSpeicher = standAusSpeicher(artikel, gemerkt);
    const ausAdresse =
      ['groesse', 'schliessart', 'gefahr'].some((name) => parameter.has(name)) ? wahlAusParametern(artikel, parameter) : null;
    // Eine Adresse mit anderer Wahl (geteilter Link) beginnt neu; Schlüssel und Stückzahl gehören zur gemerkten Wahl.
    const passt = ausSpeicher !== null && (ausAdresse === null || gleicheWahl(ausAdresse, ausSpeicher.wahl));
    return {
      stand: passt ? ausSpeicher : { ...startStand(artikel), ...(ausAdresse ? { wahl: ausAdresse } : {}) },
      wiederhergestellt: passt && !istStartStand(artikel, ausSpeicher),
    };
  }, [adresse, gemerkt, artikel]);
  const [geaendert, setGeaendert] = useState<Pz88Stand | null>(null);
  const stand = geaendert ?? standBeimLaden;
  const { wahl, zusatz } = stand;
  const [fehlt, setFehlt] = useState(false);
  const [umgestellt, setUmgestellt] = useState(false);
  const [hinzugefuegt, setHinzugefuegt] = useState<{ menge: number; bezeichnung: string } | null>(null);
  const groesseRef = useRef<HTMLSelectElement>(null);
  const boxId = useId();
  const knopfId = useId();
  const mengeId = useId();
  const mengeHinweisId = useId();
  const sperrId = useId();

  function aendern(teil: Partial<Pz88Stand>) {
    const gewuenscht = teil.wahl ?? wahl;
    const neu = { ...stand, ...teil, wahl: gueltigeWahl(artikel, gewuenscht) };
    setGeaendert(neu);
    setUmgestellt(neu.wahl.gefahr !== gewuenscht.gefahr);
    setHinzugefuegt(null);
    setFehlt((vorher) => vorher && !neu.wahl.groesse);
    if (istStartStand(artikel, neu)) removeStoredValue(PZ88_SPEICHER);
    else writeStoredValue(PZ88_SPEICHER, standAlsText(neu));
    // Wahl in die Adresse schreiben, ohne neuen Eintrag im Verlauf und ohne Neuladen.
    const p = wahlAlsParameter(artikel, neu.wahl).toString();
    window.history.replaceState(window.history.state, '', `${window.location.pathname}${p ? `?${p}` : ''}${window.location.hash}`);
  }

  const variante = varianteZurWahl(artikel, wahl);
  const vorhanden = useStandardImWarenkorb(artikel.id, variante?.id);
  const ablegen = useStandardHinzufuegen();
  const frei = Math.max(0, (variante?.maxQty ?? artikel.maxQty) - vorhanden);
  const menge = Math.min(Math.max(1, stand.menge), Math.max(1, frei));
  const amDeckel = vorhanden + menge >= artikel.maxQty;
  const ab = abPreisFuerWahl(artikel, wahl);
  const moeglicheGefahr = gefahrFuer(artikel, wahl.groesse, wahl.schliessart);
  const nurOhne = moeglicheGefahr.length < gefahrenfunktionen(artikel).length && hat27er(wahl.groesse);
  const zusatzDaten = artikel.zusatzschluessel;
  const aufpreis = zusatzschluesselAufpreis(artikel, zusatz) ?? 0;
  const stueckpreis = variante ? variante.priceCents + aufpreis : null;
  const bezeichnung = variante
    ? `${varianteBezeichnung(artikel.name, variante)}${zusatz > 0 ? ` + ${zusatzschluesselText(zusatz)} je Stück` : ''}`
    : artikel.name;
  const bestellbar = Boolean(variante) && frei > 0;

  function hinzufuegen(): boolean {
    if (!variante) {
      setFehlt(true);
      groesseRef.current?.focus();
      return false;
    }
    if (!bestellbar) return false;
    ablegen(
      {
        productId: artikel.id,
        variantId: variante.id,
        bezeichnung,
        shippingClass: artikel.shippingClass,
        preisdaten: { priceCents: stueckpreis ?? variante.priceCents },
        ...(zusatz > 0 ? { zusatzschluessel: zusatz } : {}),
      },
      menge,
      vorhanden,
    );
    // Der gewählte Stand bleibt sichtbar, aber beim nächsten Besuch beginnt die Auswahl neu.
    setGeaendert(stand);
    removeStoredValue(PZ88_SPEICHER);
    setHinzugefuegt({ menge, bezeichnung });
    return true;
  }

  const sperrgrund = !variante
    ? 'Bitte wählen Sie zuerst die Zylindergröße.'
    : frei === 0
      ? `Die Höchstmenge von ${formatNumber(artikel.maxQty)} Stück dieser Ausführung liegt bereits im Warenkorb.`
      : null;

  const preisText = stueckpreis !== null ? formatCents(stueckpreis) : ab !== null ? `ab ${formatCents(ab)}` : 'Preis folgt';

  const vorKnopf = (
    <div className="flex flex-col gap-5">
      {/* Der Hinweis auf die wiederhergestellte Auswahl ersetzt den Satz in gleicher Höhe, nichts springt (REQ-35). */}
      <p className="min-h-[3.25rem] xl:min-h-0 text-small leading-relaxed text-foreground-muted">
        {geaendert === null && wiederhergestellt ? (
          <>
            Zuletzt gespeicherte Auswahl wiederhergestellt.{' '}
            <button type="button" className={VERWEIS} onClick={() => aendern(startStand(artikel))}>
              Neu wählen
            </button>
          </>
        ) : (
          'Wählen Sie Größe, Schließart und Gefahrenfunktion passend zu Ihrer Tür.'
        )}
      </p>

      <Field
        label="1. Zylindergröße"
        hint="Außenmaß / Innenmaß in mm, gemessen von der Mitte der Befestigungsschraube. Wie das geht, steht unten unter „Größen richtig messen“."
        error={fehlt ? 'Bitte wählen Sie eine Zylindergröße.' : undefined}
      >
        {({ id, describedBy, invalid }) => (
          <Select
            ref={groesseRef}
            id={id}
            aria-describedby={describedBy}
            invalid={invalid}
            value={wahl.groesse ?? ''}
            onChange={(e) => aendern({ wahl: { ...wahl, groesse: e.target.value || null } })}
          >
            <option value="">Bitte Größe wählen</option>
            {groessen(artikel).map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <Field label="2. Schließart" hint={HILFE_SCHLIESSART[wahl.schliessart]}>
        {({ id, describedBy }) => (
          <Select
            id={id}
            aria-describedby={describedBy}
            value={wahl.schliessart}
            onChange={(e) => aendern({ wahl: { ...wahl, schliessart: e.target.value } })}
          >
            {schliessarten(artikel).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        )}
      </Field>

      <div className="flex flex-col gap-2">
        <Field label="3. Gefahrenfunktion" hint={HILFE_GEFAHR[wahl.gefahr]}>
          {({ id, describedBy }) => (
            <Select
              id={id}
              aria-describedby={describedBy}
              value={wahl.gefahr}
              onChange={(e) => aendern({ wahl: { ...wahl, gefahr: e.target.value } })}
            >
              {moeglicheGefahr.map((g) => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <div aria-live="polite" className="empty:hidden">
          {nurOhne && (
            <p className="text-small leading-snug text-foreground-muted">
              {umgestellt
                ? 'Bei Größen mit 27 mm gibt es nur die Ausführung ohne Gefahrenfunktion. Wir haben das für Sie umgestellt.'
                : 'Bei Größen mit 27 mm gibt es nur die Ausführung ohne Gefahrenfunktion.'}{' '}
              <Link href="/bks-pz-88/einzelschliessung" className={VERWEIS}>
                Servicezylinder mit einseitiger Gefahrenfunktion
              </Link>
            </p>
          )}
        </div>
      </div>

      {zusatzDaten && (
        <Field label="4. Zusatzschlüssel" hint={hilfeZusatz(wahl.schliessart, zusatzDaten.inklusive, zusatzDaten.priceCents)}>
          {({ id, describedBy }) => (
            <Select
              id={id}
              aria-describedby={describedBy}
              value={String(zusatz)}
              onChange={(e) =>
                aendern({ zusatz: Math.min(zusatzDaten.max, Math.max(0, Number.parseInt(e.target.value, 10) || 0)) })
              }
            >
              {Array.from({ length: zusatzDaten.max + 1 }, (_, n) => (
                <option key={n} value={n}>
                  {n === 0
                    ? // „inkl.“ statt „inklusive“: passt am Telefon (360 px) ganz ins geschlossene Feld (A-177).
                      `Keine (${formatNumber(zusatzDaten.inklusive)} Schlüssel inkl.)`
                    : `${zusatzschluesselText(n)} (+${formatCents(n * zusatzDaten.priceCents)}) · ${formatNumber(zusatzDaten.inklusive + n)} Schlüssel je Zylinder`}
                </option>
              ))}
            </Select>
          )}
        </Field>
      )}

      <p className="sr-only" aria-live="polite">
        {variante && stueckpreis !== null
          ? `Gewählt: ${bezeichnung}. ${formatCents(stueckpreis)} je Stück.`
          : ab !== null
            ? `Noch keine Größe gewählt. Ab ${formatCents(ab)} je Stück.`
            : ''}
      </p>

      <div>
        <label htmlFor={mengeId} className="text-small font-semibold text-foreground">
          Stückzahl
        </label>
        <p id={mengeHinweisId} className="mt-1 text-small leading-snug text-foreground-muted">
          {wahl.schliessart === 'Gleichschließend'
            ? 'Alle gleichschließend bestellten Zylinder dieser Bestellung schließen mit demselben Schlüssel, auch in verschiedenen Größen.'
            : `Höchstens ${formatNumber(artikel.maxQty)} Stück je Ausführung und Bestellung.`}
        </p>
      </div>
    </div>
  );

  const nachKnopf = (
    <>
      <div aria-live="polite" className="empty:hidden">
        {amDeckel && <MengenHinweis name={artikel.name} hoechstens={artikel.maxQty} kontakt={sonderanfrage} />}
      </div>
      {variante && stueckpreis !== null && (
        <div className="border-t border-border pt-4">
          <dl className="space-y-2 text-small">
            {zusatz > 0 && zusatzDaten && (
              <>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-foreground-muted">Zylinder mit {formatNumber(zusatzDaten.inklusive)} Schlüsseln</dt>
                  <dd className="tabular-nums text-foreground">{formatCents(variante.priceCents)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-foreground-muted">
                    {zusatzschluesselText(zusatz)} à {formatCents(zusatzDaten.priceCents)}
                  </dt>
                  <dd className="tabular-nums text-foreground">{formatCents(aufpreis)}</dd>
                </div>
              </>
            )}
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-foreground-muted">Preis je Stück</dt>
              <dd className="font-semibold tabular-nums text-foreground">{formatCents(stueckpreis)}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-t border-border pt-2">
              <dt className="font-bold text-foreground">Zwischensumme</dt>
              <dd key={stueckpreis * menge} className="animate-schleier-ein text-[1.25rem] font-bold leading-7 tabular-nums text-foreground">
                {formatCents(stueckpreis * menge)}
              </dd>
            </div>
          </dl>
          <p className="mt-1 text-caption leading-snug text-foreground-muted">
            Modell {variante.artikelnummer ?? 'BKS PZ88'} · Die Versandart wählen Sie im Warenkorb.
          </p>
        </div>
      )}
      {sperrgrund && (
        <p id={sperrId} className="text-center text-small text-foreground-muted">
          {sperrgrund}
        </p>
      )}
    </>
  );

  return (
    <div className="flex flex-col gap-6">
      <Kaufbox
        id={boxId}
        preis={preisText}
        preisZusatz={variante ? 'je Stück' : undefined}
        preisHinweis={<PreisHinweis className="text-small leading-normal" />}
        lieferzeit={lieferzeit}
        menge={{
          wert: menge,
          min: 1,
          max: Math.max(1, frei),
          id: mengeId,
          bezeichnung: 'Stückzahl',
          beschreibtVon: mengeHinweisId,
          beiAenderung: (next) => aendern({ menge: next }),
        }}
        vorKnopf={vorKnopf}
        knopf={
          <Button
            id={knopfId}
            type="button"
            size="lg"
            fullWidth
            onClick={hinzufuegen}
            disabled={Boolean(variante) && !bestellbar}
            aria-describedby={sperrgrund ? sperrId : undefined}
          >
            <GlyphWarenkorb size={18} />
            In den Warenkorb
          </Button>
        }
        nachKnopf={nachKnopf}
      />

      <div aria-live="polite">
        {hinzugefuegt !== null && (
          <Alert tone="success" title="Im Warenkorb" role="status">
            <p>
              {formatNumber(hinzugefuegt.menge)} × {hinzugefuegt.bezeichnung} wurde in den Warenkorb gelegt.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <ButtonLink href="/warenkorb">Zum Warenkorb</ButtonLink>
              <ButtonLink href={weiterePfad} variant="outline">
                Weiter einkaufen
              </ButtonLink>
            </div>
          </Alert>
        )}
      </div>

      <KaufLeiste
        knopfId={knopfId}
        zielId={boxId}
        preis={preisText}
        preisZusatz={variante ? 'je Stück' : undefined}
        aktion={
          bestellbar
            ? {
                text: 'In den Warenkorb',
                ausfuehren: hinzufuegen,
                ansage: `${formatNumber(menge)} × ${bezeichnung} wurde in den Warenkorb gelegt.`,
              }
            : undefined
        }
        sprungText="Größe wählen"
      />
    </div>
  );
}
