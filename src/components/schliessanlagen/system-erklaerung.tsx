import type { ImageSlot, InfoHint, LockSystemExplainer } from '@/lib/types';
import type { SchliessDetail, SchliessSystem } from '@/components/visual/interaktiv/schliessplan-interaktiv';
import { systemerklaerungen as standardtexte } from '@/lib/data/defaults/systemerklaerungen';
import {
  SCHLIESSSYSTEM_KENNUNGEN,
  mitTexten,
  type SchliesssystemKennung,
  type SchliesssystemText,
} from '@/lib/data/systemerklaerungen';
import { mitFoto, type Bildstellenfotos } from '@/components/ui/bildstelle';
import { InfoTip } from '@/components/ui/info-tip';
import { ImagePlaceholder } from '@/components/ui/image-placeholder';
import { GlyphHaken } from '@/components/visual/glyphen/haken';
import { Reveal } from '@/components/visual/motion/reveal';

/**
 * Ein Schließsystem in Kundensprache.
 *
 * Erweitert den Typ aus der Datenschicht um die Spalten der Vergleichstabelle. Die Texte pflegt der
 * Betrieb im Admin (Global „Erklärtexte Schließanlagen und Zutritt“, FA-INHALT-06); Kürzel und
 * Zeichnungen stehen hier im Code.
 */
export interface LockSystemEntry extends LockSystemExplainer {
  /** Wer welche Tür öffnet — Spalte der Vergleichstabelle. */
  opensWhat: string;
  /** Typische Einsatzfälle — Spalte der Vergleichstabelle. */
  typicalFor: string;
  /** Erweiterbarkeit — Spalte der Vergleichstabelle. */
  expandable: string;
  /** Erklärung hinter dem Info-Symbol. */
  info: InfoHint;
  /** Kurze Merkpunkte unter der Erklärung. */
  bullets: string[];
}

/** Feste Teile eines Systems: Kürzel und Zeichnungen hängen am Schließplan-Generator und am Konfigurator. */
interface SystemTeile {
  short: string;
  /**
   * Zeichnung der Erklärung. Auf der Seite steht nur die der erweiterbaren Anlage (`ErweiterbareAnlage`); die
   * vier Schließsysteme zeigt der interaktive Plan. Deshalb hat nur sie eine Bildstelle (FA-INHALT-04).
   */
  figure: ImageSlot;
  /** Zeichnung im Infokasten; Foto über das Global „Bildstellen“ (FA-INHALT-04). */
  infoFigure: ImageSlot;
}

/**
 * Die fünf Systeme aus dem Leitfaden, Reihenfolge nach `SCHLIESSSYSTEM_KENNUNGEN`. Die Langform steht
 * immer zuerst, die Abkürzung folgt in Klammern — Vorwissen wird nicht vorausgesetzt.
 */
