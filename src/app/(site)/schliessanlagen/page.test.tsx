import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { gelieferteBildId } from '@/bilder/medienstellen';
import { alleMotiveDerSeite } from '@/bilder/motive';
import { GROSSPROJEKTE } from '@/components/schliessanlagen/grossprojekte';
import { LIEFERZEIT_LANG } from '@/lib/projektanfrage/schliessanlage-daten';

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
  it('zeigt ohne gepflegte Texte die Standardtexte von HS, GHS und erweiterbarer Anlage, nicht mehr alle fünf (REQ-41)', async () => {
    const t = text(renderToStaticMarkup(await Seite()));
    const standard = defaults.systemerklaerungen().schliesssysteme;
    for (const s of standard.filter((eintrag) => ['hs', 'ghs', 'erweiterbar'].includes(eintrag.id))) {
      expect(t, s.id).toContain(s.opensWhat);
      expect(t, s.id).toContain(s.typicalFor);
    }
    expect(t).toContain(standard.find((s) => s.id === 'hs')!.explanation);
    for (const s of standard.filter((eintrag) => ['gleichschliessung', 'z'].includes(eintrag.id))) {
      expect(t, s.id).not.toContain(s.explanation);
      expect(t, s.id).not.toContain(s.typicalFor);
    }
    expect(t).not.toMatch(/Zentralschlossanlage|fünf Systeme/);
    expect(t).toContain('Schließanlagen in einfacher Sprache');
  });

  it('der bedienbare Plan folgt am Telefon gleich auf seinen Satz, die Zeichnung nach Rang danach (REQ-41)', async () => {
    const html = renderToStaticMarkup(await Seite());
    // Im Plan selbst lässt sich nichts wählen, die Knöpfe stehen darunter.
    expect(html).toContain('Wählen Sie unter dem Plan einen Schlüssel oder eine Tür, dann sehen Sie, was zusammengehört.');
    expect(html).not.toContain('Wählen Sie im Bild');
    const systeme = html.slice(html.indexOf('id="systeme"'));
    expect(/<div class="([^"]*)"><div[^>]*data-ein-art="titel"/.exec(systeme)?.[1].split(' ')).toEqual(expect.arrayContaining(['contents', 'lg:block']));
    expect(/<figure class="([^"]*)"/.exec(systeme)?.[1].split(' ')).toContain('order-last');
  });

  it('zeigt gepflegte Texte in Reiter, erweiterbarer Anlage und Vergleich; leere Felder zeigen den Standardtext', async () => {
    zustand.texte = erklaertexteMitStandard({
      schliesssysteme: [
        { id: 'hs', explanation: 'Erfundene Erklärung im ersten Reiter.', bullets: ['Erfundener Haken'] },
        { id: 'erweiterbar', explanation: 'Erfundene Erklärung der Reserve.', typicalFor: '' },
        { id: 'ghs', label: 'Erfundene Großanlage', opensWhat: 'Erfundene Zeile im Vergleich.' },
      ],
    });
    const t = text(renderToStaticMarkup(await Seite()));
    const standard = defaults.systemerklaerungen().schliesssysteme;
    expect(t).toContain('Erfundene Erklärung im ersten Reiter.');
    expect(t).toContain('Erfundener Haken');
    expect(t).toContain('Erfundene Erklärung der Reserve.');
    // Der Name steht auf dem Reiterknopf, mit Abkürzung im Vergleich.
    expect(t).toMatch(/Erfundene Großanlage\s+\(GHS\)/);
    expect(t).toContain('Erfundene Zeile im Vergleich.');
    expect(t).not.toContain(standard.find((s) => s.id === 'hs')!.explanation);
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
    const ohneMotive = motive
      .reduce((rest, motiv) => rest.replace(motiv, ''), ohneSignatur)
      // Die fünf Türen zum Ausprobieren (A-197) sind Schmuck und ersetzen ebenfalls keine Zeichnung.
      .replace(/<section aria-labelledby="tueren-titel"[\s\S]*?<\/section>/, (tueren) => {
        expect(tueren.match(/<img [^>]*alt=""/g)).toHaveLength(5);
        return '';
      });
    // Ebenso die Plätze des Medien-Pakets (REQ-64): der Rohling neben den Begriffen, nach der Lieferung die Schlüssel nach Rang.
    const plaetze = ohneMotive.match(/<figure[^>]*data-medienplatz="[^"]+"[\s\S]*?<\/figure>/g) ?? [];
    expect(plaetze.map((platz) => /data-medienplatz="([^"]+)"/.exec(platz)![1])).toEqual(['Z03', ...(gelieferteBildId('Z04') ? ['Z04'] : [])]);
    const ohnePlaetze = plaetze.reduce((rest, platz) => rest.replace(platz, ''), ohneMotive);
    expect(ohnePlaetze.match(/<img /g)).toHaveLength(3);
    // Das Kopffoto liegt im dunklen Kopf der Themenwelt vor der H1.
    expect(html.indexOf('Erfundenes Testbild Kopf')).toBeLessThan(html.indexOf('<h1'));
    expect(html.slice(0, html.indexOf('Erfundenes Testbild Kopf'))).toContain('flaeche-dunkel');
  });
});

