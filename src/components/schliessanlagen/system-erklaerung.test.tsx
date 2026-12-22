import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { defaults } from '@/lib/data/defaults';
import { erklaertexteMitStandard } from '@/lib/data/systemerklaerungen';

import { ErweiterbareAnlage, LOCK_SYSTEMS, SystemVergleich, gezeigteSysteme, schliesssystemeMit, systemName, systemReiter } from './system-erklaerung';

/*
 * Schließsysteme auf /schliessanlagen (Paket FA-INHALT-06): Texte aus der Datenschicht, Kürzel und Zeichnungen
 * aus dem Code. Reiter, erweiterbare Anlage und Vergleich zeigen gepflegte Texte; ein langer Text bricht um.
 * Alle gepflegten Texte sind erfunden (G4).
 */

const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/\s+/g, ' ');

const LANG =
  'Erfundener langer Testtext mit vielen Wörtern, damit die Zeile mehrfach umbrechen muss, dazu ein '
  + 'Generalhauptschlüsselanlagenerweiterungsplanungsunterlagenverzeichnis als sehr langes Testwort. '
  + 'Noch ein Satz, der nur die Länge erhöht und sonst nichts aussagt.';

const gepflegt = schliesssystemeMit(
  erklaertexteMitStandard({
    schliesssysteme: [
      {
        id: 'hs',
        label: 'Testanlage mit Hauptschlüssel',
        explanation: 'Erfundene Erklärung für den Test.',
        suitableFor: 'Erfundene Eignung.',
        opensWhat: 'Erfundene Zeile Wer öffnet was.',
        typicalFor: 'Erfundener Einsatz',
        expandable: 'Begrenzt durch einen erfundenen Grund.',
        info: { title: 'Erfundener Infotitel', body: 'Erfundener Infotext.' },
        bullets: ['Erfundener Punkt eins', '', 'Erfundener Punkt zwei'],
      },
      { id: 'erweiterbar', explanation: LANG, bullets: [LANG], suitableFor: '   ' },
      { id: 'ghs', typicalFor: LANG, opensWhat: LANG },
    ],
  }).schliesssysteme,
);

