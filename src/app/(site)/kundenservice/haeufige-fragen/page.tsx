import type { Metadata } from 'next';
import Link from 'next/link';

import { KundenserviceRahmen } from '@/components/kundenservice/rahmen';
import { getSettings } from '@/lib/data';
import { kundenserviceFragen } from '@/lib/kundenservice/fragen';
import { kundenserviceSeite } from '@/lib/kundenservice/seiten';
import { onlineZahlarten } from '@/lib/rechtliches/zahlarten';

const SEITE = kundenserviceSeite('haeufige-fragen');

export const metadata: Metadata = {
  title: SEITE.titel,
  description: SEITE.beschreibung,
  alternates: { canonical: '/kundenservice/haeufige-fragen' },
};

/*
 * Alle Fragen sichtbar untereinander, ohne Aufklappen und ohne FAQ-Markup (R8): Antworten und Verweise stehen im
 * Text, für Menschen und Suchmaschinen gleich (R1).
 */
export default async function HaeufigeFragenPage() {
  const settings = await getSettings();
  const gruppen = kundenserviceFragen(settings, { zahlarten: onlineZahlarten() });

  return (
    <KundenserviceRahmen
      slug={SEITE.slug}
      settings={settings}
      lead="Kurze Antworten auf typische Fragen zu Bestellung, Lieferung, Zahlung, Nachweis und Widerruf. Die meisten Antworten verweisen auf die Seite mit allen Einzelheiten."
    >
      <nav aria-labelledby="fragen-inhalt">
        <h2 id="fragen-inhalt">Themen auf dieser Seite</h2>
        <ul>
          {gruppen.map((gruppe) => (
            <li key={gruppe.id}>
              <a href={`#thema-${gruppe.id}`}>{gruppe.titel}</a> ({gruppe.fragen.length})
            </li>
          ))}
        </ul>
      </nav>

      {gruppen.map((gruppe) => (
        <section key={gruppe.id} aria-labelledby={`thema-${gruppe.id}`}>
          <h2 id={`thema-${gruppe.id}`} className="scroll-mt-28">
            {gruppe.titel}
          </h2>
          {gruppe.fragen.map((frage) => (
            <section key={frage.id} aria-labelledby={`frage-${frage.id}`}>
              <h3 id={`frage-${frage.id}`} className="scroll-mt-28">
                {frage.frage}
              </h3>
              {frage.antwort.map((absatz) => (
                <p key={absatz}>{absatz}</p>
              ))}
              {frage.mehr && (
                <p>
                  Mehr dazu: <Link href={frage.mehr.href}>{frage.mehr.label}</Link>
                </p>
              )}
            </section>
          ))}
        </section>
      ))}
    </KundenserviceRahmen>
  );
}
