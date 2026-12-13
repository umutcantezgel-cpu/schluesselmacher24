import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import guides from '../../../content/guides.json';

import { areaByKey } from '@/lib/navigation';
import { stilBefunde } from '@/lib/portal/stil';
import { quellText, zielVorhanden } from '@/lib/portal/ziele-testhilfe';
import type { AreaKey } from '@/lib/types';

import { RATGEBER_BEITRAEGE, RATGEBER_BEITRAEGE_ROH } from './beitraege';

/*
 * Ratgeber aus dem Repo (M6, A-156): eigene Slugs, Substanz für die Suchabsicht, jede Aussage mit Quelle im Repo,
 * jede Zahl in einer Quelle, jede interne Adresse mit Seite, Stilregeln wie im Portal.
 */

const WURZEL = join(__dirname, '../../..');

/** Alle Inhaltsdateien als Text, um Adressen amtlicher Quellen im Repo zu finden. */
const INHALT = readdirSync(join(WURZEL, 'content'))
  .filter((datei) => datei.endsWith('.json'))
  .map((datei) => readFileSync(join(WURZEL, 'content', datei), 'utf8'))
  .join('\n');

const woerter = (text: string) => text.split(/\s+/).filter(Boolean).length;

describe('Ratgeber aus dem Repo', () => {
  it('zusammen mit dem Backend sind es mindestens 40 Ratgeber (Ziel M6)', () => {
    expect((guides as unknown[]).length + RATGEBER_BEITRAEGE.length).toBeGreaterThanOrEqual(40);
  });

  it('Slugs sind eindeutig, neu und gleich der Kennung', () => {
    const backend = new Set((guides as Array<{ slug: string }>).map((g) => g.slug));
    const slugs = RATGEBER_BEITRAEGE.map((g) => g.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const beitrag of RATGEBER_BEITRAEGE) {
      expect(beitrag.id, beitrag.slug).toBe(beitrag.slug);
      expect(beitrag.slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
      expect(backend.has(beitrag.slug), beitrag.slug).toBe(false);
      expect(areaByKey(beitrag.topic as AreaKey), `${beitrag.slug}: ${beitrag.topic}`).toBeDefined();
      expect(Number.isNaN(Date.parse(beitrag.updatedAt)), beitrag.slug).toBe(false);
    }
  });

  it('jeder Beitrag hat Substanz: mindestens sechs Abschnitte und 650 Wörter, keine doppelte Überschrift', () => {
    for (const beitrag of RATGEBER_BEITRAEGE) {
      expect(beitrag.body.length, beitrag.slug).toBeGreaterThanOrEqual(6);
      const ueberschriften = beitrag.body.map((a) => a.heading);
      expect(new Set(ueberschriften).size, beitrag.slug).toBe(ueberschriften.length);
      expect(woerter(beitrag.body.map((a) => a.text).join(' ')), beitrag.slug).toBeGreaterThanOrEqual(650);
      for (const abschnitt of beitrag.body) expect(abschnitt.text.length, `${beitrag.slug} · ${abschnitt.heading}`).toBeGreaterThan(200);
    }
  });

  it('belegt jeden Abschnitt im Repo, jede amtliche Adresse steht im Repo, jede Zahl in einer Quelle', () => {
    for (const beitrag of RATGEBER_BEITRAEGE_ROH) {
      for (const abschnitt of beitrag.body) {
        const ort = `${beitrag.slug} · ${abschnitt.heading}`;
        const imRepo = abschnitt.quelle.filter((q) => !q.startsWith('https://'));
        expect(imRepo.length, ort).toBeGreaterThan(0);
        for (const adresse of abschnitt.quelle.filter((q) => q.startsWith('https://'))) expect(INHALT.includes(adresse), `${ort}: ${adresse}`).toBe(true);
        const belege = imRepo.map(quellText).join(' ');
        for (const zahl of abschnitt.text.match(/\d+/g) ?? []) {
          expect(belege, `${ort}: ${zahl}`).toMatch(new RegExp(`(?<!\\d)${zahl}(?!\\d)`));
        }
      }
    }
  });

  it('interne Adressen führen auf Seiten, Beschreibung passt in die Suchergebnisse', () => {
    for (const beitrag of RATGEBER_BEITRAEGE) {
      for (const link of [beitrag.nextStep, ...beitrag.seo.internalLinks]) {
        expect(zielVorhanden(link.href), `${beitrag.slug}: ${link.href}`).toBe(true);
        expect(link.label.trim().length, beitrag.slug).toBeGreaterThan(3);
      }
      expect(beitrag.seo.title.length, beitrag.slug).toBeLessThanOrEqual(60);
      expect(beitrag.seo.description.length, beitrag.slug).toBeGreaterThanOrEqual(70);
      expect(beitrag.seo.description.length, beitrag.slug).toBeLessThanOrEqual(160);
    }
  });

  it('Texte halten die Stilregeln ein', () => {
    for (const beitrag of RATGEBER_BEITRAEGE) {
      const texte = [beitrag.title, beitrag.excerpt, beitrag.seo.description, beitrag.nextStep.label, ...beitrag.body.flatMap((a) => [a.heading, a.text])];
      for (const text of texte) expect(stilBefunde(text), `${beitrag.slug}: ${text}`).toEqual([]);
    }
  });
});
