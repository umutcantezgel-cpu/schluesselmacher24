import { BERATUNGSWEGE, KARTEN_LINK_HINWEIS, KARTEN_LINK_TEXT } from '@/lib/beratung/wege';
import { kartenLink } from '@/lib/kartenlink';
import { sitzZeilen } from '@/lib/rechtliches/firma';
import type { CompanyProfile } from '@/lib/types';

/**
 * „So können wir Sie beraten“ (REQ-45): die Wege aus `BERATUNGSWEGE` als Liste, bei der Hauptstelle mit Anschrift
 * und Anfahrt. Google Maps ist ein einfacher Link, keine Einbettung: Vor dem Klick entsteht keine Verbindung.
 */
export function Beratungswege({ company }: { company: CompanyProfile }) {
  const karte = kartenLink(company);
  return (
    <ul className="divide-y divide-border border-y border-border">
      {BERATUNGSWEGE.filter((weg) => weg.wert !== 'schriftlich').map((weg) => (
        <li key={weg.wert} className="py-5">
          <h3 className="text-title-sm font-semibold text-foreground">{weg.titel}</h3>
          <p className="mt-1 max-w-measure text-small text-foreground-muted">{weg.text}</p>
          {weg.wert === 'werkstatt' && karte && (
            <>
              <address className="mt-3 text-small not-italic text-foreground">
                {sitzZeilen(company).map((zeile) => (
                  <span key={zeile} className="block">
                    {zeile}
                  </span>
                ))}
              </address>
              <a
                href={karte}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex min-h-touch items-center text-small font-semibold text-accent underline"
              >
                {KARTEN_LINK_TEXT}
                <span className="sr-only"> (neuer Tab)</span>
              </a>
              <p className="max-w-measure text-small text-foreground-muted">{KARTEN_LINK_HINWEIS}</p>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}
