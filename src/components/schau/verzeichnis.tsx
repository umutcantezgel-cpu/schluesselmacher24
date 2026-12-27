import Link from 'next/link';

import { PfeilLink } from '@/components/ui/pfeil-link';
import { Bildrahmen } from '@/components/ui/bildrahmen';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { sektionsLinkText, type SektionsLink } from '@/components/layout/section';
import type { StartKategorie } from '@/lib/start/kategorien';
import { mitWortfugen } from '@/lib/wortfugen';

/*
 * „Leistungen und Produkte“ als großes Verzeichnis (A-197, REQ-01): zwölf Zeilen in Plakatschrift, das Bild der Zeile
 * unter dem Zeiger oder Fokus steht groß daneben. Reines CSS (schau.css): Ohne Zeiger und ohne JavaScript steht das
 * erste Bild, am Telefon trägt jede Zeile ihr eigenes kleines Bild.
 */

export interface VerzeichnisProps {
  id: string;
  titel: string;
  lead: string;
  eintraege: readonly StartKategorie[];
  /** Hinweis unter dem Titel, z. B. „Auf Anfrage“; aus den Shop-Daten. */
  hinweis: (eintrag: StartKategorie) => string | undefined;
  link: SektionsLink;
}

export function Verzeichnis({ id, titel, lead, eintraege, hinweis, link }: VerzeichnisProps) {
  return (
    <section aria-labelledby={id} className="section bg-surface">
      <div className="shell">
        <div className="sm24-mitte">
          <h2 id={id} className="sm24-plakat">
            {titel}
          </h2>
          <p>{lead}</p>
        </div>
        <ul className="sm24-verzeichnis">
          {eintraege.map((e) => (
            <li key={e.id}>
              <span className="sm24-verzeichnis-bild" aria-hidden="true">
                <Bildrahmen bildId={e.bildId} ratio="1/1" einpassen="contain" radius="keiner" sizes="(min-width: 1024px) 480px, 72px" className="w-full" />
              </span>
              <h3 className="sm24-verzeichnis-name font-bold text-foreground">
                <Link href={e.href} className="after:absolute after:inset-0 focus-visible:outline-hidden focus-visible:after:ring-2 focus-visible:after:ring-ring focus-visible:after:ring-inset">
                  {mitWortfugen(e.titel)}
                </Link>
              </h3>
              {hinweis(e) ? <p className="sm24-verzeichnis-hinweis text-small text-foreground-muted">{hinweis(e)}</p> : null}
              <GlyphPfeilRechts size={24} aria-hidden="true" className="sm24-verzeichnis-pfeil text-accent" />
            </li>
          ))}
        </ul>
        <div className="mt-[2.618rem] text-center">
          <PfeilLink href={link.href} variante="sektion">
            {sektionsLinkText(link)}
          </PfeilLink>
        </div>
      </div>
    </section>
  );
}
