import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { alleMotiveDerSeite } from '@/bilder/motive';

import type { Bildstellenfotos } from '@/components/ui/bildstelle';
import type { Erklaertexte } from '@/lib/data/systemerklaerungen';

/*
 * /schliessanlagen liest die Erklärtexte der Systeme über die Datenschicht (Paket FA-INHALT-06): Ein im Admin
 * gepflegter Text erscheint im Reiter, bei der erweiterbaren Anlage und im Vergleich; ohne gepflegten Text der
 * Standardtext. Die Texte sind erfunden (G4).
 */

vi.mock('next/navigation', () => ({
  useRouter: () => ({ prefetch: () => {}, push: () => {}, replace: () => {} }),
  usePathname: () => '/schliessanlagen',
  useSearchParams: () => new URLSearchParams(),
}));

const zustand: { texte: Erklaertexte | null; fotos: Bildstellenfotos; magtecGesperrt: boolean } = { texte: null, fotos: {}, magtecGesperrt: false };

vi.mock('@/lib/data', async () => {
  const { defaults } = await import('@/lib/data/defaults');
  return {
    // Bildstellen (FA-INHALT-04): ohne Eintrag keine Fotos, jede Stelle zeigt ihre Zeichnung.
    getBildstellen: async () => zustand.fotos,
    getRubrik: async () => null,
    getPageContent: async () => null,
    getCodeLines: async () => [],
    getSystemerklaerungen: async () => zustand.texte ?? defaults.systemerklaerungen(),
    getSettings: async () => defaults.settings(),
    // Kaufabschnitt „Direkt bestellen“ (A-118): Kategorien, BKS PZ 88 und Zylinderkatalog aus den Vorgaben.
    getShopKategorien: async () => (await import('@/lib/data/shop')).sichtbareKategorien(defaults.kategorien()),
    getBksPz88: async () => defaults.bksPz88(),
    // Gleichschließende Gruppe von ABUS Magtec (A-120); die Freigabe der Preise schaltet nur der Test um (G9).
    // Seit A-121 sind die Magtec-Preise in den Daten freigegeben; der gesperrte Zustand nur im Test.
    getAbusMagtec: async () => ({ ...defaults.abusMagtec(), ...(zustand.magtecGesperrt ? { preiseBestaetigt: false } : {}) }),
    getCollection: async (name: string) => (name === 'cylinderCatalog' ? defaults.cylinderCatalog() : []),
  };
});
vi.mock('@/lib/tutorials/hinweise', () => ({ tutorialVerweiseFuer: async () => [] }));
vi.mock('@/components/seo/verweise', () => ({ gegenrichtung: async () => [] }));

const { defaults } = await import('@/lib/data/defaults');
const { erklaertexteMitStandard } = await import('@/lib/data/systemerklaerungen');
const { default: Seite } = await import('./page');

const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/\s+/g, ' ');

beforeEach(() => {
  zustand.texte = null;
  zustand.fotos = {};
  zustand.magtecGesperrt = false;
});

describe('/schliessanlagen: Erklärtexte aus der Datenschicht', () => {
  it('zeigt ohne gepflegte Texte die Standardtexte aller fünf Systeme', async () => {
    const t = text(renderToStaticMarkup(await Seite()));
    for (const s of defaults.systemerklaerungen().schliesssysteme) {
      expect(t, s.id).toContain(s.opensWhat);
      expect(t, s.id).toContain(s.typicalFor);
    }
    expect(t).toContain(defaults.systemerklaerungen().schliesssysteme[0].explanation);
  });

  it('zeigt gepflegte Texte in Reiter, erweiterbarer Anlage und Vergleich; leere Felder zeigen den Standardtext', async () => {
    zustand.texte = erklaertexteMitStandard({
      schliesssysteme: [
        { id: 'gleichschliessung', explanation: 'Erfundene Erklärung im ersten Reiter.', bullets: ['Erfundener Haken'] },
        { id: 'erweiterbar', explanation: 'Erfundene Erklärung der Reserve.', typicalFor: '' },
        { id: 'z', label: 'Erfundene Zentralanlage', opensWhat: 'Erfundene Zeile im Vergleich.' },
      ],
    });
    const t = text(renderToStaticMarkup(await Seite()));
    const standard = defaults.systemerklaerungen().schliesssysteme;
    expect(t).toContain('Erfundene Erklärung im ersten Reiter.');
    expect(t).toContain('Erfundener Haken');
    expect(t).toContain('Erfundene Erklärung der Reserve.');
    expect(t).toContain('Erfundene Zentralanlage (Z)');
    expect(t).toContain('Erfundene Zeile im Vergleich.');
    expect(t).not.toContain(standard.find((s) => s.id === 'gleichschliessung')!.explanation);
    expect(t).not.toContain(standard.find((s) => s.id === 'erweiterbar')!.explanation);
    expect(t).toContain(standard.find((s) => s.id === 'erweiterbar')!.typicalFor);
  });
});