describe('/schliessanlagen: Einstieg nach dem Meeting vom 21.12.2026', () => {
  it('ein Hauptknopf „Schließanlage konfigurieren“, daneben der leere Schließplan als PDF (REQ-36, REQ-37)', async () => {
    const html = renderToStaticMarkup(await Seite());
    const kopf = html.slice(html.indexOf('<h1'), html.indexOf('<section'));
    expect(kopf.match(/<a [^>]*href="([^"]+)"/g)?.map((a) => /href="([^"]+)"/.exec(a)?.[1])).toEqual([
      '/schliessanlagen/konfigurator',
      '/schliessanlagen/schliessplan-vorlage.pdf',
    ]);
    expect(text(kopf)).toContain('Schließplan zum Ausfüllen (PDF)');
    expect(html).not.toContain('Schließplan selbst anlegen');
    expect(html).not.toContain('/schliessanlagen/konfigurator/schliessplan');
  });

  it('das Muster steht vor dem Ablauf und vor den Systemen (REQ-38)', async () => {
    const html = renderToStaticMarkup(await Seite());
    const muster = html.indexOf('id="beispiel"');
    expect(muster).toBeGreaterThan(html.indexOf('<h1'));
    expect(muster).toBeLessThan(html.indexOf('id="einstieg-titel"'));
    expect(muster).toBeLessThan(html.indexOf('id="systeme"'));
  });

  it('statt drei Fotos mit mehreren Schlüsseln: Muster, Zeichnung nach Rang und ein Foto (REQ-39)', async () => {
    const html = renderToStaticMarkup(await Seite());
    expect([...html.matchAll(/data-motiv="([^"]+)"/g)].map((m) => m[1])).toEqual(['schliessplan-schluessel-zylinder-papier']);
    expect(html).toContain('Schlüssel einer Anlage nach Rang');
  });

  it('nennt Lieferzeit, Sicherungskarte und spätere Erweiterung im verbindlichen Wortlaut (REQ-43l, 43n, 44)', async () => {
    const t = text(renderToStaticMarkup(await Seite()));
    // Einmal beim Ablauf, einmal als Antwort (sichtbar und in den Strukturdaten der Fragen).
    expect(t.split(LIEFERZEIT_LANG).length - 1).toBeGreaterThanOrEqual(2);
    expect(t).toContain('Wie lange dauert es bis zur Lieferung?');
    expect(t).toContain('Die Sicherungskarte ist ohne Aufpreis dabei.');
    expect(t).toContain('Die Schließanlage kann immer nach System bis zu einem gewissen Grad erweitert werden.');
    expect(t).not.toMatch(/zu Beginn festgelegt|neu aufgebaut/);
  });

  it('Großprojekte stehen sichtbar auf der Seite, nicht in den Strukturdaten (REQ-46)', async () => {
    const html = renderToStaticMarkup(await Seite());
    expect(text(html)).toContain(GROSSPROJEKTE.titel);
    const daten = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('');
    expect(daten).not.toMatch(/Werk(en|s)? von BKS|Großprojekt|gemeinsam mit Mitarbeitern/);
  });
});

describe('/schliessanlagen: Direkt bestellen mit ABUS Magtec (A-120)', () => {
  const kaufen = (html: string) => {
    const start = html.indexOf('<section id="kaufen"');
    expect(start).toBeGreaterThan(-1);
    return html.slice(start, html.indexOf('</section>', start));
  };

  it('die Sperrschließung von ABUS Magtec steht ohne Freigabe unter „Bald bestellbar“, ohne Betrag', async () => {
    zustand.magtecGesperrt = true;
    const teil = kaufen(renderToStaticMarkup(await Seite()));
    const start = teil.indexOf('data-bald-bestellbar');
    expect(start).toBeGreaterThan(-1);
    const bald = teil.slice(start);
    expect(bald).toContain('ABUS Magtec.1500 Sperrschließung');
    expect(bald).toContain('href="/abus-magtec/sperrschliessung"');
    expect(bald).toContain('Preise in Abstimmung, Bestellung bald möglich.');
    expect(bald).not.toMatch(/\d,\d{2}/);
    // Die Einzelschließung passt nicht zur Anlage mit einem Schlüssel für mehrere Türen.
    expect(teil).not.toContain('ABUS Magtec.1500 Einzelschließung');
    // Die bestellbaren Wege stehen davor (Produkttitel halten „PZ 88“ mit geschütztem Leerzeichen zusammen, A-177).
    expect(teil.slice(0, start).replaceAll('\u00a0', ' ')).toContain('BKS PZ 88 gleichschließend');
  });

  it('mit Freigabe (Daten seit A-121) wird daraus eine Kaufkarte mit Ab-Preis und Pflichtzusatz', async () => {
    expect(defaults.abusMagtec().preiseBestaetigt).toBe(true);
    const teil = kaufen(renderToStaticMarkup(await Seite()));
    expect(teil).not.toContain('data-bald-bestellbar');
    const karte = teil.slice(teil.indexOf('ABUS Magtec.1500 Sperrschließung'));
    expect(karte.slice(0, karte.indexOf('</article>'))).toMatch(/ab \d+,\d{2}/);
    expect(karte.slice(0, karte.indexOf('</article>'))).toContain('Alle Preise inkl.');
  });
});
