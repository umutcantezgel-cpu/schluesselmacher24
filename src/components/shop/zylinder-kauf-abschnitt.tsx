import { Section, SectionHeading, type SectionProps } from '@/components/layout/section';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { ProduktKarte } from '@/components/shop/produkt-karte';
import { ButtonLink } from '@/components/ui/button';
import { fotoDerStelle, mitFoto, type Bildstellenfotos } from '@/components/ui/bildstelle';
import { HINWEIS_ZYLINDER, abPreisJeSystem, abPreisKatalog, zeigtZylinderSysteme } from '@/app/(site)/shop/kategorie-weg';
import { MAGTEC_POSITION } from '@/lib/abus-magtec/kern';
import { PZ88_POSITION } from '@/lib/bks-pz88/kern';
import { aktiveHersteller } from '@/lib/cylinder-rules';
import { getAbusMagtec, getBildstellen, getBksPz88, getCollection, getShopKategorien } from '@/lib/data';
import { cn } from '@/lib/cn';
import { formatCents } from '@/lib/format';
import { SCHLIESSPLAN_HREF, type MenueKaufwege } from '@/lib/navigation';
import { SYSTEM_BILD, kategorieBildId } from '@/lib/shop/kategorie-bild';
import { PREISE_IN_ABSTIMMUNG, preiseBestaetigt } from '@/lib/zylindersystem/kern';
import type { CylinderCatalog } from '@/lib/types';
import type { AbusMagtecDaten } from '@/lib/abus-magtec/typen';
import type { BksPz88Daten } from '@/lib/bks-pz88/typen';

/*
 * Kaufabschnitt für Zylinder (Plan „Direkt kaufen“ 12/2026): die Wege, die heute wirklich in den Warenkorb
 * führen, als Karten mit Ab-Preis direkt auf den Seiten, zu denen sie fachlich gehören. Eine Quelle für alle
 * Seiten, damit Preise und Wortlaut nicht auseinanderlaufen (G9, R9).
 *
 * - Nur bestellbare Wege: BKS PZ 88 nur mit freigegebenen Preisen, der Konfigurator nur mit bestätigtem Grundpreis
 *   einer aktiven Bauform.
 * - ABUS Magtec.1500 (A-120): Solange `preiseBestaetigt` in den Daten falsch ist, steht seine Karte ohne Betrag mit
 *   dem Satz „Preise in Abstimmung, Bestellung bald möglich.“ getrennt unter „Bald bestellbar“ und führt in den
 *   Konfigurator, der dann in der kostenlosen Anfrage endet (kein Warenkorb). Stellt die Inhaberin den Schalter um,
 *   wird sie ohne Codeänderung eine Kaufkarte mit Ab-Preis aus den Regeln. Ein Abschnitt nur aus solchen Karten
 *   entfällt: Er stünde sonst unter „Direkt bestellen“ ohne einen bestellbaren Weg (R4).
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
  | 'schliessplan'
  | 'magtec-einzel'
  | 'magtec-gleich';

/**
 * Alle Zylinderwege der Liste „Schließtechnik und Zubehör“ (`/artikel`, A-120): Zylinder gehören zu Schließtechnik;
 * was nicht bestellbar ist, blendet `kaufkarten()` aus oder stellt es unter „Bald bestellbar“. Auch der Shop richtet
 * den Weg dieser Kategorie danach (`kategorieWeg`).
 */
export const ARTIKEL_KAUFWEGE: readonly Zylinderkaufweg[] = [
  'bks-einzel',
  'bks-sperr',
  'bks-gefahrenfunktion',
  'gz',
  'gz-gefahrenfunktion',
  'schliessplan',
  'magtec-einzel',
  'magtec-gleich',
];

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
  /** Ab-Preis in Cent; ohne Betrag (Schließplan, ABUS Magtec ohne Freigabe) steht keiner da. */
  ab: number | null;
  /** Führt der Weg heute mit Preis in den Warenkorb (oder in den Plan, der es tut)? Falsch nur ohne freigegebene Preise. */
  bestellbar: boolean;
  /** Satz in der Kaufzone statt eines Betrags: solange der Weg nicht bestellbar ist oder (Schließplan) keinen Betrag hat. */
  hinweis?: string;
  bildId?: string;
  handlung: string;
}

