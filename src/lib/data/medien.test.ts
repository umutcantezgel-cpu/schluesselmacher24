import type { TextField } from 'payload';
import { describe, expect, it } from 'vitest';

import { Medien } from '@/payload/collections/Medien';
import { nachAenderung, nachLoeschen } from '@/payload/hooks/revalidate';

import { fuerSeiteFreigegeben, medienFuerSeite, medienPfad } from './medien';
import * as mapping from './payload-mapping';

/*
 * Ein Foto aus der Medienablage erscheint auf der Seite nur mit Alternativtext (Paket FA-INHALT-04). Die eine
 * Prüfung steht in `fuerSeiteFreigegeben`; jede Bildstelle bezieht ihr Foto über `medienFuerSeite`. Teil B ergänzt
 * dort die Angaben zu Kennzeichen und Personen. Alle Bilddaten sind erfunden.
 */

const STAND = '2026-11-28T12:00:00.000Z';
const foto = (alt: unknown, url = '/api/medien/file/testbild.png') =>
  ({ id: 9, alt, url, width: 1600, height: 1200, updatedAt: STAND, createdAt: STAND }) as never;

describe('Medienablage verlangt den Alternativtext', () => {
  it('das Feld „alt“ ist Pflicht, mit Beschreibung für den Betrieb', () => {
    const alt = Medien.fields.find((f) => 'name' in f && f.name === 'alt') as TextField;
    expect(alt.type).toBe('text');
    expect(alt.required).toBe(true);
    expect(String(alt.admin?.description)).toMatch(/zu sehen/);
  });

  it('geänderte oder gelöschte Fotos erneuern die Seiten', () => {
    expect(Medien.hooks?.afterChange).toContain(nachAenderung);
    expect(Medien.hooks?.afterDelete).toContain(nachLoeschen);
  });
});

describe('fuerSeiteFreigegeben: die eine Prüfung', () => {
  it('nur mit Alternativtext; leer oder nur Leerzeichen zählt nicht', () => {
    expect(fuerSeiteFreigegeben({ alt: 'Schlüsselfräse in der Werkstatt' })).toBe(true);
    expect(fuerSeiteFreigegeben({ alt: '' })).toBe(false);
    expect(fuerSeiteFreigegeben({ alt: '   \n' })).toBe(false);
    expect(fuerSeiteFreigegeben({ alt: null as never })).toBe(false);
    expect(fuerSeiteFreigegeben({ alt: undefined as never })).toBe(false);
  });
});

describe('medienFuerSeite', () => {
  it('liefert Pfad, Alternativtext und Maße; die mittlere Größe geht vor dem Original', () => {
    expect(medienFuerSeite(foto('Erfundenes Testbild'))).toEqual({
      url: '/api/medien/file/testbild.png',
      alt: 'Erfundenes Testbild',
      width: 1600,
      height: 1200,
    });
    const mitGroessen = {
      ...(foto(' Erfundenes Testbild ') as object),
      sizes: { mittel: { url: 'https://schluesselmacher24.de/api/medien/file/testbild-960x720.png?prefix=medien', width: 960, height: 720 } },
    };
    expect(medienFuerSeite(mitGroessen as never)).toEqual({
      url: '/api/medien/file/testbild-960x720.png',
      alt: 'Erfundenes Testbild',
      width: 960,
      height: 720,
    });
  });

  it('ohne Alternativtext kein Foto, auch wenn die Datei da ist', () => {
    expect(medienFuerSeite(foto(''))).toBeUndefined();
    expect(medienFuerSeite(foto('  '))).toBeUndefined();
    expect(medienFuerSeite(foto(null))).toBeUndefined();
  });

  it('kein Foto ohne geladenes Dokument oder mit fremder Adresse', () => {
    expect(medienFuerSeite(9)).toBeUndefined();
    expect(medienFuerSeite(null)).toBeUndefined();
    expect(medienFuerSeite(undefined)).toBeUndefined();
    expect(medienFuerSeite(foto('Erfundenes Testbild', 'https://fremd.example/bild.png'))).toBeUndefined();
    expect(medienFuerSeite(foto('Erfundenes Testbild', '/api/kundendateien/file/schein.png'))).toBeUndefined();
  });

  it('jedes Bildfeld der Sammlungen nutzt dieselbe Prüfung: ohne Alternativtext bleibt die Zeichnung', () => {
    const ohne = mapping.bildZuSeite({ motiv: 'Werkstattfoto', format: '4/3', bild: foto('') }, 'Ersatz');
    expect(ohne).toEqual({ motif: 'Werkstattfoto', ratio: '4/3' });
    const mit = mapping.bildZuSeite({ motiv: 'Werkstattfoto', format: '4/3', bild: foto('Fräse mit Rohling') }, 'Ersatz');
    expect(mit.bild?.alt).toBe('Fräse mit Rohling');
  });

  it('medienPfad steht weiter auch in payload-mapping zur Verfügung', () => {
    expect(mapping.medienPfad).toBe(medienPfad);
  });
});
