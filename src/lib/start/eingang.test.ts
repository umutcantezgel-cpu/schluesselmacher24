import { describe, expect, it } from 'vitest';

import { INTRO_KLASSE } from '@/lib/bewegung';

import { EINGANGSKRIPT, TUER_FRIST_MS, TUER_FRUEHESTENS_MS } from './eingang';

function lauf({ klasse = true } = {}) {
  let jetzt = 100;
  const stil = new Map<string, string>();
  let geparst = () => {};
  const bilder: (() => void)[] = [];
  const bild = () => ({ getBoundingClientRect: () => ({ top: 200 }), decode: () => new Promise<void>((fertig) => bilder.push(fertig)) });
  /** Kachelbild unter dem ersten Bildschirm: Es lädt erst beim Blättern und darf die Türen nicht aufhalten (A-201). */
  const spaetesBild = { getBoundingClientRect: () => ({ top: 900 }), decode: () => new Promise<void>(() => {}) };
  new Function('document', 'performance', 'innerHeight', EINGANGSKRIPT)(
    {
      documentElement: {
        classList: { contains: (k: string) => klasse && k === INTRO_KLASSE },
        style: { setProperty: (n: string, w: string) => stil.set(n, w) },
      },
      addEventListener: (_: string, fn: () => void) => (geparst = fn),
      querySelectorAll: () => [bild(), bild(), spaetesBild],
      fonts: { ready: Promise.resolve() },
    },
    { now: () => jetzt },
    800,
  );
  return {
    stil,
    vor: (ms: number) => (jetzt = 100 + ms),
    /** Hero fertig: HTML gelesen, alle Bilder dekodiert. */
    heroDa: async () => {
      geparst();
      bilder.forEach((fertig) => fertig());
      await new Promise((f) => setTimeout(f));
    },
    tueren: () => [stil.get('--vorhang-loesen'), stil.get('--vorhang-heben')],
  };
}

const zeiten = (ms: number) => [`${ms}ms`, `${ms + 350}ms`];

describe('EINGANGSKRIPT: Türen warten auf den Hero (A-198)', () => {
  it('ohne Vorhang rührt es nichts an', () => {
    expect(lauf({ klasse: false }).stil.size).toBe(0);
  });

  it('öffnet zuerst nur zur spätesten Zeit, mit fertigem Hero sofort, aber nie vor dem Ende der Zeichnung', async () => {
    const schnell = lauf();
    expect(schnell.tueren()).toEqual(zeiten(TUER_FRIST_MS));
    schnell.vor(300);
    await schnell.heroDa();
    expect(schnell.tueren()).toEqual(zeiten(TUER_FRUEHESTENS_MS));
    const langsam = lauf();
    langsam.vor(2100);
    await langsam.heroDa();
    expect(langsam.tueren()).toEqual(zeiten(2160));
  });

  it('kommt der Hero erst kurz vor oder nach der Frist, bleibt es bei ihr', async () => {
    const l = lauf();
    l.vor(TUER_FRIST_MS + 200);
    await l.heroDa();
    expect(l.tueren()).toEqual(zeiten(TUER_FRIST_MS));
  });

  it('lädt auf der Startseite keinen Film mehr und speichert nichts im Gerät (A-203)', () => {
    expect(EINGANGSKRIPT).not.toMatch(/Worker|VideoDecoder|canvas|\/schau\//);
    expect(EINGANGSKRIPT).not.toMatch(/Storage|cookie|caches|indexedDB/);
    expect(EINGANGSKRIPT).not.toContain('</');
  });
});
