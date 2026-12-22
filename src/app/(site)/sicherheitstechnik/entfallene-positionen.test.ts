import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import festartikelRoh from '../../../../content/festartikel.json';
import kategorien from '../../../../content/kategorien.json';
import leistungenRoh from '../../../../content/service-pages.json';
import { BILDREGISTER } from '@/bilder/register';
import { servicePages } from '@/lib/data/defaults/service-pages';
import { KATEGORIE_WISSEN, LEISTUNGS_WISSEN } from '@/lib/leistungen/wissen';
import { NAV_AREAS } from '@/lib/navigation';
import { lexikon } from '@/lib/portal/lexikon';

/*
 * Entfallene Positionen (REQ-53, 21.12.2026): elektrisch gesteuerte Fluchttüranlage, Notausgangsverschluss und Panik-
 * und Alarmtaster bieten wir nicht an. Sie stehen in keiner Navigation, Seite, Leistung und Wissensliste mehr; alte
 * Adressen leiten dauerhaft weiter. Türschließer, elektrischer Türöffner, Codetastatur, Video und Alarm bleiben.
 */

const ENTFALLEN = ['elektrisch-gesteuerte-fluchttueranlage', 'notausgangsverschluss', 'panik-und-alarmtaster'];
const WURZEL = process.cwd();

const artikelSlugs = new Set(festartikelRoh.artikel.map((a) => a.slug));
const leistungen = new Set(leistungenRoh.map((s) => `${s.area}/${s.slug}`));
const begriffe = new Set(lexikon().map((e) => e.id));

/** Inhalte und Quelltext ohne Tests, Migrationen und frühere Startwerte. */
function dateien(ordner: string): string[] {
  return readdirSync(path.join(WURZEL, ordner), { withFileTypes: true }).flatMap((eintrag) => {
    const datei = path.join(ordner, eintrag.name);
    if (eintrag.isDirectory()) return /startwerte|migrations/.test(datei) ? [] : dateien(datei);
    return /\.(tsx?|json|md)$/.test(eintrag.name) && !/\.test\.tsx?$/.test(eintrag.name) ? [datei] : [];
  });
}

describe('Entfallene Positionen der Fluchttür-Elektrik (REQ-53)', () => {
  it('stehen in keiner Leistung, keinem Artikel, keinem Lexikoneintrag und keinem Menüpunkt', () => {
    const menue = NAV_AREAS.flatMap((bereich) => bereich.columns.flatMap((spalte) => spalte.links.map((link) => link.href)));
    const wissen = [...Object.values(LEISTUNGS_WISSEN), ...Object.values(KATEGORIE_WISSEN)];
    for (const slug of ENTFALLEN) {
      expect(leistungenRoh.some((s) => s.slug === slug), slug).toBe(false);
      expect(servicePages().some((s) => s.slug === slug), slug).toBe(false);
      expect(artikelSlugs.has(slug), slug).toBe(false);
      expect(begriffe.has(slug), slug).toBe(false);
      expect(menue.some((href) => href.endsWith(`/${slug}`)), slug).toBe(false);
      expect(wissen.some((z) => z.begriffe.includes(slug)), slug).toBe(false);
    }
    // Die Norm für elektrisch gesteuerte Fluchttüranlagen steht im Portal, aber bei keiner Leistung oder Kategorie.
    expect(wissen.some((z) => z.normen.includes('din-en-13637'))).toBe(false);
    for (const id of ['K38', 'K39', 'L45']) expect(BILDREGISTER[id], id).toBeUndefined();
  });

  it('keine Seite bietet Arbeiten an Notausgangsverschlüssen an; im Portal stehen sie nur bei der Norm', () => {
    const angebot = /Notausgangs(?:-|verschl)/i;
    expect(dateien('src').filter((datei) => angebot.test(readFileSync(path.join(WURZEL, datei), 'utf8')))).toEqual([]);
  });

  it('hinterlassen keinen toten Verweis in Inhalten und Quelltext', () => {
    const verweis = new RegExp(`(?:/sicherheitstechnik/|/artikel/|begriff-|\\.json#)(?:${ENTFALLEN.join('|')})(?![a-z-])`);
    const alle = [...dateien('content'), ...dateien('src')];
    expect(alle.length).toBeGreaterThan(500);
    expect(alle.filter((datei) => verweis.test(readFileSync(path.join(WURZEL, datei), 'utf8')))).toEqual([]);
  });

  it('das übrige Sortiment bleibt vollständig', () => {
    for (const slug of ['videoueberwachung', 'alarmtechnik', 'aussenhautsicherung', 'mechanischer-schutz', 'smarte-funktionen', 'kombinierte-konzepte']) {
      expect(leistungen.has(`sicherheitstechnik/${slug}`), slug).toBe(true);
    }
    expect(leistungen.has('tuer-und-schliesstechnik/tuerschliesser')).toBe(true);
    for (const id of ['tuerschliesser', 'elektrischer-tueroeffner', 'motorschloss', 'codetastatur', 'wandleser']) expect(begriffe.has(id), id).toBe(true);
    for (const slug of ['obenliegender-tuerschliesser', 'bodentuerschliesser', 'elektrischer-tueroeffner', 'motorschloss', 'wandleser']) {
      expect(artikelSlugs.has(slug), slug).toBe(true);
    }
  });
});

describe('Weiterleitungen der entfallenen Adressen (REQ-52, REQ-53)', () => {
  beforeEach(() => {
    vi.stubEnv('SM24_SCHAUFENSTER_DATEI', undefined);
  });
  afterEach(() => vi.unstubAllEnvs());

  it('führen dauerhaft und ohne Kette auf vorhandene Seiten', async () => {
    vi.resetModules();
    const { default: config } = await import('../../../../next.config');
    const liste = await config.redirects!();
    const ziele: Record<string, string> = {
      '/sicherheitstechnik/panik-und-alarmtaster': '/sicherheitstechnik',
      '/artikel/notausgangsverschluss': '/artikel/panikschloss-auf-anfrage',
      '/artikel/elektrisch-gesteuerte-fluchttueranlage': '/artikel/kategorie/panikschloesser',
      ...Object.fromEntries([18, 19, 21, 23].map((serie) => [`/artikel/bks-panikschloss-serie-${serie}`, '/artikel/panikschloss-auf-anfrage'])),
    };
    for (const [source, destination] of Object.entries(ziele)) {
      expect(liste).toContainEqual({ source, destination, permanent: true });
      expect(liste.some((w) => w.source === destination), destination).toBe(false);
      // Eine Weiterleitung greift vor der Seite: Unter der alten Adresse darf kein Artikel mehr stehen.
      if (source.startsWith('/artikel/')) expect(artikelSlugs.has(source.slice('/artikel/'.length)), source).toBe(false);
    }
    expect(existsSync(path.join(WURZEL, 'src/app/(site)/sicherheitstechnik/page.tsx'))).toBe(true);
    expect(artikelSlugs.has('panikschloss-auf-anfrage')).toBe(true);
    expect(kategorien.some((k) => k.slug === 'panikschloesser')).toBe(true);
  });
});
