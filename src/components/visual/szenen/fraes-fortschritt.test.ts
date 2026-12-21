import { describe, expect, it } from 'vitest';

import {
  LESELINIE,
  ZEICHENWEG,
  begrenze,
  fensterAnteil,
  folge,
  folgeStand,
  fraeserLage,
  kameraTransform,
  nachweisSchritt,
  punktAufBahn,
  strichFenster,
  szenenStand,
  type Stand,
} from './fraes-fortschritt';
import { FRAES_BAHN, FRAES_FENSTER, FRAESER_HUB, FRAESER_RADIUS, KAMERAS, type Punkt } from './fraes-geometrie';

describe('Zeitfenster der Linien', () => {
  it('begrenzt auf 0 … 1 und macht Unsinn zu 0', () => {
    expect(begrenze(-1)).toBe(0);
    expect(begrenze(2)).toBe(1);
    expect(begrenze(Number.NaN)).toBe(0);
  });

  it('rechnet den Anteil eines Fensters, auch bei leerem Fenster', () => {
    expect(fensterAnteil(0.1, 0.2, 0.6)).toBe(0);
    expect(fensterAnteil(0.4, 0.2, 0.6)).toBeCloseTo(0.5);
    expect(fensterAnteil(0.9, 0.2, 0.6)).toBe(1);
    expect(fensterAnteil(0.5, 0.5, 0.5)).toBe(1);
    expect(fensterAnteil(0.4, 0.5, 0.5)).toBe(0);
  });

  it('verteilt Linien überlappend: jede beginnt, wenn die vorige halb steht, die letzte endet am Ende', () => {
    const fenster = Array.from({ length: 5 }, (_, i) => strichFenster(i, 5, 0.85));
    expect(fenster[0][0]).toBe(0);
    expect(fenster[4][1]).toBeCloseTo(0.85);
    for (let i = 1; i < fenster.length; i += 1) {
      const [von, bis] = fenster[i - 1];
      expect(fenster[i][0]).toBeCloseTo((von + bis) / 2);
    }
    expect(strichFenster(0, 1, 0.4)).toEqual([0, 0.4]);
  });
});

describe('Stand der Szene aus dem Scrollweg', () => {
  const hoehe = 1000;
  const linie = hoehe * LESELINIE;

  it('vor dem ersten Schritt steht der erste mit leerer Zeichnung', () => {
    expect(szenenStand([{ oben: 900, hoehe: 600 }, { oben: 1500, hoehe: 600 }], hoehe)).toEqual({ schritt: 0, z: 0 });
    expect(szenenStand([], hoehe)).toEqual({ schritt: 0, z: 0 });
  });

  it('zeichnet mit dem Weg des Schritts über die Leselinie und steht nach dem Zeichenweg vollständig', () => {
    const halb = szenenStand([{ oben: linie - 600 * ZEICHENWEG * 0.5, hoehe: 600 }, { oben: 2000, hoehe: 600 }], hoehe);
    expect(halb.schritt).toBe(0);
    expect(halb.z).toBeCloseTo(0.5);
    const fertig = szenenStand([{ oben: linie - 500, hoehe: 600 }, { oben: 2000, hoehe: 600 }], hoehe);
    expect(fertig).toEqual({ schritt: 0, z: 1 });
  });

  it('aktiv ist der letzte Schritt, dessen Oberkante die Leselinie erreicht hat', () => {
    const stand = szenenStand([{ oben: -900, hoehe: 600 }, { oben: -300, hoehe: 600 }, { oben: linie, hoehe: 600 }], hoehe);
    expect(stand).toEqual({ schritt: 2, z: 0 });
  });

  it('rechnet mit Lagen ab Seitenanfang und dem Scrollstand genauso wie mit Lagen im Fenster', () => {
    const imFenster = [{ oben: -500, hoehe: 600 }, { oben: 100, hoehe: 600 }];
    const abSeitenanfang = imFenster.map(({ oben, hoehe: h }) => ({ oben: oben + 2400, hoehe: h }));
    expect(szenenStand(abSeitenanfang, hoehe, 2400)).toEqual(szenenStand(imFenster, hoehe));
    expect(szenenStand(abSeitenanfang, hoehe, 2400)).toEqual({ schritt: 1, z: 1 });
    expect(szenenStand(abSeitenanfang, hoehe, 0)).toEqual({ schritt: 0, z: 0 });
  });
});

