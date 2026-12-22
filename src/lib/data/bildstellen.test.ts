import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

import type { ArrayField, SelectField, UploadField } from 'payload';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Bildstellen } from '@/payload/globals/Bildstellen';
import { Fahrzeugmarken } from '@/payload/collections/Fahrzeugmarken';
import { istTeam } from '@/payload/access/rollen';
import { nachAenderung, nachGlobalAenderung, nachLoeschen } from '@/payload/hooks/revalidate';
import type { ImageSlot, InfoHint, MediaImage } from '@/lib/types';

import { bildstellenAusGlobal, bildstellenGeprueft, doppelteBildstellen } from './bildstellen';
import { fotosFuer, hinweisMitFoto, mitFoto } from '@/components/ui/bildstelle';
import { BILDSTELLEN, BILDSTELLEN_SCHLUESSEL, bildstellenBeschriftung, istBildstelle } from './bildstellen-liste';
import { defaults } from './defaults';
import { fahrzeugmarkeZuSeite } from './payload-mapping';

/*
 * Bildstellen mit fester Zeichnung aus dem Admin füllen (Paket FA-INHALT-04, Teil A): Liste ↔ Code, Global im
 * Admin, Zuordnung aus dem Global, Rückfall ohne Datenbank, Übergabe an die Bildstelle, Erneuerung der Seiten und
 * Skript-Gewicht. Alle Bilddaten sind erfunden; es gibt keine Fotos im Projekt (G13).
 */

const STAND = '2026-11-28T12:00:00.000Z';
const WURZEL = process.cwd();
const foto = (id: number, alt: string, datei = `testbild-${id}.png`) =>
  ({ id, alt, aufDemBild: ['nichts'], url: `/api/medien/file/${datei}`, width: 960, height: 720, updatedAt: STAND, createdAt: STAND }) as never;
const bild = (datei: string, alt = 'Erfundenes Testbild, einfarbig'): MediaImage => ({ url: `/api/medien/file/${datei}`, alt });

/** Alle Quelldateien unter src, ohne Tests und erzeugte Typen. */
function quelldateien(ordner = path.join(WURZEL, 'src')): string[] {
  return readdirSync(ordner).flatMap((name) => {
    const voll = path.join(ordner, name);
    if (statSync(voll).isDirectory()) return quelldateien(voll);
    if (!/\.(ts|tsx)$/.test(name) || /\.test\.tsx?$/.test(name) || name === 'payload-types.ts') return [];
    return [voll];
  });
}
const lesen = (datei: string) => readFileSync(path.join(WURZEL, datei), 'utf8');

