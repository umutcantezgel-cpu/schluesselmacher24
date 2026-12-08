'use client';

import Link from 'next/link';
import { useId, useMemo, useState } from 'react';

import { TextInput } from '@/components/forms/controls';
import { TREFFER_HOECHSTENS, TREFFER_ZUERST, useKatalog } from '@/components/autoschluessel/fahrzeug-suche';
import { KATALOG_ADRESSE, KATALOG_QUELLE, type KatalogEintrag } from '@/components/autoschluessel/fahrzeug-ziel';
import { MarkeModellAuswahl } from '@/components/fahrzeug-auswahl/auswahl';
import { GlyphPfeilRechts } from '@/components/visual/glyphen/pfeil-rechts';
import { sucheFahrzeuge } from '@/lib/fahrzeuge/suche';
import { fahrzeugFilter, type FahrzeugteilFilter } from '@/lib/data/fahrzeugteile';

import { anfrageMitFahrzeug } from '../anfrage/leistung';
import type { GehaeuseLeistungKennung } from '../leistungen';
import { teileAdresse } from './ansicht';

/** Rückfall, wenn die Suche nichts findet: das Filterformular darunter oder ein Verweis auf die Liste. */
export type MeinFahrzeugRueckfall =
  | { art: 'filter'; feld: 'modell' | 'marke' }
  | { art: 'verweis'; href: string; label: string };

/**
 * „Mein Fahrzeug“ über die vorhandene Fahrzeugsuche (FA-SHOP-02B, FA-14-10, A-119): derselbe Pkw-Katalog und
 * dieselbe Suche wie im Autoschlüssel-Assistenten, dazu auf Wunsch die Listen Marke → Modell (erst dann geladen).
 * Ein Fahrzeug einer Marke, für die es Teile gibt, führt in die Liste mit Marke und Reihe in der Adresse (die
 * übrigen Merkmale des Filters bleiben); jedes andere in die Gehäuse-Anfrage mit vorgewähltem Fahrzeug
 * (`?reihe=`). Ohne `markenMitTeilen` führt jedes Fahrzeug in die Liste (wie bisher). Findet die Suche nichts oder
 * ist die Fahrzeugliste nicht erreichbar, nennt der Baustein den Rückfall: auf der Liste das Filterformular
 * darunter, auf anderen Seiten einen Verweis. Ohne JavaScript braucht jede Seite daneben einen gewöhnlichen Weg.
 */
