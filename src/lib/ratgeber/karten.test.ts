import { readFileSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { RATGEBER_BILDER, ratgeberBildId, ratgeberKarten, type RatgeberBildId } from './karten';

const lese = <T,>(datei: string): T => JSON.parse(readFileSync(path.join(process.cwd(), 'content', datei), 'utf8')) as T;
const guides = lese<Array<{ slug: string; title: string; excerpt: string; topic: string }>>('guides.json');
const tutorials = lese<Array<{ slug: string; title: string; answer: string; topic: string }>>('tutorials.json');

describe('Ratgeber-Karten (Dokument 09, Abschnitt 2.7; Dokument 12: R01 bis R18)', () => {
  it('ordnet jede Bild-ID genau einem vorhandenen Beitrag zu: R01 bis R08 Ratgeber, R09 bis R18 Tutorials', () => {
    const ids = Object.keys(RATGEBER_BILDER) as RatgeberBildId[];
    expect(ids).toHaveLength(18);
    for (const id of ids) {
      const { art, slug } = RATGEBER_BILDER[id];
      const nummer = Number(id.slice(1));
      expect(art, id).toBe(nummer <= 8 ? 'ratgeber' : 'tutorial');
      const quelle = art === 'ratgeber' ? guides : tutorials;
      expect(quelle.some((eintrag) => eintrag.slug === slug), `${id} → ${slug}`).toBe(true);
    }
    expect(new Set(ids.map((id) => RATGEBER_BILDER[id].slug)).size).toBe(18);
  });

  it('findet die Bild-ID zu einem Beitrag und keine zu einem fremden', () => {
    expect(ratgeberBildId('ratgeber', 'autoschluessel-verloren-was-tun')).toBe('R01');
    expect(ratgeberBildId('tutorial', 'angaben-im-fahrzeugschein')).toBe('R11');
    expect(ratgeberBildId('tutorial', 'autoschluessel-verloren-was-tun')).toBeUndefined();
    expect(ratgeberBildId('ratgeber', 'gibt-es-nicht')).toBeUndefined();
  });

  it('baut die Karten in der genannten Reihenfolge aus den Beiträgen, ohne eigene Texte', () => {
    const karten = ratgeberKarten(['R11', 'R01'], { guides: guides as never, tutorials: tutorials as never });
    const fahrzeugschein = tutorials.find((t) => t.slug === 'angaben-im-fahrzeugschein');
    const verloren = guides.find((g) => g.slug === 'autoschluessel-verloren-was-tun');
    expect(karten).toEqual([
      expect.objectContaining({ bildId: 'R11', href: '/tutorials/angaben-im-fahrzeugschein', titel: fahrzeugschein?.title, text: fahrzeugschein?.answer }),
      expect.objectContaining({ bildId: 'R01', href: '/ratgeber/autoschluessel-verloren-was-tun', titel: verloren?.title, text: verloren?.excerpt }),
    ]);
    expect(karten[1].kicker).toBe('Autoschlüssel');
  });

  it('lässt Karten zu Beiträgen weg, die es nicht veröffentlicht gibt', () => {
    expect(ratgeberKarten(['R01', 'R10'], { guides: [], tutorials: [] })).toEqual([]);
  });
});
