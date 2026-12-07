// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { CartItem } from '@/lib/types';

import { PositionsBild } from './positions-bild';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

/*
 * Bild einer Warenkorb-Position (A-110, Plan E1-08): 56 × 56 px, Foto nur von der eigenen Adresse,
 * sonst Fach-Glyphe. Die Fläche ist für Hilfstechnik ausgeblendet; der Name steht im Text daneben.
 */

let behaelter: HTMLDivElement;
let wurzel: Root | null = null;

beforeEach(() => {
  behaelter = document.createElement('div');
  document.body.appendChild(behaelter);
});

afterEach(() => {
  act(() => wurzel?.unmount());
  wurzel = null;
  behaelter.remove();
});

function rendern(item: CartItem) {
  act(() => {
    wurzel = createRoot(behaelter);
    wurzel.render(<PositionsBild item={item} />);
  });
}

/** Rendert und wartet, bis ein nachgeladener Zweig (Codeprofil) da ist. */
async function rendernUndWarten(item: CartItem, pruefung: () => void) {
  rendern(item);
  await act(async () => {
    await vi.waitFor(pruefung, { timeout: 5000 });
  });
}

const standard = (bildUrl?: string): CartItem => ({
  kind: 'standard',
  uid: 'st-bild-1',
  productId: 'test-artikel',
  label: 'Testartikel',
  shippingClass: 'zubehoer',
  qty: 1,
  unitPriceCents: 899,
  ...(bildUrl ? { bildUrl } : {}),
});

describe('PositionsBild', () => {
  it('zeigt das Produktfoto der eigenen Adresse in 56 × 56 px', () => {
    rendern(standard('/medien/testfoto.jpg'));
    const bild = behaelter.querySelector('img');
    expect(bild).not.toBeNull();
    expect(bild?.getAttribute('width')).toBe('56');
    expect(bild?.getAttribute('height')).toBe('56');
    expect(bild?.getAttribute('alt')).toBe('');
    expect(behaelter.querySelector('[aria-hidden="true"]')?.className).toContain('h-14');
    expect(behaelter.querySelector('[aria-hidden="true"]')?.className).toContain('w-14');
  });

  it('zeigt fremde Adressen nicht, sondern die Fach-Glyphe', () => {
    rendern(standard('//fremd.example/bild.jpg'));
    expect(behaelter.querySelector('img')).toBeNull();
    expect(behaelter.querySelector('svg')).not.toBeNull();
  });

  it('zeigt auch bei einer absoluten Adresse keine fremde Grafik', () => {
    rendern(standard('https://fremd.example/bild.jpg'));
    expect(behaelter.querySelector('img')).toBeNull();
  });

  it('zeigt ohne Foto eine Glyphe', () => {
    rendern(standard());
    expect(behaelter.querySelector('img')).toBeNull();
    expect(behaelter.querySelector('svg')).not.toBeNull();
  });

  it('zeigt bei einem Codeschlüssel das Codeprofil in der 56-px-Fläche', async () => {
    const schluessel: CartItem = { kind: 'code-schluessel', uid: 'ck-bild-1', codeLineId: 'test-linie', code: 'T123', qty: 1, unitPriceCents: 1250, photoRefs: [] };
    await rendernUndWarten(schluessel, () => {
      const flaeche = behaelter.querySelector('[aria-hidden="true"]');
      expect(flaeche?.className).toContain('w-14');
      expect(flaeche?.querySelector('svg')).not.toBeNull();
    });
  });

  it('hält die 56-px-Fläche auch beim Nachladen des Codeprofils frei (A-110, Prüfbefund P6)', () => {
    rendern({ kind: 'code-schluessel', uid: 'ck-bild-2', codeLineId: 'test-linie', code: 'T456', qty: 1, unitPriceCents: 1250, photoRefs: [] });
    const flaeche = behaelter.querySelector('[aria-hidden="true"]');
    expect(flaeche?.className).toContain('h-14');
    expect(flaeche?.className).toContain('w-14');
    expect(flaeche?.className).toContain('shrink-0');
  });

  it('zeigt bei einer Zylinder-Schließung eine Glyphe', () => {
    rendern({ kind: 'zylinder-schliessung', uid: 'zs-bild-1', draft: {} as never, unitPriceCents: 4590, qty: 1 });
    expect(behaelter.querySelector('img')).toBeNull();
    expect(behaelter.querySelector('svg')).not.toBeNull();
  });
});
