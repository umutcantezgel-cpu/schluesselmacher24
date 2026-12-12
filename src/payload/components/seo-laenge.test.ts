import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

import { TITEL_MAX_PX, titelBreitePx } from '@/lib/titelbreite';
import { Fahrzeugmarken } from '@/payload/collections/Fahrzeugmarken';
import { seoFeld } from '@/payload/fields/gemeinsam';

import { BESCHREIBUNG_MAX, BESCHREIBUNG_MIN, beschreibungAnzeige, titelAnzeige, titelImSuchergebnis } from './seo-laenge';

/* Länge und Breite der SEO-Texte im Admin (FA-25-00): Titel gelb über 580 px samt Zusatz, Beschreibung gelb
 * außerhalb von 120 bis 160 Zeichen; nur Hinweis, kein Speicherverbot. */

describe('Titel: Breite samt Zusatz', () => {
  it('leer ergibt keine Anzeige', () => {
    expect(titelAnzeige('')).toBeNull();
    expect(titelAnzeige('   ')).toBeNull();
    expect(titelAnzeige(undefined)).toBeNull();
  });

  it('misst mit Zusatz wie src/lib/titelbreite.ts, die Startseite so wie eingetragen', () => {
    expect(titelImSuchergebnis('Autoschlüssel kopieren')).toBe('Autoschlüssel kopieren | SCHLÜSSELMACHER24');
    expect(titelImSuchergebnis('Schlüsselwerkstatt in Wetzlar | SCHLÜSSELMACHER24')).toBe('Schlüsselwerkstatt in Wetzlar | SCHLÜSSELMACHER24');
    const anzeige = titelAnzeige('Autoschlüssel kopieren')!;
    expect(anzeige.px).toBe(Math.round(titelBreitePx('Autoschlüssel kopieren | SCHLÜSSELMACHER24')));
    expect(anzeige.zeichen).toBe([...'Autoschlüssel kopieren | SCHLÜSSELMACHER24'].length);
    expect(anzeige.warnung).toBe(false);
    expect(anzeige.text).toContain(`von höchstens ${TITEL_MAX_PX} px`);
  });

  it('gelb erst über 580 px', () => {
    // Breite Buchstaben füllen die 580 px schneller als 60 Zeichen.
    const breit = 'WWWWWWWWWWWWWWWWWWWWWWWW';
    const anzeige = titelAnzeige(breit)!;
    expect(anzeige.px).toBeGreaterThan(TITEL_MAX_PX);
    expect(anzeige.warnung).toBe(true);
    expect(anzeige.text).toContain('Zu breit');
    // Genau an der Grenze: nicht gelb.
    let titel = 'Schlüssel';
    while (titelBreitePx(`${titel}i | SCHLÜSSELMACHER24`) <= TITEL_MAX_PX) titel += 'i';
    expect(titelAnzeige(titel)!.warnung).toBe(false);
    expect(titelAnzeige(`${titel}ii`)!.warnung).toBe(true);
  });
});

describe('Beschreibung: 120 bis 160 Zeichen', () => {
  const text = (n: number) => 'a'.repeat(n);

  it('gelb unter 120 und über 160, sonst nicht', () => {
    expect(beschreibungAnzeige(text(BESCHREIBUNG_MIN - 1))!.warnung).toBe(true);
    expect(beschreibungAnzeige(text(BESCHREIBUNG_MIN))!.warnung).toBe(false);
    expect(beschreibungAnzeige(text(BESCHREIBUNG_MAX))!.warnung).toBe(false);
    expect(beschreibungAnzeige(text(BESCHREIBUNG_MAX + 1))!.warnung).toBe(true);
    expect(beschreibungAnzeige(text(BESCHREIBUNG_MAX + 1))!.text).toContain('Zu lang');
    expect(beschreibungAnzeige(text(80))!.text).toContain('Etwas kurz');
  });

  it('zählt Umlaute als ein Zeichen, leer ergibt keine Anzeige', () => {
    expect(beschreibungAnzeige('Schlüssel für Türen')!.zeichen).toBe(19);
    expect(beschreibungAnzeige('')).toBeNull();
    expect(beschreibungAnzeige(null)).toBeNull();
  });

  it('Texte ohne Gedankenstriche und ohne Entwurfsreste', () => {
    const texte = [titelAnzeige('W'.repeat(40))!.text, beschreibungAnzeige(text(10))!.text, beschreibungAnzeige(text(200))!.text];
    for (const t of texte) {
      expect(t).not.toMatch(/[–—]/);
      expect(t).not.toMatch(/Platzhalter|Demo|Muster/i);
    }
  });
});