describe('Liste der Bildstellen', () => {
  it('jeder Schlüssel einmal, klein mit Bindestrich, jede Angabe gefüllt', () => {
    expect(new Set(BILDSTELLEN_SCHLUESSEL).size).toBe(BILDSTELLEN.length);
    for (const b of BILDSTELLEN) {
      expect(b.schluessel).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      for (const text of [b.seite, b.lage, b.motiv]) expect(text.trim(), b.schluessel).not.toBe('');
      expect(['16/9', '4/3', '1/1', '3/2']).toContain(b.format);
      expect(['foto', 'zeichnung']).toContain(b.art);
    }
  });

  it('Beschriftungen im Admin: ohne Gedankenstrich und ohne Wörter, die als Entwurfsrest gelten', () => {
    for (const b of BILDSTELLEN) {
      const text = bildstellenBeschriftung(b);
      expect(text, b.schluessel).not.toMatch(/[–—]/);
      expect(text, b.schluessel).not.toMatch(/platzhalter|demo|muster|todo|lorem|nach Foto|\[\p{L}/iu);
    }
    expect(bildstellenBeschriftung(BILDSTELLEN[0])).toBe(
      'Startseite › Beratungsband: Schlüsselfräse mit Autoschlüssel in Bearbeitung (Querformat 4:3)',
    );
    expect(bildstellenBeschriftung(BILDSTELLEN.find((b) => b.schluessel === 'standorte-kopf')!)).toMatch(/\(Zeichnung, breit 16:9\)$/);
  });

  it('istBildstelle kennt nur Schlüssel der Liste', () => {
    expect(istBildstelle('startseite-kopf')).toBe(true);
    expect(istBildstelle('gibt-es-nicht')).toBe(false);
    expect(istBildstelle(7)).toBe(false);
    expect(istBildstelle(null)).toBe(false);
  });
});

describe('Liste ↔ Code: keine verwaisten Schlüssel', () => {
  const dateien = quelldateien();
  const verwendet = new Map<string, string[]>();
  for (const datei of dateien) {
    const text = readFileSync(datei, 'utf8');
    for (const treffer of text.matchAll(/stelle: (?:[^?\n]*\? )?'([a-z0-9-]+)'(?: : '([a-z0-9-]+)')?/g)) {
      for (const schluessel of treffer.slice(1).filter(Boolean)) {
        verwendet.set(schluessel, [...(verwendet.get(schluessel) ?? []), path.relative(WURZEL, datei)]);
      }
    }
  }

  it('jeder Schlüssel der Liste steht an mindestens einer Bildstelle im Code', () => {
    expect(BILDSTELLEN_SCHLUESSEL.filter((s) => !verwendet.has(s))).toEqual([]);
  });

  it('jede Bildstelle im Code nennt einen Schlüssel der Liste', () => {
    expect([...verwendet.keys()].filter((s) => !istBildstelle(s))).toEqual([]);
  });

  it('jede Datei mit Bildstelle reicht das Foto weiter, oder ihr Verbraucher tut es', () => {
    // Daten ohne eigene Darstellung und die Stelle, die das Foto an ihre Bildstellen reicht.
    const VERBRAUCHER: Record<string, Array<{ datei: string; aufruf: string }>> = {
      'src/components/autoschluessel/key-kinds.tsx': [
        { datei: 'src/app/(site)/autoschluessel/marken/page.tsx', aufruf: 'hinweisMitFoto(KEY_KIND_HINT, fotos)' },
        { datei: 'src/app/(site)/autoschluessel/marken/[make]/page.tsx', aufruf: 'hinweisMitFoto(KEY_KIND_HINT, fotos)' },
        { datei: 'src/app/(site)/autoschluessel/marken/[make]/[model]/page.tsx', aufruf: 'hinweisMitFoto(KEY_KIND_HINT, fotos)' },
      ],
      'src/components/zutritt/objekte.ts': [
        { datei: 'src/components/zutritt/objekt-seite.tsx', aufruf: 'mitFoto(objekt.bild, fotos)' },
        { datei: 'src/components/zutritt/objekt-seite.tsx', aufruf: 'mitFoto(objekt.planungBild, fotos)' },
      ],
    };
    const mitStelle = [...new Set([...verwendet.values()].flat())];
    for (const datei of mitStelle) {
      const verbraucher = VERBRAUCHER[datei];
      if (verbraucher) {
        for (const v of verbraucher) expect(lesen(v.datei), `${datei} → ${v.datei}`).toContain(v.aufruf);
      } else {
        expect(lesen(datei), datei).toMatch(/\b(?:mitFoto|hinweisMitFoto)\(/);
      }
    }
    // Alle Verbraucher der Objektseiten reichen die Fotos durch.
    for (const objekt of ['hotels', 'klinik-und-pflege', 'behoerden-und-verwaltung', 'gewerbe-und-betriebe']) {
      expect(lesen(`src/app/(site)/elektronische-zutrittsloesungen/${objekt}/page.tsx`)).toContain('fotos={fotos}');
    }
  });

  it('Client-Bausteine bekommen genau die Fotos ihrer Bildstellen (fotosFuer auf der Seite)', () => {
    const CLIENT: Array<{ datei: string; seite: string }> = [
      ...['kundentyp-objekt', 'bestand-erweiterung', 'berechtigungen'].map((schritt) => ({
        datei: `src/app/(site)/schliessanlagen/konfigurator/schritte/${schritt}.tsx`,
        seite: 'src/app/(site)/schliessanlagen/konfigurator/page.tsx',
      })),
      { datei: 'src/app/(site)/sicherheitstechnik/sicherheitscheck/sicherheitscheck.tsx', seite: 'src/app/(site)/sicherheitstechnik/sicherheitscheck/page.tsx' },
      { datei: 'src/app/(site)/warenkorb/warenkorb-ansicht.tsx', seite: 'src/app/(site)/warenkorb/page.tsx' },
      { datei: 'src/app/(site)/autoschluessel/anfrage/assistent.tsx', seite: 'src/app/(site)/autoschluessel/anfrage/page.tsx' },
    ];
    for (const { datei, seite } of CLIENT) {
      const schluessel = [...verwendet].filter(([, orte]) => orte.includes(datei)).map(([s]) => s);
      expect(schluessel.length, datei).toBeGreaterThan(0);
      const text = lesen(seite);
      expect(text, seite).toContain('fotosFuer(');
      for (const s of schluessel) expect(text, `${seite}: ${s}`).toContain(`'${s}'`);
    }
  });
});

describe('Global „Bildstellen“ im Admin', () => {
  const fotos = Bildstellen.fields.find((f) => 'name' in f && f.name === 'fotos') as ArrayField;
  const stelle = fotos.fields.find((f) => 'name' in f && f.name === 'stelle') as SelectField;
  const upload = fotos.fields.find((f) => 'name' in f && f.name === 'bild') as UploadField;
  const pruefen = (zeilen: unknown) => (fotos.validate as (wert: unknown) => true | string)(zeilen);

  it('Auswahl genau aus der Liste, Pflicht; Foto aus der Medienablage, Pflicht', () => {
    expect(Bildstellen.slug).toBe('bildstellen');
    expect(stelle.required).toBe(true);
    expect(stelle.options).toEqual(BILDSTELLEN.map((b) => ({ label: bildstellenBeschriftung(b), value: b.schluessel })));
    expect(upload.type).toBe('upload');
    expect(upload.relationTo).toBe('medien');
    expect(upload.required).toBe(true);
    expect(fotos.maxRows).toBe(BILDSTELLEN.length);
    expect(fotos.fields.map((f) => ('name' in f ? f.name : f.type))).toEqual(['stelle', 'bild']);
  });

  it('jede Stelle nur einmal: die Meldung nennt die Stelle im Klartext', () => {
    expect(pruefen([{ stelle: 'startseite-kopf', bild: 1 }, { stelle: 'kontakt-eingang', bild: 2 }])).toBe(true);
    expect(pruefen([])).toBe(true);
    expect(pruefen(undefined)).toBe(true);
    const meldung = pruefen([{ stelle: 'startseite-kopf', bild: 1 }, { stelle: 'startseite-kopf', bild: 2 }]);
    expect(meldung).toMatch(/^Jede Bildstelle darf es nur einmal geben\. Doppelt: Startseite › Beratungsband: /);
    expect(doppelteBildstellen([{ stelle: 'a' }, { stelle: 'b' }, { stelle: 'a' }, { stelle: '' }, null, 'x'])).toEqual(['a']);
  });

  it('nur das Team liest und ändert; jede Änderung erneuert die Seiten', () => {
    expect(Bildstellen.access?.read).toBe(istTeam);
    expect(Bildstellen.access?.update).toBe(istTeam);
    expect(Bildstellen.hooks?.afterChange).toContain(nachGlobalAenderung);
  });

  it('Texte im Admin ohne Gedankenstrich und ohne Wörter, die als Entwurfsrest gelten', () => {
    const texte = [
      String(Bildstellen.admin?.description),
      String(fotos.admin?.description),
      String(stelle.admin?.description),
      String(upload.admin?.description),
    ];
    for (const text of texte) {
      expect(text).not.toMatch(/[–—]/);
      expect(text).not.toMatch(/platzhalter|demo|muster|todo/i);
    }
  });
});

describe('Foto der Modellseite (Fahrzeugmarken › Modelle)', () => {
  const modelle = Fahrzeugmarken.fields.find((f) => 'name' in f && f.name === 'modelle') as ArrayField;
  const feld = modelle.fields.find((f) => 'name' in f && f.name === 'bild') as UploadField;
  const marke = (bildDesModells: unknown) =>
    ({
      id: 1,
      kennung: 'testmarke',
      slug: 'testmarke',
      name: 'Testmarke',
      preisgruppe: { id: 1, kennung: 'standard' },
      modelle: [{ name: 'Alpha', slug: 'alpha', baujahrVon: 2010, schluesselarten: ['funk'], fahrzeugVorOrt: true, bild: bildDesModells }],
      updatedAt: STAND,
      createdAt: STAND,
    }) as never;

  it('ein freiwilliges Feld aus der Medienablage; Änderungen erneuern die Seiten', () => {
    expect(feld.type).toBe('upload');
    expect(feld.relationTo).toBe('medien');
    expect(feld.required).toBeFalsy();
    expect(Fahrzeugmarken.hooks?.afterChange).toContain(nachAenderung);
    expect(Fahrzeugmarken.hooks?.afterDelete).toContain(nachLoeschen);
  });

  it('die Seite bekommt das Foto nur mit Alternativtext', () => {
    expect(fahrzeugmarkeZuSeite(marke(foto(4, 'Funkschlüssel der Testmarke Alpha'))).models[0].bild).toEqual({
      url: '/api/medien/file/testbild-4.png',
      alt: 'Funkschlüssel der Testmarke Alpha',
      width: 960,
      height: 720,
    });
    expect(fahrzeugmarkeZuSeite(marke(foto(4, ''))).models[0].bild).toBeUndefined();
    expect(fahrzeugmarkeZuSeite(marke(4)).models[0].bild).toBeUndefined();
    expect(fahrzeugmarkeZuSeite(marke(null)).models[0]).not.toHaveProperty('bild');
  });
});

describe('Zuordnung aus dem Global', () => {
  it('nur bekannte Stellen und nur Fotos mit Alternativtext; bei doppelter Stelle gilt die erste', () => {
    const fotos = bildstellenAusGlobal({
      fotos: [
        { stelle: 'startseite-kopf', bild: foto(1, 'Erfundenes Testbild eins') },
        { stelle: 'startseite-kopf', bild: foto(2, 'Erfundenes Testbild zwei') },
        { stelle: 'kontakt-eingang', bild: foto(3, '') },
        { stelle: 'gibt-es-nicht', bild: foto(4, 'Erfundenes Testbild vier') },
        { stelle: 'vor-ort-montage', bild: 5 },
        { stelle: 'standorte-kopf', bild: foto(6, 'Erfundenes Testbild sechs', '../kundendateien/file/x.png') },
        { stelle: 'kontakt-anfahrt', bild: null },
      ],
    });
    expect(fotos).toEqual({
      'startseite-kopf': { url: '/api/medien/file/testbild-1.png', alt: 'Erfundenes Testbild eins', width: 960, height: 720 },
    });
  });

  it('leeres oder fehlendes Global ergibt eine leere Zuordnung', () => {
    expect(bildstellenAusGlobal(null)).toEqual({});
    expect(bildstellenAusGlobal(undefined)).toEqual({});
    expect(bildstellenAusGlobal({ fotos: null })).toEqual({});
    expect(bildstellenAusGlobal({ fotos: [] })).toEqual({});
  });

  it('gelesene Zuordnung wird geprüft übernommen; Unlesbares ergibt eine leere Zuordnung', () => {
    expect(
      bildstellenGeprueft({
        'startseite-kopf': { url: 'https://schluesselmacher24.de/api/medien/file/a.png?prefix=medien', alt: ' Testbild ', width: 960, height: 720 },
        'kontakt-eingang': { url: '/api/medien/file/b.png', alt: '' },
        'gibt-es-nicht': { url: '/api/medien/file/c.png', alt: 'Testbild' },
        'standorte-kopf': { url: 'https://fremd.example/d.png', alt: 'Testbild' },
        'vor-ort-montage': 'kein Foto',
      }),
    ).toEqual({ 'startseite-kopf': { url: '/api/medien/file/a.png', alt: 'Testbild', width: 960, height: 720 } });
    for (const kaputt of [null, undefined, [], 'text', 7]) expect(bildstellenGeprueft(kaputt)).toEqual({});
  });
});

describe('Übergabe an die Bildstelle', () => {
  const slot: ImageSlot = { stelle: 'kontakt-eingang', motif: 'Foto des Betriebs', ratio: '4/3' };

  it('mitFoto setzt das Foto der Stelle; ohne Foto bleibt die Bildstelle dieselbe', () => {
    expect(mitFoto(slot, { 'kontakt-eingang': bild('eingang.png') })).toEqual({ ...slot, bild: bild('eingang.png') });
    expect(mitFoto(slot, {})).toBe(slot);
    expect(mitFoto(slot, undefined)).toBe(slot);
    expect(mitFoto(slot, { 'kontakt-anfahrt': bild('anfahrt.png') })).toBe(slot);
    const ohneStelle: ImageSlot = { motif: 'Ohne Schlüssel', ratio: '4/3' };
    expect(mitFoto(ohneStelle, { 'kontakt-eingang': bild('eingang.png') })).toBe(ohneStelle);
  });

  it('ein Foto aus dem Datensatz bleibt vorn', () => {
    const mitBild: ImageSlot = { ...slot, bild: bild('eigenes.png') };
    expect(mitFoto(mitBild, { 'kontakt-eingang': bild('eingang.png') })).toBe(mitBild);
  });

  it('hinweisMitFoto setzt das Foto der Grafik im Infokasten; ohne Grafik oder Foto bleibt der Hinweis derselbe', () => {
    const hinweis: InfoHint = { title: 'Titel', body: 'Text', figure: { stelle: 'autoschluessel-transponder', motif: 'Makroaufnahme', ratio: '3/2' } };
    const mit = hinweisMitFoto(hinweis, { 'autoschluessel-transponder': bild('transponder.png') });
    expect(mit).toEqual({ ...hinweis, figure: { ...hinweis.figure, bild: bild('transponder.png') } });
    expect(hinweis.figure?.bild).toBeUndefined();
    expect(hinweisMitFoto(hinweis, {})).toBe(hinweis);
    const ohneGrafik: InfoHint = { title: 'Titel', body: 'Text' };
    expect(hinweisMitFoto(ohneGrafik, { 'autoschluessel-transponder': bild('transponder.png') })).toBe(ohneGrafik);
  });

  it('fotosFuer gibt nur die genannten Stellen weiter', () => {
    const alle = { 'kontakt-eingang': bild('a.png'), 'startseite-kopf': bild('b.png') };
    expect(fotosFuer(alle, ['kontakt-eingang', 'kontakt-anfahrt'])).toEqual({ 'kontakt-eingang': bild('a.png') });
    expect(fotosFuer({}, ['kontakt-eingang'])).toEqual({});
  });
});

describe('getBildstellen: die Seite bricht nie', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.doUnmock('@/lib/data/json-adapter');
    vi.resetModules();
  });

  it('ohne Datenbank (JSON-Modus) ist die Zuordnung leer, jede Stelle zeigt ihre Zeichnung', async () => {
    expect(defaults.bildstellen()).toEqual({});
    vi.stubEnv('SM24_DATA', 'json');
    vi.resetModules();
    const { getBildstellen } = await import('@/lib/data');
    expect(await getBildstellen()).toEqual({});
  });

  it('bei einem Lesefehler ist die Zuordnung leer', async () => {
    vi.stubEnv('SM24_DATA', 'json');
    vi.resetModules();
    vi.doMock('@/lib/data/json-adapter', () => ({
      JsonFileAdapter: class {
        readonly name = 'kaputt';
        readonly writable = false;
        async read() {
          throw new Error('Testfehler beim Lesen');
        }
      },
    }));
    const warnung = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { getBildstellen } = await import('@/lib/data');
    expect(await getBildstellen()).toEqual({});
    expect(warnung).toHaveBeenCalledWith(expect.stringContaining('Bildstellen nicht lesbar'), 'Testfehler beim Lesen');
    warnung.mockRestore();
  });
});

