import Link from 'next/link';

import type { Aufgabe } from '@/lib/start/aufgaben';
import { studioBild } from '@/lib/schau/folgen';
import { mitWortfugen } from '@/lib/wortfugen';

import { BrettSchwung } from './brett-schwung';

/*
 * Schlüsselbrett (A-197): Die sechs Aufgaben der Startseite hängen als Dinge an einer Wand, jedes führt zu seinem Weg.
 * Bis A-200 war es der erste Bildschirm; seit A-201 steht es als eigener Abschnitt weiter unten, darum lädt hier nichts
 * vorab. Bilder aus der eigenen 3D-Werkstatt (`_werkstatt/film/szenen3d/brett.py`), schmückend und deshalb ohne
 * Alternativtext; Name und Satz stehen darunter. Ohne JavaScript und bei „ruhig“ hängen sie still; mit Bewegung
 * pendeln sie (`BrettSchwung`, B-48). Am Telefon richtet sich ihre Größe nach der Höhe, die der Browser wirklich
 * übrig lässt: Beide Reihen mit ihren Schildern stehen zusammen frei über der Aktionsleiste (A-199).
 */

/** Dateiname des Studiobildes je Aufgabe. */
const DINGE: Record<string, string> = {
  autoschluessel: 'brett-auto',
  'schluessel-nach-code': 'brett-code',
  'zylinder-nach-mass': 'brett-zylinder',
  schliessanlage: 'brett-anlage',
  'elektronische-zutrittsloesungen': 'brett-zutritt',
  'schluessel-einschicken': 'brett-einschicken',
};

export interface SchluesselbrettProps {
  titel: string;
  text: string;
  titelId?: string;
  aufgaben: readonly Aufgabe[];
}

/** Am Telefon bricht der Name auf seinem Schild immer nach dem ersten Wort um, ab dem Tablet steht er in einer Zeile. */
function Zweizeilig({ titel }: { titel: string }) {
  const [erstes, ...rest] = titel.split(' ');
  return (
    <>
      {mitWortfugen(erstes)}
      {rest.length ? <> <span className="block md:inline">{mitWortfugen(rest.join(' '))}</span></> : null}
    </>
  );
}

export function Schluesselbrett({ titel, text, titelId = 'brett-titel', aufgaben }: SchluesselbrettProps) {
  return (
    <section aria-labelledby={titelId} className="flaeche-dunkel section relative isolate overflow-hidden">
      <picture>
        <source media="(min-width: 768px)" srcSet={studioBild('wand-quer')} />
        <img src={studioBild('wand-hoch')} alt="" width={900} height={1600} loading="lazy" decoding="async" className="sm24-wand absolute inset-0 -z-10 h-full w-full object-cover object-top" />
      </picture>
      <div className="shell">
        <div className="sm24-mitte">
          <h2 id={titelId} className="sm24-plakat">
            {titel}
          </h2>
          <p>{text}</p>
        </div>
        <BrettSchwung>
          <ul className="sm24-wand-reihe">
            {aufgaben.map((a) => (
              <li key={a.id} data-haengt className="sm24-wand-ding">
                <span aria-hidden="true" className="sm24-wand-bild">
                  <picture className="contents">
                    <img src={studioBild(DINGE[a.id])} alt="" width={720} height={1080} loading="lazy" decoding="async" data-pendel className="sm24-wand-stueck" />
                  </picture>
                  <picture className="contents">
                    <img src={studioBild('haken')} alt="" width={320} height={480} loading="lazy" decoding="async" className="sm24-wand-haken" />
                  </picture>
                </span>
                <h3 className="sm24-wand-name font-bold">
                  <Link href={a.href} className="after:absolute after:inset-0 after:rounded-karte focus-visible:outline-hidden focus-visible:after:ring-2 focus-visible:after:ring-ring">
                    <Zweizeilig titel={a.titel} />
                  </Link>
                </h3>
                <p className="mx-auto mt-1 hidden max-w-[12rem] text-balance text-small text-foreground-muted lg:block">{a.satz}</p>
              </li>
            ))}
          </ul>
        </BrettSchwung>
        <p className="sm24-symbolbild">Symbolbilder</p>
      </div>
    </section>
  );
}
