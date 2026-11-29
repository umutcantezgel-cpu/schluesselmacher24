import type { CheckboxField, Field, ImageSize, SelectField, TextField } from 'payload';
import { describe, expect, it } from 'vitest';

import { InterneDateien } from '@/payload/collections/InterneDateien';
import { Kundendateien } from '@/payload/collections/Kundendateien';
import { AUF_DEM_BILD, Medien, aufDemBildFehler } from '@/payload/collections/Medien';
import { nachAenderung, nachLoeschen } from '@/payload/hooks/revalidate';
import { WORTMARKE, wortmarkeAblegen, wortmarkeAnbringen } from '@/payload/hooks/wortmarke';

import { fassungFuerSeite, fuerSeiteFreigegeben, medienFuerSeite, medienPfad, type MedienFreigabe } from './medien';
import * as mapping from './payload-mapping';

/*
 * Ein Foto aus der Medienablage erscheint auf der Seite nur mit Alternativtext (Paket FA-INHALT-04) und mit geklärten
 * Angaben zu Kennzeichen und Personen (FA-INHALT-04B). Die eine Prüfung steht in `fuerSeiteFreigegeben`; jede
 * Bildstelle bezieht ihr Foto über `medienFuerSeite`, das auch die Fassung wählt (mit Haken die Fassung mit
 * Wortmarke). Alle Bilddaten sind erfunden.
 */

const STAND = '2026-11-28T12:00:00.000Z';
const NICHTS: MedienFreigabe['aufDemBild'] = ['nichts'];
const foto = (alt: unknown, url = '/api/medien/file/testbild.png', weiter: object = {}) =>
  ({ id: 9, alt, aufDemBild: NICHTS, url, width: 1600, height: 1200, updatedAt: STAND, createdAt: STAND, ...weiter }) as never;

const feld = <T extends Field>(name: string, felder: Field[] = Medien.fields) => felder.find((f) => 'name' in f && f.name === name) as T | undefined;
const freigabe = (angaben: Partial<MedienFreigabe>): MedienFreigabe => ({ alt: 'Erfundenes Testbild', aufDemBild: NICHTS, ...angaben });

/** Prüfung eines Felds wie beim Speichern (Payload reicht die Feldkonfiguration mit). */
function pruefe(f: SelectField, wert: unknown) {
  const t = (schluessel: string) => schluessel;
  return (f.validate as (w: unknown, o: object) => true | string)(wert, { ...f, req: { t }, data: {}, siblingData: {} });
}

