import { Section, SectionHeading, type SectionProps } from '@/components/layout/section';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { ProduktKarte } from '@/components/shop/produkt-karte';
import { ButtonLink } from '@/components/ui/button';
import { fotoDerStelle, mitFoto, type Bildstellenfotos } from '@/components/ui/bildstelle';
import { abPreisJeSystem, abPreisKatalog, zeigtZylinderSysteme } from '@/app/(site)/shop/kategorie-weg';
import { PZ88_POSITION } from '@/lib/bks-pz88/kern';
import { aktiveHersteller } from '@/lib/cylinder-rules';
import { getBildstellen, getBksPz88, getCollection, getShopKategorien } from '@/lib/data';
import { cn } from '@/lib/cn';
import { formatCents } from '@/lib/format';
import { SCHLIESSPLAN_HREF, type MenueKaufwege } from '@/lib/navigation';
import { kategorieBildId } from '@/lib/shop/kategorie-bild';
import { preiseBestaetigt } from '@/lib/zylindersystem/kern';
import type { CylinderCatalog } from '@/lib/types';
import type { BksPz88Daten } from '@/lib/bks-pz88/typen';

/*
 * Kaufabschnitt für Zylinder (Plan „Direkt kaufen“ 12/2026): die Wege, die heute wirklich in den Warenkorb
 * führen, als Karten mit Ab-Preis direkt auf den Seiten, zu denen sie fachlich gehören. Eine Quelle für alle
 * Seiten, damit Preise und Wortlaut nicht auseinanderlaufen (G9, R9).
 *
 * - Nur bestellbare Wege: BKS PZ 88 nur mit freigegebenen Preisen, der Konfigurator nur mit bestätigtem Grundpreis
 *   einer aktiven Bauform. ABUS Magtec bleibt Anfrage, solange seine Preise nicht freigegeben sind.
 * - Ab-Preise und Texte kommen aus den Daten (R4); jede Karte mit Betrag trägt den Pflichtzusatz (R9).
 * - Neue Zylinder kommen mit neuen Schlüsseln, ein Berechtigungsnachweis ist dafür nicht nötig. Nachschlüssel
 *   laufen weiter nur über die Codelinie mit Nachweis (R13); dafür gibt es hier keine Karte.
 * - Keine Strukturdaten (R8). Raster statt Wischleiste.
 * - Der Abschnitt steht nur, wenn der Shop die Zylinder zeigt (`zeigtZylinderSysteme`), und entfällt ohne Karte.
 * - Die Seite lädt die Daten mit `ladeKaufdaten()` und reicht sie herein; der Abschnitt selbst rechnet nur.
 *
 * Die Zuordnung „welcher Weg auf welche Seite“ steht im Code der Seiten (Konstanten `KAUFWEGE…`), weil
 * Leistungsseiten und Ratgeber live aus dem Backend kommen und eine Änderung der Inhaltsdateien dort nicht ankäme.
 */

export type Zylinderkaufweg =
  | 'bks-einzel'
  | 'bks-sperr'
  | 'bks-gefahrenfunktion'
  | 'gz'
  | 'gz-gefahrenfunktion'
  | 'schliessplan';

/** Ziel des Schließplan-Planers: Eine Sperrschließung geht dort mit Preis in den Warenkorb. */
export const SCHLIESSPLAN_PFAD = SCHLIESSPLAN_HREF;
/** Ziel des Konfigurators für gleichschließende Zylinder. */
export const GZ_KONFIGURATOR_PFAD = '/gleichschliessende-zylinder/konfigurator';

const BKS_MOTIV = 'Produktfoto BKS PZ 88 Doppelzylinder, Messing vernickelt, Seitenansicht';

/** Ausführungen mit Gefahrenfunktion (Doppelzylinder ein- und beidseitig, Knaufzylinder mit enthaltener Funktion). */
function mitGefahrenfunktion(a: BksPz88Daten['ausfuehrungen'][number]): boolean {
  return a.funktion !== 'standard';
}

export interface Kaufkarte {
  weg: Zylinderkaufweg;
  titel: string;
  href: string;
  text: string;
  /** Ab-Preis in Cent; ohne Betrag (Schließplan) steht keiner da. */
  ab: number | null;
  bildId?: string;
  handlung: string;
}

/**
 * Karten der gewünschten Wege, in der übergebenen Reihenfolge; Wege ohne bestellbaren Preis fallen weg.
 * Rein und ohne Abruf, damit die Regeln testbar sind.
 */
