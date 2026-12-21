import type { RubrikSchritt } from '@/lib/types';

import { strichFenster } from './fraes-fortschritt';
import {
  FRAES_BAHN,
  FRAES_FENSTER,
  FRAES_OBEN,
  FRAES_UNTEN,
  fraesBahn,
  kantenEnden,
  kerbGrund,
  kreis,
  linienzug,
  masslinieSenkrecht,
  masslinieWaagerecht,
  rechteck,
  schluesselKlein,
  schluesselTeile,
  type ZeichnungsArt,
} from './fraes-geometrie';

/*
 * Motive der Fräs-Szene als Liste von Linien in Zeichenreihenfolge. Jede Linie trägt ihre Art (Strichstärke
 * und Ton) und, wo der Takt fest ist, ihr Zeitfenster im Zeichenweg. Ohne Fenster verteilen sich die Linien
 * gleichmäßig bis `grund`. Kein Motiv enthält Text oder Zahlen: Was ein Schritt sagt, steht daneben.
 */

export type StrichArt = 'kontur' | 'linie' | 'haar' | 'mass';

export interface Strich {
  d: string;
  art: StrichArt;
  fenster?: readonly [number, number];
}

export interface Motiv {
  striche: Strich[];
  /** Ende des Zeichenwegs für Linien ohne eigenes Fenster. */
  grund: number;
  /** Das Motiv hat einen Fräser, der die Zahnkante abfährt. */
  fraeser?: boolean;
}

/** Schlüsselkanal im Zylinderkern. */
const KANAL = 'M368 78H376V88L372 92L376 96V114H368V102L372 98L368 94Z';

/** Fertiger Schlüssel unten, Zylinder oben rechts mit Prägefeld darunter; an beiden ist die Prägung umkreist. */
function codeMotiv(): Motiv {
  const s = schluesselTeile(196);
  return {
    grund: 0.85,
    striche: [
      { d: kreis(372, 96, 46), art: 'linie' },
      { d: kreis(372, 96, 26), art: 'kontur' },
      { d: KANAL, art: 'linie' },
      { d: rechteck(360, 154, 24, 12, 2), art: 'haar' },
      { d: 'M366 157V163M370 157V163M374 157V163M378 157V163', art: 'linie' },
      { d: s.reide, art: 'kontur' },
      { d: s.loch, art: 'linie' },
      { d: s.ruecken, art: 'kontur' },
      { d: linienzug([[150, 240], ...fraesBahn(240), [412, 240]]), art: 'kontur' },
      { d: s.nut, art: 'haar' },
      { d: rechteck(104, 208, 32, 20, 2), art: 'haar' },
      { d: 'M111 213V223M117 213V223M123 213V223M129 213V223', art: 'linie' },
      { d: kreis(120, 218, 24), art: 'mass' },
      { d: kreis(372, 160, 15), art: 'mass' },
    ],
  };
}

/** Auftragsblatt mit Feldern und bestätigtem Kästchen, daneben die Sicherungskarte als Nachweis (R13). */
function auftragMotiv(): Motiv {
  return {
    grund: 0.85,
    striche: [
      { d: rechteck(80, 48, 170, 264, 6), art: 'kontur' },
      { d: 'M100 76H190', art: 'linie' },
      { d: 'M100 94H150M100 138H140M100 182H130', art: 'haar' },
      { d: rechteck(100, 100, 130, 24, 4), art: 'linie' },
      { d: rechteck(100, 144, 130, 24, 4), art: 'linie' },
      { d: rechteck(100, 188, 60, 24, 4), art: 'linie' },
      { d: rechteck(100, 236, 18, 18, 3), art: 'linie' },
      { d: 'M104 245l4 4l7-8', art: 'kontur' },
      { d: 'M128 241H230M128 251H200', art: 'haar' },
      { d: 'M232 246C256 246 262 214 282 210', art: 'mass' },
      { d: rechteck(282, 150, 124, 78, 8), art: 'kontur' },
      { d: 'M296 166H392', art: 'haar' },
      { d: `${kreis(306, 192, 9)}M315 189H352L357 192L352 195H315`, art: 'linie' },
      { d: 'M300 212H388M300 220H360', art: 'haar' },
    ],
  };
}