const SYSTEM_TEILE: Record<SchliesssystemKennung, SystemTeile> = {
  gleichschliessung: {
    short: '',
    infoFigure: {
      stelle: 'schliessanlagen-info-gleichschliessung',
      motif: 'Schemazeichnung Gleichschließung: ein Schlüssel, Linien zu allen Türen',
      ratio: '4/3',
    },
    figure: {
      motif: 'Schemazeichnung Gleichschließung: ein Schlüsselsymbol, Pfeile zu vier gleichen Türen',
      ratio: '4/3',
      visual: { generator: 'schliessplan', params: { system: 'gleichschliessung', tueren: 3 } },
      note: 'Einfache technische Zeichnung, beschriftet, ohne Fotomaterial.',
    },
  },
  z: {
    short: 'Z',
    infoFigure: {
      stelle: 'schliessanlagen-info-z',
      motif: 'Schemazeichnung Zentralschlossanlage: drei Wohnungsschlüssel, alle öffnen die Haustür',
      ratio: '4/3',
    },
    figure: {
      motif: 'Schemazeichnung Zentralschlossanlage: Wohnungstüren getrennt, Haustür und Keller gemeinsam',
      ratio: '4/3',
      visual: { generator: 'schliessplan', params: { system: 'zentral', tueren: 4 } },
      note: 'Einfache technische Zeichnung, beschriftet, ohne Fotomaterial.',
    },
  },
  hs: {
    short: 'HS',
    infoFigure: {
      stelle: 'schliessanlagen-info-hs',
      motif: 'Schemazeichnung Hauptschlüsselanlage: Hauptschlüssel über drei Abteilungsschlüsseln',
      ratio: '4/3',
    },
    figure: {
      motif: 'Schemazeichnung Hauptschlüsselanlage: zwei Ebenen, Hauptschlüssel oben, Nutzerschlüssel unten',
      ratio: '4/3',
      visual: { generator: 'schliessplan', params: { system: 'haupt', tueren: 4 } },
      note: 'Einfache technische Zeichnung, beschriftet, ohne Fotomaterial.',
    },
  },
  ghs: {
    short: 'GHS',
    infoFigure: {
      stelle: 'schliessanlagen-info-ghs',
      motif: 'Schemazeichnung Generalhauptschlüsselanlage: drei Ebenen als Baumstruktur',
      ratio: '4/3',
    },
    figure: {
      motif: 'Schemazeichnung Generalhauptschlüsselanlage: Baumstruktur über zwei Gebäude',
      ratio: '4/3',
      visual: { generator: 'schliessplan', params: { system: 'generalhaupt', gruppen: 2, tueren: 4 } },
      note: 'Einfache technische Zeichnung, beschriftet, ohne Fotomaterial.',
    },
  },
  erweiterbar: {
    short: '',
    infoFigure: {
      stelle: 'schliessanlagen-info-erweiterbar',
      motif: 'Schemazeichnung erweiterbare Anlage: belegte und freie Plätze im Schließplan',
      ratio: '4/3',
    },
    figure: {
      stelle: 'schliessanlagen-erweiterbar',
      motif: 'Schemazeichnung erweiterbare Anlage: Schließplan-Raster mit belegten und freien Feldern',
      ratio: '4/3',
      visual: { generator: 'schliessplan', params: { system: 'generalhaupt', gruppen: 2, tueren: 6, reserve: 2 } },
      note: 'Einfache technische Zeichnung, beschriftet, ohne Fotomaterial.',
    },
  },
};

/**
 * Die Systeme mit den Texten aus der Datenschicht (`getSystemerklaerungen`) und den festen Teilen aus
 * dem Code. Fehlt ein Text, gilt der Standardtext. Mit `fotos` (Global „Bildstellen“, FA-INHALT-04) stehen
 * eigene Fotos statt der Zeichnungen; ohne Foto bleibt die Zeichnung.
 */
export function schliesssystemeMit(texte: readonly SchliesssystemText[], fotos?: Bildstellenfotos): LockSystemEntry[] {
  return mitTexten(SCHLIESSSYSTEM_KENNUNGEN, SYSTEM_TEILE, texte, standardtexte().schliesssysteme).map(
    ({ infoFigure, info, figure, ...eintrag }) => ({
      ...eintrag,
      figure: mitFoto(figure, fotos),
      info: { ...info, figure: mitFoto(infoFigure, fotos) },
    }),
  );
}

/** Die Systeme mit den Standardtexten (Startwert im Admin, Rückfall ohne Daten). */
export const LOCK_SYSTEMS: LockSystemEntry[] = schliesssystemeMit(standardtexte().schliesssysteme);

/** Systeme, die /schliessanlagen erklärt (REQ-41); die übrigen Texte bleiben im Admin gepflegt. */
export const GEZEIGTE_SYSTEME: readonly string[] = ['hs', 'ghs', 'erweiterbar'];

