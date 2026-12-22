import type { ReactNode } from 'react';

import type { CodeLine, Verfuegbarkeit as VerfuegbarkeitWert } from '@/lib/types';
import { codelinienKennung, codelinienTitel, gepflegt, verfuegbarkeitVon, VERFUEGBARKEIT_LABEL } from '@/lib/codelinie';
import { staffelZeile, staffelStufen } from '@/lib/codelinie-texte';
import { formatCents } from '@/lib/format';
import { cn } from '@/lib/cn';
import { BildAnsicht } from '@/components/ui/bild-ansicht';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { GlyphSchluessel } from '@/components/visual/glyphen/schluessel';
import { GlyphUhr } from '@/components/visual/glyphen/uhr';
import { GlyphVerbot } from '@/components/visual/glyphen/verbot';

/** Hat der Name eine Serienkennung („… Serie MS-01“)? Sonst steht der Titel allein. */
function mitKennung(line: Pick<CodeLine, 'name'>): boolean {
  return /Serie\s+[A-Za-z0-9-]+\s*$/.test(line.name);
}

/** Titel und Codeformat einer Zeile (Mitte): Serienkennung, Codebereich und ein Zusatz wie der Trefferhinweis. */
function TitelUndCode({ line, zusatz, klasse }: { line: CodeLine; zusatz?: ReactNode; klasse: string }) {
  const codebereich = gepflegt(line.codeRange);
  return (
    <span className={klasse}>
      <span className="block text-balance text-body font-semibold leading-snug text-foreground transition-colors duration-quick ease-standard [overflow-wrap:anywhere] hyphens-auto group-hover:text-accent">
        {mitKennung(line) && (
          <span className="mr-2 whitespace-nowrap text-small font-semibold tabular-nums text-foreground-muted">{codelinienKennung(line)}</span>
        )}
        {codelinienTitel(line)}
      </span>
      <span className="mt-1 block font-mono text-small text-foreground-muted [overflow-wrap:anywhere] hyphens-auto">
        {line.codeFormatLabel}
        {codebereich && <span> · Codebereich {codebereich}</span>}
        {zusatz}
      </span>
    </span>
  );
}

/**
 * Inhalt einer Zeile der Codelinien-Listen (Produkt-, Hersteller- und Kategorieseite):
 * Produktbild oder Fach-Icon (kein Platzhalterbild), Titel,
 * Codeformat und Codebereich, rechts Preis und Lieferzeit. Ist die Linie nicht
 * lieferbar, steht dort die Verfügbarkeit statt eines Preises zum Bestellen.
 * Ohne Hooks: läuft auf dem Server wie im Browser.
 */
export function LinienZeileInhalt({
  line,
  zusatz,
  staffelZeigen = true,
}: {
  line: CodeLine;
  /** Etwa „Code hat die richtige Form“ hinter dem Aufbau des Codes. */
  zusatz?: ReactNode;
  /** Staffelpreis-Hinweis in der Zeile (entfällt, wenn die Gruppe ihn schon nennt). */
  staffelZeigen?: boolean;
}) {
  const verfuegbarkeit = verfuegbarkeitVon(line);
  const lieferbar = verfuegbarkeit === 'lieferbar';
  // Wie auf der Produktseite (L-20): nur eine Stufe, die gilt und wirklich günstiger ist.
  const staffel = staffelStufen(line)[0];
  const lieferzeit = lieferbar ? gepflegt(line.deliveryTime) : undefined;
  return (
    <>
      {/* Nur ein echtes Produktfoto, sonst die ruhige Fläche (Dokument 10, Abschnitt 0, Punkt 4). */}
      <span aria-hidden className="w-12 shrink-0 self-start sm:w-14">
        <BildAnsicht
          foto={line.productImage.bild?.url ? { ...line.productImage.bild, alt: '' } : undefined}
          ratio="1/1"
          einpassen="contain"
          radius="bild"
          className="bg-surface"
          sizes="56px"
        />
      </span>
      <TitelUndCode line={line} zusatz={zusatz} klasse="min-w-0 flex-1" />
      <span className="shrink-0 text-right">
        {lieferbar ? (
          <>
            <span className="block whitespace-nowrap text-body font-bold tabular-nums text-foreground">
              {formatCents(line.priceCents)}
            </span>
            {staffelZeigen && staffel && (
              <span className="block whitespace-nowrap text-caption text-foreground-muted">
                Staffelpreis ab {staffel.minQty}{'\u00a0'}Stück
              </span>
            )}
            {lieferzeit && <span className="block text-caption text-foreground-muted">Lieferzeit {lieferzeit}</span>}
          </>
        ) : (
          <span className="block text-small font-semibold text-foreground-muted">{VERFUEGBARKEIT_LABEL[verfuegbarkeit]}</span>
        )}
      </span>
      <GlyphPfeilRechts
        size={16}
        className="shrink-0 self-center text-foreground-muted transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1 group-hover:text-accent group-focus-visible:text-accent"
      />
    </>
  );
}