describe('Medienablage: Alternativtext, Angaben zu Kennzeichen und Personen, Wortmarke', () => {
  it('der Alternativtext ist Pflicht, mit Hilfetext und Beispiel', () => {
    const alt = feld<TextField>('alt')!;
    expect(alt.type).toBe('text');
    expect(alt.required).toBe(true);
    expect(String(alt.admin?.description)).toMatch(/zu sehen/);
    expect(String(alt.admin?.description)).toMatch(/etwa: „.+“/);
  });

  it('„Auf dem Bild sind“ ist Pflicht, mit genau drei Möglichkeiten und kurzem Hinweis ohne Rechtsberatung', () => {
    const f = feld<SelectField>('aufDemBild')!;
    expect(f).toMatchObject({ type: 'select', label: 'Auf dem Bild sind', hasMany: true, required: true });
    expect(f.options).toEqual([
      { label: 'Nichts davon', value: 'nichts' },
      { label: 'Fahrzeug mit Kennzeichen', value: 'kennzeichen' },
      { label: 'Personen', value: 'personen' },
    ]);
    expect(AUF_DEM_BILD.map((o) => o.value)).toEqual(['nichts', 'kennzeichen', 'personen']);
    expect(String(f.admin?.description)).toMatch(/Keine Rechtsberatung/);
  });

  it('beim Speichern: leer ist nicht erlaubt, „Nichts davon“ steht allein, Kennzeichen und Personen gehen zusammen', () => {
    const f = feld<SelectField>('aufDemBild')!;
    expect(pruefe(f, [])).toBe('validation:required');
    expect(pruefe(f, undefined)).toBe('validation:required');
    expect(pruefe(f, ['nichts', 'personen'])).toMatch(/„Nichts davon“ passt nicht/);
    expect(pruefe(f, ['gibt-es-nicht'])).toBe('validation:invalidSelection');
    expect(pruefe(f, ['nichts'])).toBe(true);
    expect(pruefe(f, ['kennzeichen', 'personen'])).toBe(true);
    expect(aufDemBildFehler(['kennzeichen'])).toBeNull();
  });

  it('die Bestätigungen erscheinen nur zur passenden Auswahl und sind zunächst aus', () => {
    const kennzeichen = feld<CheckboxField>('kennzeichenUnkenntlich')!;
    const einwilligung = feld<CheckboxField>('einwilligungLiegtVor')!;
    expect(kennzeichen).toMatchObject({ type: 'checkbox', label: 'Kennzeichen unkenntlich gemacht', defaultValue: false });
    expect(einwilligung).toMatchObject({ type: 'checkbox', label: 'Einwilligung der abgebildeten Personen liegt vor', defaultValue: false });
    const zeigt = (f: CheckboxField, auswahl: unknown) => f.admin!.condition!({}, { aufDemBild: auswahl }, {} as never);
    expect(zeigt(kennzeichen, ['kennzeichen'])).toBe(true);
    expect(zeigt(kennzeichen, ['personen'])).toBe(false);
    expect(zeigt(einwilligung, ['kennzeichen', 'personen'])).toBe(true);
    expect(zeigt(einwilligung, ['nichts'])).toBe(false);
    expect(zeigt(einwilligung, undefined)).toBe(false);
  });

  it('Haken „Mit Wortmarke versehen“, Standard aus; eigene Bildgröße mit eigenem Dateinamen', () => {
    expect(feld<CheckboxField>('mitWortmarke')).toMatchObject({ type: 'checkbox', label: 'Mit Wortmarke versehen', defaultValue: false });
    const groessen = (Medien.upload as { imageSizes: ImageSize[] }).imageSizes;
    expect(groessen.map((g) => g.name)).toEqual(['klein', 'mittel', 'gross', WORTMARKE]);
    const marke = groessen.find((g) => g.name === WORTMARKE)!;
    expect(marke).toMatchObject({ width: 960, withoutEnlargement: true });
    expect(marke.generateImageName!({ originalName: 'werkstatt', width: 960, height: 640, extension: 'jpg', sizeName: WORTMARKE })).toBe(
      'werkstatt-wortmarke-960x640.jpg',
    );
  });

  it('Hooks: Wortmarke beim Hochladen, Seiten werden erneuert', () => {
    expect(Medien.hooks?.beforeChange).toEqual([wortmarkeAnbringen]);
    expect(Medien.hooks?.afterChange).toEqual([wortmarkeAblegen, nachAenderung]);
    expect(Medien.hooks?.afterDelete).toContain(nachLoeschen);
  });

  it('Kundenuploads (Kundendateien, interne Dateien) bleiben ohne diese Felder und ohne Wortmarke', () => {
    for (const ablage of [Kundendateien, InterneDateien]) {
      for (const name of ['aufDemBild', 'kennzeichenUnkenntlich', 'einwilligungLiegtVor', 'mitWortmarke']) expect(feld(name, ablage.fields)).toBeUndefined();
      const upload = ablage.upload as { imageSizes?: ImageSize[] };
      expect((upload.imageSizes ?? []).some((g) => g.name === WORTMARKE)).toBe(false);
      expect(ablage.hooks?.beforeChange ?? []).not.toContain(wortmarkeAnbringen);
    }
  });
});