export function gezeigteSysteme(systeme: readonly LockSystemEntry[]): LockSystemEntry[] {
  return systeme.filter((entry) => GEZEIGTE_SYSTEME.includes(entry.id));
}

/** Vollständiger Name eines Systems, Abkürzung immer in Klammern dahinter. */
export function systemName(entry: LockSystemEntry): string {
  return entry.short ? `${entry.label} (${entry.short})` : entry.label;
}

/**
 * Die Schließsysteme als Reiter des interaktiven Plans (B-14): Beschreibung, Merkpunkte,
 * Eignung und Info-Symbol kommen aus den Systemeinträgen (`schliesssystemeMit`). Die Erweiterbare
 * Anlage hat keinen Reiter, sie ist eine Planungsentscheidung (siehe `ErweiterbareAnlage`).
 */
const REITER: [SchliessSystem, string][] = [
  ['gleichschliessung', 'gleichschliessung'],
  ['zentral', 'z'],
  ['haupt', 'hs'],
  ['generalhaupt', 'ghs'],
];

export function systemReiter(systeme: readonly LockSystemEntry[]): Partial<Record<SchliessSystem, SchliessDetail>> {
  const reiter: Partial<Record<SchliessSystem, SchliessDetail>> = {};
  for (const [system, id] of REITER) {
    const entry = systeme.find((e) => e.id === id);
    if (!entry) continue;
    reiter[system] = {
      name: systemName(entry),
      reiterName: entry.label,
      beschreibung: entry.explanation,
      haken: entry.bullets,
      geeignetFuer: entry.suitableFor,
      infoTip: <InfoTip hint={entry.info} />,
    };
  }
  return reiter;
}

/** Die erweiterbare Anlage: keine Schließart, sondern eine Entscheidung bei der Planung – ein Blatt mit Reserve. */
export function ErweiterbareAnlage({ systeme }: { systeme: readonly LockSystemEntry[] }) {
  const entry = systeme.find((e) => e.id === 'erweiterbar');
  if (!entry) return null;
  return (
    <Reveal>
      <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-gutter">
        {/* Ohne Kartenrahmen auf getönter Fläche; unter 640 px bis an den Rand (Hülle `shell`, px-rand). */}
        <div className="-mx-rand overflow-hidden bg-surface-muted sm:mx-0 sm:rounded-karte lg:col-span-5">
          <ImagePlaceholder slot={entry.figure} className="sm:aspect-3/2" frei />
        </div>

        {/* Gepflegte Texte (FA-INHALT-06): Die Spalte darf schrumpfen, lange Wörter brechen um (A-068). */}
        <div className="min-w-0 [overflow-wrap:anywhere] lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <h3 className="min-w-0 text-title-sm font-bold text-foreground">{systemName(entry)}</h3>
            <InfoTip hint={entry.info} />
          </div>

          <p className="mt-3 max-w-measure text-body leading-relaxed text-foreground-muted">{entry.explanation}</p>

          <ul className="mt-5 grid max-w-measure gap-2.5">
            {entry.bullets.map((bullet, index) => (
              <li key={`${index}-${bullet}`} className="flex gap-2.5 text-small leading-relaxed text-foreground-muted">
                <GlyphHaken size={16} className="mt-0.5 shrink-0 text-accent" />
                <span className="min-w-0">{bullet}</span>
              </li>
            ))}
          </ul>

          <div className="mt-6 max-w-measure border-t border-border pt-4">
            <p className="text-caption font-semibold text-foreground-muted">Geeignet für</p>
            <p className="mt-1.5 text-small leading-relaxed text-foreground">{entry.suitableFor}</p>
          </div>
        </div>
      </div>
    </Reveal>
  );
}

/** Name eines Systems: die Langform zuerst, die Abkürzung folgt in Mono in Klammern. */
function SystemName({ entry }: { entry: LockSystemEntry }) {
  return (
    <>
      {entry.label}
      {entry.short && (
        <>
          {' '}
          <span>({entry.short})</span>
        </>
      )}
    </>
  );
}

