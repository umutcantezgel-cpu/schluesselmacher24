// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';

import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AUFBAU_TEILE } from '@/components/visual/generators/autoschluessel-teile';
import { AUFGABEN } from '@/lib/start/aufgaben';

import { AutoFilm } from './auto-film';
import { FraesWerkbank } from './fraes-werkbank';
import { SchlossFilm } from './schloss-film';
import { Schluesselbrett } from './schluesselbrett';
import { haeltAn, stationAn } from './scroll-weg';
import { TuerenWahl } from './tueren-wahl';

/*
 * Schau der Startseite (A-197). Geprüft wird, was ohne Film gilt: Alles Wichtige steht als Text und Link im HTML, die
 * Bilder sind Schmuck (ohne Alternativtext, mit „Symbolbild“ gekennzeichnet), Regler und Schlüsselwahl tragen ihren
 * Zustand als Text.
 */

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim();
/** Jedes Bild der Schau ist schmückend und hat feste Maße (kein Springen beim Laden). */
function pruefeBilder(html: string) {
  const bilder = html.match(/<img [^>]*>/g) ?? [];
  expect(bilder.length).toBeGreaterThan(0);
  for (const bild of bilder) {
    expect(bild).toContain('alt=""');
    expect(bild).toMatch(/width="\d+"/);
    expect(bild).toMatch(/height="\d+"/);
  }
}

let wurzel: Root | null = null;
let behaelter: HTMLDivElement;
async function zeige(knoten: ReactNode) {
  behaelter = document.createElement('div');
  document.body.append(behaelter);
  wurzel = createRoot(behaelter);
  await act(async () => wurzel!.render(knoten));
}

beforeEach(() => {
  document.documentElement.setAttribute('data-bewegung', 'ruhig');
  vi.stubGlobal('IntersectionObserver', class { observe() {} disconnect() {} });
  vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} });
});
afterEach(async () => {
  await act(async () => wurzel?.unmount());
  wurzel = null;
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('data-bewegung');
  vi.unstubAllGlobals();
});

