import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import { formatCents } from '@/lib/format';

import type { LeistungsArtikelProps } from './seiten-daten';

/*
 * Leistungsseite (Vorlage T3) über `LeistungsArtikel`: Der Ablauf kommt aus der Rubrik, Anzahlung und
 * Vorlauf aus den Einstellungen (G9). Kein Platzhalter darf roh auf der Seite stehen; die Ratgeber-Karten
 * kommen aus den vorhandenen Beiträgen (R4).
 */

vi.mock('@/lib/spaet-vorladen', () => ({ SpaetVorladen: () => null }));
vi.mock('@/lib/data', async () => {
  const { defaults: standard } = await import('@/lib/data/defaults');
  return {
    getRubriken: async () => standard.rubriken().map((r) => (r.id === 'autoschluessel' ? { ...r, status: 'live' } : r)),
    getSettings: async () => standard.settings(),
    getGuides: async () => standard.guides(),
    getTutorials: async () => standard.tutorials(),
    getPageContent: async () => null,
    getCollection: async () => [],
    getServicePages: async () => [],
    getCities: async () => [],
  };
});

const { LeistungsArtikel } = await import('./seiten-daten');

const props: LeistungsArtikelProps = {
  pfad: '/autoschluessel/schluesselverlust',
  content: null,
  fallback: { headline: 'Autoschlüssel verloren', subline: 'Wir fertigen einen Ersatzschlüssel.', intro: 'Prüfen Sie zuerst, was noch da ist.' },
  eyebrow: 'Leistung',
  crumbs: [
    { href: '/autoschluessel', label: 'Autoschlüssel' },
    { href: '/autoschluessel/schluesselverlust', label: 'Schlüsselverlust' },
  ],
  image: { motif: 'Werkstattfoto', ratio: '4/3', stelle: 'autoschluessel-schluesselverlust' },
  what: { title: 'Was wir machen', paragraphs: ['Wir fräsen den Bart und lernen den Schlüssel an.'] },
  when: { title: 'Was noch da ist', items: [{ title: 'Es funktioniert noch ein Schlüssel', body: 'Dann ist der Aufwand geringer.' }] },
  need: { title: 'Was wir brauchen', items: [{ title: 'Ihr Nachweis beim Termin', body: 'Ausweis und Fahrzeugschein.' }] },
  boundary: { title: 'Was nicht dazugehört', items: [{ title: 'Öffnung', body: 'Eigene Seite.' }] },
  faq: [{ question: 'Frage?', answer: 'Antwort.' }],
  next: { title: 'Der nächste Schritt', lead: 'Geben Sie Ihr Fahrzeug an.', primary: { href: '/autoschluessel/anfrage', label: 'Termin anfragen' } },
};

describe('LeistungsArtikel: Ablauf und Ratgeber aus den Daten', () => {
  it('füllt Anzahlung und Vorlauf aus den Einstellungen; kein Platzhalter bleibt roh stehen', async () => {
    const html = renderToStaticMarkup(await LeistungsArtikel({ ...props, ablaufRubrik: 'autoschluessel' }));
    const einstellungen = defaults.settings();
    const rubrik = defaults.rubriken().find((r) => r.id === 'autoschluessel')!;
    expect(html).toContain('id="ablauf"');
    for (const schritt of rubrik.ablauf) expect(html).toContain(schritt.titel);
    expect(html).not.toMatch(/\{(anzahlung|vorlauf)\}/);
    expect(html).toContain(formatCents(einstellungen.booking.depositCents));
    expect(html).toContain(`${einstellungen.booking.leadTimeDays}\u00a0Tage`);
  });

  it('zeigt ohne Rubrik keinen Ablauf und die Ratgeber nur aus vorhandenen Beiträgen', async () => {
    const html = renderToStaticMarkup(await LeistungsArtikel({ ...props, ratgeber: ['R01', 'R11'] }));
    expect(html).not.toContain('id="ablauf"');
    expect(html).toContain('href="/ratgeber/autoschluessel-verloren-was-tun"');
    expect(html).toContain('href="/tutorials/angaben-im-fahrzeugschein"');
  });
});
