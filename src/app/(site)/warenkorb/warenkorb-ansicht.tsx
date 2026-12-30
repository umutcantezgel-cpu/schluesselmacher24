'use client';

import { Fragment, useEffect, useMemo } from 'react';
import Link from 'next/link';

import { useHydrated } from '@/lib/client-state';
import { MomentBild } from '@/components/visual/moment-bild';
import { useCartStore } from '@/lib/store/cart';
import { availableShipping, cartTotals, priceCylinderOrder, type CylinderPriceBreakdown, unitPriceForCodeLine } from '@/lib/pricing';
import { formatCents } from '@/lib/format';
import { korbSperre, zusammenstellungProblem } from '@/lib/korb-sperre';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { zylinderZeilen } from '@/lib/cylinder-summary';
import { istPlatzhalter } from '@/lib/platzhalter';
import { VERFUEGBARKEIT_LABEL, verfuegbarkeitVon } from '@/lib/data/shop';
import { artikelAnfragePfad } from '@/lib/artikel';
import { BKS_PZ88_ARTIKEL_ID } from '@/lib/artikel-seiten';
import { MAGTEC_PFAD } from '@/lib/abus-magtec/kern';
import { MAGTEC_PROFIL } from '@/lib/abus-magtec/profil';
import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';
import { PZ88_PROFIL } from '@/lib/bks-pz88/profil';
import type { BksPz88Daten } from '@/lib/bks-pz88/typen';
import { GLEICHSCHLIESSEND_BILD, SYSTEM_BILD } from '@/lib/shop/kategorie-bild';
import { aufstellungZeilen, fuerBestellung, preisAufstellung, preiseBestaetigt, type SystemAufstellung } from '@/lib/zylindersystem/kern';
import type { SystemProfil, ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { ABHOLUNG } from '@/lib/versand/versandpartner';
import { codeAnfragePfad } from '@/lib/wege/code-anfrage';
import { KARTEN_LABEL_KORB } from '@/lib/wege/nachweis';
import {
  standardPositionPruefen,
  standardPreisdaten,
  varianteBezeichnung,
  varianteMerkmalText,
  varianteNachId,
  zusatzschluesselText,
} from '@/lib/varianten';
import type {
  Cart,
  CartItem,
  CodeLine,
  CylinderCatalog,
  ShippingOption,
  StandardArticle,
} from '@/lib/types';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card, CardBody } from '@/components/ui/card';
import { EntfernenKnopf } from '@/components/ui/entfernen-knopf';
import { BildAnsicht, type Registerbild } from '@/components/ui/bild-ansicht';
import { InfoTip } from '@/components/ui/info-tip';
import { feldFokussieren } from '@/components/forms/feld-fehler';
import { OptionCard } from '@/components/forms/option-card';
import { QuantityInput } from '@/components/forms/controls';
import { GlyphInfo } from '@/components/visual/glyphen/info';
import { GlyphLaden } from '@/components/visual/glyphen/laden';
import { MengenHinweis, type Sonderanfrage } from '@/components/zylindersystem/mengen-dialog';
import { WerkstattZeile, type WerkstattAngaben } from '@/components/vertrauen/werkstatt-zeile';
import { ZahlartenZeile } from '@/components/vertrauen/zahlarten-zeile';

import { CodeProfilBild } from './code-profil-bild';
import { KartenAntwortNachholen, korbKartenFrage } from './karten-antwort-nachholen';
import { usePositionEntfernen } from '@/components/warenkorb/position-entfernen';
import { PositionsBild } from '@/components/warenkorb/positions-bild';
import { VersandpartnerZeile } from '@/components/warenkorb/versandpartner-zeile';
import { eigeneBildUrl } from '@/components/shop/in-den-warenkorb';
import { mitFoto, type Bildstellenfotos, fotoDerStelle } from '@/components/ui/bildstelle';

export interface WarenkorbAnsichtProps {
  shipping: ShippingOption[];
  codeLines: CodeLine[];
  standardArticles: StandardArticle[];
  catalog: CylinderCatalog;
  /** Preisliste BKS PZ 88: Positionen der Einzel- und Gleichschließung rechnen damit wie die Kasse. */
  pz88: BksPz88Daten;
  /** Preisraster ABUS Magtec (B28-MAGTEC-01); ohne Daten ist eine solche Position nicht bestellbar. */
  magtec?: AbusMagtecDaten;
  /** Abholort bei der Versandart „Abholung“ — ohne gepflegten Standort entfällt die Zeile. */
  werkstatt?: WerkstattAngaben;
  /** Eigene Fotos der Zusammenstellungen aus dem Global „Bildstellen“ (FA-INHALT-04); ohne Foto das Fach-Icon. */
  bildstellen?: Bildstellenfotos;
  /** Symbolbilder der Positionen aus dem Register, vom Server nachgeschlagen (`warenkorbSymbolbilder`). */
  registerbilder?: Record<string, Registerbild>;
  /** Aus `onlineZahlarten()`; `null` ohne Online-Zahlung (dann entfällt die Zeile). */
  zahlarten?: string[] | null;
  /** E-Mail und WhatsApp für mehr BKS PZ88 als die Höchstmenge (REQ-30), aus den Einstellungen. */
  sonderanfrage?: Sonderanfrage;
}

/** Vorschaubild einer Position: höchstens 96 px breit, ab sm sichtbar. */
const VORSCHAU_GROESSE = '96px';

/** Name der Position: Fokusziel, wenn die Position davor entfernt wird, mit Abstand zum festen Seitenkopf. */
const POSITION_TITEL = 'scroll-mt-28 text-title-sm font-semibold text-foreground';

/** Fokusziel nach dem Entfernen der letzten Position: die Überschrift des leeren Warenkorbs. */
const LEER_TITEL = 'warenkorb-leer-titel';

type CodePosition = Extract<CartItem, { kind: 'code-schluessel' }>;
type ZylinderPosition = Extract<CartItem, { kind: 'zylinder-schliessung' }>;
type StandardPosition = Extract<CartItem, { kind: 'standard' }>;
type SystemPosition = Extract<CartItem, { kind: 'bks-pz88' | 'abus-magtec' }>;