/** Rohling mit der geplanten Zahnkante als Haarlinie, Messpunkten und Tiefenmaßen; oben das Prüfzeichen. */
function pruefungMotiv(): Motiv {
  const s = schluesselTeile(FRAES_OBEN);
  const grund = kerbGrund(FRAES_UNTEN);
  return {
    grund: 0.85,
    striche: [
      { d: s.reide, art: 'kontur' },
      { d: s.loch, art: 'linie' },
      { d: s.ruecken, art: 'kontur' },
      { d: s.rohkante, art: 'kontur' },
      { d: s.nut, art: 'haar' },
      { d: linienzug(FRAES_BAHN), art: 'haar' },
      { d: grund.map(([x, y]) => kreis(x, y, 2.5)).join(''), art: 'linie' },
      { d: 'M180 236H400', art: 'mass' },
      { d: grund.map(([x, y]) => masslinieSenkrecht(x, 236, y + 3)).join(''), art: 'mass' },
      { d: kreis(392, 76, 26), art: 'linie' },
      { d: 'M380 76l8 8l15-16', art: 'kontur' },
    ],
  };
}

/** Rohling mit Längenmaß; die Zahnkante zeichnet sich erst, wenn der Fräser sie abfährt. */
function fraesenMotiv(): Motiv {
  const s = schluesselTeile(FRAES_OBEN);
  return {
    grund: FRAES_FENSTER[0] - 0.04,
    fraeser: true,
    striche: [
      { d: s.reide, art: 'kontur' },
      { d: s.loch, art: 'linie' },
      { d: s.ruecken, art: 'kontur' },
      { d: s.rohkante, art: 'haar' },
      { d: kantenEnden(FRAES_UNTEN), art: 'kontur' },
      { d: s.nut, art: 'haar' },
      { d: `M150 ${FRAES_OBEN - 6}V112M432 ${FRAES_OBEN + 16}V112`, art: 'haar' },
      { d: masslinieWaagerecht(150, 432, 120), art: 'mass' },
      { d: linienzug(FRAES_BAHN), art: 'kontur', fenster: FRAES_FENSTER },
    ],
  };
}

/** Brief mit Marke und Stempel, im Fenster der fertige Schlüssel. */
function versandMotiv(): Motiv {
  const k = schluesselKlein(152, 244);
  return {
    grund: 0.85,
    striche: [
      { d: rechteck(100, 120, 280, 170, 6), art: 'kontur' },
      { d: rechteck(318, 138, 40, 48, 3), art: 'linie' },
      { d: rechteck(324, 144, 28, 36, 2), art: 'haar' },
      { d: 'M262 150q8-6 16 0t16 0t16 0M262 162q8-6 16 0t16 0t16 0', art: 'haar' },
      { d: rechteck(130, 222, 150, 44, 6), art: 'linie' },
      { d: k.reide, art: 'kontur' },
      { d: k.loch, art: 'linie' },
      { d: k.klinge, art: 'kontur' },
    ],
  };
}

/** Rohling mit Längenmaß, für Schritte ohne eigenes Motiv. */
function rohlingMotiv(): Motiv {
  const s = schluesselTeile(FRAES_OBEN);
  return {
    grund: 0.85,
    striche: [
      { d: s.reide, art: 'kontur' },
      { d: s.loch, art: 'linie' },
      { d: s.ruecken, art: 'kontur' },
      { d: s.rohkante, art: 'kontur' },
      { d: s.nut, art: 'haar' },
      { d: `M150 ${FRAES_OBEN - 6}V112M432 ${FRAES_OBEN + 16}V112`, art: 'haar' },
      { d: masslinieWaagerecht(150, 432, 120), art: 'mass' },
    ],
  };
}

export const MOTIVE: Record<ZeichnungsArt, Motiv> = {
  code: codeMotiv(),
  auftrag: auftragMotiv(),
  pruefung: pruefungMotiv(),
  fraesen: fraesenMotiv(),
  versand: versandMotiv(),
  rohling: rohlingMotiv(),
};

/** Zeitfenster jeder Linie eines Motivs: das eigene oder ein gleichmäßig verteiltes bis `grund`. */
export function motivFenster(motiv: Motiv): (readonly [number, number])[] {
  const frei = motiv.striche.filter((s) => !s.fenster).length;
  let index = 0;
  return motiv.striche.map((s) => s.fenster ?? strichFenster(index++, frei, motiv.grund));
}

/** Motiv je Schritt nach seinem Icon aus den Rubrikdaten; unbekannte Icons zeigen den Rohling. */
const NACH_ICON = new Map<string, ZeichnungsArt>([
  ['schluessel-nach-code', 'code'],
  ['dokument', 'auftrag'],
  ['warenkorb', 'auftrag'],
  ['pruefung', 'pruefung'],
  ['werkstatt', 'fraesen'],
  ['lieferung', 'versand'],
]);

export function zeichnungsArt(schritt: Pick<RubrikSchritt, 'icon'>): ZeichnungsArt {
  return NACH_ICON.get(schritt.icon) ?? 'rohling';
}