/** Daten der Karten. ABUS Magtec nur, wenn die Seite es lädt (`ladeKaufdaten({ magtec: true })`); sonst keine Karte. */
export interface KaufkartenDaten {
  bks: BksPz88Daten;
  katalog: Pick<CylinderCatalog, 'forms' | 'manufacturers' | 'extras' | 'functions'>;
  magtec?: AbusMagtecDaten;
}

/**
 * Karten der gewünschten Wege, in der übergebenen Reihenfolge; Wege ohne bestellbaren Preis fallen weg, außer ABUS
 * Magtec ohne Freigabe (Karte mit `bestellbar: false`, ohne Betrag). Rein und ohne Abruf, damit die Regeln testbar sind.
 */
export function kaufkarten(
  wege: readonly Zylinderkaufweg[],
  daten: KaufkartenDaten,
  optionen: { ziehschutz?: boolean } = {},
): Kaufkarte[] {
  const { bks, katalog, magtec } = daten;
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
        return [{ weg, titel: PZ88_POSITION.einzel.label, href: PZ88_POSITION.einzel.konfigurator, text: PZ88_POSITION.einzel.kurz, ab, bestellbar: true, bildId: 'K21', handlung: 'Zusammenstellen' }];
      }
      case 'bks-sperr': {
        const ab = abPreisJeSystem(bks);
        if (!bksFrei || ab === null) return [];
        return [{ weg, titel: PZ88_POSITION.sperr.label, href: PZ88_POSITION.sperr.konfigurator, text: PZ88_POSITION.sperr.kurz, ab, bestellbar: true, bildId: 'K19', handlung: 'Zusammenstellen' }];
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
            bestellbar: true,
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
            bestellbar: true,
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
            bestellbar: true,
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
            text: 'Schließt jeder Schlüssel jede Tür, geht der Plan mit Preis in den Warenkorb.',
            ab: null,
            bestellbar: true,
            // Die Anfrage-Bedingung steht sichtbar in der Kaufzone statt im Fließtext (A-164, Kaufweg SS-04).
            hinweis: 'Eine Anlage mit Ebenen wird eine Anfrage.',
            bildId: 'K08',
            handlung: 'Plan anlegen',
          },
        ];
      case 'magtec-einzel':
      case 'magtec-gleich': {
        if (!magtec) return [];
        const position = weg === 'magtec-einzel' ? MAGTEC_POSITION.einzel : MAGTEC_POSITION.sperr;
        const karte = {
          weg,
          titel: position.label,
          href: position.konfigurator,
          text: position.kurz,
          bildId: weg === 'magtec-einzel' ? SYSTEM_BILD['abus-magtec'] : 'K19',
        };
        // Ohne Freigabe der Inhaberin kein Betrag und kein Warenkorb: Der Konfigurator endet in der kostenlosen
        // Anfrage (G9, MA-68(4)). Den Schalter stellt nur die Inhaberin um.
        if (!preiseBestaetigt(magtec)) {
          return [{ ...karte, ab: null, bestellbar: false, hinweis: `${PREISE_IN_ABSTIMMUNG}.`, handlung: 'Zusammenstellen und anfragen' }];
        }
        const ab = abPreisJeSystem(magtec);
        if (ab === null) return [];
        return [{ ...karte, ab, bestellbar: true, handlung: 'Zusammenstellen' }];
      }
    }
  });
}

/**
 * Steht ein Kaufabschnitt mit diesen Wegen? Nur mit sichtbarer Zylinder-Kategorie und mindestens einer bestellbaren
 * Karte; Karten „Bald bestellbar“ allein tragen keinen Abschnitt (A-120). Dieselbe Regel wie `ZylinderKaufAbschnitt`.
 */
export function zeigtKaufabschnitt(
  wege: readonly Zylinderkaufweg[],
  daten: KaufkartenDaten & { zeigen: boolean },
  optionen: { ziehschutz?: boolean } = {},
): boolean {
  return daten.zeigen && kaufkarten(wege, daten, optionen).some((k) => k.bestellbar);
}

