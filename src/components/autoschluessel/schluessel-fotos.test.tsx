import { readFileSync } from 'node:fs';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { PickedFile } from '@/components/forms/photo-upload';

import { ZYLINDER_PHOTO_SLOTS } from './foto-plaetze-zylinder';
import { KEY_PHOTO_SLOTS, REGISTRATION_EXAMPLE } from './optionen';
import { FOTO_TIPPS, LEERE_SCHLUESSELFOTOS, SchluesselFotoFelder, fotoStand, type SchluesselFotos } from './schluessel-fotos';
import { SchluesselFotoAuswahl, ansichtTauschen, auswahlFehler } from './schluessel-fotos-auswahl';

/* Foto-Station (REQ-06, REQ-07): drei nummerierte Schritte, eine Fassung für jeden Weg. */

const datei = (id: string, status: PickedFile['status'] = 'fertig'): PickedFile => ({
  id,
  name: `${id}.jpg`,
  sizeBytes: 1000,
  mimeType: 'image/jpeg',
  previewUrl: `blob:${id}`,
  status,
  ...(status === 'fehler' ? { fehler: `${id}: Keine Verbindung.` } : {}),
});

const station = (fotos: SchluesselFotos = LEERE_SCHLUESSELFOTOS, mehr: Partial<Parameters<typeof SchluesselFotoFelder>[0]> = {}) =>
  renderToStaticMarkup(<SchluesselFotoFelder fotos={fotos} onChange={() => {}} idVorsilbe="test" {...mehr} />);

/** Farbe des Knopfs „Foto aufnehmen“ je Schritt. */
const betont = (html: string) => [...html.matchAll(/<button type="button" class="([^"]*)"[^>]*>(?:(?!<\/button>)[\s\S])*?Foto aufnehmen<\/button>/g)].map((m) => m[1].includes('bg-primary'));

describe('Foto-Station für den Schlüssel', () => {
  it('führt in drei nummerierten Schritten durch Seite 1, Seite 2 und die Spitze von vorn', () => {
    const html = station();
    const titel = [...html.matchAll(/<span class="sr-only">Schritt (\d): <\/span>([^<]+)</g)].map((m) => `${m[1]} ${m[2]}`);
    expect(titel).toEqual(['1 Seite 1', '2 Schlüssel wenden: Seite 2', '3 Spitze von vorn']);
    expect(html).toContain('Blick auf das Profil');
    for (const tipp of FOTO_TIPPS) expect(html.split(tipp)).toHaveLength(2);
  });

  it('behält Kennungen und Steckplätze der Felder', () => {
    const html = station();
    for (const platz of ['schluessel-vorderseite', 'schluessel-rueckseite', 'schluessel-spitze']) {
      expect(html).toContain(`id="test-${platz}-camera"`);
      expect(html).toContain(`id="test-${platz}-gallery"`);
      expect(html).toContain(`role="group" aria-labelledby="test-${platz}-titel"`);
    }
  });

  it('betont nur den Knopf des nächsten Fotos, ohne Pflicht keinen', () => {
    expect(betont(station())).toEqual([true, false, false]);
    expect(betont(station({ ...LEERE_SCHLUESSELFOTOS, 'schluessel-vorderseite': [datei('a')] }))).toEqual([false, true, false]);
    // Ein gescheiterter Upload zählt nicht: Der Schritt bleibt der nächste und nennt seinen Grund.
    const gescheitert = station({ ...LEERE_SCHLUESSELFOTOS, 'schluessel-vorderseite': [datei('a', 'fehler')] });
    expect(betont(gescheitert)).toEqual([true, false, false]);
    expect(gescheitert).toContain('a: Keine Verbindung.');
    expect(betont(station(LEERE_SCHLUESSELFOTOS, { pflicht: false }))).toEqual([false, false, false]);
    expect(station(LEERE_SCHLUESSELFOTOS, { pflicht: false })).toContain('(freiwillig)');
  });

  it('sagt, wie viele Fotos da sind und welche Ansicht fehlt', () => {
    expect(fotoStand(LEERE_SCHLUESSELFOTOS, true)).toBe('0 von 3 Fotos ausgewählt.');
    const eins = { ...LEERE_SCHLUESSELFOTOS, 'schluessel-rueckseite': [datei('b')] };
    expect(fotoStand(eins, true)).toBe('1 von 3 Fotos ausgewählt. Es fehlen noch: Seite 1 und Spitze von vorn.');
    expect(fotoStand(eins, false)).toBe('1 von 3 Fotos ausgewählt.');
    const zwei = { ...eins, 'schluessel-vorderseite': [datei('a', 'laedt')] };
    expect(fotoStand(zwei, true)).toBe('2 von 3 Fotos ausgewählt. Es fehlt noch: Spitze von vorn.');
    expect(fotoStand({ ...zwei, 'schluessel-spitze': [datei('c')] }, true)).toBe('Alle drei Fotos sind ausgewählt.');
  });

  it('zeigt die Meldung in der Gruppe des fehlenden Platzes (REQ-07)', () => {
    const html = station(LEERE_SCHLUESSELFOTOS, { fehler: { 'schluessel-rueckseite': 'Es fehlt noch ein Foto: Seite 2.' } });
    const gruppen = html.split('role="group"').slice(1);
    expect(gruppen).toHaveLength(3);
    expect(gruppen.map((gruppe) => gruppe.includes('Es fehlt noch ein Foto: Seite 2.'))).toEqual([false, true, false]);
    expect(gruppen[1]).toContain('aria-describedby="test-schluessel-rueckseite-fehler"');
    expect(html).toMatch(/<p id="test-schluessel-rueckseite-fehler"[^>]*role="alert"/);
    expect(station()).not.toContain('role="alert"');
  });

  it('erklärt einen einfachen Schlüssel ohne Tasten, Klappmechanik und Notschlüssel (REQ-16)', () => {
    const zylinder = station(LEERE_SCHLUESSELFOTOS, { art: 'zylinder' });
    expect(station()).toMatch(/Tasten/);
    expect(zylinder).not.toMatch(/Tasten|Klappschlüssel|Smart Key|Notschlüssel|Funk|Autoschlüssel/);
    // Dieselben Ansichten und Steckplätze, eine andere Zeichnung.
    expect(ZYLINDER_PHOTO_SLOTS.map((slot) => [slot.steckplatz, slot.kurz])).toEqual(
      KEY_PHOTO_SLOTS.filter((slot) => slot.required).map((slot) => [slot.steckplatz, slot.kurz]),
    );
    for (const slot of ZYLINDER_PHOTO_SLOTS) expect(slot.example.visual?.params?.typ, slot.kurz).not.toBe('funk');
    expect(zylinder.split('Zeichnung zur Orientierung.')).toHaveLength(ZYLINDER_PHOTO_SLOTS.filter((slot) => !slot.example.bild).length + 1);
  });

  it('zeigt ein Video nur mit hinterlegter Datei', () => {
    expect(station()).not.toContain('<video');
    const html = station(LEERE_SCHLUESSELFOTOS, { video: { src: '/medien/anleitung.mp4', poster: '/medien/anleitung.webp', titel: 'Schlüssel fotografieren' } });
    expect(html).toMatch(/<video controls="" preload="none"[^>]*poster="\/medien\/anleitung\.webp"/);
    expect(html).not.toContain('autoplay');
    expect(html).toContain('Schlüssel fotografieren</figcaption>');
  });
});

