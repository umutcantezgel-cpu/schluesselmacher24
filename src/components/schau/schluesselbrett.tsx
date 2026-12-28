import Link from 'next/link';
import type { ReactNode } from 'react';

import { KineticMaskText } from '@/components/visual/motion/kinetic-mask-text';
import { motionStyle } from '@/components/visual/motion/motion-style';
import type { Aufgabe } from '@/lib/start/aufgaben';
import { studioBild } from '@/lib/schau/folgen';
import { mitWortfugen } from '@/lib/wortfugen';

import { BrettSchwung } from './brett-schwung';

/*
 * Auftakt der Startseite (A-197): Die Antwort auf „Wobei können wir Ihnen helfen?“ hängt im ersten Bild an der Wand.
 * Sechs Dinge an sechs Haken, jedes führt zu seinem Weg; Frage, Leiste und Knöpfe stehen auf einer Mittelachse.
 * Bilder aus der eigenen 3D-Werkstatt (`_werkstatt/film/szenen3d/brett.py`), schmückend und deshalb ohne
 * Alternativtext; Name und Satz stehen darunter. Ohne JavaScript und bei „ruhig“ hängen sie still; mit Bewegung
 * pendeln sie (`BrettSchwung`, B-48). Am Telefon richtet sich ihre Größe nach der Höhe, die der Browser wirklich
 * übrig lässt: Frage, Hinweis und alle sechs Dinge mit ihrem Schild stehen frei über der Aktionsleiste (A-199).
 * Jedes Bild steht in `<picture>`: Sonst schickt React für jedes `<img>` einen Vorlade-Hinweis, und zwar auch beim
 * Vorausladen der Startseite von jeder anderen Seite aus.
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
  titelId?: string;
  aufgaben: readonly Aufgabe[];
  lead?: string;
  aktionen?: ReactNode;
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

export function Schluesselbrett({ titel, titelId = 'start-titel', aufgaben, lead, aktionen }: SchluesselbrettProps) {
  return (
    <section aria-labelledby={titelId} className="sm24-nach-vorhang flaeche-dunkel relative isolate overflow-hidden">
      <picture>
        <source media="(min-width: 768px)" srcSet={studioBild('wand-quer')} />
        <img src={studioBild('wand-hoch')} alt="" width={900} height={1600} decoding="async" className="absolute inset-0 -z-10 h-full w-full object-cover object-top" />
      </picture>
      <div className="sm24-wand-rand">
        <div className="sm24-mitte">
          <KineticMaskText as="h1" id={titelId} text={titel} immediate className="sm24-plakat" />
          <p className="sm24-wand-hinweis md:hidden">Tippen Sie auf das, was Sie brauchen.</p>
          {lead ? <p className="hidden md:block">{lead}</p> : null}
        </div>
        <BrettSchwung>
          <ul className="sm24-wand-reihe">
            {aufgaben.map((a, i) => (
              <li key={a.id} data-haengt className="sm24-wand-ding">
                <div className="sm24-kachel-ein" style={motionStyle(0.2 + i * 0.07)}>
                  <span aria-hidden="true" className="sm24-wand-bild">
                    <picture className="contents">
                      <img src={studioBild(DINGE[a.id])} alt="" width={720} height={1080} data-pendel fetchPriority={i === 0 ? 'high' : undefined} className="sm24-wand-stueck" />
                    </picture>
                    <picture className="contents">
                      <img src={studioBild('haken')} alt="" width={320} height={480} className="sm24-wand-haken" />
                    </picture>
                  </span>
                  <h2 className="sm24-wand-name font-bold">
                    <Link href={a.href} className="after:absolute after:inset-0 after:rounded-karte focus-visible:outline-hidden focus-visible:after:ring-2 focus-visible:after:ring-ring">
                      <Zweizeilig titel={a.titel} />
                    </Link>
                  </h2>
                  <p className="mx-auto mt-1 hidden max-w-[12rem] text-balance text-small text-foreground-muted lg:block">{a.satz}</p>
                </div>
              </li>
            ))}
          </ul>
        </BrettSchwung>
        {lead ? <p className="mt-10 text-center text-body text-foreground-muted md:hidden">{lead}</p> : null}
        {aktionen ? (
          <div className="sm24-reveal mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center sm:gap-10 md:mt-[2.618rem]" style={motionStyle(0.6)}>
            {aktionen}
          </div>
        ) : null}
        <p className="sm24-symbolbild">Symbolbilder</p>
      </div>
    </section>
  );
}