/** Daten des Abschnitts, einmal je Seite geladen. */
export interface Kaufdaten {
  /** Zeigt der Shop die Zylinder (sichtbare Konfigurator-Kategorie)? Sonst kein Abschnitt. */
  zeigen: boolean;
  bks: BksPz88Daten;
  katalog: Pick<CylinderCatalog, 'forms' | 'manufacturers' | 'extras' | 'functions'>;
  /** Nur mit `ladeKaufdaten({ magtec: true })`; fehlt es, gibt es keine ABUS-Karte. */
  magtec?: AbusMagtecDaten;
  fotos: Bildstellenfotos | undefined;
}

/**
 * Kaufwege für das Menü (A-119, V-01): BKS PZ 88 und der Schließplan stehen dort nur, wenn ihre Kaufkarten
 * erscheinen würden, also bei sichtbarer Zylinder-Kategorie und unter den Regeln von `kaufkarten()`. Rein.
 */
export function menueKaufwege(daten: Pick<Kaufdaten, 'zeigen' | 'bks' | 'katalog' | 'magtec'>): MenueKaufwege {
  if (!daten.zeigen) return { bks: false, schliessplan: false, magtec: false };
  return {
    bks: kaufkarten(['bks-einzel', 'bks-sperr'], daten).length > 0,
    schliessplan: kaufkarten(['schliessplan'], daten).length > 0,
    // A-121: ABUS Magtec.1500 nur bestellbar, nie als Karte „Bald bestellbar“ im Menü.
    magtec: kaufkarten(['magtec-einzel', 'magtec-gleich'], daten).some((karte) => karte.bestellbar),
  };
}

/**
 * Lädt die Kaufwege des Menüs für das Layout. Sind die Daten kurz nicht erreichbar, bleibt das Menü ohne
 * Kaufwege (`undefined`), statt die Seite zu brechen oder etwas Unbestellbares anzubieten.
 */
export async function ladeMenueKaufwege(): Promise<MenueKaufwege | undefined> {
  try {
    const [kategorien, bks, katalog, magtec] = await Promise.all([
      getShopKategorien(),
      getBksPz88(),
      getCollection('cylinderCatalog'),
      ladeMagtec(),
    ]);
    return menueKaufwege({ zeigen: zeigtZylinderSysteme(kategorien.filter((k) => !k.eltern)), bks, katalog, magtec });
  } catch (error: unknown) {
    console.error('[kopf] Kaufwege des Menüs nicht geladen, Menü ohne Kaufwege', error);
    return undefined;
  }
}

/**
 * ABUS Magtec für die Karten. Sind die Daten nicht lesbar, fehlt nur seine Karte; die bestellbaren Wege bleiben
 * (lieber eine Karte weniger als eine gebrochene Seite).
 */
async function ladeMagtec(): Promise<AbusMagtecDaten | undefined> {
  try {
    return await getAbusMagtec();
  } catch (error: unknown) {
    console.error('[kauf] ABUS Magtec nicht geladen, Karte entfällt', error);
    return undefined;
  }
}

/** Lädt die Daten des Kaufabschnitts; mit `magtec` auch ABUS Magtec.1500 (A-120). */
export async function ladeKaufdaten(optionen: { magtec?: boolean } = {}): Promise<Kaufdaten> {
  const [kategorien, bks, katalog, fotos, magtec] = await Promise.all([
    getShopKategorien(),
    getBksPz88(),
    getCollection('cylinderCatalog'),
    getBildstellen(),
    optionen.magtec ? ladeMagtec() : undefined,
  ]);
  return { zeigen: zeigtZylinderSysteme(kategorien.filter((k) => !k.eltern)), bks, katalog, fotos, ...(magtec ? { magtec } : {}) };
}