describe('fuerSeiteFreigegeben: die eine Prüfung', () => {
  it('nur mit Alternativtext; leer oder nur Leerzeichen zählt nicht', () => {
    expect(fuerSeiteFreigegeben(freigabe({ alt: 'Schlüsselfräse in der Werkstatt' }))).toBe(true);
    expect(fuerSeiteFreigegeben(freigabe({ alt: '' }))).toBe(false);
    expect(fuerSeiteFreigegeben(freigabe({ alt: '   \n' }))).toBe(false);
    expect(fuerSeiteFreigegeben(freigabe({ alt: null as never }))).toBe(false);
    expect(fuerSeiteFreigegeben(freigabe({ alt: undefined as never }))).toBe(false);
  });

  it('ohne Angabe „Auf dem Bild sind“ nicht (Bestand, der nicht auf der Seite stand)', () => {
    expect(fuerSeiteFreigegeben(freigabe({ aufDemBild: [] }))).toBe(false);
    expect(fuerSeiteFreigegeben(freigabe({ aufDemBild: undefined as never }))).toBe(false);
    expect(fuerSeiteFreigegeben(freigabe({ aufDemBild: null as never }))).toBe(false);
  });

  it('Kennzeichen nur mit „unkenntlich gemacht“, Personen nur mit Einwilligung', () => {
    expect(fuerSeiteFreigegeben(freigabe({ aufDemBild: ['kennzeichen'] }))).toBe(false);
    expect(fuerSeiteFreigegeben(freigabe({ aufDemBild: ['kennzeichen'], kennzeichenUnkenntlich: true }))).toBe(true);
    expect(fuerSeiteFreigegeben(freigabe({ aufDemBild: ['personen'] }))).toBe(false);
    expect(fuerSeiteFreigegeben(freigabe({ aufDemBild: ['personen'], kennzeichenUnkenntlich: true }))).toBe(false);
    expect(fuerSeiteFreigegeben(freigabe({ aufDemBild: ['personen'], einwilligungLiegtVor: true }))).toBe(true);
    expect(fuerSeiteFreigegeben(freigabe({ aufDemBild: ['kennzeichen', 'personen'], einwilligungLiegtVor: true }))).toBe(false);
    expect(fuerSeiteFreigegeben(freigabe({ aufDemBild: ['kennzeichen', 'personen'], kennzeichenUnkenntlich: true, einwilligungLiegtVor: true }))).toBe(true);
    // „Nichts davon“ mit Personen lässt der Admin nicht zu; käme es doch an, gilt die Bestätigung trotzdem.
    expect(fuerSeiteFreigegeben(freigabe({ aufDemBild: ['nichts', 'personen'] }))).toBe(false);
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
    const mitGroessen = foto(' Erfundenes Testbild ', '/api/medien/file/testbild.png', {
      sizes: { mittel: { url: 'https://schluesselmacher24.de/api/medien/file/testbild-960x720.png?prefix=medien', width: 960, height: 720 } },
    });
    expect(medienFuerSeite(mitGroessen)).toEqual({
      url: '/api/medien/file/testbild-960x720.png',
      alt: 'Erfundenes Testbild',
      width: 960,
      height: 720,
    });
  });

  it('die Fassung mit Wortmarke nur mit Haken; ohne diese Fassung bleibt es bei der ohne', () => {
    const sizes = {
      mittel: { url: '/api/medien/file/testbild-960x720.png', width: 960, height: 720 },
      wortmarke: { url: '/api/medien/file/testbild-wortmarke-960x720.png', width: 960, height: 720 },
    };
    expect(medienFuerSeite(foto('Erfundenes Testbild', undefined, { sizes }))?.url).toBe('/api/medien/file/testbild-960x720.png');
    expect(medienFuerSeite(foto('Erfundenes Testbild', undefined, { sizes, mitWortmarke: false }))?.url).toBe('/api/medien/file/testbild-960x720.png');
    expect(medienFuerSeite(foto('Erfundenes Testbild', undefined, { sizes, mitWortmarke: true }))?.url).toBe(
      '/api/medien/file/testbild-wortmarke-960x720.png',
    );
    expect(medienFuerSeite(foto('Erfundenes Testbild', undefined, { sizes: { mittel: sizes.mittel, wortmarke: { url: null } }, mitWortmarke: true }))?.url).toBe(
      '/api/medien/file/testbild-960x720.png',
    );
    // Kleines Foto ohne mittlere Größe: die Fassung mit Wortmarke hat dann die Maße des Originals.
    const klein = foto('Erfundenes Testbild', '/api/medien/file/klein.png', {
      width: 640,
      height: 480,
      mitWortmarke: true,
      sizes: { mittel: { url: null }, wortmarke: { url: '/api/medien/file/klein-wortmarke-640x480.png', width: 640, height: 480 } },
    });
    expect(medienFuerSeite(klein)).toEqual({ url: '/api/medien/file/klein-wortmarke-640x480.png', alt: 'Erfundenes Testbild', width: 640, height: 480 });
    expect(fassungFuerSeite({ ...(klein as object), mitWortmarke: false } as never)).toMatchObject({ url: '/api/medien/file/klein.png' });
  });

  it('ohne Alternativtext kein Foto, auch wenn die Datei da ist', () => {
    expect(medienFuerSeite(foto(''))).toBeUndefined();
    expect(medienFuerSeite(foto('  '))).toBeUndefined();
    expect(medienFuerSeite(foto(null))).toBeUndefined();
  });

  it('ein Foto mit Personen ohne Einwilligung erscheint nicht, auch nicht mit Wortmarke', () => {
    const personen = { aufDemBild: ['personen'], mitWortmarke: true, sizes: { wortmarke: { url: '/api/medien/file/team-wortmarke-960x720.png' } } };
    expect(medienFuerSeite(foto('Erfundenes Testbild mit Personen', undefined, personen))).toBeUndefined();
    expect(medienFuerSeite(foto('Erfundenes Testbild mit Personen', undefined, { ...personen, einwilligungLiegtVor: true }))?.url).toBe(
      '/api/medien/file/team-wortmarke-960x720.png',
    );
  });

  it('kein Foto ohne geladenes Dokument oder mit fremder Adresse', () => {
    expect(medienFuerSeite(9)).toBeUndefined();
    expect(medienFuerSeite(null)).toBeUndefined();
    expect(medienFuerSeite(undefined)).toBeUndefined();
    expect(medienFuerSeite(foto('Erfundenes Testbild', 'https://fremd.example/bild.png'))).toBeUndefined();
    expect(medienFuerSeite(foto('Erfundenes Testbild', '/api/kundendateien/file/schein.png'))).toBeUndefined();
  });

  it('jedes Bildfeld der Sammlungen nutzt dieselbe Prüfung: ohne Freigabe bleibt die Zeichnung', () => {
    const ohne = mapping.bildZuSeite({ motiv: 'Werkstattfoto', format: '4/3', bild: foto('') }, 'Ersatz');
    expect(ohne).toEqual({ motif: 'Werkstattfoto', ratio: '4/3' });
    const kennzeichen = mapping.bildZuSeite({ motiv: 'Werkstattfoto', format: '4/3', bild: foto('Auto vor der Werkstatt', undefined, { aufDemBild: ['kennzeichen'] }) }, 'Ersatz');
    expect(kennzeichen).toEqual({ motif: 'Werkstattfoto', ratio: '4/3' });
    const mit = mapping.bildZuSeite({ motiv: 'Werkstattfoto', format: '4/3', bild: foto('Fräse mit Rohling') }, 'Ersatz');
    expect(mit.bild?.alt).toBe('Fräse mit Rohling');
  });

  it('medienPfad steht weiter auch in payload-mapping zur Verfügung', () => {
    expect(mapping.medienPfad).toBe(medienPfad);
  });
});
