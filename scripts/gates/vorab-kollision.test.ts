import { afterAll, describe, expect, it } from 'vitest';
import { mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import {
  festeHinweise,
  istHauptprogramm as istKollisionHauptprogramm,
  kollisionen,
  laufe as laufeKollision,
  zaehleAdressen,
} from './vorab-kollision.mjs';

const temporaer: string[] = [];
afterAll(() => {
  for (const ordner of temporaer) rmSync(ordner, { recursive: true, force: true });
});
function neuerOrdner(praefix: string) {
  const ordner = mkdtempSync(join(tmpdir(), praefix));
  temporaer.push(ordner);
  return ordner;
}

describe('Vorab-Kollision', () => {
  const dynamisch = (page: string, regex: string) => ({ page, regex });

  it('meldet eine feste Route, die eine dynamische Route überschreibt', () => {
    const routen = {
      staticRoutes: [{ page: '/katalog/sonder' }],
      dynamicRoutes: [dynamisch('/katalog/[slug]', '^/katalog/([^/]+?)(?:/)?$')],
    };
    const vorab = { routes: { '/katalog/sonder': { srcRoute: '/katalog/[slug]' } } };
    expect(kollisionen(vorab, routen)).toEqual([
      { adresse: '/katalog/sonder', quelle: '/katalog/[slug]', zustaendig: '/katalog/sonder' },
    ]);
  });

  it('meldet eine Adresse, die eine dynamische Route vorab erzeugt, obwohl die erste passende Route eine andere ist', () => {
    const routen = {
      staticRoutes: [],
      dynamicRoutes: [dynamisch('/a/[x]', '^/a/([^/]+?)$'), dynamisch('/a/[y]', '^/a/([^/]+?)$')],
    };
    expect(kollisionen({ routes: { '/a/foo': { srcRoute: '/a/[y]' } } }, routen)).toEqual([
      { adresse: '/a/foo', quelle: '/a/[y]', zustaendig: '/a/[x]' },
    ]);
    expect(kollisionen({ routes: { '/a/foo': { srcRoute: '/a/[x]' } } }, routen)).toEqual([]);
  });

  it('meldet nichts, wenn jede Adresse von ihrer zuständigen Route stammt', () => {
    const routen = {
      staticRoutes: [{ page: '/x' }],
      dynamicRoutes: [dynamisch('/k/[s]', '^/k/([^/]+?)(?:/)?$')],
    };
    const vorab = {
      routes: {
        '/x': { srcRoute: '/x' },
        '/k/a': { srcRoute: '/k/[s]' },
        '/ohne-quelle': { srcRoute: null },
      },
    };
    expect(kollisionen(vorab, routen)).toEqual([]);
  });

  it('zählt Adressen aus dynamischen Routen getrennt von festen Seiten', () => {
    const vorab = {
      routes: {
        '/x': { srcRoute: '/x' },
        '/k/a': { srcRoute: '/k/[s]' },
        '/ohne-quelle': { srcRoute: null },
      },
    };
    expect(zaehleAdressen(vorab)).toEqual({ dynamisch: 1, fest: 2 });
  });

  it('nennt feste Routen im Muster einer dynamischen Route ohne Catch-all, nicht aber im Muster eines Catch-alls', () => {
    const routen = {
      staticRoutes: [{ page: '/sicherheitstechnik/sicherheitscheck' }, { page: '/katalog' }],
      dynamicRoutes: [
        dynamisch('/sicherheitstechnik/[slug]', '^/sicherheitstechnik/([^/]+?)(?:/)?$'),
        dynamisch('/[...unbekannt]', '^/(.+?)(?:/)?$'),
      ],
    };
    expect(festeHinweise(routen)).toEqual([
      { adresse: '/sicherheitstechnik/sicherheitscheck', dynamisch: '/sicherheitstechnik/[slug]' },
    ]);
  });

  it('nimmt Next-Sonderdateien auch mit Hash-Endung aus den Hinweisen aus, gewöhnliche Seiten nicht', () => {
    const routen = {
      staticRoutes: [
        { page: '/opengraph-image-1r33uu' },
        { page: '/sicherheitstechnik/opengraph-image-1r33uu' },
        { page: '/sitemap.xml' },
        { page: '/robots.txt' },
        { page: '/manifest.webmanifest' },
        { page: '/kontakt' },
      ],
      dynamicRoutes: [dynamisch('/[slug]', '^/([^/]+?)(?:/)?$'), dynamisch('/sicherheitstechnik/[slug]', '^/sicherheitstechnik/([^/]+?)(?:/)?$')],
    };
    expect(festeHinweise(routen)).toEqual([{ adresse: '/kontakt', dynamisch: '/[slug]' }]);
  });

  describe('Lauf auf einem Build-Ordner', () => {
    const bauen = (vorab: unknown, routen: unknown) => {
      const bau = neuerOrdner('sm24-bau-');
      writeFileSync(join(bau, 'prerender-manifest.json'), JSON.stringify(vorab));
      writeFileSync(join(bau, 'routes-manifest.json'), JSON.stringify(routen));
      return bau;
    };

    it('ist grün und nennt den festen Hinweis, Exit bleibt 0', () => {
      const bau = bauen(
        { routes: { '/k/a': { srcRoute: '/k/[s]' }, '/x': { srcRoute: '/x' } } },
        {
          staticRoutes: [{ page: '/x' }, { page: '/sicherheitstechnik/sicherheitscheck' }],
          dynamicRoutes: [
            dynamisch('/k/[s]', '^/k/([^/]+?)(?:/)?$'),
            dynamisch('/sicherheitstechnik/[slug]', '^/sicherheitstechnik/([^/]+?)(?:/)?$'),
          ],
        },
      );
      const lauf = laufeKollision(bau);
      expect(lauf.code).toBe(0);
      expect(lauf.zeilen[0]).toBe(
        'Vorab-Kollision GRÜN – 1 Adressen aus dynamischen Routen (1 feste Seiten), jede mit der Fassung ihrer zuständigen Route.',
      );
      expect(lauf.zeilen).toContain(
        'Hinweis: feste Route /sicherheitstechnik/sicherheitscheck liegt im Muster von /sicherheitstechnik/[slug] (ohne Catch-all); die feste Seite hat Vorrang.',
      );
    });

    it('bleibt bei einer Kollision Exit 1, auch mit Hinweisen', () => {
      const bau = bauen(
        { routes: { '/katalog/sonder': { srcRoute: '/katalog/[slug]' } } },
        {
          staticRoutes: [{ page: '/katalog/sonder' }],
          dynamicRoutes: [dynamisch('/katalog/[slug]', '^/katalog/([^/]+?)(?:/)?$')],
        },
      );
      const lauf = laufeKollision(bau);
      expect(lauf.code).toBe(1);
      expect(lauf.zeilen[0]).toContain('ROT');
    });

    it('meldet ein kaputtes Manifest mit Exit 2 und nennt den Pfad', () => {
      for (const datei of ['prerender-manifest.json', 'routes-manifest.json']) {
        const bau = neuerOrdner('sm24-kaputt-');
        writeFileSync(join(bau, 'prerender-manifest.json'), JSON.stringify({ routes: {} }));
        writeFileSync(join(bau, 'routes-manifest.json'), JSON.stringify({ staticRoutes: [], dynamicRoutes: [] }));
        writeFileSync(join(bau, datei), '{ kaputt');
        const lauf = laufeKollision(bau);
        expect(lauf.code).toBe(2);
        expect(lauf.zeilen).toEqual([`Manifest kaputt: ${join(bau, datei)}`]);
      }
    });

    it('meldet ein Vorab-Manifest, dessen routes kein Objekt ist, mit Exit 2 und Pfad', () => {
      const bau = bauen({ routes: [] }, { staticRoutes: [], dynamicRoutes: [] });
      expect(laufeKollision(bau)).toEqual({ code: 2, zeilen: [`Manifest kaputt: ${join(bau, 'prerender-manifest.json')}`] });
    });

    it('meldet einen Vorab-Eintrag ohne srcRoute mit Exit 2 und Pfad', () => {
      const bau = bauen({ routes: { '/x': {} } }, { staticRoutes: [], dynamicRoutes: [] });
      expect(laufeKollision(bau)).toEqual({ code: 2, zeilen: [`Manifest kaputt: ${join(bau, 'prerender-manifest.json')}`] });
    });

    it('nimmt srcRoute null als Seite ohne Quelle an', () => {
      const bau = bauen({ routes: { '/ohne-quelle': { srcRoute: null } } }, { staticRoutes: [], dynamicRoutes: [] });
      expect(laufeKollision(bau).code).toBe(0);
    });

    it('meldet ein Routen-Manifest ohne Liste dynamicRoutes mit Exit 2 und Pfad', () => {
      const bau = bauen({ routes: {} }, { staticRoutes: [] });
      expect(laufeKollision(bau)).toEqual({ code: 2, zeilen: [`Manifest kaputt: ${join(bau, 'routes-manifest.json')}`] });
    });

    it('meldet einen Routen-Eintrag ohne page mit Exit 2 und Pfad', () => {
      const bau = bauen({ routes: {} }, { staticRoutes: [{ regex: '^/x$' }], dynamicRoutes: [] });
      expect(laufeKollision(bau)).toEqual({ code: 2, zeilen: [`Manifest kaputt: ${join(bau, 'routes-manifest.json')}`] });
    });

    it('meldet ein Muster, das sich nicht bauen lässt, mit Exit 2 und Pfad statt mit einem Absturz', () => {
      const bau = bauen({ routes: {} }, { staticRoutes: [], dynamicRoutes: [dynamisch('/k/[s]', '([')] });
      expect(laufeKollision(bau)).toEqual({ code: 2, zeilen: [`Manifest kaputt: ${join(bau, 'routes-manifest.json')}`] });
    });

    it('ist ohne Adressen oder ohne zuständige Route nicht grün, sondern Exit 2', () => {
      const leer = bauen({ routes: {} }, { staticRoutes: [], dynamicRoutes: [] });
      expect(laufeKollision(leer)).toEqual({ code: 2, zeilen: [`Manifest ohne Adressen: ${join(leer, 'prerender-manifest.json')}`] });
      const verwaist = bauen({ routes: { '/k/a': { srcRoute: '/k/[s]' } } }, { staticRoutes: [], dynamicRoutes: [] });
      const lauf = laufeKollision(verwaist);
      expect(lauf.code).toBe(2);
      expect(lauf.zeilen[0]).toContain('Keine zuständige Route für /k/a');
    });

    it('meldet einen fehlenden Build mit Exit 2', () => {
      expect(laufeKollision(neuerOrdner('sm24-leer-')).code).toBe(2);
    });

    it('erkennt das Hauptprogramm auch über einen Symlink', () => {
      const ordner = neuerOrdner('sm24-symlink-');
      const modul = new URL('./vorab-kollision.mjs', import.meta.url);
      const link = join(ordner, 'kollision-link.mjs');
      symlinkSync(modul, link);
      expect(istKollisionHauptprogramm(link, modul)).toBe(true);
      expect(istKollisionHauptprogramm(join(ordner, 'fehlt.mjs'), modul)).toBe(false);
    });
  });
});
