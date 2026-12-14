import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

import { SeitenUebergang } from './seiten-uebergang';

vi.mock('next/navigation', () => ({ usePathname: () => '/shop' }));

const css = readFileSync(join(__dirname, '..', '..', '..', 'app', '(site)', 'globals.css'), 'utf8');

describe('SeitenUebergang (A-176)', () => {
  it('zeichnet nichts Sichtbares', () => {
    expect(renderToStaticMarkup(<SeitenUebergang />)).toMatch(/^(<span hidden=""><\/span>)?$/);
  });

  it('blendet die Seite weich über und hält Topbar, Kopf, Aktionsleiste und Schwebeknöpfe fest', () => {
    expect(css).toContain('::view-transition-old(root) {');
    expect(css).toContain('::view-transition-new(root) {');
    for (const name of ['topbar', 'kopf', 'aktionsleiste', 'whatsapp-knopf', 'berater-knopf']) {
      expect(css).toContain(`view-transition-name: ${name};`);
      expect(css).toContain(`::view-transition-old(${name})`);
    }
  });

  it('steht bei ruhiger Darstellung still', () => {
    expect(css).toMatch(/:where\(:root:not\(\[data-bewegung='an'\]\)\)::view-transition-old\(\*\)[^{]*\{\n {2}animation: none !important;/);
  });
});
