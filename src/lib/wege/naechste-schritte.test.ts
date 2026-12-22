import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { istFotoanfrage } from '../foto-freigabe';
import { PLANER_QUELLE } from '../konfigurator/vorgang';
import { LIEFERZEIT_LANG } from '../projektanfrage/schliessanlage-daten';
import type { RecordKind } from '../types';
import {
  SCHRITTE_AUTOSCHLUESSEL_ANFRAGE,
  SCHRITTE_FOTOANFRAGE,
  SCHRITTE_NACH_ART,
  SCHRITTE_PLANER,
  SCHRITTE_SCHLIESSANLAGE,
  SCHRITTE_SICHERHEITSTECHNIK,
  SCHRITTE_ZUTRITT,
  naechsteSchritte,
} from './naechste-schritte';

const ALLE = [
  ...Object.values(SCHRITTE_NACH_ART),
  SCHRITTE_FOTOANFRAGE,
  SCHRITTE_AUTOSCHLUESSEL_ANFRAGE,
  SCHRITTE_SCHLIESSANLAGE,
  SCHRITTE_PLANER,
  SCHRITTE_ZUTRITT,
  SCHRITTE_SICHERHEITSTECHNIK,
];

describe('So geht es weiter (G-38, E6-OPUS-01)', () => {
  it('hat für jede Liste mindestens zwei Schritte mit eigenen Titeln und ganzen Sätzen', () => {
    for (const liste of ALLE) {
      expect(liste.length).toBeGreaterThanOrEqual(2);
      expect(new Set(liste.map((s) => s.titel)).size).toBe(liste.length);
      for (const s of liste) {
        expect(s.titel.trim()).toBe(s.titel);
        expect(s.text).toMatch(/[.!?]$/);
        expect(s.text).not.toContain('—');
      }
    }
  });

  it('wählt die Schritte nach Art, Bereich und Quelle des Vorgangs', () => {
    const fall = (kind: RecordKind, area: string, process: string, payload: Record<string, unknown> = {}) =>
      naechsteSchritte({ kind, area: area as never, process: process as never, payload });
    expect(fall('anfrage', 'schluessel-nach-vorlage', 'gefuehrte-anfrage')).toBe(SCHRITTE_FOTOANFRAGE);
    expect(fall('anfrage', 'sicherheitstechnik', 'gefuehrte-anfrage', { legalNoticeShown: false })).toBe(SCHRITTE_SICHERHEITSTECHNIK);
    expect(fall('projekt', 'schliessanlagen', 'projektkonfigurator')).toBe(SCHRITTE_SCHLIESSANLAGE);
    expect(fall('projekt', 'schliessanlagen', 'projektkonfigurator', { quelle: PLANER_QUELLE })).toBe(SCHRITTE_PLANER);
    expect(fall('projekt', 'elektronische-zutrittsloesungen', 'projektkonfigurator')).toBe(SCHRITTE_ZUTRITT);
    expect(fall('termin', 'autoschluessel', 'termin-mit-anzahlung')).toBe(SCHRITTE_NACH_ART.termin);
    // Kostenlose Autoschlüssel-Anfrage (B28-AUTO-01): erst prüfen, dann verbindlich buchen.
    expect(fall('anfrage', 'autoschluessel', 'gefuehrte-anfrage', { quelle: 'autoschluessel-anfrage' })).toBe(SCHRITTE_AUTOSCHLUESSEL_ANFRAGE);
    expect(fall('anfrage', 'autoschluessel', 'gefuehrte-anfrage', { quelle: 'motorrad' })).toBe(SCHRITTE_NACH_ART.anfrage);
    expect(fall('partner', 'service-und-termin', 'gefuehrte-anfrage')).toBe(SCHRITTE_NACH_ART.partner);
    expect(fall('bestellung', 'schluessel-nach-code', 'kasse')).toBe(SCHRITTE_NACH_ART.bestellung);
  });

  it('folgt bei Foto-Anfragen derselben Regel wie die Foto-Freigabe, auch für die allgemeine Anfrage zum Thema', () => {
    for (const thema of ['schluessel-nach-vorlage', 'sicherheitstechnik', 'schliessanlagen', 'service-und-termin']) {
      const vorgang = { kind: 'anfrage' as const, area: thema as never, process: 'gefuehrte-anfrage' as never, payload: { thema } };
      expect(naechsteSchritte(vorgang) === SCHRITTE_FOTOANFRAGE).toBe(istFotoanfrage(vorgang));
    }
    const allgemein = (thema: string) => naechsteSchritte({ kind: 'anfrage', area: thema as never, process: 'gefuehrte-anfrage', payload: { thema } });
    expect(allgemein('sicherheitstechnik')).toBe(SCHRITTE_SICHERHEITSTECHNIK);
    expect(allgemein('service-und-termin')).toBe(SCHRITTE_NACH_ART.anfrage);
  });

  it('sagt bei der Foto-Anfrage weder Fertigung noch Einsendung vorab zu (R4, R13)', () => {
    const text = SCHRITTE_FOTOANFRAGE.map((s) => s.text).join(' ');
    expect(text).toContain('keine Fertigungszusage');
    expect(text).toContain('Sicherungskarte');
    expect(text).toContain('nichts unaufgefordert');
  });
});

