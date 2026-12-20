import { afterEach, describe, expect, it } from 'vitest';

import { lexikon } from '@/lib/portal/lexikon';

import { FUND_IDS, RAETSEL, RAETSEL_IDS, TEIL_IDS, TEIL_NAMEN, naechstesRaetsel, raetselZuFund } from './plan';
import { TEIL_QUELLEN, raetselDaten, saetze } from './raetsel';
import { loesen, sammlungLeeren } from './sammlung';

/*
 * Werkstatt-Spiel (A-190): Plan, Belege aus dem Lexikon (R4) und Sammlung. Ein Rätsel je Übersichtsseite, ein
 * Fundstück je Rätsel, jeder Satz steht wörtlich im Lexikon und nennt das Teil beim Namen.
 */

afterEach(() => sammlungLeeren());

describe('Plan', () => {
  it('sechs Rätsel, jedes mit drei verschiedenen Namen, darunter dem richtigen', () => {
    expect(RAETSEL_IDS).toHaveLength(6);
    for (const id of RAETSEL_IDS) {
      const { wahl, teil } = RAETSEL[id];
      expect(new Set(wahl).size, id).toBe(3);
      expect(wahl, id).toContain(teil);
    }
  });

  it('jedes Teil ist genau einmal Lösung, jedes Fundstück genau einmal Lohn', () => {
    expect(RAETSEL_IDS.map((id) => RAETSEL[id].teil).sort()).toEqual([...TEIL_IDS].sort());
    expect(RAETSEL_IDS.map((id) => RAETSEL[id].fund).sort()).toEqual([...FUND_IDS].sort());
    for (const fund of FUND_IDS) expect(RAETSEL[raetselZuFund(fund)].fund).toBe(fund);
  });

  it('die richtige Antwort steht nicht auf allen Seiten an derselben Stelle', () => {
    const stellen = new Set(RAETSEL_IDS.map((id) => RAETSEL[id].wahl.indexOf(RAETSEL[id].teil)));
    expect(stellen).toEqual(new Set([0, 1, 2]));
  });

  it('das nächste Rätsel folgt der Seitenfolge', () => {
    expect(naechstesRaetsel([])).toBe('informationsportal');
    expect(naechstesRaetsel(['informationsportal', 'tutorials'])).toBe('ratgeber');
    expect(naechstesRaetsel([...RAETSEL_IDS])).toBeNull();
  });
});

describe('Belege aus dem Lexikon (R4)', () => {
  const eintraege = new Map(lexikon().map((e) => [e.id, e]));

  it.each(RAETSEL_IDS)('%s: Satz wörtlich aus dem Lexikon, Tipp ohne Namen, Merkmale ohne Namen', (id) => {
    const daten = raetselDaten(id);
    const [eintragId, absatz] = TEIL_QUELLEN[RAETSEL[id].teil].satz;
    const name = TEIL_NAMEN[RAETSEL[id].teil];
    expect(eintraege.get(eintragId)!.text[absatz]).toContain(daten.satz);
    expect(daten.satz).toContain(name);
    expect(daten.tipp).toContain('…');
    expect(daten.tipp).not.toContain(name);
    expect(daten.merkmale.toLowerCase()).not.toContain(name.toLowerCase());
    expect(daten.lexikon.href).toBe(`/informationsportal/lexikon#begriff-${eintragId}`);
  });

  it('Sätze trennen am Satzende', () => {
    expect(saetze('Eins ist da. Zwei auch! Drei?')).toEqual(['Eins ist da.', 'Zwei auch!', 'Drei?']);
  });
});

describe('Sammlung', () => {
  it('trägt in Seitenfolge ein, doppelt zählt nicht', () => {
    expect(loesen('branchen')).toBe(1);
    expect(loesen('informationsportal')).toBe(2);
    expect(loesen('branchen')).toBe(2);
  });
});