export function MeinFahrzeug({
  filter = {},
  rueckfall,
  markenMitTeilen,
  anfrageLeistung,
}: {
  filter?: FahrzeugteilFilter;
  rueckfall: MeinFahrzeugRueckfall;
  /** Marken mit Teilen; andere Fahrzeuge gehen in die Gehäuse-Anfrage. */
  markenMitTeilen?: readonly string[];
  /** Leistung, mit der die Gehäuse-Anfrage vorbelegt wird (Customizing: Umbau). */
  anfrageLeistung?: GehaeuseLeistungKennung;
}) {
  const [text, setText] = useState('');
  const [alle, setAlle] = useState(false);
  const [listeOffen, setListeOffen] = useState(false);
  const [listenMarke, setListenMarke] = useState('');
  const [listenReihe, setListenReihe] = useState<KatalogEintrag | null>(null);
  const id = useId();
  const { status, katalog, laden } = useKatalog(KATALOG_ADRESSE.pkw);
  const suche = text.trim();
  const roh = useMemo(() => (suche.length >= 2 ? sucheFahrzeuge(suche, katalog, { hoechstens: TREFFER_HOECHSTENS, klasse: 'pkw' }) : []), [suche, katalog]);
  const treffer = alle ? roh : roh.slice(0, TREFFER_ZUERST);

  /** Ziel eines Fahrzeugs: Teile seiner Marke oder die Gehäuse-Anfrage mit vorgewähltem Fahrzeug. */
  const ziel = (reihe: KatalogEintrag): { href: string; hinweis: string | null } =>
    !markenMitTeilen || markenMitTeilen.includes(reihe.marke)
      ? { href: teileAdresse({ ...filter, ...fahrzeugFilter(reihe) }), hinweis: null }
      : { href: anfrageMitFahrzeug(reihe.id, anfrageLeistung), hinweis: 'Gehäuse anfragen' };

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className="text-small font-semibold text-foreground">
          Mein Fahrzeug: Marke und Modell
        </label>
        <TextInput
          id={id}
          aria-describedby={`${id}-hinweis`}
          type="search"
          value={text}
          onFocus={laden}
          onChange={(event) => {
            setText(event.target.value);
            setAlle(false);
            laden();
          }}
          autoComplete="off"
          enterKeyHint="search"
        />
        <p id={`${id}-hinweis`} className="text-small leading-snug text-foreground-subtle">
          Zum Beispiel „VW Golf“. Tippfehler sind kein Problem.
        </p>
      </div>

      <p aria-live="polite" className="sr-only">
        {suche.length >= 2 && status === 'bereit' ? `${roh.length} Treffer` : ''}
      </p>
      {suche.length >= 2 && status === 'laedt' && <p className="text-small text-foreground-muted">Fahrzeugliste wird geladen.</p>}
      {status === 'fehler' && (
        <p className="text-small text-foreground-muted" role="status">
          Die Fahrzeugliste ist gerade nicht erreichbar. <RueckfallText rueckfall={rueckfall} />
        </p>
      )}
      {suche.length >= 2 && status === 'bereit' && roh.length === 0 && (
        <p className="text-small text-foreground-muted">
          Kein Treffer für „{suche}“. <RueckfallText rueckfall={rueckfall} />
        </p>
      )}

      {treffer.length > 0 && (
        <ul className="divide-y divide-border rounded-karte border border-border bg-surface" aria-label="Treffer">
          {treffer.map(({ reihe }) => {
            const { href, hinweis } = ziel(reihe);
            return (
              <li key={reihe.id}>
                <Link
                  href={href}
                  className="flex min-h-touch-lg w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors duration-quick hover:bg-surface-muted"
                >
                  <span className="min-w-0">
                    <span className="block text-body font-semibold text-foreground">
                      {reihe.marke} {reihe.reihe}
                    </span>
                    {hinweis && <span className="block text-small text-foreground-muted">{hinweis}</span>}
                  </span>
                  <GlyphPfeilRechts size={18} className="shrink-0 text-foreground-muted" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
      {!alle && roh.length > TREFFER_ZUERST && (
        <button type="button" onClick={() => setAlle(true)} className="min-h-touch font-semibold text-accent hover:underline">
          Alle {roh.length} Treffer zeigen
        </button>
      )}

      {/* Listen erst auf Wunsch (A-047): Der Katalog kommt nicht mit der Seite. */}
      {listeOffen ? (
        <div className="space-y-3 rounded-karte bg-surface-muted p-4">
          <MarkeModellAuswahl
            katalog={katalog}
            status={status}
            laden={laden}
            marke={listenMarke}
            reiheId={listenReihe?.id ?? ''}
            onMarke={setListenMarke}
            onReihe={setListenReihe}
            markeLabel="Liste der Marken"
            modellLabel="Liste der Modelle"
          />
          {listenReihe && (
            <Link href={ziel(listenReihe).href} className="inline-flex min-h-touch items-center gap-2 font-semibold text-accent hover:underline">
              {ziel(listenReihe).hinweis ? `Gehäuse für ${listenMarke || listenReihe.marke} ${listenReihe.reihe} anfragen` : `Teile für ${listenReihe.marke} ${listenReihe.reihe} zeigen`}
              <GlyphPfeilRechts size={16} className="shrink-0" />
            </Link>
          )}
        </div>
      ) : (
        <button type="button" onClick={() => setListeOffen(true)} className="min-h-touch text-small font-semibold text-accent hover:underline">
          Lieber aus der Liste wählen
        </button>
      )}
      <p className="text-caption text-foreground-muted">{KATALOG_QUELLE}</p>
    </div>
  );
}

function RueckfallText({ rueckfall }: { rueckfall: MeinFahrzeugRueckfall }) {
  if (rueckfall.art === 'filter') {
    return <>{rueckfall.feld === 'modell' ? 'Wählen Sie das Modell bitte im Filter darunter.' : 'Wählen Sie die Marke bitte im Filter darunter.'}</>;
  }
  return (
    <Link href={rueckfall.href} className="font-semibold text-accent underline-offset-2 hover:underline">
      {rueckfall.label}
    </Link>
  );
}