export function kaufkarten(
  wege: readonly Zylinderkaufweg[],
  daten: { bks: BksPz88Daten; katalog: Pick<CylinderCatalog, 'forms' | 'manufacturers' | 'extras' | 'functions'> },
  optionen: { ziehschutz?: boolean } = {},
): Kaufkarte[] {
  const { bks, katalog } = daten;
  const bksFrei = preiseBestaetigt(bks);
  const gzAb = abPreisKatalog(katalog);
  const ziehschutz = optionen.ziehschutz
    ? katalog.extras.find((e) => e.id === 'ziehschutz' && e.active && !e.priceUnconfirmed)
    : undefined;

  return [...new Set(wege)].flatMap((weg): Kaufkarte[] => {
    switch (weg) {
      case 'bks-einzel': {
        const ab = abPreisJeSystem(bks);
        if (!bksFrei || ab === null) return [];
        return [{ weg, titel: PZ88_POSITION.einzel.label, href: PZ88_POSITION.einzel.konfigurator, text: PZ88_POSITION.einzel.kurz, ab, bildId: 'K21', handlung: 'Zusammenstellen' }];
      }
      case 'bks-sperr': {
        const ab = abPreisJeSystem(bks);
        if (!bksFrei || ab === null) return [];
        return [{ weg, titel: PZ88_POSITION.sperr.label, href: PZ88_POSITION.sperr.konfigurator, text: PZ88_POSITION.sperr.kurz, ab, bildId: 'K19', handlung: 'Zusammenstellen' }];
      }
      case 'bks-gefahrenfunktion': {
        // Eigener Ab-Preis: Das allgemeine „ab“ ist der Halbzylinder ohne Gefahrenfunktion und wäre hier irreführend (R9).
        const ab = abPreisJeSystem(bks, mitGefahrenfunktion);
        if (!bksFrei || ab === null) return [];
        const bauformen = [...new Set(bks.ausfuehrungen.filter(mitGefahrenfunktion).map((a) => a.label))].join(' oder ');
        return [
          {
            weg,
            titel: `${bks.name} mit Gefahrenfunktion`,
            href: PZ88_POSITION.einzel.konfigurator,
            text: `${bauformen}. Die Ausführung wählen Sie im Konfigurator.`,
            ab,
            bildId: 'K20',
            handlung: 'Zusammenstellen',
          },
        ];
      }
      case 'gz': {
        if (gzAb === null) return [];
        return [
          {
            weg,
            titel: 'Gleichschließende Zylinder',
            href: GZ_KONFIGURATOR_PFAD,
            text: ziehschutz
              ? `Bauform und Maße wählen Sie im Konfigurator. ${ziehschutz.label} ist wählbar.`
              : 'Bauform, Maße und Zahl der Schlüssel wählen Sie im Konfigurator.',
            ab: gzAb,
            bildId: kategorieBildId('gleichschliessende-zylinder'),
            handlung: 'Zusammenstellen',
          },
        ];
      }
      case 'gz-gefahrenfunktion': {
        // Eigener Ab-Preis wie bei BKS: Bauform mit Not- und Gefahrenfunktion samt Aufpreis (R9).
        const ab = abPreisKatalog(katalog, { sonderfunktion: true });
        if (ab === null) return [];
        const formen = katalog.functions
          .filter((fn) => fn.id !== 'standard' && fn.active && !fn.priceUnconfirmed)
          .flatMap((fn) => fn.forms);
        const bauformen = katalog.forms
          .filter((f) => f.active && !f.priceUnconfirmed && formen.includes(f.id))
          .map((f) => f.label)
          .join(' oder ');
        return [
          {
            weg,
            titel: 'Gleichschließende Zylinder mit Gefahrenfunktion',
            href: GZ_KONFIGURATOR_PFAD,
            text: `${bauformen}, alle mit demselben Schlüssel. Die Funktion wählen Sie im Konfigurator.`,
            ab,
            bildId: kategorieBildId('gleichschliessende-zylinder'),
            handlung: 'Zusammenstellen',
          },
        ];
      }
      case 'schliessplan':
        // Der Preis entsteht erst im Plan; ohne bestellbare Bauform gäbe es nur eine Anfrage, also keine Karte.
        // Führt der Katalog Hersteller, macht der Planer aus jedem Plan ein Angebot (preisFuerPlan): keine Karte.
        if (gzAb === null || aktiveHersteller(katalog).length > 0) return [];
        return [
          {
            weg,
            titel: 'Schließplan selbst anlegen',
            href: SCHLIESSPLAN_PFAD,
            text: 'Schließt jeder Schlüssel jede Tür, geht der Plan mit Preis in den Warenkorb. Eine Anlage mit Ebenen wird eine Anfrage.',
            ab: null,
            bildId: 'K08',
            handlung: 'Plan anlegen',
          },
        ];
    }
  });
}

/** Daten des Abschnitts, einmal je Seite geladen. */
export interface Kaufdaten {
  /** Zeigt der Shop die Zylinder (sichtbare Konfigurator-Kategorie)? Sonst kein Abschnitt. */
  zeigen: boolean;
  bks: BksPz88Daten;
  katalog: Pick<CylinderCatalog, 'forms' | 'manufacturers' | 'extras' | 'functions'>;
  fotos: Bildstellenfotos | undefined;
}