/** Klassen der Zeile selbst (der Link): ein Flex-Band mit Haarlinie darunter im Eltern-`li`. */
export const LINIEN_ZEILE_KLASSE =
  'group flex min-h-touch-lg items-center gap-3 py-4 transition-colors duration-quick ease-standard md:gap-6';

/**
 * Klassen der Kaufzeile (A-110, Codelinien-Liste): ein Raster aus Bild, Titel und Kaufspalte.
 * Am Telefon steht die Kaufspalte unter dem Titel, ab md rechts in einer festen Spalte.
 * Mindestens 72 px hoch; die Haarlinie kommt vom Eltern-`li`.
 */
export const LINIEN_ZEILE_KAUF_KLASSE =
  'group grid min-h-[4.5rem] grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 py-4 transition-colors duration-quick ease-standard md:grid-cols-[auto_minmax(0,1fr)_11rem] md:gap-x-6';

/**
 * Zustände ohne Preis in der Kaufspalte (A-110): Glyphe, Farbe und Wort wie der Baustein „Verfuegbarkeit“.
 * Der Baustein selbst setzt `role="status"`; in einer Liste mit vielen Zeilen würde das je Zeile eine eigene
 * Live-Region ergeben. Darum steht hier dieselbe Darstellung ohne Rolle. Die Trefferzeile darüber ist die einzige Ansage.
 */
const KAUF_VERFUEGBARKEIT: Record<Exclude<VerfuegbarkeitWert, 'lieferbar'>, { farbe: string; icon: typeof GlyphUhr }> = {
  'auf-anfrage': { farbe: 'text-info', icon: GlyphUhr },
  'nicht-lieferbar': { farbe: 'text-foreground-muted', icon: GlyphVerbot },
};

function KaufVerfuegbarkeit({ wert }: { wert: Exclude<VerfuegbarkeitWert, 'lieferbar'> }) {
  const { farbe, icon: Icon } = KAUF_VERFUEGBARKEIT[wert];
  return (
    <span className={cn('flex items-center gap-2 text-small font-medium', farbe)}>
      <Icon size={16} className="shrink-0" />
      <span>{VERFUEGBARKEIT_LABEL[wert]}</span>
    </span>
  );
}

/**
 * Inhalt der Kaufzeile in der Codelinien-Liste (A-110, E1-04): Bild 56 px am Telefon, 64 px ab
 * 640 px; Titel und Codeformat; rechts Preis „je Stück“ (fett, tabellarische Ziffern), die eine
 * gültige Staffel mit Betrag und, wenn gepflegt, die Lieferzeit. Darunter der sichtbare Weg „Code
 * eingeben“ mit Pfeil. Nicht lieferbare Linien zeigen statt des Preises die Verfügbarkeit mit Glyphe
 * und Wort, dazu „Details ansehen“. Die ganze Zeile ist der eine Link; Bedienelemente stehen darin nicht.
 */