type Position =
  | { art: 'code'; item: CodePosition; line: CodeLine | null }
  | { art: 'zylinder'; item: ZylinderPosition; breakdown: CylinderPriceBreakdown; problem: string | null }
  | { art: 'system'; item: SystemPosition; profil: SystemProfil; name: string; aufstellung: SystemAufstellung | null; problem: string | null }
  | { art: 'standard'; item: StandardPosition; article: StandardArticle | null };

/** Profil je Art der Warenkorbposition, auch wenn die Daten des Systems fehlen. */
const SYSTEM_PROFIL: Record<SystemPosition['kind'], SystemProfil> = { 'bks-pz88': PZ88_PROFIL, 'abus-magtec': MAGTEC_PROFIL };

/**
 * Formbild je System ohne Produktfoto (A-119): dasselbe Symbolbild wie auf Shop-Kachel und Startseite (K19, K20), mit
 * der Zeile „Symbolbild“ darunter, wie bei der Position „Gleichschließende Zylinder“ (K07). Das Foto der Bildstelle
 * geht vor.
 */
const SYSTEM_POSITION_BILD: Record<SystemPosition['kind'], string> = {
  'bks-pz88': SYSTEM_BILD['bks-pz-88'],
  'abus-magtec': SYSTEM_BILD['abus-magtec'],
};

/** Systemseite BKS PZ 88 mit beiden Wegen (Einzel- und Gleichschließung) und ihren Ab-Preisen. */
const BKS_SEITE = '/bks-pz-88';

/**
 * Weiterer Weg im Warenkorb (A-119, V-02): BKS PZ 88 nur mit freigegebenen Preisen, sonst keiner. Ziel ist die
 * Systemseite wie bei Shop-Kachel und Startseite: Dort stehen Einzel- und Gleichschließung nebeneinander.
 */
export function bksWeg(pz88: Pick<BksPz88Daten, 'preiseBestaetigt'>): { href: string; label: string } | null {
  return preiseBestaetigt(pz88) ? { href: BKS_SEITE, label: 'BKS PZ 88' } : null;
}

/**
 * Weiterer Weg ABUS Magtec (A-121): wie BKS PZ 88 nur mit freigegebenen Preisen; ohne Daten keiner. Ziel ist die
 * Systemseite mit Einzelschließung und Sperrschließung.
 */
export function magtecWeg(magtec?: Pick<AbusMagtecDaten, 'preiseBestaetigt'>): { href: string; label: string } | null {
  return magtec && preiseBestaetigt(magtec) ? { href: MAGTEC_PFAD, label: 'ABUS Magtec' } : null;
}

/** Aufzählung im Satz: „a, b und c“ bzw. „a, b oder c“. */
function aufzaehlung(teile: string[], wort: 'und' | 'oder'): string {
  return teile.length < 2 ? (teile[0] ?? '') : `${teile.slice(0, -1).join(', ')} ${wort} ${teile[teile.length - 1]}`;
}

/** Warum eine Zusammenstellung nicht bestellbar ist (Regel der Kasse) und was zu tun ist; ohne Problem nichts. */
function ZusammenstellungProblem({ problem }: { problem: string | null }) {
  if (!problem) return null;
  return (
    <p className="mt-3 text-small font-semibold text-danger" role="note">
      Diese Zusammenstellung ist so nicht bestellbar: {problem} Bitte entfernen Sie die Position und stellen Sie sie im
      Konfigurator neu zusammen.
    </p>
  );
}

/** Versandarten, die zu allen Produktklassen im Warenkorb passen. */
function passendeVersandarten(items: CartItem[], shipping: ShippingOption[]): ShippingOption[] {
  if (items.length === 0) return shipping;
  return availableShipping(items, shipping);
}

/**
 * Ruhiger Hinweis an einer Position, die inzwischen nicht mehr lieferbar ist (FA-22-10): die Verfügbarkeit
 * und was zu tun ist. Der Server lehnt die Bestellung ohnehin ab; hier sieht der Kunde es schon vorher.
 */
function VerfuegbarkeitZeile({
  availability,
  anfrage,
}: {
  availability?: Parameters<typeof verfuegbarkeitVon>[0]['availability'];
  anfrage: { href: string; label: string };
}) {
  const verfuegbarkeit = verfuegbarkeitVon({ availability });
  if (verfuegbarkeit === 'lieferbar') return null;
  return (
    <p className="mt-3 flex items-start gap-2 text-small text-foreground-muted" role="note">
      <GlyphInfo size={16} className="mt-0.5 shrink-0" />
      <span>
        <span className="font-semibold text-foreground">{VERFUEGBARKEIT_LABEL[verfuegbarkeit]}.</span>{' '}
        {verfuegbarkeit === 'auf-anfrage' ? (
          <>
            Diese Position können Sie nicht über den Warenkorb bestellen. Bitte entfernen Sie sie.{' '}
            <Link href={anfrage.href} prefetch={false} className="font-semibold text-accent hover:underline">
              {anfrage.label}
            </Link>
          </>
        ) : (
          'Bitte entfernen Sie die Position.'
        )}
      </span>
    </p>
  );
}

/** Erklärung der Staffelpreise einer Codelinie — nur aus den Stammdaten. */
function staffelHinweis(line: CodeLine): string | null {
  if (!line.bulkPrices || line.bulkPrices.length === 0) return null;
  const stufen = [...line.bulkPrices]
    .sort((a, b) => a.minQty - b.minQty)
    .map((stufe) => `ab ${stufe.minQty} Stück ${formatCents(stufe.priceCents)} je Stück`);
  return `Einzelpreis ${formatCents(line.priceCents)} je Stück, ${stufen.join(', ')}.`;
}

export function WarenkorbAnsicht(props: WarenkorbAnsichtProps) {
  // Nach dem Entfernen weiter bei der nächsten Position, sonst bei „Ihr Warenkorb ist leer“ (REQ-47).
  const { entfernen, ansage } = usePositionEntfernen((naechste) => {
    const ziel = naechste ? document.getElementById(naechste)?.querySelector('h3') : document.getElementById(LEER_TITEL);
    ziel?.focus();
  });
  return (
    <>
      <WarenkorbInhalt {...props} entfernen={entfernen} />
      {ansage}
    </>
  );
}