describe('Beispiele der Fotoplätze (REQ-06)', () => {
  it('kennt genau die drei Pflichtansichten in der Reihenfolge der Station', () => {
    expect(KEY_PHOTO_SLOTS.filter((slot) => slot.required).map((slot) => slot.steckplatz)).toEqual([
      'schluessel-vorderseite',
      'schluessel-rueckseite',
      'schluessel-spitze',
    ]);
  });

  it('nennt Zeichnungen Zeichnungen und hält für jedes Foto dasselbe Seitenverhältnis frei', () => {
    for (const { example } of KEY_PHOTO_SLOTS) {
      expect(example.ratio).toBe('4/3');
      expect(example.visual, example.motif).toBeDefined();
      expect(example.note).toBe(example.bild ? 'Symbolbild.' : 'Zeichnung zur Orientierung.');
    }
    expect(REGISTRATION_EXAMPLE.note).toBe('Zeichnung zur Orientierung.');
    expect(readFileSync('src/components/autoschluessel/optionen.ts', 'utf8')).not.toContain('Eigene Aufnahme');
    const gezeichnet = KEY_PHOTO_SLOTS.filter((slot) => slot.required && !slot.example.bild);
    expect(station().split('Zeichnung zur Orientierung.')).toHaveLength(gezeichnet.length + 1);
  });
});

describe('Alle drei Fotos auf einmal auswählen (REQ-07)', () => {
  it('bietet einen Knopf mit Mehrfachauswahl', () => {
    const html = renderToStaticMarkup(<SchluesselFotoAuswahl id="alle" plaetze={[{ platz: 'a', name: 'A' }]} onUebernehmen={() => {}} />);
    expect(html).toMatch(/<button [^>]*>(?:(?!<\/button>)[\s\S])*Alle drei Fotos auf einmal auswählen<\/button>/);
    expect(html).toMatch(/<input id="alle" type="file" accept="image\/\*" multiple=""/);
  });

  it('nimmt nur genau drei Fotos an und sagt sonst, was zu tun ist', () => {
    expect(auswahlFehler(3, 3)).toBeNull();
    expect(auswahlFehler(1, 3)).toContain('Sie haben 1 Datei gewählt. Bitte wählen Sie genau 3 Fotos aus');
    expect(auswahlFehler(5, 3)).toContain('Sie haben 5 Dateien gewählt.');
  });

  it('tauscht beim Umsortieren, sodass jede Ansicht genau ein Foto behält', () => {
    const start = ['seite-1', 'seite-2', 'spitze'];
    expect(ansichtTauschen(start, 0, 'spitze')).toEqual(['spitze', 'seite-2', 'seite-1']);
    expect(ansichtTauschen(start, 1, 'seite-2')).toEqual(start);
    let zuordnung = start;
    for (const [stelle, platz] of [[0, 'seite-2'], [2, 'seite-1'], [1, 'spitze']] as const) zuordnung = ansichtTauschen(zuordnung, stelle, platz);
    expect([...zuordnung].sort()).toEqual([...start].sort());
  });
});