describe('Systeme aus Daten und Code', () => {
  it('LOCK_SYSTEMS sind die Standardtexte mit Kürzeln und Zeichnungen aus dem Code', () => {
    expect(LOCK_SYSTEMS).toEqual(schliesssystemeMit(defaults.systemerklaerungen().schliesssysteme));
    expect(LOCK_SYSTEMS.map((s) => s.short)).toEqual(['', 'Z', 'HS', 'GHS', '']);
    for (const s of LOCK_SYSTEMS) {
      expect(s.figure.visual?.generator, s.id).toBe('schliessplan');
      expect(s.info.figure?.motif, s.id).toMatch(/^Schemazeichnung/);
    }
  });

  it('die Seite zeigt nur HS, GHS und die erweiterbare Anlage; der Admin behält alle fünf Texte (REQ-41)', () => {
    expect(LOCK_SYSTEMS.map((s) => s.id)).toEqual(['gleichschliessung', 'z', 'hs', 'ghs', 'erweiterbar']);
    const gezeigt = gezeigteSysteme(LOCK_SYSTEMS);
    expect(gezeigt.map((s) => s.id)).toEqual(['hs', 'ghs', 'erweiterbar']);
    expect(Object.keys(systemReiter(gezeigt))).toEqual(['haupt', 'generalhaupt']);
    const vergleich = renderToStaticMarkup(<SystemVergleich systeme={gezeigt} />);
    expect(vergleich).not.toMatch(/Gleichschließung|Zentralschlossanlage/);
    expect(text(vergleich)).toContain('Hauptschlüsselanlage, Generalhauptschlüsselanlage und erweiterbare Anlage im Vergleich');
  });

  it('die erweiterbare Anlage sagt überall denselben Satz zur späteren Erweiterung (REQ-43l)', () => {
    const erweiterbar = LOCK_SYSTEMS.find((s) => s.id === 'erweiterbar')!;
    expect(erweiterbar.explanation).toContain('Die Schließanlage kann immer nach System bis zu einem gewissen Grad erweitert werden.');
    expect(erweiterbar.bullets).toContain('Am besten schon bei der Planung mitdenken');
    expect(JSON.stringify(LOCK_SYSTEMS)).not.toMatch(/zu Beginn festgelegt|neu aufgebaut/);
  });

  it('ein gepflegter Name behält Kürzel und Zeichnung aus dem Code', () => {
    const hs = gepflegt.find((s) => s.id === 'hs')!;
    const standard = LOCK_SYSTEMS.find((s) => s.id === 'hs')!;
    expect(systemName(hs)).toBe('Testanlage mit Hauptschlüssel (HS)');
    expect(hs.figure).toEqual(standard.figure);
    expect(hs.info).toEqual({ title: 'Erfundener Infotitel', body: 'Erfundener Infotext.', figure: standard.info.figure });
    expect(hs.bullets).toEqual(['Erfundener Punkt eins', 'Erfundener Punkt zwei']);
    // Leer gelassen: Standardtext.
    expect(gepflegt.find((s) => s.id === 'erweiterbar')?.suitableFor).toBe(LOCK_SYSTEMS.find((s) => s.id === 'erweiterbar')?.suitableFor);
  });

  it('die Reiter des Plans zeigen die gepflegten Texte, die erweiterbare Anlage hat keinen Reiter', () => {
    const reiter = systemReiter(gepflegt);
    expect(Object.keys(reiter)).toEqual(['gleichschliessung', 'zentral', 'haupt', 'generalhaupt']);
    expect(reiter.haupt).toMatchObject({
      name: 'Testanlage mit Hauptschlüssel (HS)',
      beschreibung: 'Erfundene Erklärung für den Test.',
      haken: ['Erfundener Punkt eins', 'Erfundener Punkt zwei'],
      geeignetFuer: 'Erfundene Eignung.',
    });
    // Der Infokasten öffnet sich erst im Browser; vom Server kommt die Schaltfläche mit dem gepflegten Titel.
    expect(text(renderToStaticMarkup(<>{reiter.haupt?.infoTip}</>))).toContain('Erklärung zu Erfundener Infotitel');
    expect((reiter.haupt?.infoTip as ReactElement<{ hint: unknown }>).props.hint).toMatchObject({
      title: 'Erfundener Infotitel',
      body: 'Erfundener Infotext.',
    });
    expect(reiter.zentral?.beschreibung).toBe(LOCK_SYSTEMS.find((s) => s.id === 'z')?.explanation);
  });

  it('Vergleich in Tabelle und Karten mit den gepflegten Texten; „Begrenzt“ bleibt hervorgehoben', () => {
    const html = renderToStaticMarkup(<SystemVergleich systeme={gepflegt} />);
    const t = text(html);
    for (const teil of ['Testanlage mit Hauptschlüssel', 'Erfundene Zeile Wer öffnet was.', 'Erfundener Einsatz', 'durch einen erfundenen Grund.']) {
      // Einmal in der Tabelle, einmal in den Karten.
      expect(t.split(teil).length - 1, teil).toBe(2);
    }
    expect(html).toContain('<span class="font-medium text-foreground">Begrenzt</span> durch einen erfundenen Grund.');
    expect(t).toContain(LOCK_SYSTEMS.find((s) => s.id === 'gleichschliessung')!.opensWhat);
  });

  it('die erweiterbare Anlage zeigt den gepflegten Text und für ein leeres Feld den Standardtext', () => {
    const t = text(renderToStaticMarkup(<ErweiterbareAnlage systeme={gepflegt} />));
    expect(t).toContain(LANG);
    expect(t).toContain(LOCK_SYSTEMS.find((s) => s.id === 'erweiterbar')!.suitableFor);
    expect(t).not.toContain(LOCK_SYSTEMS.find((s) => s.id === 'erweiterbar')!.explanation);
  });
});

describe('Lange gepflegte Texte sprengen das Layout nicht (A-068)', () => {
  const vergleich = renderToStaticMarkup(<SystemVergleich systeme={gepflegt} />);
  const anlage = renderToStaticMarkup(<ErweiterbareAnlage systeme={gepflegt} />);

  it('der lange Text steht vollständig da, nichts wird abgeschnitten oder am Umbruch gehindert', () => {
    expect(text(vergleich).split(LANG).length - 1).toBe(4);
    expect(text(anlage).split(LANG).length - 1).toBe(2);
    for (const html of [vergleich, anlage]) {
      expect(html).not.toMatch(/whitespace-nowrap|truncate|line-clamp|text-ellipsis/);
    }
  });

  it('die Textspalte der erweiterbaren Anlage darf schrumpfen und bricht lange Wörter um', () => {
    expect(anlage).toMatch(/class="min-w-0 \[overflow-wrap:anywhere\] lg:col-span-7"/);
    expect(anlage).toMatch(/<h3 class="min-w-0 /);
  });

  it('die Karten liegen in einer Leiste mit Anschnitt: Ein sehr langes Wort macht die Karte breiter, nicht die Seite', () => {
    expect(vergleich).toMatch(/class="[^"]*overflow-x-auto[^"]*md:hidden"/);
  });
});