function WarenkorbInhalt({
  shipping,
  codeLines,
  standardArticles,
  catalog,
  pz88,
  magtec,
  werkstatt,
  bildstellen,
  registerbilder,
  zahlarten,
  sonderanfrage,
  entfernen,
}: WarenkorbAnsichtProps & { entfernen: (uid: string, name: string) => void }) {
  const items = useCartStore((state) => state.items);
  const shippingOptionId = useCartStore((state) => state.shippingOptionId);
  const updateQty = useCartStore((state) => state.updateQty);
  const setShipping = useCartStore((state) => state.setShipping);

  // Der Warenkorb liegt im Browser. Vor dem Hydrieren wird bewusst nichts
  // angezeigt, damit Server- und Browserausgabe übereinstimmen.
  const geladen = useHydrated();
  // Weitere Wege mit freigegebenen Preisen (A-119, A-121): BKS PZ 88 und ABUS Magtec.
  const systemWege = [bksWeg(pz88), magtecWeg(magtec)].filter((weg): weg is { href: string; label: string } => weg !== null);

  const positionen = useMemo<Position[]>(
    () =>
      items.map((item) => {
        if (item.kind === 'code-schluessel') {
          const line = codeLines.find((eintrag) => eintrag.id === item.codeLineId) ?? null;
          const maxQty = line?.maxQty ?? item.qty;
          const qty = Math.min(Math.max(1, item.qty), Math.max(1, maxQty));
          // Preis wie beim Absenden ermitteln, damit die Summe stimmt.
          const unitPriceCents = line ? unitPriceForCodeLine(line, qty) : item.unitPriceCents;
          return { art: 'code', item: { ...item, qty, unitPriceCents }, line };
        }
        if (item.kind === 'standard') {
          const article = standardArticles.find((eintrag) => eintrag.id === item.productId) ?? null;
          // Mit Varianten rechnen Preis und Höchstmenge der gewählten Variante (B28-SHOP-01).
          const daten = article ? standardPreisdaten(article, item.variantId, item.zusatzschluessel) : null;
          const qty = Math.min(Math.max(1, item.qty), Math.max(1, daten?.maxQty ?? item.qty));
          const unitPriceCents = daten ? unitPriceForCodeLine(daten, qty) : item.unitPriceCents;
          return {
            art: 'standard',
            item: { ...item, qty, unitPriceCents, shippingClass: article?.shippingClass ?? item.shippingClass },
            article,
          };
        }
        if (item.kind === 'bks-pz88' || item.kind === 'abus-magtec') {
          // Preis wie beim Absenden aus den Daten des Systems.
          const daten: ZylinderSystemDaten | undefined = item.kind === 'bks-pz88' ? pz88 : magtec;
          const profil = SYSTEM_PROFIL[item.kind];
          const problem = zusammenstellungProblem(item, { catalog, pz88, magtec });
          if (!daten) {
            return { art: 'system', item, profil, name: profil.position[item.bestellung.weg].label, aufstellung: null, problem };
          }
          const system = fuerBestellung(daten, item.bestellung);
          const aufstellung = preisAufstellung(daten, item.bestellung);
          return {
            art: 'system',
            item: { ...item, unitPriceCents: aufstellung.summeCents },
            profil: system.profil,
            name: system.name,
            aufstellung,
            problem,
          };
        }
        const breakdown = priceCylinderOrder(item.draft, catalog);
        return {
          art: 'zylinder',
          item: { ...item, unitPriceCents: breakdown.totalCents },
          breakdown,
          problem: zusammenstellungProblem(item, { catalog, pz88, magtec }),
        };
      }),
    [items, codeLines, standardArticles, catalog, pz88, magtec],
  );

  const versandarten = useMemo(() => passendeVersandarten(items, shipping), [items, shipping]);

  // Ohne gewählte Versandart lässt sich kein Gesamtbetrag nennen.
  useEffect(() => {
    if (!geladen || items.length === 0) return;
    const gewaehlt = versandarten.some((option) => option.id === shippingOptionId);
    if (!gewaehlt && versandarten[0]) setShipping(versandarten[0].id);
  }, [geladen, items.length, versandarten, shippingOptionId, setShipping]);

  const cart: Cart = useMemo(
    // Der Zeitstempel wird erst beim Absenden auf dem Server gesetzt.
    () => ({ items: positionen.map((position) => position.item), shippingOptionId, updatedAt: '' }),
    [positionen, shippingOptionId],
  );

  const summen = cartTotals(cart, shipping);
  const gewaehlteVersandart = shipping.find((option) => option.id === shippingOptionId) ?? null;
  // Dieselbe Prüfung wie in der Kasse.
  const sperren = items.map((item) => korbSperre(item, { codeLines, standardArticles, catalog, pz88, magtec }));
  const gesperrt = sperren.filter((sperre) => sperre !== null);
  const nichtVerfuegbar = gesperrt.length > 0;
  /** Positionen, denen nur die Antwort zur Sicherungskarte fehlt (E-06): Der Schlüssel ist bestellbar, die Frage steht dort. */
  const offeneFragen = items.filter((_, index) => sperren[index] === 'kartenantwort').map((item) => item.uid);
  const nurKartenantwort = offeneFragen.length === gesperrt.length;
  // Warum „Zur Kasse“ gesperrt ist, steht direkt am Knopf (A-164, Kaufweg WK-1); Wortlaut aus den Hinweisen der Seite.
  const kasseGesperrt = nichtVerfuegbar
    ? nurKartenantwort
      ? 'Bitte beantworten Sie zuerst die Frage nach der Sicherungskarte an der Position.'
      : 'Bitte entfernen Sie zuerst die Position, die derzeit nicht bestellbar ist.'
    : versandarten.length === 0
      ? 'Für diese Artikel gibt es keine gemeinsame Versandart.'
      : !gewaehlteVersandart
        ? 'Bitte wählen Sie zuerst eine Versandart.'
        : null;

  if (!geladen) {
    return (
      /* Gleiche Mindesthöhe wie der Leerzustand: Nach dem Laden springt nichts (CLS). */
      <Card className="sm24-leerzustand min-h-96 sm:min-h-64 lg:col-span-8" data-leerzustand>
        <CardBody>
          <p className="flex items-center gap-3 text-body text-foreground-muted" role="status">
            <GlyphLaden size={18} className="animate-spin ruhig:animate-none" />
            Warenkorb wird geladen.
          </p>
        </CardBody>
      </Card>
    );
  }

  if (positionen.length === 0) {
    return (
      <Card className="sm24-leerzustand flex min-h-96 flex-col justify-center sm:min-h-64 lg:col-span-8" data-leerzustand>
        <CardBody className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-gutter">
          {/* Moment „leerer Ring“ (GE099, A-158) */}
          <MomentBild moment="warenkorb-leer" groesse={160} />
          <div className="min-w-0 flex-1">
            <h2 id={LEER_TITEL} tabIndex={-1} className="scroll-mt-28 text-title-sm font-semibold text-foreground">
              Ihr Warenkorb ist leer
            </h2>
            <p className="mt-2 text-small text-foreground-muted">
              Hier sammeln Sie, was Sie direkt bestellen möchten.{' '}
              {aufzaehlung(['Gleichschließende Zylinder', ...systemWege.map((weg) => weg.label)], 'und')} stellen Sie
              selbst zusammen. Bei Schlüsseln nach Code sehen Sie auf der Seite, was Sie direkt bestellen und was Sie
              anfragen können.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <ButtonLink href="/schluessel-nach-code">Schlüssel nach Code</ButtonLink>
              <ButtonLink href="/gleichschliessende-zylinder" variant="outline">
                Gleichschließende Zylinder
              </ButtonLink>
              {/* A-119 (V-02), A-121: Wege mit freigegebenen Preisen, nur solange sie freigegeben sind */}
              {systemWege.map((weg) => (
                <ButtonLink key={weg.href} href={weg.href} variant="outline" prefetch={false}>
                  {weg.label}
                </ButtonLink>
              ))}
            </div>
          </div>
        </CardBody>
      </Card>
    );
  }

  return (
    <div className="grid gap-10 lg:col-span-12 lg:grid-cols-12 lg:items-start lg:gap-gutter">
      <div className="space-y-6 lg:col-span-8">
        <h2 className="text-title-sm font-semibold text-foreground">
          Positionen <span className="text-small font-normal tabular-nums text-foreground-muted">({positionen.length})</span>
        </h2>

        {nichtVerfuegbar && (
          <Alert tone="warning" title={nurKartenantwort ? 'Eine Angabe fehlt noch' : 'Eine Position ist derzeit nicht bestellbar'}>
            {/* Kein Verweis auf einen Link an der Position: den gibt es nur bei „auf Anfrage“ (FA-INHALT-03I, L-12, L-18).
                „Position“ bleibt, weil der Knopf „Position entfernen“ heißt. */}
            {nurKartenantwort ? (
              <>
                <p>Bitte beantworten Sie die Frage nach der Sicherungskarte. Sie steht direkt an der Position.</p>
                <Button type="button" variant="outline" className="mt-3" onClick={() => feldFokussieren(korbKartenFrage(offeneFragen[0]))}>
                  Zur Frage
                </Button>
              </>
            ) : (
              <>
                Bitte entfernen Sie die betroffene Position. Brauchen Sie das Produkt trotzdem, schreiben Sie uns über das{' '}
                <Link href="/service-und-termin/kontakt" prefetch={false} className="font-semibold text-accent hover:underline">
                  Kontaktformular
                </Link>
                .
              </>
            )}
          </Alert>
        )}

        {/* Positionen als Stückliste: Haarlinien statt Kartenstapel. Ab sm im Zwölfer-Raster; mobil Bild links, dann Menge und Betrag nebeneinander. */}
        <ul className="border-t border-border">
          {positionen.map((position) =>
            position.art === 'code' ? (
              <li id={position.item.uid} key={position.item.uid} className="scroll-mt-28 border-b border-border py-6">
                <div className="flex flex-col gap-4 sm:grid sm:grid-cols-12 sm:gap-x-4">
                  <div className="flex gap-4 sm:contents">
                    {/* Schlüsselprofil des Codes auf Sunken-Fläche; mobil 64 px breit links vom Titel. */}
                    {position.line && (
                      <div className="sm24-ruhig w-16 shrink-0 self-start overflow-hidden rounded-bild bg-surface sm:col-span-2 sm:w-auto">
                        <CodeProfilBild code={position.item.code} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1 sm:col-span-4 sm:col-start-3">
                      <h3 tabIndex={-1} className={POSITION_TITEL}>
                        {position.line ? (
                          <Link
                            href={`/schluessel-nach-code/${position.line.slug}`}
                            className="inline-flex min-h-touch items-center hover:text-accent hover:underline"
                          >
                            {position.line.name}
                          </Link>
                        ) : (
                          'Schlüssel nach Code'
                        )}
                      </h3>
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                        {position.line && (
                          <p className="text-small text-foreground-muted">
                            {istPlatzhalter(position.line.manufacturer) ? null : `${position.line.manufacturer} · `}
                            {position.line.keyType}
                          </p>
                        )}
                        <Badge tone="outline">Schlüssel nach Code</Badge>
                      </div>

                      <dl className="mt-3 space-y-1 text-small">
                        <div className="flex flex-wrap gap-x-2">
                          <dt className="font-semibold text-foreground-muted">Code:</dt>
                          <dd className="font-mono font-semibold tabular-nums text-foreground">
                            {position.item.code}
                          </dd>
                        </div>
                        {position.item.photoRefs.length > 0 && (
                          <div className="flex flex-wrap gap-x-2">
                            <dt className="font-semibold text-foreground-muted">Fotos:</dt>
                            <dd className="text-foreground">
                              {position.item.photoRefs.length} Datei
                              {position.item.photoRefs.length === 1 ? '' : 'en'} vermerkt
                            </dd>
                          </div>
                        )}
                        {position.item.sicherungskarte && (
                          <div className="flex flex-wrap gap-x-2">
                            <dt className="font-semibold text-foreground-muted">Sicherungskarte:</dt>
                            <dd className="text-foreground">{KARTEN_LABEL_KORB[position.item.sicherungskarte]}</dd>
                          </div>
                        )}
                        {position.item.note && (
                          <div className="flex flex-wrap gap-x-2">
                            <dt className="font-semibold text-foreground-muted">Anmerkung:</dt>
                            <dd className="text-foreground">{position.item.note}</dd>
                          </div>
                        )}
                      </dl>

                      {position.line && !position.line.active && (
                        <p className="mt-3 text-small font-semibold text-danger">
                          Dieser Schlüssel ist derzeit nicht bestellbar. Bitte entfernen Sie die Position.
                        </p>
                      )}
                      {position.line?.active && (
                        <VerfuegbarkeitZeile
                          availability={position.line.availability}
                          anfrage={{ href: codeAnfragePfad({ code: position.item.code, schloss: position.line.name }), label: 'Code anfragen' }}
                        />
                      )}
                      {!position.line && (
                        <p className="mt-3 text-small font-semibold text-danger">
                          Diesen Schlüssel gibt es nicht mehr im Angebot. Bitte entfernen Sie die Position.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-4 sm:contents">
                    <div className="sm:col-span-3 sm:col-start-7">
                      <div className="flex items-center gap-2">
                        <span className="text-small font-semibold text-foreground-muted">Stückzahl</span>
                        {position.line && staffelHinweis(position.line) && (
                          <InfoTip
                            hint={{
                              title: 'Preis nach Stückzahl',
                              body: staffelHinweis(position.line) ?? '',
                            }}
                          />
                        )}
                      </div>
                      <div className="mt-1.5">
                        <QuantityInput
                          value={position.item.qty}
                          onChange={(wert) =>
                            updateQty(
                              position.item.uid,
                              wert,
                              position.line
                                ? unitPriceForCodeLine(position.line, wert)
                                : undefined,
                            )
                          }
                          min={1}
                          max={position.line?.maxQty ?? position.item.qty}
                          label={`Stückzahl ${position.line?.name ?? 'Schlüssel nach Code'}`}
                        />
                      </div>
                    </div>

                    <div className="text-right text-small tabular-nums sm:col-span-3 sm:col-start-10">
                      <p key={position.item.unitPriceCents * position.item.qty} className="text-title-sm font-semibold text-foreground animate-schleier-ein">
                        {formatCents(position.item.unitPriceCents * position.item.qty)}
                      </p>
                      <p className="text-caption text-foreground-muted">
                        {formatCents(position.item.unitPriceCents)} je Stück
                      </p>
                    </div>
                  </div>

                  <div className="sm:col-span-7 sm:col-start-3">
                    <EntfernenKnopf
                      text="Position entfernen"
                      gegenstand={position.line?.name ?? 'Schlüssel nach Code'}
                      onClick={() => entfernen(position.item.uid, position.line?.name ?? 'Schlüssel nach Code')}
                    />
                  </div>
                </div>
                {offeneFragen.includes(position.item.uid) && (
                  <KartenAntwortNachholen uid={position.item.uid} bezeichnung={position.line?.name ?? 'Schlüssel nach Code'} />
                )}
              </li>
            ) : position.art === 'system' ? (
              <li id={position.item.uid} key={position.item.uid} className="scroll-mt-28 border-b border-border py-6">
                <SystemPositionKarte position={position} bildstellen={bildstellen} registerbilder={registerbilder} onRemove={(name) => entfernen(position.item.uid, name)} />
              </li>
            ) : position.art === 'standard' ? (
              <li id={position.item.uid} key={position.item.uid} className="scroll-mt-28 border-b border-border py-6">
                <StandardPositionKarte
                  position={position}
                  registerbilder={registerbilder}
                  sonderanfrage={sonderanfrage}
                  onQty={(wert) => {
                    const daten = position.article
                      ? standardPreisdaten(position.article, position.item.variantId, position.item.zusatzschluessel)
                      : null;
                    updateQty(position.item.uid, wert, daten ? unitPriceForCodeLine(daten, wert) : undefined);
                  }}
                  onRemove={(name) => entfernen(position.item.uid, name)}
                />
              </li>
            ) : (
              <li id={position.item.uid} key={position.item.uid} className="scroll-mt-28 border-b border-border py-6">
                <div className="grid gap-4 sm:grid-cols-12 sm:gap-x-4">
                  <div className="hidden sm:col-span-2 sm:block">
                    {/* Ohne Echtfoto das Symbolbild K07 mit der Zeile „Symbolbild“: der Warenkorb ist ein Kaufweg (Dokument 10, F-10-2). */}
                    <BildAnsicht
                      foto={fotoDerStelle(mitFoto(
                        {
                          stelle: 'warenkorb-gleichschliessend',
                          motif: 'Produktfoto: Satz gleichschließender Zylinder mit gemeinsamen Schlüsseln',
                          ratio: '1/1',
                        },
                        bildstellen,
                      ))}
                      bildId={GLEICHSCHLIESSEND_BILD}
                      registerbild={registerbilder?.[GLEICHSCHLIESSEND_BILD]}
                      kaufweg
                      ratio="1/1"
                      einpassen="contain"
                      sizes={VORSCHAU_GROESSE}
                      className="bg-surface"
                    />
                  </div>

                  <div className="min-w-0 sm:col-span-7 sm:col-start-3">
                    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                      <h3 tabIndex={-1} className={POSITION_TITEL}>
                        Gleichschließende Zylinder
                      </h3>
                      <Badge tone="outline">Zusammenstellung</Badge>
                    </div>

                    <p className="mt-1 text-small text-foreground-muted">
                      {position.breakdown.cylinderCount} Zylinder · eine gemeinsame Schließung
                    </p>

                    <dl className="mt-3 divide-y divide-border border-y border-border">
                      {zylinderZeilen(position.item.draft, catalog).map((zeile, index) => (
                        <div
                          key={`${zeile.label}-${index}`}
                          className="grid gap-0.5 py-2 sm:grid-cols-12 sm:gap-x-gutter"
                        >
                          <dt className="text-small font-semibold text-foreground-muted sm:col-span-4">
                            {zeile.label}
                          </dt>
                          <dd className="text-small text-foreground sm:col-span-8">{zeile.value}</dd>
                        </div>
                      ))}
                    </dl>

                    {position.item.note && (
                      <p className="mt-3 text-small text-foreground-muted">
                        <span className="font-semibold">Anmerkung:</span> {position.item.note}
                      </p>
                    )}

                    <ZusammenstellungProblem problem={position.problem} />

                    <p className="mt-3 text-small text-foreground-muted">
                      Stückzahl 1 für die ganze Zusammenstellung. Zylinder ändern oder ergänzen Sie
                      im Konfigurator.
                    </p>

                    <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1">
                      <EntfernenKnopf
                        text="Position entfernen"
                        gegenstand="Gleichschließende Zylinder"
                        onClick={() => entfernen(position.item.uid, 'Gleichschließende Zylinder')}
                      />
                      <Link
                        href="/gleichschliessende-zylinder/konfigurator"
                        className="inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline"
                      >
                        Zusammenstellung ändern
                      </Link>
                    </div>
                  </div>

                  <div className="text-title-sm font-semibold tabular-nums text-foreground sm:col-span-3 sm:col-start-10 sm:text-right">
                    {formatCents(position.item.unitPriceCents)}
                  </div>
                </div>
              </li>
            ),
          )}
        </ul>

        {/* Versandart unter den Positionen: links ab lg, mobil nach der Stückliste */}
        <div>
          <div className="flex items-center gap-2 pt-4">
            <h2 className="text-title-sm font-semibold text-foreground">Versandart</h2>
            <InfoTip
              hint={{
                title: 'Versandarten',
                body:
                  'Verfolgbar bedeutet, dass Sie den Weg der Sendung online nachvollziehen '
                  + 'können. Versichert bedeutet, dass der Wert der Sendung auf dem Transportweg '
                  + 'abgesichert ist. Welche Arten angeboten werden, hängt davon ab, was in '
                  + 'Ihrem Warenkorb liegt.',
              }}
            />
          </div>
          <div className="mt-6 border-t border-border pt-6">
            {versandarten.length === 0 ? (
              <Alert tone="warning" title="Keine passende Versandart">
                Für diese Artikel gibt es keine gemeinsame Versandart. Bitte bestellen Sie die
                Positionen getrennt oder sprechen Sie uns an.
              </Alert>
            ) : (
              <div className="space-y-2">
                {versandarten.map((option) => (
                  <OptionCard
                    key={option.id}
                    name="versandart"
                    value={option.id}
                    checked={shippingOptionId === option.id}
                    onSelect={() => setShipping(option.id)}
                    title={option.label}
                    description={option.description}
                    meta={formatCents(option.priceCents)}
                    metaSpalte
                    info={{
                      title: option.label,
                      body: [
                        option.description,
                        option.tracked ? 'Mit Sendungsverfolgung.' : 'Ohne Sendungsverfolgung.',
                        option.insured ? 'Versichert.' : 'Ohne zusätzliche Versicherung.',
                      ].join(' '),
                    }}
                  />
                ))}
                {/* Bei Abholung steht der Abholort direkt unter der Auswahl */}
                {gewaehlteVersandart?.id === ABHOLUNG && (
                  <WerkstattZeile {...werkstatt} className="pt-2" />
                )}
              </div>
            )}
          </div>
        </div>

        <p className="text-small leading-relaxed text-foreground-muted">
          Weiter einkaufen:{' '}
          <Link
            href="/schluessel-nach-code"
            className="font-semibold text-accent hover:underline"
          >
            Schlüssel nach Code
          </Link>
          {systemWege.length > 0 ? ', ' : ' oder '}
          <Link
            href="/gleichschliessende-zylinder/konfigurator"
            className="font-semibold text-accent hover:underline"
          >
            Zylinder-Konfigurator
          </Link>
          {systemWege.map((weg, index) => (
            <Fragment key={weg.href}>
              {index === systemWege.length - 1 ? ' oder ' : ', '}
              <Link href={weg.href} prefetch={false} className="font-semibold text-accent hover:underline">
                {weg.label}
              </Link>
            </Fragment>
          ))}
          .
        </p>
      </div>

      {/* Rechts ab lg nur Summe und Kasse */}
      <div className="space-y-4 lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
        <div className="rounded-karte bg-surface-muted p-5 sm:p-6">
          <h2 className="text-title-sm font-semibold text-foreground">Summe</h2>
          <div className="mt-4">
            {/* Beträge in Plex mit tabellarischen Ziffern, Trennlinien zwischen den Zeilen. Wechselt der Wert, blendet er ein (B-20). */}
            <dl className="divide-y divide-border">
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-small text-foreground-muted">Zwischensumme</dt>
                <dd className="text-small font-semibold tabular-nums text-foreground">
                  {formatCents(summen.itemsCents)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-small text-foreground-muted">Versand</dt>
                <dd
                  key={summen.shippingCents}
                  className="animate-schleier-ein text-right text-small"
                >
                  {gewaehlteVersandart && (
                    <span className="block text-foreground-muted">{gewaehlteVersandart.label}</span>
                  )}
                  <span className="block whitespace-nowrap font-semibold tabular-nums text-foreground">
                    {formatCents(summen.shippingCents)}
                  </span>
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-4">
                <dt className="font-semibold text-foreground">Gesamtbetrag</dt>
                <dd
                  key={summen.totalCents}
                  className="animate-schleier-ein text-title font-bold tabular-nums text-foreground"
                >
                  {formatCents(summen.totalCents)}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-caption text-foreground-muted">
                  darin enthaltene Umsatzsteuer ({Math.round(summen.vatRate * 100)} %)
                </dt>
                <dd className="text-caption tabular-nums text-foreground-muted">
                  {formatCents(summen.vatCents)}
                </dd>
              </div>
            </dl>
            <PreisHinweis variante="mit-versand" className="mt-3" />

            <div className="mt-5">
              {gewaehlteVersandart && !nichtVerfuegbar ? (
                <ButtonLink href="/kasse" size="lg" fullWidth pfeil>
                  Zur Kasse
                </ButtonLink>
              ) : (
                <Button size="lg" fullWidth disabled pfeil>
                  Zur Kasse
                </Button>
              )}
              {kasseGesperrt && <p className="mt-2 text-small text-foreground-muted">{kasseGesperrt}</p>}
            </div>

            {/* Wer verkauft, wer versendet (REQ-49) und womit bezahlt wird, direkt am Kassenknopf wie in der Kasse
                (A-164, Kaufweg WK-2). Bei Abholung steht die Werkstatt schon unter der Versandart. */}
            <div className="mt-4 space-y-2 empty:hidden">
              {gewaehlteVersandart?.id !== ABHOLUNG && <WerkstattZeile {...werkstatt} />}
              <VersandpartnerZeile versandart={gewaehlteVersandart} />
              <ZahlartenZeile zahlarten={zahlarten ?? null} />
            </div>

            {/* Hinweis als Zeile mit Glyphe, ohne Fläche */}
            <p className="mt-4 flex items-start gap-2 text-small text-foreground-muted">
              <GlyphInfo size={16} className="mt-0.5 shrink-0" />
              <span>
                <span className="font-semibold text-foreground">Hinweis zur Preisberechnung:</span> Der endgültige Preis wird beim Absenden der Bestellung noch einmal auf unserem
                Server berechnet. Maßgeblich sind die dort hinterlegten Preise.
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Mobil eigene Leiste unten: Gesamtbetrag und Kasse. Die globale Aktionsleiste blendet sich dann aus (globals.css). */}
      <div
        data-eigene-leiste
        className="sm24-eigene-leiste pb-safe-area fixed inset-x-0 bottom-0 z-sticky border-t border-border bg-surface md:hidden"
      >
        <div className="shell flex min-h-touch-lg items-center justify-between gap-4 py-2">
          <div>
            <p className="text-small text-foreground-muted">
              Gesamtbetrag <span
                key={summen.totalCents}
                className="animate-schleier-ein text-body font-semibold tabular-nums text-foreground"
              >
                {formatCents(summen.totalCents)}
              </span>
            </p>
            {kasseGesperrt && <p className="text-caption text-foreground-muted">{kasseGesperrt}</p>}
          </div>
          {gewaehlteVersandart && !nichtVerfuegbar ? (
            <ButtonLink href="/kasse" size="lg" pfeil>
              Zur Kasse
            </ButtonLink>
          ) : (
            <Button size="lg" disabled pfeil>
              Zur Kasse
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Position eines Zylindersystems (Pakete B28-PZ88-01, B28-MAGTEC-01): Einzelschließung oder gemeinsame Schließung mit
 * allen Zylindern, Maßen, Herstellertypen, Schlüsseln und Zubehör. Stückzahl 1 für die ganze Zusammenstellung, wie beim
 * Zylinder-Konfigurator. Bezeichnung und Konfigurator kommen aus dem Profil des Systems.
 */
function SystemPositionKarte({
  position,
  bildstellen,
  registerbilder,
  onRemove,
}: {
  position: Extract<Position, { art: 'system' }>;
  bildstellen?: Bildstellenfotos;
  registerbilder?: Record<string, Registerbild>;
  onRemove: (name: string) => void;
}) {
  const { item, profil, name, aufstellung, problem } = position;
  const weg = profil.position[item.bestellung.weg];
  return (
    <div className="grid gap-4 sm:grid-cols-12 sm:gap-x-4">
      <div className="hidden sm:col-span-2 sm:block">
        {/* Produktfoto der Bildstelle; ohne Foto das Formbild des Systems mit der Zeile „Symbolbild“ (R7, A-119). */}
        <BildAnsicht
          foto={fotoDerStelle(mitFoto(
            {
              // Dasselbe Produktfoto wie auf der Seite des Systems (Global „Bildstellen“, FA-INHALT-04).
              stelle: item.kind === 'bks-pz88' ? 'bks-pz-88-produkt' : 'abus-magtec-produkt',
              motif: `Produktfoto: ${name} Schließzylinder mit Schlüsseln`,
              ratio: '1/1',
            },
            bildstellen,
          ))}
          bildId={SYSTEM_POSITION_BILD[item.kind]}
          registerbild={registerbilder?.[SYSTEM_POSITION_BILD[item.kind]]}
          kaufweg
          ratio="1/1"
          einpassen="contain"
          sizes={VORSCHAU_GROESSE}
          className="bg-surface"
        />
      </div>

      <div className="min-w-0 sm:col-span-7 sm:col-start-3">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
          <h3 tabIndex={-1} className={POSITION_TITEL}>{weg.label}</h3>
          <Badge tone="outline">Zusammenstellung</Badge>
        </div>

        {aufstellung && (
          <>
            <p className="mt-1 text-small text-foreground-muted">
              {aufstellung.zylinderAnzahl} Zylinder ·{' '}
              {item.bestellung.weg === 'einzel' ? 'jeder mit eigener Schließung' : 'alle mit demselben Schlüssel'}{' '}
              · {aufstellung.schluesselGesamt} Schlüssel
            </p>

            <dl className="mt-3 divide-y divide-border border-y border-border">
              {aufstellungZeilen(aufstellung).map((zeile, index) => (
                <div key={`${zeile.label}-${index}`} className="grid gap-0.5 py-2 sm:grid-cols-12 sm:gap-x-gutter">
                  <dt className="text-small font-semibold text-foreground-muted sm:col-span-4">{zeile.label}</dt>
                  <dd className="text-small text-foreground sm:col-span-8">{zeile.value}</dd>
                </div>
              ))}
            </dl>
          </>
        )}

        <ZusammenstellungProblem problem={problem} />

        <p className="mt-3 text-small text-foreground-muted">
          Stückzahl 1 für die ganze Zusammenstellung. Ändern: Position entfernen und im Konfigurator neu
          zusammenstellen.
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1">
          <EntfernenKnopf text="Position entfernen" gegenstand={weg.label} onClick={() => onRemove(weg.label)} />
          <Link
            href={weg.konfigurator}
            className="inline-flex min-h-touch items-center text-small font-semibold text-accent hover:underline"
          >
            Zum Konfigurator
          </Link>
        </div>
      </div>

      <div className="text-title-sm font-semibold tabular-nums text-foreground sm:col-span-3 sm:col-start-10 sm:text-right">
        {formatCents(item.unitPriceCents)}
      </div>
    </div>
  );
}

/** Position eines Standardartikels aus dem Shop. */
function StandardPositionKarte({
  position,
  registerbilder,
  sonderanfrage,
  onQty,
  onRemove,
}: {
  position: Extract<Position, { art: 'standard' }>;
  registerbilder?: Record<string, Registerbild>;
  sonderanfrage?: Sonderanfrage;
  onQty: (qty: number) => void;
  onRemove: (name: string) => void;
}) {
  const { item, article } = position;
  // Varianten (B28-SHOP-01): gewählte Variante mit Merkmalen, Bild und Höchstmenge; der Server prüft sie erneut.
  const variante = article ? varianteNachId(article, item.variantId) : undefined;
  const pruefung = article ? standardPositionPruefen(article, item.variantId, item.zusatzschluessel) : null;
  const daten = article ? standardPreisdaten(article, item.variantId, item.zusatzschluessel) : null;
  const bild = variante?.bild ? { motif: variante.bild.alt || article!.name, ratio: '1/1' as const, bild: variante.bild } : article?.image;
  const symbolbildId = variante?.bild ? undefined : article?.image.bildId;
  const merkmale = article && variante ? varianteMerkmalText(article.merkmale, variante) : '';
  // Gespeichertes Produktfoto der Position (A-110, Plan E1-08): gleich groß wie in der Schublade. Ein eigenes
  // Foto der gewählten Ausführung bleibt bei seinem großen Rahmen.
  const eigenesBild = eigeneBildUrl(item.bildUrl);
  // BKS PZ88 an der Höchstmenge: derselbe Weg ins Angebot wie auf der Produktseite, statt still zu enden (REQ-30).
  const amDeckel = daten !== null && item.productId === BKS_PZ88_ARTIKEL_ID && item.qty >= daten.maxQty;
  return (
    <div className="flex flex-col gap-4 sm:grid sm:grid-cols-12 sm:gap-x-4">
      <div className="flex gap-4 sm:contents">
        {eigenesBild && !variante?.bild ? (
          <div className="shrink-0 self-start sm:col-span-2">
            <PositionsBild item={item} />
          </div>
        ) : bild && (
          <div className="hidden sm:col-span-2 sm:block">
            {/* Ohne Foto das Produkt-Symbolbild des Artikels mit der Zeile „Symbolbild“ (A-130, R7); ein Foto bleibt vorn. */}
            <BildAnsicht
              foto={bild ? fotoDerStelle(bild) : undefined}
              bildId={symbolbildId}
              registerbild={symbolbildId ? registerbilder?.[symbolbildId] : undefined}
              kaufweg
              ratio="1/1"
              einpassen="contain"
              sizes={VORSCHAU_GROESSE}
              className="bg-surface"
            />
          </div>
        )}

        <div className="min-w-0 flex-1 sm:col-span-4 sm:col-start-3">
          <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
            <h3 tabIndex={-1} className={POSITION_TITEL}>
              {article ? (
                <Link
                  href={`/artikel/${article.slug}`}
                  className="inline-flex min-h-touch items-center hover:text-accent hover:underline"
                >
                  {article.name}
                </Link>
              ) : (
                item.label
              )}
            </h3>
            <Badge tone="outline">Artikel</Badge>
          </div>

          {!article && (
            <p className="mt-3 text-small font-semibold text-danger">
              Diesen Artikel gibt es nicht mehr. Bitte entfernen Sie die Position.
            </p>
          )}
          {merkmale && <p className="mt-1 text-small text-foreground-muted">{merkmale}</p>}
          {item.zusatzschluessel && article?.zusatzschluessel ? (
            <p className="mt-1 text-small text-foreground-muted">
              {zusatzschluesselText(item.zusatzschluessel)} je Stück à {formatCents(article.zusatzschluessel.priceCents)}, zusammen{' '}
              {article.zusatzschluessel.inklusive + item.zusatzschluessel} Schlüssel je Stück
            </p>
          ) : null}
          {variante?.artikelnummer && (
            <p className="mt-1 font-mono text-caption tabular-nums text-foreground-muted">Artikelnummer {variante.artikelnummer}</p>
          )}
          {article?.example && (
            <p className="mt-3 text-small font-semibold text-danger">
              Beispielartikel können nicht bestellt werden. Bitte entfernen Sie die Position.
            </p>
          )}
          {article && !article.example && verfuegbarkeitVon(article) !== 'lieferbar' && (
            <VerfuegbarkeitZeile
              availability={article.availability}
              anfrage={{ href: artikelAnfragePfad(article.name), label: 'Artikel anfragen' }}
            />
          )}
          {article && !article.example && verfuegbarkeitVon(article) === 'lieferbar' && variante && (
            <VerfuegbarkeitZeile
              availability={variante.availability}
              anfrage={{ href: artikelAnfragePfad(varianteBezeichnung(article.name, variante)), label: 'Diese Ausführung anfragen' }}
            />
          )}
          {article && !article.example && verfuegbarkeitVon(article) === 'lieferbar' && !variante && pruefung && !pruefung.ok && (
            <p className="mt-3 text-small font-semibold text-danger">{pruefung.fehler}</p>
          )}
        </div>
      </div>

      <div className="flex items-end justify-between gap-4 sm:contents">
        <div className="sm:col-span-3 sm:col-start-7">
          <span className="text-small font-semibold text-foreground-muted">Stückzahl</span>
          <div className="mt-1.5">
            <QuantityInput
              value={item.qty}
              onChange={onQty}
              min={1}
              max={daten?.maxQty ?? item.qty}
              label={`Stückzahl ${article ? (variante ? varianteBezeichnung(article.name, variante) : article.name) : item.label}`}
            />
          </div>
        </div>

        <div className="text-right text-small tabular-nums sm:col-span-3 sm:col-start-10">
          <p key={item.unitPriceCents * item.qty} className="animate-schleier-ein text-title-sm font-semibold text-foreground">
            {formatCents(item.unitPriceCents * item.qty)}
          </p>
          <p className="text-caption text-foreground-muted">{formatCents(item.unitPriceCents)} je Stück</p>
        </div>
      </div>

      <div className="sm:col-span-7 sm:col-start-3">
        <div aria-live="polite" className="empty:hidden">
          {article && amDeckel && (
            <MengenHinweis
              name={article.name}
              hoechstens={daten.maxQty}
              kontakt={sonderanfrage}
              auswahl={[`${item.qty} × ${item.label}`]}
              className="mb-4"
            />
          )}
        </div>
        <EntfernenKnopf
          text="Position entfernen"
          gegenstand={article?.name ?? item.label}
          onClick={() => onRemove(article?.name ?? item.label)}
        />
      </div>
    </div>
  );
}
