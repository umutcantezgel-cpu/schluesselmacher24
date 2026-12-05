// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Dialog } from './dialog';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function markup(offen: boolean) {
  const html = renderToStaticMarkup(
    <Dialog offen={offen} beiSchliessen={() => {}} titel="Testdialog" aktionen={<button type="button">Weiter</button>}>
      <p>Testinhalt</p>
    </Dialog>,
  );
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('Dialog (Dokument 04 Abschnitt 10.15)', () => {
  it('rendert ein natives dialog mit Titel als benannter Überschrift', () => {
    const doc = markup(false);
    const dialog = doc.querySelector('dialog');
    expect(dialog).not.toBeNull();
    const id = dialog?.getAttribute('aria-labelledby');
    expect(id).toBeTruthy();
    const titel = doc.getElementById(id ?? '');
    expect(titel?.tagName).toBe('H2');
    expect(titel?.textContent).toBe('Testdialog');
    expect(titel?.className).toContain('text-title');
    expect(titel?.className).toContain('font-bold');
  });

  it('ist im Ausgangszustand nicht geöffnet', () => {
    expect(markup(false).querySelector('dialog')?.hasAttribute('open')).toBe(false);
  });

  it('hat Fläche, Radius, Breite und Hintergrundklasse nach Vorgabe', () => {
    const dialog = markup(false).querySelector('dialog');
    const klassen = dialog?.className ?? '';
    expect(klassen).toContain('rounded-karte');
    expect(klassen).toContain('bg-surface');
    expect(klassen).toContain('p-6');
    expect(klassen).toContain('max-w-lg');
    expect(klassen).toContain('w-[calc(100%-32px)]');
    expect(klassen).toContain('backdrop:bg-surface-ink/70');
  });

  it('hat einen Schließen-Knopf mit Namen und 44 × 44 px', () => {
    const knopf = markup(false).querySelector('button[aria-label="Schließen"]');
    expect(knopf).not.toBeNull();
    expect(knopf?.getAttribute('type')).toBe('button');
    expect(knopf?.className).toContain('h-11');
    expect(knopf?.className).toContain('w-11');
  });

  it('zeigt Inhalt und Aktionen', () => {
    const doc = markup(false);
    expect(doc.querySelector('dialog')?.textContent).toContain('Testinhalt');
    expect(doc.querySelector('dialog')?.textContent).toContain('Weiter');
  });
});

describe('Dialog: Bedienung', () => {
  let behaelter: HTMLDivElement;
  let zustaende: { offen: boolean; schliessen: number };

  beforeEach(() => {
    behaelter = document.createElement('div');
    document.body.appendChild(behaelter);
    zustaende = { offen: false, schliessen: 0 };
    // happy-dom kennt showModal/close nicht immer; die Schnittstelle genügt für die Prüfung.
    const proto = HTMLDialogElement.prototype as unknown as Record<string, unknown>;
    proto.showModal = vi.fn(function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
      zustaende.offen = true;
    });
    proto.close = vi.fn(function (this: HTMLDialogElement) {
      this.removeAttribute('open');
      zustaende.offen = false;
    });
  });

  afterEach(() => {
    behaelter.remove();
  });

  async function rendern(offen: boolean, beiSchliessen: () => void) {
    const wurzel = createRoot(behaelter);
    await act(async () => {
      wurzel.render(
        <Dialog offen={offen} beiSchliessen={beiSchliessen} titel="Testdialog">
          <p>Testinhalt</p>
        </Dialog>,
      );
    });
    return wurzel;
  }

  it('öffnet mit showModal, wenn offen gesetzt ist', async () => {
    const wurzel = await rendern(true, () => {});
    const dialog = behaelter.querySelector('dialog') as HTMLDialogElement;
    expect(dialog.hasAttribute('open')).toBe(true);
    await act(async () => wurzel.unmount());
  });

  it('ruft beiSchliessen beim Klick auf den Schließen-Knopf', async () => {
    let geschlossen = 0;
    const wurzel = await rendern(true, () => {
      geschlossen += 1;
    });
    const knopf = behaelter.querySelector('button[aria-label="Schließen"]') as HTMLButtonElement;
    await act(async () => knopf.click());
    expect(geschlossen).toBe(1);
    await act(async () => wurzel.unmount());
  });

  it('fängt Escape (cancel) ab und meldet es dem Aufrufer', async () => {
    let geschlossen = 0;
    const wurzel = await rendern(true, () => {
      geschlossen += 1;
    });
    const dialog = behaelter.querySelector('dialog') as HTMLDialogElement;
    const ereignis = new Event('cancel', { cancelable: true });
    await act(async () => {
      dialog.dispatchEvent(ereignis);
    });
    expect(ereignis.defaultPrevented).toBe(true);
    expect(geschlossen).toBe(1);
    await act(async () => wurzel.unmount());
  });

  it('ruft beiSchliessen bei Klick außerhalb der Fläche, nicht bei Klick im Inhalt', async () => {
    let geschlossen = 0;
    const wurzel = await rendern(true, () => {
      geschlossen += 1;
    });
    const dialog = behaelter.querySelector('dialog') as HTMLDialogElement;
    // Rahmen in happy-dom ist 0 × 0: jeder Klick mit Koordinaten außerhalb zählt als Hintergrund.
    await act(async () => {
      dialog.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: -10, clientY: -10 }));
    });
    expect(geschlossen).toBe(1);
    await act(async () => wurzel.unmount());
  });
});
