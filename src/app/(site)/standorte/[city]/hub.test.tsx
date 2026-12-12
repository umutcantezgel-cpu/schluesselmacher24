import { existsSync } from 'node:fs';
import path from 'node:path';

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

/*
 * Großstadt-Hub Köln über die echte Datenschicht im JSON-Modus (content/cities.json, Einstellungen, Rubriken,
 * Ortsstamm), ohne Datenbank und ohne Partner. Prüft, was die Seite verspricht (R4, R9, R13), was sie an
 * Strukturdaten ausgibt (R8) und dass sie ohne Freigabe nicht in Suchmaschinen und Sitemap steht (R2, G8).
 * Wetzlar behält die bisherige Ortsseite.
 */

vi.stubEnv('SM24_DATA', 'json');
vi.mock('next/navigation', async (original) => ({
  ...(await original<typeof import('next/navigation')>()),
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/standorte/koeln',
  useSearchParams: () => new URLSearchParams(),
}));

const { default: Seite, generateMetadata, generateStaticParams } = await import('./page');
const { default: sitemap } = await import('@/app/sitemap');
const { getSettings } = await import('@/lib/data');
const { werkstattAnschrift } = await import('@/lib/orte/ortsseiten');

const params = (city: string) => ({ params: Promise.resolve({ city }) });
const html = async (city: string) => renderToStaticMarkup(await Seite(params(city)));
const text = (markup: string) =>
  markup
    .replace(/<script[\s\S]*?<\/script>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;/g, "'")
    .replace(/\s+/g, ' ');

const SITE = path.resolve(__dirname, '../..');

describe('Hub Köln', async () => {
  const markup = await html('koeln');
  const sichtbar = text(markup);
  const werkstatt = werkstattAnschrift((await getSettings()).company);

  it('hat eine Seite und bleibt ohne Freigabe noindex und außerhalb der Sitemap', async () => {
    expect((await generateStaticParams()).map((p) => p.city)).toContain('koeln');
    const meta = await generateMetadata(params('koeln'));
    expect(meta.robots).toEqual({ index: false, follow: true });
    const urls = (await sitemap()).map((eintrag) => new URL(eintrag.url).pathname);
    expect(urls).not.toContain('/standorte/koeln');
  });

  it('H1 mit dem Ort der Werkstatt aus den Einstellungen, ehrliche Aussage zu Einsätzen vor Ort', () => {
    expect(werkstatt?.city).toBeTruthy();
    expect(markup).toMatch(new RegExp(`<h1[^>]*>Schließanlagen und Schlüssel für Köln, per Versand aus ${werkstatt!.city}</h1>`));
    expect(sichtbar).toContain('Einsätze vor Ort bieten wir in Köln nicht an, auch nicht im Notfall.');
    expect(sichtbar).not.toMatch(/Schlüsseldienst Köln|Notdienst Köln|Anfahrtszeit|Reaktionszeit|Minuten|\b0221\b/);
  });

  it('jeder Weg nennt Abschluss und Nachweis, Nachbestellen mit Sicherungskarte (R13)', () => {
    expect(sichtbar).toContain('Nachweis: Sicherungskarte bei geschützten Profilen');
    expect(sichtbar).toContain('Nachweis: beim Neukauf keiner, weitere Schlüssel nur mit Sicherungskarte');
    expect(sichtbar).toMatch(/Nachweis: [^.]*Fahrzeugschein/);
    expect(markup).toContain('href="/gleichschliessende-zylinder#nachbestellen"');
    expect(markup).toContain('href="/schliessanlagen#nachbestellen"');
  });

  it('jeder Belegverweis zeigt auf einen Eintrag der Quellenliste', () => {
    const verweise = [...markup.matchAll(/href="#(beleg-[a-z0-9-]+)"/g)].map((m) => m[1]);
    expect(verweise.length).toBeGreaterThan(10);
    for (const anker of new Set(verweise)) expect(markup, anker).toContain(`id="${anker}"`);
  });

  it('Werkstatt, Luftlinie und Umland aus Einstellungen und Ortsstamm', () => {
    expect(sichtbar).toContain(`${werkstatt!.street}`);
    expect(sichtbar).toMatch(/118\s?km Luftlinie/);
    expect(sichtbar).toContain('Leverkusen');
    expect(sichtbar).toContain('Rhein-Erft-Kreis');
    // Umland ohne eigene Seiten und ohne Links (R2, R6)
    expect(markup).not.toMatch(/href="\/standorte\/(leverkusen|bonn|huerth)/);
  });

  it('Strukturdaten: nur Webseite und Brotkrumen, kein LocalBusiness, keine FAQ, kein Leistungsgebiet Köln (R8)', () => {
    const daten = [...markup.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
    expect(daten).toContain('BreadcrumbList');
    expect(daten).not.toMatch(/LocalBusiness|Locksmith|FAQPage|areaServed|"Service"/);
  });

  it('alle internen Links führen auf vorhandene Routen', () => {
    const ziele = [...markup.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]);
    for (const ziel of new Set(ziele)) {
      const erstes = ziel.split('/')[1];
      if (!erstes) continue;
      expect(existsSync(path.join(SITE, '(site)', erstes)) || existsSync(path.join(SITE, erstes)), ziel).toBe(true);
    }
  });

  it('keine Gedankenstriche und keine Ausrufezeichen im sichtbaren Text', () => {
    expect(sichtbar).not.toMatch(/[–—!]/);
  });
});

describe('Ortsseite Wetzlar bleibt, wie sie ist', () => {
  it('ohne Hub die bisherige Ortsseite', async () => {
    const markup = await html('wetzlar');
    expect(markup).toMatch(/<h1[^>]*>Schlüssel- und Schließtechnik in Wetzlar<\/h1>/);
    expect(markup).not.toContain('id="quellen"');
  });
});
