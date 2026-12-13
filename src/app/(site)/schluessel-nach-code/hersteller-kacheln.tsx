import Image from 'next/image';
import Link from 'next/link';

import { Section, SectionHeading } from '@/components/layout/section';
import { PreisHinweis } from '@/components/recht/preis-hinweis';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { herstellerPfad, kategoriePfad, verfuegbarkeitVon, type CodeKategorie, type HerstellerGruppe } from '@/lib/codelinie';
import { formatCents, formatNumber } from '@/lib/format';

/*
 * Herstellerkacheln über der Trefferliste (M3-T01): Wer seinen Hersteller kennt, springt direkt auf dessen
 * Seite. Jede Kachel trägt nur Daten: Logo (nur mit Freigabe, R12), Name, Zahl der Produkte und Systeme,
 * die ersten Systemnamen und den kleinsten lieferbaren Preis. Darunter die Kategorien als Textlinks.
 * Ohne echte Linien erscheint der Abschnitt nicht (A-046).
 */

type Hersteller = HerstellerGruppe & { name: string; adresse: string };

const SYSTEME_SICHTBAR = 3;

function zahl(n: number, eins: string, viele: string): string {
  return `${formatNumber(n)} ${n === 1 ? eins : viele}`;
}

/** Kleinster Preis der lieferbaren Produkte; ohne lieferbares Produkt kein Betrag (R9). */
function abPreis(lines: Hersteller['lines']): number | null {
  const preise = lines.filter((line) => verfuegbarkeitVon(line) === 'lieferbar').map((line) => line.priceCents);
  return preise.length ? Math.min(...preise) : null;
}

function systemText(namen: string[]): string | null {
  if (!namen.length) return null;
  const sichtbar = namen.slice(0, SYSTEME_SICHTBAR).join(', ');
  const rest = namen.length - SYSTEME_SICHTBAR;
  return rest > 0 ? `${sichtbar} und ${formatNumber(rest)} weitere` : sichtbar;
}

function Kachel({ eintrag }: { eintrag: Hersteller }) {
  const systeme = eintrag.systeme.flatMap((sys) => (sys.name ? [sys.name] : []));
  const ab = abPreis(eintrag.lines);
  const logo = eintrag.stamm?.logo?.bild;
  const systemZeile = systemText(systeme);
  return (
    <li className="group relative flex h-full min-h-[148px] flex-col rounded-karte border border-border bg-surface p-4 transition-colors duration-quick ease-standard zeiger:hover:border-accent has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring sm:p-5">
      {logo?.url && (
        <span aria-hidden className="mb-3 block h-10 w-20 rounded-bild bg-plakette p-1.5">
          <span className="relative block h-full w-full">
            <Image src={logo.url} alt="" fill sizes="80px" className="object-contain object-left" />
          </span>
        </span>
      )}
      <h3 className="text-body font-bold leading-6 text-foreground">
        <Link
          href={herstellerPfad(eintrag.adresse)}
          prefetch={false}
          className="break-words after:absolute after:inset-0 focus-visible:outline-none zeiger:group-hover:text-accent"
        >
          {eintrag.name}
        </Link>
      </h3>
      <p className="mt-1 text-caption tabular-nums text-foreground-muted">
        <span className="whitespace-nowrap">{zahl(eintrag.lines.length, 'Produkt', 'Produkte')}</span>
        {systeme.length > 0 && (
          <>
            {' · '}
            <span className="whitespace-nowrap">{zahl(systeme.length, 'System', 'Systeme')}</span>
          </>
        )}
      </p>
      {systemZeile && <p className="mt-2 text-caption text-foreground-muted">{systemZeile}</p>}
      <div className="mt-auto flex items-end justify-between gap-3 pt-4">
        {ab !== null ? (
          <p className="text-small font-semibold tabular-nums text-foreground">ab {formatCents(ab)}</p>
        ) : (
          <span />
        )}
        <GlyphPfeilRechts
          size={16}
          className="shrink-0 text-foreground-subtle transition-transform duration-base ease-standard bewegt:zeiger:group-hover:translate-x-1 zeiger:group-hover:text-accent"
        />
      </div>
    </li>
  );
}

export function HerstellerKacheln({ hersteller, kategorien }: { hersteller: Hersteller[]; kategorien: CodeKategorie[] }) {
  if (!hersteller.length && !kategorien.length) return null;
  const mitPreis = hersteller.some((eintrag) => abPreis(eintrag.lines) !== null);
  return (
    <Section tone="muted" tight labelledBy="hersteller-titel">
      <SectionHeading
        id="hersteller-titel"
        title="Schlüssel nach Hersteller"
        lead="Für jeden Hersteller gibt es eine eigene Seite mit seinen Systemen und Codes."
      />
      {hersteller.length > 0 && (
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
          {hersteller.map((eintrag) => (
            <Kachel key={eintrag.adresse} eintrag={eintrag} />
          ))}
        </ul>
      )}
      {mitPreis && <PreisHinweis alle className="mt-4" />}

      {kategorien.length > 0 && (
        <>
          <p className="mt-10 text-caption font-semibold text-foreground-muted">Nach Kategorie</p>
          <ul className="mt-3 flex flex-wrap gap-x-6 border-t border-border pt-2">
            {kategorien.map(({ kategorie }) => (
              <li key={kategorie.id}>
                <Link
                  href={kategoriePfad(kategorie.slug)}
                  prefetch={false}
                  className="inline-flex min-h-touch items-center text-body font-semibold text-accent hover:underline"
                >
                  {kategorie.name}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </Section>
  );
}