/**
 * Kaufwege für das Menü (A-119, V-01): BKS PZ 88 und der Schließplan stehen dort nur, wenn ihre Kaufkarten
 * erscheinen würden, also bei sichtbarer Zylinder-Kategorie und unter den Regeln von `kaufkarten()`. Rein.
 */
export function menueKaufwege(daten: Pick<Kaufdaten, 'zeigen' | 'bks' | 'katalog'>): MenueKaufwege {
  if (!daten.zeigen) return { bks: false, schliessplan: false };
  return {
    bks: kaufkarten(['bks-einzel', 'bks-sperr'], daten).length > 0,
    schliessplan: kaufkarten(['schliessplan'], daten).length > 0,
  };
}

/**
 * Lädt die Kaufwege des Menüs für das Layout. Sind die Daten kurz nicht erreichbar, bleibt das Menü ohne
 * Kaufwege (`undefined`), statt die Seite zu brechen oder etwas Unbestellbares anzubieten.
 */
export async function ladeMenueKaufwege(): Promise<MenueKaufwege | undefined> {
  try {
    const [kategorien, bks, katalog] = await Promise.all([getShopKategorien(), getBksPz88(), getCollection('cylinderCatalog')]);
    return menueKaufwege({ zeigen: zeigtZylinderSysteme(kategorien.filter((k) => !k.eltern)), bks, katalog });
  } catch (error: unknown) {
    console.error('[kopf] Kaufwege des Menüs nicht geladen, Menü ohne Kaufwege', error);
    return undefined;
  }
}

export async function ladeKaufdaten(): Promise<Kaufdaten> {
  const [kategorien, bks, katalog, fotos] = await Promise.all([
    getShopKategorien(),
    getBksPz88(),
    getCollection('cylinderCatalog'),
    getBildstellen(),
  ]);
  return { zeigen: zeigtZylinderSysteme(kategorien.filter((k) => !k.eltern)), bks, katalog, fotos };
}

export interface ZylinderKaufAbschnittProps {
  /** Aus `ladeKaufdaten()`. */
  daten: Kaufdaten;
  wege: readonly Zylinderkaufweg[];
  /** Kennung der Überschrift (für `aria-labelledby`), eindeutig auf der Seite. */
  id: string;
  titel?: string;
  lead?: string;
  /** `abschnitt`: eigener Seitenabschnitt mit Rand der Shell; `block`: innerhalb einer Textspalte (Ratgeber, Tutorial). */
  als?: 'abschnitt' | 'block';
  tone?: SectionProps['tone'];
  /** Konfigurator-Karte mit dem Hinweis auf den wählbaren Aufbohr- und Ziehschutz (Einbruchschutz). */
  ziehschutz?: boolean;
  className?: string;
}

export function ZylinderKaufAbschnitt({
  daten,
  wege,
  id,
  titel = 'Direkt bestellen',
  lead,
  als = 'abschnitt',
  tone,
  ziehschutz,
  className,
}: ZylinderKaufAbschnittProps) {
  if (!daten.zeigen) return null;
  const karten = kaufkarten(wege, daten, { ziehschutz });
  if (karten.length === 0) return null;

  const bksFoto = fotoDerStelle(mitFoto({ stelle: 'bks-pz-88-produkt', motif: BKS_MOTIV, ratio: '4/3' }, daten.fotos));
  const titelId = `${id}-titel`;
  const raster = (
    <ul className={cn('grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-6', als === 'abschnitt' && karten.length > 2 && 'xl:grid-cols-3')}>
      {karten.map((k) => (
        <li key={k.weg}>
          <ProduktKarte
            titel={k.titel}
            href={k.href}
            text={k.text}
            bildId={k.bildId}
            foto={k.weg === 'bks-sperr' ? bksFoto : undefined}
            preis={k.ab === null ? undefined : `ab ${formatCents(k.ab)}`}
            preisHinweis={k.ab === null ? undefined : <div className="relative z-10"><PreisHinweis alle /></div>}
            handlung={
              <ButtonLink href={k.href} fullWidth prefetch={false}>
                {k.handlung}
              </ButtonLink>
            }
          />
        </li>
      ))}
    </ul>
  );

  if (als === 'block') {
    return (
      <section aria-labelledby={titelId} className={cn('mt-12', className)} data-kaufabschnitt="">
        <h2 id={titelId} className="text-title font-bold text-foreground">
          {titel}
        </h2>
        {lead && <p className="mt-2 text-body leading-relaxed text-foreground-muted">{lead}</p>}
        <div className="mt-6">{raster}</div>
      </section>
    );
  }

  return (
    <Section tight tone={tone} id={id} labelledBy={titelId} className={className}>
      <div data-kaufabschnitt="">
        <SectionHeading id={titelId} title={titel} lead={lead} />
        {raster}
      </div>
    </Section>
  );
}