describe('/schliessanlagen: Fotos aus dem Global „Bildstellen“ (FA-INHALT-04)', () => {
  const foto = (datei: string, alt: string) => ({ url: `/api/medien/file/${datei}`, alt, width: 960, height: 720 });

  it('ohne Eintrag zeigt die Seite die Zeichnungen und kein Foto', async () => {
    const html = renderToStaticMarkup(await Seite());
    expect(html).not.toContain('/api/medien/file/');
  });

  it('ein zugeordnetes Foto ersetzt die Zeichnung an seiner Stelle; das Kopffoto füllt den dunklen Kopf und lädt vorrangig', async () => {
    zustand.fotos = {
      'schliessanlagen-kopf': foto('test-kopf.png', 'Erfundenes Testbild Kopf'),
      'schliessanlagen-erweiterbar': foto('test-reserve.png', 'Erfundenes Testbild Reserve'),
      'schliessanlagen-gleichschliessung': foto('test-gleich.png', 'Erfundenes Testbild Gleichschließung'),
    };
    const html = renderToStaticMarkup(await Seite());
    expect(html).toMatch(/<img alt="Erfundenes Testbild Kopf" fetchPriority="high" loading="eager"/);
    expect(html).toMatch(/<img alt="Erfundenes Testbild Reserve" loading="lazy"/);
    expect(html).toMatch(/<img alt="Erfundenes Testbild Gleichschließung" loading="lazy"/);
    // Genau die drei Fotos; die Kaufkarten im Abschnitt „Direkt bestellen“ (A-118) tragen eigene Symbolbilder,
    // das dunkle Abschlussband trägt das dekorative Signaturmotiv „Kern“ (A-142, leerer Alternativtext).
    const ohneKaufabschnitt = html.replace(/<section[^>]*id="kaufen"[\s\S]*?<\/section>/, '');
    expect(ohneKaufabschnitt).not.toBe(html);
    const ohneSignatur = ohneKaufabschnitt.replace(/<div aria-hidden="true" data-signatur="kern"[\s\S]*?<\/picture><\/div>/, '');
    expect(ohneSignatur).not.toBe(ohneKaufabschnitt);
    // Die Motivbilder (A-186) stehen als eigene Abbildungen daneben und ersetzen keine Zeichnung.
    const motive = ohneSignatur.match(/<figure[^>]*data-motiv="[^"]+"[\s\S]*?<\/figure>/g) ?? [];
    expect(motive).toHaveLength(alleMotiveDerSeite('/schliessanlagen').length);
    const ohneMotive = motive.reduce((rest, motiv) => rest.replace(motiv, ''), ohneSignatur);
    expect(ohneMotive.match(/<img /g)).toHaveLength(3);
    // Das Kopffoto liegt im dunklen Kopf der Themenwelt vor der H1.
    expect(html.indexOf('Erfundenes Testbild Kopf')).toBeLessThan(html.indexOf('<h1'));
    expect(html.slice(0, html.indexOf('Erfundenes Testbild Kopf'))).toContain('flaeche-dunkel');
  });
});

describe('/schliessanlagen: Direkt bestellen mit ABUS Magtec (A-120)', () => {
  const kaufen = (html: string) => {
    const start = html.indexOf('<section id="kaufen"');
    expect(start).toBeGreaterThan(-1);
    return html.slice(start, html.indexOf('</section>', start));
  };

  it('die gleichschließende Gruppe von ABUS Magtec steht ohne Freigabe unter „Bald bestellbar“, ohne Betrag', async () => {
    zustand.magtecGesperrt = true;
    const teil = kaufen(renderToStaticMarkup(await Seite()));
    const start = teil.indexOf('data-bald-bestellbar');
    expect(start).toBeGreaterThan(-1);
    const bald = teil.slice(start);
    expect(bald).toContain('ABUS Magtec.1500 gleichschließend');
    expect(bald).toContain('href="/abus-magtec/gleichschliessend"');
    expect(bald).toContain('Preise in Abstimmung, Bestellung bald möglich.');
    expect(bald).not.toMatch(/\d,\d{2}/);
    // Die Einzelschließung passt nicht zur Anlage mit einem Schlüssel für mehrere Türen.
    expect(teil).not.toContain('ABUS Magtec.1500 Einzelschließung');
    // Die bestellbaren Wege stehen davor (Produkttitel halten „PZ 88“ mit geschütztem Leerzeichen zusammen, A-177).
    expect(teil.slice(0, start).replaceAll('\u00a0', ' ')).toContain('BKS PZ 88 Sperrschließung');
  });

  it('mit Freigabe (Daten seit A-121) wird daraus eine Kaufkarte mit Ab-Preis und Pflichtzusatz', async () => {
    expect(defaults.abusMagtec().preiseBestaetigt).toBe(true);
    const teil = kaufen(renderToStaticMarkup(await Seite()));
    expect(teil).not.toContain('data-bald-bestellbar');
    const karte = teil.slice(teil.indexOf('ABUS Magtec.1500 gleichschließend'));
    expect(karte.slice(0, karte.indexOf('</article>'))).toMatch(/ab \d+,\d{2}/);
    expect(karte.slice(0, karte.indexOf('</article>'))).toContain('Alle Preise inkl.');
  });
});
