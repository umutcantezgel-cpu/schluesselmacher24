import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

/* Der Fuß steht im Root-Layout: Ein Datenbankfehler darf die Seite nicht brechen. */

const zustand = { fehler: true };

vi.mock('@/lib/data', async () => {
  const { echteEinstellungen } = await import('@/lib/rechtliches/test-hilfen');
  const { defaults } = await import('@/lib/data/defaults');
  return {
    getSettings: async () => {
      if (zustand.fehler) throw new Error('Datenbank nicht erreichbar');
      return echteEinstellungen();
    },
    getRubriken: async () => {
      if (zustand.fehler) throw new Error('Datenbank nicht erreichbar');
      return defaults.rubriken();
    },
  };
});

const { SiteFooter, KI_SATZ, kiSatzNoetig } = await import('./site-footer');
const { BILDREGISTER } = await import('@/bilder/register');
const { defaults } = await import('@/lib/data/defaults');
const { NAV_AREAS, WIDERRUF_BUTTON } = await import('@/lib/navigation');

describe('SiteFooter', () => {
  it('fällt bei einem Datenbankfehler auf die Standardwerte zurück', async () => {
    const fehler = vi.spyOn(console, 'error').mockImplementation(() => {});
    const html = renderToStaticMarkup(await SiteFooter());
    expect(html).toContain('SCHLÜSSELMACHER');
    expect(html).toContain('Impressum');
    // Standardwerte sind Platzhalter: keine Anschrift.
    expect(html).not.toContain('Langgasse');
    expect(fehler).toHaveBeenCalledWith(expect.stringContaining('[fuss]'), expect.any(Error));
    fehler.mockRestore();
  });

  it('zeigt mit Datenbank die gepflegten Firmendaten', async () => {
    zustand.fehler = false;
    const html = renderToStaticMarkup(await SiteFooter());
    expect(html).toContain('Langgasse 61');
  });

  it('nennt „Mein Konto“ nur, wenn Datenbank und Mailversand eingerichtet sind (E-14)', async () => {
    zustand.fehler = false;
    expect(renderToStaticMarkup(await SiteFooter())).not.toContain('Mein Konto');
    for (const [name, wert] of [
      ['SM24_DATA', undefined],
      ['DATABASE_URL', 'postgres://test'],
      ['MAIL_PROVIDER', 'resend'],
      ['MAIL_API_KEY', 're_test'],
      ['MAIL_FROM_ADDRESS', 'info@example.com'],
    ] as const) {
      vi.stubEnv(name, wert);
    }
    expect(renderToStaticMarkup(await SiteFooter())).toMatch(/href="\/konto"[^>]*>Mein Konto</);
    vi.stubEnv('SM24_KUNDENKONTO', 'aus');
    expect(renderToStaticMarkup(await SiteFooter())).not.toContain('Mein Konto');
    vi.unstubAllEnvs();
  });

  it('nennt die Erreichbarkeit im Wortlaut des Inhabers und keine Öffnungszeiten (FA-23)', async () => {
    zustand.fehler = false;
    const html = renderToStaticMarkup(await SiteFooter());
    expect(html).toContain('>Erreichbarkeit<');
    expect(html).toContain('24 Stunden erreichbar');
    expect(html).toContain('Notdienst rund um die Uhr');
    expect(html).toContain('Werkstatt und persönliche Beratung nach Terminvereinbarung');
    expect(html).not.toMatch(/Öffnungszeiten|geschlossen|09:00|13:00|17:00/);
  });

  it('nennt die neuen Fahrzeugklassen und die Namen des Inhabers, nicht mehr die alten (FA-03)', async () => {
    zustand.fehler = false;
    const html = renderToStaticMarkup(await SiteFooter());
    for (const name of [
      'Roller und Kleinstfahrzeuge',
      'E-Scooter und ähnliche Elektrofahrzeuge',
      'Seniorenmobile und vergleichbare Fahrzeuge',
      'Fahrradschlüssel',
      'Elektronische Zutrittslösungen',
      'Service vor Ort nach Termin',
    ]) {
      expect(html).toContain(`>${name}<`);
    }
    expect(html).not.toContain('Elektronische Schließsysteme');
    expect(html).not.toContain('Schlüsseldienst vor Ort');
  });

  it('listet die Leistungen aus den Rubriken und behält jede Bereichsseite (G-11, nichts geht verloren)', async () => {
    zustand.fehler = false;
    const html = renderToStaticMarkup(await SiteFooter());
    expect(html).toContain('>Leistungen<');
    for (const r of defaults.rubriken().filter((x) => x.status === 'live')) expect(html).toContain(`href="${r.ziel}"`);
    for (const area of NAV_AREAS) expect(html).toContain(`href="${area.href}"`);
    for (const r of defaults.rubriken().filter((x) => x.status !== 'live')) expect(html).not.toContain(`href="${r.ziel}"`);
  });

  it('zeigt den hellen Fuß ohne Profillinie, Mono und Versalien; Spalten sind Navigationen (Dokument 07, Abschnitt 24)', async () => {
    zustand.fehler = false;
    const html = renderToStaticMarkup(await SiteFooter());
    expect(html).toContain('<footer class="bg-surface-sunken pb-safe-nav">');
    expect(html).not.toMatch(/font-mono|uppercase|tracking-label/);
    for (const nav of ['Leistungen', 'Service', 'Rechtliches']) expect(html).toContain(`aria-label="${nav}"`);
    expect(html).toContain('<span class="font-display text-wortmarke font-bold tracking-tight text-foreground">SCHLÜSSELMACHER</span>');
    expect(html).toContain('<span class="font-display text-wortmarke font-bold tracking-tight text-accent">24</span>');
  });

  it('hebt den Widerrufsbutton im Wortlaut und Ziel hervor (Pflicht)', async () => {
    zustand.fehler = false;
    const html = renderToStaticMarkup(await SiteFooter());
    expect(html).toContain(`href="${WIDERRUF_BUTTON.href}"`);
    expect(html).toContain('>Vertrag widerrufen<');
    expect(html).toContain('font-semibold text-foreground underline');
  });

  it('kennzeichnet generierte Bilder mit einem Satz im Fuß, sobald das Register Bilder enthält (Fusionslauf, R7)', async () => {
    expect(kiSatzNoetig({})).toBe(false);
    expect(kiSatzNoetig({ A01: {} })).toBe(true);
    expect(KI_SATZ).toBe('Abbildungen auf dieser Website sind teilweise mit KI erstellte Symbolbilder.');
    expect(KI_SATZ).not.toMatch(/[–—]/);
    zustand.fehler = false;
    const html = renderToStaticMarkup(await SiteFooter());
    if (Object.keys(BILDREGISTER).length > 0) {
      expect(html).toContain(`<p class="mt-4 text-small text-foreground-muted">${KI_SATZ}</p>`);
    } else {
      expect(html).not.toContain(KI_SATZ);
    }
  });

  it('führt /shop in den Leistungen nur einmal, auch wenn eine Rubrik dorthin zeigt (A-110)', async () => {
    zustand.fehler = false;
    const html = renderToStaticMarkup(await SiteFooter());
    const spalte = /<nav aria-label="Leistungen"[\s\S]*?<\/nav>/.exec(html)?.[0] ?? '';
    expect(spalte).not.toBe('');
    expect(spalte.match(/href="\/shop"/g) ?? []).toHaveLength(1);
  });

  it('trägt Service und Termin, seit der Verweis unter „Mehr“ fehlt (FA-QA-04A)', async () => {
    zustand.fehler = false;
    const html = renderToStaticMarkup(await SiteFooter());
    expect(html).toContain('href="/service-und-termin"');
    expect(html).toContain('href="/service-und-termin/terminstatus"');
  });
});