export function LinienKaufInhalt({ line, zusatz }: { line: CodeLine; zusatz?: ReactNode }) {
  const verfuegbarkeit = verfuegbarkeitVon(line);
  const lieferbar = verfuegbarkeit === 'lieferbar';
  const staffel = staffelStufen(line)[0];
  const lieferzeit = lieferbar ? gepflegt(line.deliveryTime) : undefined;
  const foto = line.productImage.bild?.url ? { ...line.productImage.bild, alt: '' } : undefined;
  return (
    <>
      {/* Nur ein echtes Produktfoto, sonst die ruhige Fläche mit dem Fach-Glyphen Schlüssel. */}
      <span aria-hidden className="row-span-2 w-14 shrink-0 self-start sm:w-16 md:row-span-1">
        {foto ? (
          <BildAnsicht
            foto={foto}
            ratio="1/1"
            einpassen="contain"
            radius="bild"
            className="bg-surface"
            sizes="(min-width: 640px) 64px, 56px"
          />
        ) : (
          <span className="flex aspect-square w-full items-center justify-center rounded-bild bg-surface-muted text-foreground-subtle">
            <GlyphSchluessel size={26} />
          </span>
        )}
      </span>
      <TitelUndCode line={line} zusatz={zusatz} klasse="min-w-0" />
      {/* Ein div statt eines span: darin stehen Blockelemente und die Verfügbarkeit (gültiges HTML, A-110). */}
      <div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1 md:flex-col md:items-end md:justify-center md:text-right">
        {lieferbar ? (
          <>
            <span className="block">
              <span className="whitespace-nowrap text-lead font-bold tabular-nums text-foreground">{formatCents(line.priceCents)}</span>{' '}
              <span className="text-caption text-foreground-muted">je Stück</span>
            </span>
            {staffel && <span className="block text-caption tabular-nums text-foreground-muted">{staffelZeile(staffel)}</span>}
            {lieferzeit && <span className="block text-caption text-foreground-muted">Lieferzeit {lieferzeit}</span>}
          </>
        ) : (
          <KaufVerfuegbarkeit wert={verfuegbarkeit} />
        )}
        <span className="inline-flex items-center gap-2 text-small font-semibold text-accent">
          {lieferbar ? 'Code eingeben' : 'Details ansehen'}
          <GlyphPfeilRechts
            size={16}
            className="shrink-0 transition-transform duration-quick ease-standard zeiger:group-hover:translate-x-1"
          />
        </span>
      </div>
    </>
  );
}

/** Klassen der Galeriekachel (M3-T02): die ganze Kachel ist der Link, Rand wie die Herstellerkacheln. */
export const LINIEN_KACHEL_KLASSE =
  'group flex h-full flex-col gap-3 rounded-karte border border-border bg-surface p-3 transition-colors duration-quick ease-standard zeiger:hover:border-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring sm:p-4';

/**
 * Inhalt einer Galeriekachel (M3-T02): Produktfoto oder ruhige Fläche mit dem Fach-Glyphen, Hersteller und
 * System, Titel, Codeformat; unten Preis „je Stück“ oder die Verfügbarkeit wie in der Kaufzeile (R9).
 */
export function LinienKachelInhalt({ line, hersteller, zusatz }: { line: CodeLine; hersteller?: string; zusatz?: ReactNode }) {
  const verfuegbarkeit = verfuegbarkeitVon(line);
  const foto = line.productImage.bild?.url ? { ...line.productImage.bild, alt: '' } : undefined;
  const system = gepflegt(line.system);
  const herkunft = [hersteller, system && `System ${system}`].filter(Boolean).join(' · ');
  return (
    <>
      <span aria-hidden className="block">
        {foto ? (
          <BildAnsicht
            foto={foto}
            ratio="4/3"
            einpassen="contain"
            radius="bild"
            className="bg-surface-muted"
            sizes="(min-width: 1024px) 240px, (min-width: 640px) 33vw, 50vw"
          />
        ) : (
          <span className="flex aspect-[4/3] w-full items-center justify-center rounded-bild bg-surface-muted text-foreground-subtle">
            <GlyphSchluessel size={32} />
          </span>
        )}
      </span>
      <span className="block min-w-0 flex-1">
        {herkunft && <span className="block text-caption text-foreground-muted [overflow-wrap:anywhere]">{herkunft}</span>}
        <span className="mt-1 block text-small font-semibold leading-snug text-foreground transition-colors duration-quick ease-standard [overflow-wrap:anywhere] hyphens-auto group-hover:text-accent">
          {codelinienTitel(line)}
        </span>
        <span className="mt-1 block font-mono text-caption text-foreground-muted [overflow-wrap:anywhere]">
          {line.codeFormatLabel}
          {zusatz}
        </span>
      </span>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-border pt-3">
        {verfuegbarkeit === 'lieferbar' ? (
          <span className="block">
            <span className="whitespace-nowrap text-body font-bold tabular-nums text-foreground">{formatCents(line.priceCents)}</span>{' '}
            <span className="text-caption text-foreground-muted">je Stück</span>
          </span>
        ) : (
          <KaufVerfuegbarkeit wert={verfuegbarkeit} />
        )}
        <GlyphPfeilRechts
          size={16}
          className="hidden shrink-0 text-accent transition-transform duration-quick ease-standard bewegt:zeiger:group-hover:translate-x-1 sm:block"
        />
      </div>
    </>
  );
}