describe('Gemeinsame Bestätigung in allen Anfrage-Wegen (G-38)', () => {
  const WEGE = [
    'src/app/(site)/service-und-termin/anfrage/anfrage-formular.tsx',
    'src/app/(site)/schluessel-nach-vorlage/anfrage/anfrage-formular.tsx',
    'src/app/(site)/sicherheitstechnik/sicherheitscheck/sicherheitscheck.tsx',
    'src/app/(site)/schliessanlagen/konfigurator/projekt-konfigurator.tsx',
    'src/app/(site)/elektronische-zutrittsloesungen/konfigurator/zutritt-konfigurator.tsx',
    'src/app/(site)/partner-werden/partner-formular.tsx',
  ];

  it('endet in jedem Weg mit WegBestaetigung und Schritten aus lib/wege/naechste-schritte(-listen)', () => {
    for (const datei of WEGE) {
      const quelltext = readFileSync(datei, 'utf8');
      expect(quelltext, datei).toContain('<WegBestaetigung');
      // Aus der Logik oder, wer nur eine Liste zeigt, aus der Datei mit den Listen (FA-SEO-03D).
      expect(quelltext, datei).toMatch(/from '@\/lib\/wege\/naechste-schritte(?:-listen)?'/);
      // Keine eigene Erfolgsansicht mehr neben der gemeinsamen.
      expect(quelltext, datei).not.toContain('Ihre Vorgangsnummer');
    }
  });

  it('REQ-43n: Schließanlage nennt die Lieferzeit im Wortlaut der gemeinsamen Konstante', () => {
    const satz = LIEFERZEIT_LANG.split('. ')[0];
    expect(satz).toBe('Die Lieferzeit liegt in der Regel bei 2 bis 4 Wochen');
    expect(SCHRITTE_SCHLIESSANLAGE.at(-1)?.text).toContain(satz);
  });

  it('zeigt auf der Statusseite dieselben Schritte', () => {
    const seite = readFileSync('src/app/(site)/bestellung/[id]/page.tsx', 'utf8');
    expect(seite).toContain('naechsteSchritte(record)');
    expect(seite).not.toMatch(/const SCHRITTE\b/);
    // Vorgangsnummer mit „Nummer kopieren“ wie auf jeder Bestätigung (REQ-11).
    expect(seite).toContain('<Vorgangsnummer reference={record.reference}');
  });
});

/* FA-SEO-03D (Regel A-071): Die Listen liegen ohne die Auswahl-Logik in `naechste-schritte-listen.ts`. Formulare,
   die nur eine Liste zeigen, lesen dort und laden so `einsenden/vorgang` (mit Versandvarianten) und
   `foto-freigabe` nicht mit. */
describe('Listen und Logik getrennt (FA-SEO-03D)', () => {
  const ziele = (pfad: string) =>
    [...readFileSync(pfad, 'utf8').matchAll(/^import\s+(?!type\s)[^;]*?from\s*'([^']+)'/gm)].map((m) => m[1]);

  it('die Listen-Datei importiert zur Laufzeit nichts', () => {
    expect(ziele('src/lib/wege/naechste-schritte-listen.ts')).toEqual([]);
  });

  it('naechste-schritte gibt dieselben Objekte weiter', async () => {
    const listen = (await import('./naechste-schritte-listen')) as Record<string, unknown>;
    const logik = (await import('./naechste-schritte')) as Record<string, unknown>;
    const namen = Object.keys(listen);
    expect(namen.sort()).toEqual([
      'SCHRITTE_AUTOSCHLUESSEL_ANFRAGE',
      'SCHRITTE_EINSENDUNG',
      'SCHRITTE_FOTOANFRAGE',
      'SCHRITTE_NACH_ART',
      'SCHRITTE_PLANER',
      'SCHRITTE_SCHLIESSANLAGE',
      'SCHRITTE_SICHERHEITSTECHNIK',
      'SCHRITTE_ZUTRITT',
    ]);
    for (const name of namen) expect(logik[name], name).toBe(listen[name]);
  });

  it('Formulare, die nur Listen zeigen, lesen aus der Listen-Datei', () => {
    const NUR_LISTEN = [
      'src/app/(site)/service-und-termin/kontakt/kontakt-formular.tsx',
      'src/app/(site)/service-und-termin/vor-ort/einsatz-formular.tsx',
      'src/app/(site)/beratung/beratung-formular.tsx',
      'src/app/(site)/partner-werden/partner-formular.tsx',
      'src/app/(site)/sicherheitstechnik/sicherheitscheck/sicherheitscheck.tsx',
      'src/app/(site)/schluessel-einschicken/anmelden/einsende-formular.tsx',
      'src/app/(site)/schliessanlagen/konfigurator/projekt-konfigurator.tsx',
      'src/app/(site)/schluessel-nach-vorlage/anfrage/anfrage-formular.tsx',
      'src/app/(site)/elektronische-zutrittsloesungen/konfigurator/zutritt-konfigurator.tsx',
    ];
    for (const datei of NUR_LISTEN) {
      const importe = ziele(datei);
      expect(importe, datei).toContain('@/lib/wege/naechste-schritte-listen');
      expect(importe, datei).not.toContain('@/lib/wege/naechste-schritte');
    }
  });
});
