import Link from 'next/link';

import { Alert } from '@/components/ui/alert';
import { cn } from '@/lib/cn';
import { kontakt } from '@/lib/rechtliches/firma';
import { OHNE_SPEICHER } from '@/lib/server/ohne-speicher';
import { telefonLink } from '@/lib/telefon';
import type { CompanyProfile } from '@/lib/types';

/*
 * Hinweis vor dem Absenden, solange die Seite keine Kundenvorgänge annimmt (A-119, V-10): Im Schaufenster und in der
 * Vorschau mit Verwaltung lehnt die Kasse jede Bestellung beim Absenden mit OHNE_SPEICHER ab
 * (src/lib/server/create-record.ts). Warenkorb und Kasse sagen das jetzt vorher, im selben Wortlaut, und nennen den
 * Weg, der wirklich ankommt: Anruf oder E-Mail. Formulare nimmt die Seite dann ebenfalls nicht an, darum keine
 * Anfrage als Ausweg. Ob der Hinweis steht, entscheidet die Seite mit `kundenvorgaengeAnnehmen()`; am Zahl- und
 * Bestellverhalten ändert er nichts (G9).
 */

/** Überschrift des Hinweises. */
export const OHNE_ANNAHME_TITEL = 'Bestellungen nimmt diese Website noch nicht an';

/** Seite mit Anschrift, Telefon, E-Mail und Erreichbarkeit: steht immer, auch ohne veröffentlichte Kontaktdaten. */
export const KONTAKT_PFAD = '/service-und-termin/kontakt';

export interface KontaktWeg {
  art: 'telefon' | 'email' | 'seite';
  href: string;
  /** Sichtbarer Text des Links. */
  label: string;
}

/**
 * Wege statt des Absendens, in dieser Reihenfolge: Anruf (nur mit wählbarer Nummer), E-Mail, dann immer die
 * Kontaktseite. Nur veröffentlichte Angaben (`kontakt`), nie ein Platzhalter.
 */
export function kontaktWegeOhneAnnahme(company: CompanyProfile): KontaktWeg[] {
  const { telefon, email } = kontakt(company);
  const tel = telefonLink(telefon);
  const wege: KontaktWeg[] = [];
  if (telefon && tel) wege.push({ art: 'telefon', href: tel, label: telefon });
  if (email) wege.push({ art: 'email', href: `mailto:${email}`, label: email });
  wege.push({ art: 'seite', href: KONTAKT_PFAD, label: 'Alle Kontaktwege' });
  return wege;
}

const VORSATZ: Record<Exclude<KontaktWeg['art'], 'seite'>, string> = { telefon: 'Telefon', email: 'E-Mail' };

const LINK_KLASSE = 'inline-flex min-h-touch items-center gap-1 break-all font-semibold text-accent hover:underline';

export interface OhneAnnahmeHinweisProps {
  company: CompanyProfile;
  className?: string;
}

/** Deutlicher Hinweis über Warenkorb und Kasse; die Seite setzt ihn nur ein, wenn sie keine Vorgänge annimmt. */
export function OhneAnnahmeHinweis({ company, className }: OhneAnnahmeHinweisProps) {
  const wege = kontaktWegeOhneAnnahme(company);
  return (
    <Alert tone="warning" title={OHNE_ANNAHME_TITEL} className={cn('max-w-3xl', className)}>
      <p data-ohne-annahme="">{OHNE_SPEICHER}</p>
      <ul className="mt-1 flex flex-col gap-x-6 sm:flex-row sm:flex-wrap">
        {wege.map((weg) => (
          <li key={weg.href} className="min-w-0">
            {weg.art === 'seite' ? (
              <Link href={weg.href} prefetch={false} className={LINK_KLASSE}>
                {weg.label}
              </Link>
            ) : (
              // E-Mail-Adressen dürfen umbrechen, damit bei 390 px nichts über den Rand läuft.
              <a href={weg.href} className={LINK_KLASSE}>
                <span className="font-normal text-foreground-muted">{VORSATZ[weg.art]}:</span>
                <span className={weg.art === 'telefon' ? 'tabular-nums' : undefined}>{weg.label}</span>
              </a>
            )}
          </li>
        ))}
      </ul>
    </Alert>
  );
}
