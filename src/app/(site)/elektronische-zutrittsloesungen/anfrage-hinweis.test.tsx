import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { WerOeffnetWas } from '@/components/zutritt/wer-oeffnet-was';

/*
 * Paket B28-OBJEKT-01 (Briefing S. 13): Auf den elektronischen Projektseiten steht oben die Erklärung „Wer soll
 * welche Tür öffnen können?“ ohne technische Versprechen, und ein sichtbarer Knopf „Kostenlos anfragen“ führt in
 * die Projektanfrage. Keine Festpreise für ganze Anlagen.
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/elektronische-zutrittsloesungen',
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    // Bildstellen (FA-INHALT-04): ohne Datenbank keine Fotos, jede Stelle zeigt ihre Zeichnung.
    getBildstellen: async () => ({}),
    getRubrik: async () => null,
    getPageContent: async () => null,
    getHersteller: async () => defaults.hersteller(),
    getSettings: async () => defaults.settings(),
    getKategorien: async () => defaults.kategorien(),
    getCollection: async () => [],
    getSystemerklaerungen: async () => defaults.systemerklaerungen(),
  };
});

vi.mock('@/components/seo/verweise', () => ({ gegenrichtung: async () => [] }));

const { default: Seite } = await import('./page');

const HIER = path.dirname(fileURLToPath(import.meta.url));
const KONFIGURATOR_SEITE = fs.readFileSync(path.join(HIER, 'konfigurator/page.tsx'), 'utf8');
const KONFIGURATOR = fs.readFileSync(path.join(HIER, 'konfigurator/zutritt-konfigurator.tsx'), 'utf8');

/** Sichtbarer Text ohne Tags. */
function text(html: string): string {
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
}

describe('Elektronische Projektseiten: Erklärung und „Kostenlos anfragen“ (B28-OBJEKT-01)', () => {
  it('erklärt „Wer soll welche Tür öffnen können?“ ohne Versprechen zum Garagentor und ohne Festpreis', () => {
    const t = text(renderToStaticMarkup(<WerOeffnetWas />));
    expect(t).toContain('Wer soll welche Tür öffnen können?');
    expect(t).toContain('Gäste öffnen nur ihr Zimmer und die Gemeinschaftsbereiche, die für sie freigegeben sind.');
    expect(t).toContain('Das Personal bekommt andere Berechtigungen');
    expect(t).toContain('Die Verwaltung legt fest, wer wohin darf');
    expect(t).toMatch(/Garagentor .* hängt vom Antrieb ab; das prüfen wir im Einzelfall\./);
    expect(t).not.toMatch(/€|garantiert|jedes Tor|immer öffnet/i);
    expect(renderToStaticMarkup(<WerOeffnetWas knopf />)).toMatch(/href="\/elektronische-zutrittsloesungen\/konfigurator"[^>]*>[\s\S]*Kostenlos anfragen/);
  });

  it('Übersichtsseite: Erklärung oben und „Kostenlos anfragen“ im Kopf und beim Ablauf', async () => {
    const html = renderToStaticMarkup(await Seite());
    const knoepfe = html.match(/href="\/elektronische-zutrittsloesungen\/konfigurator"[^>]*>(?:(?!<\/a>)[\s\S])*Kostenlos anfragen/g) ?? [];
    expect(knoepfe.length).toBeGreaterThanOrEqual(2);
    // Die Erklärung steht vor den Bausteinen, also oben auf der Seite.
    expect(html.indexOf('Wer soll welche Tür öffnen können?')).toBeGreaterThan(-1);
    expect(html.indexOf('Wer soll welche Tür öffnen können?')).toBeLessThan(html.indexOf('Elf Bausteine'));
    expect(html).not.toContain('Bedarf erfassen');
  });

  it('Konfiguratorseite und Anfrage: Erklärung, Knopf im Kopf und „Kostenlos anfragen“ zum Absenden', () => {
    expect(KONFIGURATOR_SEITE).toMatch(/actions=\{\s*<ButtonLink href="#anfrage"[^>]*>\s*Kostenlos anfragen/);
    expect(KONFIGURATOR_SEITE).toMatch(/<Section tight id="anfrage">[\s\S]*<WerOeffnetWas/);
    expect(KONFIGURATOR).toMatch(/submitLabel="Kostenlos anfragen"/);
  });
});