describe('Skript-Gewicht (A-071)', () => {
  it('die Übergabe an Client-Bausteine lädt weder Liste noch Datenschicht: nur Typ-Importe', () => {
    const text = lesen('src/components/ui/bildstelle.ts');
    const importe = [...text.matchAll(/^import .*$/gm)].map((m) => m[0]);
    expect(importe.length).toBeGreaterThan(0);
    for (const zeile of importe) {
      expect(zeile).toMatch(/^import type /);
      expect(zeile).not.toMatch(/@\/lib\/data/);
    }
  });

  it('die Bildstelle bleibt ein Serverbaustein ohne Datenzugriff', () => {
    for (const datei of ['src/components/ui/image-placeholder.tsx', 'src/components/ui/bild-flaeche.tsx', 'src/components/ui/kopf-bildstelle.tsx']) {
      const text = lesen(datei);
      expect(text, datei).not.toMatch(/^['"]use client['"]/m);
      expect(text, datei).not.toMatch(/from '@\/lib\/data/);
    }
  });

  it('das vorrangige Laden steht nur im Kopfbild, das kein Client-Baustein lädt', () => {
    // FotoFlaeche landet über InfoTip und das Upload-Feld auch im Browser; ImagePlaceholder setzt darauf auf.
    for (const datei of ['src/components/ui/image-placeholder.tsx', 'src/components/ui/bild-flaeche.tsx']) {
      expect(lesen(datei), datei).not.toMatch(/fetchPriority|loading=/);
    }
    const clientDateien = quelldateien().filter((d) => /^['"]use client['"]/m.test(readFileSync(d, 'utf8')));
    expect(clientDateien.length).toBeGreaterThan(20);
    for (const datei of clientDateien) expect(readFileSync(datei, 'utf8'), datei).not.toContain('kopf-bildstelle');
  });
});