describe('Trägheit', () => {
  it('nähert sich dem Ziel und rastet nahe daran ein', () => {
    expect(folge(0, 1, 0.14)).toBeCloseTo(0.14);
    expect(folge(0.9999, 1, 0.14)).toBe(1);
  });

  it('übernimmt ohne vorigen Stand sofort das Ziel', () => {
    expect(folgeStand(null, { schritt: 2, z: 0.7 })).toEqual({ schritt: 2, z: 0.7 });
  });

  it('erreicht das Ziel nach einigen Bildern', () => {
    let stand: Stand = { schritt: 0, z: 0 };
    let bilder = 0;
    while (stand.z !== 1 && bilder < 200) {
      stand = folgeStand(stand, { schritt: 0, z: 1 });
      bilder += 1;
    }
    expect(stand.z).toBe(1);
    expect(bilder).toBeGreaterThan(10);
    expect(bilder).toBeLessThan(120);
  });

  it('nach vorn zeichnet sich der neue Schritt von vorn, zurück steht er gleich am Ziel', () => {
    const vor = folgeStand({ schritt: 0, z: 1 }, { schritt: 1, z: 1 });
    expect(vor.schritt).toBe(1);
    expect(vor.z).toBeCloseTo(0.14);
    expect(folgeStand({ schritt: 2, z: 0.3 }, { schritt: 1, z: 1 })).toEqual({ schritt: 1, z: 1 });
  });
});

describe('Bahn und Fräser', () => {
  const bahn: Punkt[] = [[0, 0], [30, 0], [30, 10]];

  it('findet den Punkt nach Anteil der Länge', () => {
    expect(punktAufBahn(bahn, 0)).toEqual([0, 0]);
    expect(punktAufBahn(bahn, 0.5)).toEqual([20, 0]);
    expect(punktAufBahn(bahn, 1)).toEqual([30, 10]);
    expect(punktAufBahn(bahn, 7)).toEqual([30, 10]);
    expect(punktAufBahn([], 0.5)).toEqual([0, 0]);
  });

  const lage = (z: number) => fraeserLage(z, FRAES_BAHN, FRAES_FENSTER, FRAESER_RADIUS, FRAESER_HUB);
  const [von, bis] = FRAES_FENSTER;

  it('ist vor der Anfahrt unsichtbar und fährt dann von unten an die Kante', () => {
    expect(lage(0).sichtbar).toBe(false);
    const an = lage(von);
    expect(an.sichtbar).toBe(true);
    expect([an.x, an.y]).toEqual([FRAES_BAHN[0][0], FRAES_BAHN[0][1] + FRAESER_RADIUS]);
    expect(lage(von - 0.06).y).toBeGreaterThan(an.y);
  });

  it('schneidet nur im Fenster: Orange steht genau in diesem Moment', () => {
    expect(lage(von - 0.01).schneidet).toBe(false);
    expect(lage((von + bis) / 2).schneidet).toBe(true);
    expect(lage(bis).schneidet).toBe(false);
    expect(lage(1).schneidet).toBe(false);
  });

  it('liegt beim Schnitt unter der Kante und ruht danach abgesetzt unter ihrem Ende', () => {
    const mitte = lage((von + bis) / 2);
    const kante = punktAufBahn(FRAES_BAHN, 0.5);
    expect([mitte.x, mitte.y]).toEqual([kante[0], kante[1] + FRAESER_RADIUS]);
    expect(mitte.drehung).toBeCloseTo(360);
    const ende = FRAES_BAHN[FRAES_BAHN.length - 1];
    expect(lage(1)).toMatchObject({ x: ende[0], y: ende[1] + FRAESER_RADIUS + FRAESER_HUB, sichtbar: true });
  });
});

describe('Kamera', () => {
  it('beginnt ohne Zoom und endet im Zoom um den Blickpunkt', () => {
    expect(kameraTransform(KAMERAS.fraesen, 0)).toBe('translate(0%, 0%) scale(1)');
    expect(kameraTransform(KAMERAS.fraesen, 1)).toBe('translate(-4.8%, -4.96%) scale(1.08)');
    expect(kameraTransform(KAMERAS.versand, 1)).toBe('translate(0%, 0%) scale(1)');
  });

  it('zoomt nie so weit, dass der Rand einer Zeichnung (40 Einheiten) aus der Bühne fällt', () => {
    for (const kamera of Object.values(KAMERAS)) {
      for (const [, , zoom] of [kamera.von, kamera.nach]) expect(zoom).toBeLessThanOrEqual(1.08);
    }
  });
});

describe('Nachweis beim Auftrag (R13)', () => {
  it('steht beim Auftragsschritt, sonst beim zweiten', () => {
    expect(nachweisSchritt(['code', 'auftrag', 'pruefung'])).toBe(1);
    expect(nachweisSchritt(['code', 'pruefung', 'auftrag'])).toBe(2);
    expect(nachweisSchritt(['code', 'rohling'])).toBe(1);
    expect(nachweisSchritt(['code'])).toBe(0);
  });
});
