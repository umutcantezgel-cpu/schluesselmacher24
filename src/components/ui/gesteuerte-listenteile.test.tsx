// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FilterLeiste, type FilterGruppe } from './filter-leiste';
import { Seitenzahlen } from './seitenzahlen';
import { Werkzeugleiste } from './werkzeugleiste';

/* Gesteuerte Modi der Listenbausteine (A-110, Plan E1-03, E2-04): Auswahl geht an den Aufrufer, ohne Absenden.
 * Erfundene Testdaten (G4). */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const sortierung = {
  aktuell: 'name',
  optionen: [
    { wert: 'name', label: 'Name A bis Z' },
    { wert: 'preis', label: 'Preis aufsteigend' },
  ],
};

const gruppen: FilterGruppe[] = [
  {
    id: 'tag',
    titel: 'Schlagworte',
    optionen: [
      { wert: 'eins', label: 'Testwort Eins', anzahl: 2, gewaehlt: true },
      { wert: 'zwei', label: 'Testwort Zwei', anzahl: 1, gewaehlt: false },
    ],
  },
];

function dokument(html: string) {
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('Werkzeugleiste im gesteuerten Modus', () => {
  it('zeigt keinen Knopf „Anwenden“ und gibt den Zusatz neben der Sortierung aus', () => {
    const doc = dokument(
      renderToStaticMarkup(
        <Werkzeugleiste treffer="3 Artikel" sortierung={sortierung} beiSortierung={() => {}} zusatz={<span>Testzusatz</span>} />,
      ),
    );
    expect([...doc.querySelectorAll('button')].map((b) => b.textContent)).not.toContain('Anwenden');
    expect(doc.querySelector('select[name="sortierung"]')).not.toBeNull();
    expect(doc.body.textContent).toContain('Testzusatz');
    expect(doc.querySelector('[role="status"]')?.getAttribute('aria-live')).toBe('polite');
  });

  describe('Bedienung', () => {
    let behaelter: HTMLDivElement;
    let wurzel: Root;

    beforeEach(() => {
      behaelter = document.createElement('div');
      document.body.appendChild(behaelter);
      wurzel = createRoot(behaelter);
    });

    afterEach(async () => {
      await act(async () => wurzel.unmount());
      behaelter.remove();
    });

    it('meldet die Auswahl der Sortierung und sendet das Formular nicht ab', async () => {
      const beiSortierung = vi.fn();
      const senden = vi.fn();
      (HTMLFormElement.prototype as unknown as Record<string, unknown>).requestSubmit = senden;
      await act(async () => {
        wurzel.render(<Werkzeugleiste treffer="3 Artikel" sortierung={sortierung} beiSortierung={beiSortierung} />);
      });
      const auswahl = behaelter.querySelector('select') as HTMLSelectElement;
      await act(async () => {
        auswahl.value = 'preis';
        auswahl.dispatchEvent(new Event('change', { bubbles: true }));
      });
      expect(beiSortierung).toHaveBeenCalledWith('preis');
      expect(senden).not.toHaveBeenCalled();
    });
  });
});

describe('FilterLeiste im gesteuerten Modus', () => {
  it('zeigt das Feld oben, die Vorauswahl und keinen Knopf „Filter anwenden“', () => {
    const doc = dokument(
      renderToStaticMarkup(
        <FilterLeiste gruppen={gruppen} kopf={<label>Testsuche</label>} beiWahl={() => {}} beiZuruecksetzen={() => {}} />,
      ),
    );
    const formular = doc.querySelector('aside form');
    expect(formular?.firstElementChild?.textContent).toBe('Testsuche');
    expect([...doc.querySelectorAll('button')].map((b) => b.textContent)).not.toContain('Filter anwenden');
    const kaestchen = doc.querySelectorAll('aside input[type="checkbox"]');
    expect(kaestchen[0].hasAttribute('checked')).toBe(true);
    expect(doc.querySelector('aside form')?.getAttribute('method')).toBe('get');
  });

  it('stellt das Feld oben unter 1024 px über den Knopf „Filter“ und nicht in den Dialog (A-110)', () => {
    const doc = dokument(
      renderToStaticMarkup(<FilterLeiste gruppen={gruppen} kopf={<label>Testsuche</label>} beiWahl={() => {}} beiZuruecksetzen={() => {}} />),
    );
    const mobil = doc.body.firstElementChild?.children[1];
    expect(mobil?.className).toContain('lg:hidden');
    expect(mobil?.firstElementChild?.textContent).toBe('Testsuche');
    const knopf = mobil?.querySelector('button');
    expect(knopf?.textContent).toContain('Filter');
    expect(mobil?.firstElementChild?.compareDocumentPosition(knopf!) ?? 0).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    const dialog = mobil?.querySelector('dialog');
    expect(dialog).not.toBeNull();
    expect(dialog?.textContent).not.toContain('Testsuche');
    // Ab 1024 px bleibt das Feld oben in der Seitenleiste.
    expect(doc.querySelector('aside form')?.firstElementChild?.textContent).toBe('Testsuche');
  });

  it('im GET-Modus bleibt das Feld oben im Formular des Dialogs, damit es mitgesendet wird', () => {
    const doc = dokument(renderToStaticMarkup(<FilterLeiste gruppen={gruppen} kopf={<label>Testsuche</label>} />));
    const dialog = doc.querySelector('dialog');
    expect(dialog?.querySelector('form')?.firstElementChild?.textContent).toBe('Testsuche');
  });

  it('ohne Gruppen steht mobil nur das Feld oben, ohne leeren Knopf „Filter“', () => {
    const doc = dokument(renderToStaticMarkup(<FilterLeiste gruppen={[]} kopf={<label>Testsuche</label>} beiWahl={() => {}} />));
    const mobil = doc.body.firstElementChild?.children[1];
    expect(mobil?.textContent).toBe('Testsuche');
    expect(mobil?.querySelector('button')).toBeNull();
  });

  it('zeigt die Leiste auch ohne Gruppen, wenn ein Feld oben steht', () => {
    const doc = dokument(renderToStaticMarkup(<FilterLeiste gruppen={[]} kopf={<label>Testsuche</label>} beiWahl={() => {}} />));
    expect(doc.querySelector('aside')).not.toBeNull();
  });

  describe('Bedienung', () => {
    let behaelter: HTMLDivElement;
    let wurzel: Root;

    beforeEach(() => {
      behaelter = document.createElement('div');
      document.body.appendChild(behaelter);
      wurzel = createRoot(behaelter);
    });

    afterEach(async () => {
      await act(async () => wurzel.unmount());
      behaelter.remove();
    });

    it('meldet jede Wahl mit Gruppe, Wert und dem neuen Stand', async () => {
      const beiWahl = vi.fn();
      await act(async () => {
        wurzel.render(<FilterLeiste gruppen={gruppen} beiWahl={beiWahl} beiZuruecksetzen={() => {}} />);
      });
      const zweiter = behaelter.querySelectorAll('aside input[type="checkbox"]')[1] as HTMLInputElement;
      await act(async () => {
        zweiter.click();
      });
      expect(beiWahl).toHaveBeenCalledWith('tag', 'zwei', true);
    });

    it('„Zurücksetzen“ ruft den Aufrufer, nicht die Adresse', async () => {
      const beiZuruecksetzen = vi.fn();
      await act(async () => {
        wurzel.render(<FilterLeiste gruppen={gruppen} beiWahl={() => {}} beiZuruecksetzen={beiZuruecksetzen} />);
      });
      const knopf = [...behaelter.querySelectorAll('aside button')].find((b) => b.textContent === 'Zurücksetzen') as HTMLButtonElement;
      await act(async () => {
        knopf.click();
      });
      expect(beiZuruecksetzen).toHaveBeenCalledTimes(1);
    });
  });
});

describe('Seitenzahlen mit beiSeite', () => {
  let behaelter: HTMLDivElement;
  let wurzel: Root;

  beforeEach(() => {
    behaelter = document.createElement('div');
    document.body.appendChild(behaelter);
    wurzel = createRoot(behaelter);
  });

  afterEach(async () => {
    await act(async () => wurzel.unmount());
    behaelter.remove();
  });

  it('meldet die gewählte Seite und verhindert den Seitenwechsel', async () => {
    const beiSeite = vi.fn();
    await act(async () => {
      wurzel.render(<Seitenzahlen aktuell={1} gesamt={3} hrefFuer={(s) => `/testliste?seite=${s}`} beiSeite={beiSeite} />);
    });
    const link = [...behaelter.querySelectorAll('nav a')].find((a) => a.textContent === '2') as HTMLAnchorElement;
    expect(link.getAttribute('href')).toBe('/testliste?seite=2');
    // React behandelt Klicks am Wurzelcontainer; die Prüfung läuft darum erst am Dokument, nach der Behandlung.
    let abgebrochen = false;
    const beobachten = (event: Event) => {
      abgebrochen = event.defaultPrevented;
    };
    document.addEventListener('click', beobachten);
    await act(async () => {
      link.click();
    });
    document.removeEventListener('click', beobachten);
    expect(beiSeite).toHaveBeenCalledWith(2);
    expect(abgebrochen).toBe(true);
  });

  it('ohne beiSeite bleibt der Link ein gewöhnlicher Link', async () => {
    await act(async () => {
      wurzel.render(<Seitenzahlen aktuell={1} gesamt={3} hrefFuer={(s) => `/testliste?seite=${s}`} />);
    });
    const link = [...behaelter.querySelectorAll('nav a')].find((a) => a.textContent === '2') as HTMLAnchorElement;
    let abgebrochen = true;
    const beobachten = (event: Event) => {
      abgebrochen = event.defaultPrevented;
    };
    document.addEventListener('click', beobachten);
    await act(async () => {
      link.click();
    });
    document.removeEventListener('click', beobachten);
    expect(abgebrochen).toBe(false);
  });
});
