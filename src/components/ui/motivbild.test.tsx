import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { MOTIVE, motiveDerSeite, motivZuAnker } from '@/bilder/motive';
import { ZUTRITTSBAUSTEIN_KENNUNGEN } from '@/lib/data/systemerklaerungen';
import { motivBildObjekt } from '@/lib/seo/motiv-schema';
import { getSiteUrl } from '@/lib/site-url';

import { EintragsMotiv, Motivbild, MotivReihe, SeitenMotiv } from './motivbild';

/* Motivbild (A-186): Bild, Unterschrift mit „Symbolbild“ (R7) und das ImageObject daneben (R8). */

const motiv = MOTIVE.find((eintrag) => !eintrag.anker)!;
const html = renderToStaticMarkup(<Motivbild motiv={motiv} />);
const ldJson = (markup: string) =>
  [...markup.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]) as { '@graph': Record<string, unknown>[] });
const entschaerft = (text: string) => text.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#x27;/g, "'");

describe('Motivbild', () => {
  it('zeigt das Bild mit Alt-Text und die Unterschrift mit der Kennzeichnung „Symbolbild“', () => {
    expect(html).toContain(`data-motiv="${motiv.id}"`);
    expect(entschaerft(html)).toContain(`alt="${motiv.alt}"`);
    expect(html).toMatch(/<figcaption[^>]*>.+ ·\u00a0Symbolbild<\/figcaption>/);
    expect(html).not.toMatch(/whitespace-nowrap|truncate|line-clamp/);
    expect(entschaerft(html)).toContain(motiv.unterschrift.replace(/\.$/, ''));
    // In Vitest fehlt der Unschärfe-Platzhalter des statischen Imports: dann kein placeholder="blur".
    expect(html).not.toContain('blur(20px)');
  });

  it('bettet genau ein ImageObject mit KI-Herkunft, Unterschrift und Master-Adresse ein', () => {
    const graphen = ldJson(html);
    expect(graphen).toHaveLength(1);
    const [bild] = graphen[0]['@graph'];
    expect(bild).toMatchObject({
      '@type': 'ImageObject',
      '@id': `${getSiteUrl()}${motiv.seite}#bild-${motiv.id}`,
      caption: motiv.unterschrift,
      description: motiv.alt,
      encodingFormat: 'image/webp',
      digitalSourceType: 'https://schema.org/TrainedAlgorithmicMediaDigitalSource',
      creditText: 'SCHLÜSSELMACHER24',
    });
    expect(String(bild.contentUrl)).toMatch(new RegExp(`^${getSiteUrl()}/.+${motiv.id}.*\\.webp$`));
    expect(bild.url).toBe(bild.contentUrl);
    expect(bild).toMatchObject({ width: { value: motiv.breite, unitCode: 'E37' }, height: { value: motiv.hoehe, unitCode: 'E37' } });
    // Keine Lizenz- oder Rechteangaben ohne Inhaber (R10).
    expect(Object.keys(bild)).not.toEqual(expect.arrayContaining(['license']));
    expect(Object.keys(motivBildObjekt(motiv))).not.toContain('acquireLicensePage');
  });

  it('SeitenMotiv und EintragsMotiv zeigen nichts, wo es kein Motiv gibt', () => {
    expect(renderToStaticMarkup(<SeitenMotiv seite="/gibt-es-nicht" />)).toBe('');
    expect(renderToStaticMarkup(<EintragsMotiv seite="/informationsportal/lexikon" anker="gibt-es-nicht" />)).toBe('');
    expect(renderToStaticMarkup(<SeitenMotiv seite={motiv.seite} index={motiveDerSeite(motiv.seite).length} />)).toBe('');
  });

  it('MotivReihe zeigt die Motive der Zutrittsbausteine in deren Reihenfolge, fehlende rücken zusammen', () => {
    const erwartet = ZUTRITTSBAUSTEIN_KENNUNGEN.flatMap((id) => motivZuAnker('/elektronische-zutrittsloesungen', id) ?? []);
    expect(erwartet.length).toBeGreaterThan(0);
    const reihe = renderToStaticMarkup(<MotivReihe seite="/elektronische-zutrittsloesungen" anker={ZUTRITTSBAUSTEIN_KENNUNGEN} />);
    expect([...reihe.matchAll(/data-motiv="([^"]+)"/g)].map((m) => m[1])).toEqual(erwartet.map((eintrag) => eintrag.id));
    expect(ldJson(reihe)).toHaveLength(erwartet.length);
    // Keine leere Spalte: unter vier Motiven drei Spalten am Desktop.
    expect(reihe).toContain(erwartet.length >= 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3');
    expect(renderToStaticMarkup(<MotivReihe seite="/elektronische-zutrittsloesungen" anker={['gibt-es-nicht']} />)).toBe('');
  });
});