/** Das Urteil „Ja“ oder „Begrenzt“ steht als erstes Wort in Textfarbe, der Rest der Angabe bleibt gedämpft. */
function ErweiterbarUrteil({ text }: { text: string }) {
  const treffer = /^(Ja|Begrenzt)([\s\S]*)$/.exec(text);
  if (!treffer) return text;
  return (
    <>
      <span className="font-medium text-foreground">{treffer[1]}</span>
      {treffer[2]}
    </>
  );
}

/**
 * Vergleich der gezeigten Systeme: ab md Tabelle, darunter eine Leiste mit Anschnitt, je System eine Karte.
 * Gepflegte Texte brechen um; eine Karte wird bei einem sehr langen Wort breiter, bleibt aber in der Leiste.
 */
export function SystemVergleich({ systeme }: { systeme: readonly LockSystemEntry[] }) {
  return (
    <div>
      <div
        role="region"
        aria-label="Die Systeme im Vergleich"
        tabIndex={0}
        className="-mx-rand flex gap-kachel overflow-x-auto overscroll-x-contain px-rand pb-2 pt-1 scroll-px-rand focus-visible:ring-inset md:hidden"
      >
        {systeme.map((entry) => (
          <div key={entry.id} className="shrink-0 basis-3/4 snap-start rounded-karte border border-border bg-surface p-5">
            <p className="text-title-sm font-semibold text-foreground">
              <SystemName entry={entry} />
            </p>
            <dl className="mt-3 divide-y divide-border">
              <div className="py-3 first:pt-0">
                <dt className="text-caption font-semibold text-foreground-muted">
                  Wer öffnet was
                </dt>
                <dd className="mt-1 text-small leading-relaxed text-foreground-muted">{entry.opensWhat}</dd>
              </div>
              <div className="py-3">
                <dt className="text-caption font-semibold text-foreground-muted">
                  Typisch für
                </dt>
                <dd className="mt-1 text-small leading-relaxed text-foreground-muted">{entry.typicalFor}</dd>
              </div>
              <div className="py-3 last:pb-0">
                <dt className="text-caption font-semibold text-foreground-muted">
                  Erweiterbar
                </dt>
                <dd className="mt-1 text-small leading-relaxed text-foreground-muted">
                  <ErweiterbarUrteil text={entry.expandable} />
                </dd>
              </div>
            </dl>
          </div>
        ))}
      </div>

      <table className="hidden w-full border-collapse text-left md:table">
        <caption className="sr-only">
          Hauptschlüsselanlage, Generalhauptschlüsselanlage und erweiterbare Anlage im Vergleich: wer
          welche Tür öffnet, typische Einsatzfälle und Erweiterbarkeit.
        </caption>
        <thead>
          <tr className="border-b border-border-strong">
            <th scope="col" className="px-4 py-3 text-small font-bold text-foreground">
              System
            </th>
            <th scope="col" className="px-4 py-3 text-small font-bold text-foreground">
              Wer öffnet was
            </th>
            <th scope="col" className="px-4 py-3 text-small font-bold text-foreground">
              Typisch für
            </th>
            <th scope="col" className="px-4 py-3 text-small font-bold text-foreground">
              Erweiterbar
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {systeme.map((entry) => (
            <tr key={entry.id} className="align-top">
              <th scope="row" className="px-4 py-3 text-small font-bold text-foreground">
                <SystemName entry={entry} />
              </th>
              <td className="px-4 py-3 text-small leading-relaxed text-foreground-muted">
                {entry.opensWhat}
              </td>
              <td className="px-4 py-3 text-small leading-relaxed text-foreground-muted">
                {entry.typicalFor}
              </td>
              <td className="px-4 py-3 text-small leading-relaxed text-foreground-muted">
                <ErweiterbarUrteil text={entry.expandable} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