describe('Einbindung im Admin', () => {
  const gruppe = seoFeld();
  const feld = (name: string) => gruppe.fields.find((f) => 'name' in f && f.name === name) as {
    admin?: { description?: string; components?: { afterInput?: string[] } };
    maxLength?: number;
  };

  it('Titel und Beschreibung zeigen die Anzeige unter dem Feld, ohne Speicherverbot', () => {
    expect(feld('titel').admin?.components?.afterInput).toEqual(['/payload/components/SeoLaenge#SeoTitelLaenge']);
    expect(feld('beschreibung').admin?.components?.afterInput).toEqual(['/payload/components/SeoLaenge#SeoBeschreibungLaenge']);
    // Die alten Höchstlängen bleiben die einzige harte Grenze.
    expect(feld('titel').maxLength).toBe(90);
    expect(feld('beschreibung').maxLength).toBe(320);
  });

  it('der Hinweis zum Titel nennt die Projektregel (580 px, etwa 60 Zeichen), nicht mehr 40 Zeichen', () => {
    const hinweis = feld('titel').admin?.description ?? '';
    expect(hinweis).toContain('580 px');
    expect(hinweis).toContain('60 Zeichen');
    expect(hinweis).not.toContain('40 Zeichen');
  });

  it('die Modelle der Fahrzeugmarken zeigen dieselbe Anzeige, Namen und Höchstlängen unverändert', () => {
    type Feld = { name?: string; type?: string; fields?: Feld[]; maxLength?: number; admin?: { components?: { afterInput?: string[] } } };
    const kind = (felder: Feld[] | undefined, name: string) => felder?.find((f) => f.name === name);
    const modelle = kind(Fahrzeugmarken.fields as Feld[], 'modelle');
    expect(modelle?.type).toBe('array');
    const seo = kind(modelle?.fields, 'seo');
    expect(seo?.type).toBe('group');
    expect(seo?.fields?.map((f) => f.name)).toEqual(['titel', 'beschreibung', 'noindex']);
    const titel = kind(seo?.fields, 'titel');
    const beschreibung = kind(seo?.fields, 'beschreibung');
    expect(titel).toEqual(feld('titel'));
    expect(beschreibung).toEqual(feld('beschreibung'));
    expect(titel?.admin?.components?.afterInput).toEqual(['/payload/components/SeoLaenge#SeoTitelLaenge']);
    expect(beschreibung?.admin?.components?.afterInput).toEqual(['/payload/components/SeoLaenge#SeoBeschreibungLaenge']);
    expect(titel?.maxLength).toBe(90);
    expect(beschreibung?.maxLength).toBe(320);
  });

  it('die Anzeige ist ein Client-Baustein ohne Serverlogik (A-071)', () => {
    const quelle = readFileSync(path.join(__dirname, 'SeoLaenge.tsx'), 'utf8');
    expect(quelle.startsWith("'use client';")).toBe(true);
    const importe = [...quelle.matchAll(/from '([^']+)'/g)].map((m) => m[1]);
    expect(importe).toEqual(['@payloadcms/ui', './seo-laenge']);
    const rechnung = readFileSync(path.join(__dirname, 'seo-laenge.ts'), 'utf8');
    expect([...rechnung.matchAll(/from '([^']+)'/g)].map((m) => m[1])).toEqual(['../../lib/titelbreite']);
  });
});