describe('Schlüsselbrett', () => {
  const html = renderToStaticMarkup(<Schluesselbrett titel="Sechs Haken, sechs Wege." text="Tippen Sie auf das, was Sie brauchen." aufgaben={AUFGABEN} />);

  it('ist ein Abschnitt unter dem Hero (keine zweite H1) mit sechs Links in der Reihenfolge der Aufgaben', () => {
    expect(html).not.toContain('<h1');
    expect(text(html.match(/<h2[^>]*>.*?<\/h2>/)![0])).toBe('Sechs Haken, sechs Wege.');
    expect([...html.matchAll(/<a [^>]*href="([^"]+)"/g)].map((t) => t[1])).toEqual(AUFGABEN.map((a) => a.href));
    for (const a of AUFGABEN) expect(text(html)).toContain(a.satz);
  });

  it('zeigt zu jeder Aufgabe ihr eigenes Studiobild und kennzeichnet sie', () => {
    pruefeBilder(html);
    const dinge = [...html.matchAll(/\/(brett-[a-z]+)\.avif/g)].map((t) => t[1]);
    expect(new Set(dinge).size).toBe(6);
    // Es steht unter dem ersten Bildschirm: Kein Bild lädt vorab, weder hier noch auf Seiten mit einem Link zur Startseite.
    expect(html).not.toContain('rel="preload"');
    for (const bild of html.match(/<img [^>]*>/g) ?? []) expect(bild).toContain('loading="lazy"');
    expect(html).toContain('Symbolbilder');
  });
});

describe('Schlüsselbrett am Telefon (A-199)', () => {
  const css = readFileSync('src/app/(site)/schau.css', 'utf8');

  it('sagt, was zu tun ist, und beschriftet jedes Ding mit seinem ganzen Namen', () => {
    const html = renderToStaticMarkup(<Schluesselbrett titel="T" text="Tippen Sie auf das, was Sie brauchen." aufgaben={AUFGABEN} />);
    expect(text(html)).toContain('Tippen Sie auf das, was Sie brauchen.');
    const namen = [...html.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map((t) => text(t[1]).replaceAll('\u00ad', ''));
    expect(namen).toEqual(AUFGABEN.map((a) => a.titel));
  });

  it('misst die Dinge an der wirklich sichtbaren Höhe, damit keines unter der Aktionsleiste liegt', () => {
    expect(css).toMatch(/--stueck: clamp\(3rem, \(100svh - var\(--fest\)\) \/ 3\.292, 30vw\)/);
    // Eine Höhenabfrage spränge um, sobald der Browser am Telefon seine Leisten einklappt.
    const brett = css.slice(css.indexOf('.sm24-wand-reihe'), css.indexOf('.sm24-weg'));
    expect(brett).not.toMatch(/@media[^{]*-height/);
  });
});

describe('Filme auf dem Weg', () => {
  it('ordnet jeder Stelle ihre Station zu', () => {
    expect([0, 0.16, 0.17, 0.5, 0.75, 1].map((wo) => stationAn(wo, [0, 0.17, 0.5, 0.76]))).toEqual([0, 0, 1, 2, 2, 3]);
  });

  it('hält, solange die Bühne den Bildschirm füllt, und gibt die Schwebeknöpfe danach frei (E-18)', () => {
    expect([haeltAn(40, 3000, 844), haeltAn(-1, 3000, 844), haeltAn(-2300, 844, 844), haeltAn(-2400, 780, 844)]).toEqual([false, true, true, false]);
    expect(readFileSync('src/app/(site)/globals.css', 'utf8')).toMatch(/body:has\(\.sm24-halt\[data-haelt\]\) \.sm24-schwebend/);
  });

  it('Zylinderfilm: vier Aussagen und der Weg weiter stehen im HTML, dazu ein Standbild', () => {
    const html = renderToStaticMarkup(<SchlossFilm aktionen={<button type="button">Schlüssel nach Code anfragen</button>} />);
    for (const zeile of ['Passt. Oder passt nicht.', 'Jeder Einschnitt hebt einen Stift.', 'Alle auf gleicher Höhe.', 'Erst dann dreht er sich.']) expect(text(html)).toContain(zeile);
    expect(html).toContain('Schlüssel nach Code anfragen</button>');
    // Eine deckende Leinwand ist schwarz, bis das erste Bild steht: Sie kommt erst mit dem Film und beginnt unsichtbar.
    expect(html).not.toContain('<canvas');
    expect(readFileSync('src/lib/schau/buehne.ts', 'utf8')).toMatch(/neu\.className = `[^`]*\bopacity-0`/);
    expect(html).toContain('>Symbolbild<');
    pruefeBilder(html);
  });

  it('Autoschlüssel: jedes Teil der Aufbauzeichnung hat in beiden Formaten seinen Namen', () => {
    const html = renderToStaticMarkup(<AutoFilm titelId="t" titel="Autoschlüssel nachmachen" lead="Satz." />);
    for (const teil of AUFBAU_TEILE) expect(html.split(`<span>${teil.name}</span>`)).toHaveLength(3);
    expect(html).toContain('>Symbolbild<');
  });
});

describe('Türen und Werkbank', () => {
  it('sagt zu jeder Tür, ob der gewählte Schlüssel sie öffnet', async () => {
    await zeige(<TuerenWahl />);
    const stand = () => [...behaelter.querySelectorAll('.sm24-tuer p')].map((p) => text(p.innerHTML));
    expect(stand()).toEqual(['Büro geht auf', 'Werkstatt geht auf', 'Haustür geht auf', 'Lager geht auf', 'Keller geht auf']);
    const buero = [...behaelter.querySelectorAll('button')].find((b) => b.textContent === 'Büro')!;
    await act(async () => buero.click());
    expect(buero.getAttribute('aria-pressed')).toBe('true');
    expect(stand()).toEqual(['Büro geht auf', 'Werkstatt bleibt zu', 'Haustür geht auf', 'Lager bleibt zu', 'Keller bleibt zu']);
  });

  it('führt die Fräse über einen gewöhnlichen Regler und meldet, wenn der Schlüssel fertig ist', async () => {
    await zeige(<FraesWerkbank titelId="w" titel="Fräsen Sie selbst." text="Satz." aktionen={null} />);
    const regler = behaelter.querySelector<HTMLInputElement>('input[type="range"]')!;
    expect(regler.closest('label')!.textContent).toContain('Fräser ziehen');
    expect(regler.getAttribute('aria-valuetext')).toBe('0 Prozent gefräst');
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(regler, '100');
      regler.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(regler.getAttribute('aria-valuetext')).toBe('Schlüssel fertig gefräst');
    expect(regler.closest('label')!.textContent).toContain('Der Rohling ist ein Schlüssel.');
  });
});