/** Zylinderkarten einer Artikel-Kategorie: Wege, Satz über dem Abschnitt und Satz der Kategorie ohne Artikel. */
export interface KategorieKaufwege {
  wege: readonly Zylinderkaufweg[];
  lead: string;
  ziehschutz?: boolean;
  /** Satz über einer Kategorie ohne Artikel, solange die Karten stehen (`hinweisOhneArtikel`). */
  hinweis: string;
  /** Titel des Anfragekastens ohne Artikel, solange die Karten stehen: nicht „keine Artikel“, sondern „Weiteres fragen“. */
  leerTitel: string;
}

/**
 * Kategorien mit passenden, sofort bestellbaren Zylindern (A-120), gebunden an die Kennung der Kategorie, nie an ihre
 * Stelle in der Reihenfolge. Je Kategorie nur, was passt (R4):
 * - Schließtechnik und Zubehör: alle Zylinderwege.
 * - Sicherheitsbeschläge: der Konfigurator mit wählbarem Aufbohr- und Ziehschutz. BKS PZ 88 und ABUS Magtec nicht:
 *   Ihre Daten nennen keinen Schutz gegen Ziehen oder Aufbohren.
 * - Panikschlösser, Türgarnituren und Zutritt: nichts. Panikschlösser brauchen einen Freilauf, den kein bestellbarer
 *   Zylinder hat (bei ABUS Magtec nur als Anfrage); eine Garnitur ist kein Zylinder; Zutritt ist elektronisch und
 *   bleibt vom mechanischen Magtec getrennt (Briefing, A-119 V-13). Wird eine dieser Kategorien die erste
 *   Artikel-Kategorie, zeigt auch `/artikel` keine Zylinder.
 */
export const KAUFWEGE_JE_KATEGORIE: Readonly<Partial<Record<string, KategorieKaufwege>>> = {
  'schliesstechnik-und-zubehoer': {
    wege: ARTIKEL_KAUFWEGE,
    lead: 'Zylinder nach Maß: Bauform und Maße wählen, dann in den Warenkorb.',
    hinweis: HINWEIS_ZYLINDER,
    leerTitel: 'Weiteres Zubehör fragen Sie bei uns an.',
  },
  sicherheitsbeschlaege: {
    wege: ['gz'],
    lead: 'Den passenden Zylinder zum Beschlag stellen Sie im Konfigurator zusammen.',
    ziehschutz: true,
    hinweis: 'Sicherheitsbeschläge fragen Sie bei uns an. Den passenden Zylinder bestellen Sie direkt.',
    leerTitel: 'Beschläge fragen Sie bei uns an.',
  },
};

/** Zeigt die Liste dieser Kategorie sofort bestellbare Zylinder? Rein; dieselbe Regel für Liste, `/shop` und Menü. */
export function zeigtKategorieKauf(kategorieId: string | undefined, daten: KaufkartenDaten & { zeigen: boolean }): boolean {
  const kauf = kategorieId ? KAUFWEGE_JE_KATEGORIE[kategorieId] : undefined;
  return Boolean(kauf && zeigtKaufabschnitt(kauf.wege, daten, { ziehschutz: kauf.ziehschutz }));
}

export interface KategorieKauf {
  kauf: KategorieKaufwege;
  daten: Kaufdaten;
  /** Steht ein Kaufabschnitt mit mindestens einer bestellbaren Karte (`zeigtKaufabschnitt`)? */
  zeigt: boolean;
}

/**
 * Lädt die Zylinderkarten einer Artikel-Kategorie. Ohne Zuordnung `null`; ein Ladefehler kostet nur die Karten, nie
 * die Liste mit echten Artikeln (A-120): lieber ohne Zylinder als eine gebrochene Artikelseite.
 */
export async function ladeKategorieKauf(kategorieId: string | undefined): Promise<KategorieKauf | null> {
  const kauf = kategorieId ? KAUFWEGE_JE_KATEGORIE[kategorieId] : undefined;
  if (!kauf) return null;
  try {
    const daten = await ladeKaufdaten({ magtec: kauf.wege.some((w) => w.startsWith('magtec-')) });
    return { kauf, daten, zeigt: zeigtKaufabschnitt(kauf.wege, daten, { ziehschutz: kauf.ziehschutz }) };
  } catch (error: unknown) {
    console.error('[kauf] Zylinderkarten der Kategorie nicht geladen, Abschnitt entfällt', error);
    return null;
  }
}

