import { offenText, type SystemAufstellung } from '@/lib/zylindersystem/kern';
import { formatCents } from '@/lib/format';

/* Laufende Summe im Ablauf der Zylindersysteme. Solange Maße fehlen (`ab`), steht der kleinste mögliche Betrag als „ab …“. */

/** Bei einem ungültigen Maß steht statt eines falschen Betrags ein Strich. */
const summeFehlt = (a: SystemAufstellung): boolean => a.bloecke.some((b) => b.posten.some((p) => !p.angeboten));

/** Kurze Summe für die schmale Leiste am Telefon; der ganze Satz steht in der laufenden Summe darüber. */
export function summeKurz(a: SystemAufstellung, ab: boolean): string {
  if (summeFehlt(a)) return '–';
  if (offenText(a) && a.summeCents === 0) return 'auf Anfrage';
  return `${ab || offenText(a) ? 'ab ' : ''}${formatCents(a.summeCents)}`;
}

/** Laufende Summe als Schriftfeld; Änderungen werden höflich angesagt. `ab`: Es fehlen noch Maße. */
export function LaufendeSumme({ aufstellung: a, ab, zusatz }: { aufstellung: SystemAufstellung; ab: boolean; zusatz: string }) {
  const offen = offenText(a);
  const betrag = offen && a.summeCents === 0 ? 'Preis auf Anfrage' : `${ab ? 'ab ' : ''}${formatCents(a.summeCents)}`;
  return (
    <div aria-live="polite">
      <dl className="grid grid-cols-3 border-y border-border">
        <div className="py-4 pr-3">
          <dt className="text-caption font-semibold text-foreground-muted">Zylinder</dt>
          <dd className="mt-1 text-title-sm font-semibold tabular-nums text-foreground">{a.zylinderAnzahl}</dd>
        </div>
        <div className="border-l border-border py-4 pl-3 pr-3">
          <dt className="text-caption font-semibold text-foreground-muted">Schlüssel</dt>
          <dd className="mt-1 text-title-sm font-semibold tabular-nums text-foreground">
            {a.schluesselEnthalten} <span className="text-small font-normal text-foreground-muted">inklusive</span>
            {a.schluesselZusaetzlich > 0 && <span className="block text-small">+ {a.schluesselZusaetzlich} zusätzlich</span>}
          </dd>
        </div>
        <div className="border-l border-border py-4 pl-3">
          <dt className="text-caption font-semibold text-foreground-muted">{offen ? 'Zwischensumme' : 'Summe'}</dt>
          <dd key={`${betrag}-${offen}`} className="mt-1 text-title font-bold tabular-nums text-foreground animate-schleier-ein">
            {summeFehlt(a) ? '–' : betrag}
            {offen && a.summeCents > 0 && !summeFehlt(a) ? (
              <span className="block text-small font-normal text-foreground-muted">ohne {offen} mit Preis auf Anfrage</span>
            ) : null}
          </dd>
        </div>
      </dl>
      <p className="mt-2 text-small leading-snug text-foreground-muted">Bruttopreis inkl. 19 % USt., zzgl. Versand. {zusatz}</p>
    </div>
  );
}