export interface ZylinderKaufAbschnittProps {
  /** Aus `ladeKaufdaten()`. */
  daten: Kaufdaten;
  wege: readonly Zylinderkaufweg[];
  /** Sprungziel des Abschnitts (`#id`) und Stamm der Kennung der Überschrift (`aria-labelledby`), eindeutig auf der Seite. */
  id: string;
  titel?: string;
  lead?: string;
  /** `abschnitt`: eigener Seitenabschnitt mit Rand der Shell; `block`: innerhalb einer Textspalte (Ratgeber, Tutorial). */
  als?: 'abschnitt' | 'block';
  tone?: SectionProps['tone'];
  /** Inhaltsbreite des Abschnitts (nur `abschnitt`), z. B. `shop` auf den Artikellisten. */
  breite?: SectionProps['breite'];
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
  breite,
  ziehschutz,
  className,
}: ZylinderKaufAbschnittProps) {
  if (!daten.zeigen) return null;
  const karten = kaufkarten(wege, daten, { ziehschutz });
  const bestellbar = karten.filter((k) => k.bestellbar);
  // Ohne bestellbaren Weg kein Abschnitt „Direkt bestellen“, auch wenn ABUS Magtec „bald“ käme (R4).
  if (bestellbar.length === 0) return null;
  const bald = karten.filter((k) => !k.bestellbar);

  const bksFoto = fotoDerStelle(mitFoto({ stelle: 'bks-pz-88-produkt', motif: BKS_MOTIV, ratio: '4/3' }, daten.fotos));
  const titelId = `${id}-titel`;
  const raster = (liste: Kaufkarte[]) => (
    <ul className={cn('grid grid-cols-1 gap-kachel md:grid-cols-2 md:gap-6', als === 'abschnitt' && liste.length > 2 && 'xl:grid-cols-3')}>
      {liste.map((k) => (
        <li key={k.weg}>
          <ProduktKarte
            titel={k.titel}
            href={k.href}
            text={k.text}
            bildId={k.bildId}
            foto={k.weg === 'bks-sperr' ? bksFoto : undefined}
            preis={k.ab === null ? undefined : `ab ${formatCents(k.ab)}`}
            preisHinweis={k.ab === null ? undefined : <div className="relative z-10"><PreisHinweis alle /></div>}
            preisErsatz={k.hinweis}
            handlung={
              <ButtonLink href={k.href} fullWidth prefetch={false} variant={k.bestellbar ? 'primary' : 'outline'}>
                {k.handlung}
              </ButtonLink>
            }
          />
        </li>
      ))}
    </ul>
  );
  // Nicht bestellbare Karten getrennt und benannt, damit nichts davon bestellbar aussieht (A-120). Bewusst kein
  // eigenes `section`: Der Abschnitt bleibt ein Landmark.
  const baldBlock =
    bald.length > 0 ? (
      <div className="mt-10" data-bald-bestellbar="">
        <h3 id={`${id}-bald`} className="text-title-sm font-semibold text-foreground">
          Bald bestellbar
        </h3>
        <div className="mt-4">{raster(bald)}</div>
      </div>
    ) : null;

  if (als === 'block') {
    return (
      <section id={id} aria-labelledby={titelId} className={cn('mt-12', className)} data-kaufabschnitt="">
        <h2 id={titelId} className="text-title font-bold text-foreground">
          {titel}
        </h2>
        {lead && <p className="mt-2 text-body leading-relaxed text-foreground-muted">{lead}</p>}
        <div className="mt-6">{raster(bestellbar)}</div>
        {baldBlock}
      </section>
    );
  }

  return (
    <Section tight tone={tone} breite={breite} id={id} labelledBy={titelId} className={className}>
      <div data-kaufabschnitt="">
        <SectionHeading id={titelId} title={titel} lead={lead} />
        {raster(bestellbar)}
        {baldBlock}
      </div>
    </Section>
  );
}
