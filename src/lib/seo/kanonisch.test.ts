import { describe, expect, it } from 'vitest';

import {
  CANONICAL_GESPERRT,
  CANONICAL_MELDUNG,
  NOINDEX_AUS_ADMIN,
  canonicalLesen,
  canonicalPruefen,
  canonicalZumSpeichern,
  istZweitfassung,
  kanonischeAdresse,
  seoAdresse,
} from './kanonisch';

/* Canonical aus dem Admin (FA-SEO-01D): nur eigene Adressen, eine Stelle für die Entscheidung.
 * Erfundene Adressen, keine echten fremden Seiten (G4). */

describe('Feldprüfung Canonical', () => {
  it('leer ist erlaubt und wird beim Speichern zu null', () => {
    for (const leer of [undefined, null, '', '   ']) {
      expect(canonicalLesen(leer)).toBeNull();
      expect(canonicalPruefen(leer)).toBe(true);
    }
    expect(canonicalZumSpeichern('   ')).toBeNull();
    expect(canonicalZumSpeichern(null)).toBeNull();
    expect(canonicalZumSpeichern(undefined)).toBeUndefined();
  });

  it('nimmt Pfade der eigenen Seite an, ohne Schrägstrich am Ende', () => {
    expect(canonicalLesen('/autoschluessel/nachmachen')).toEqual({ pfad: '/autoschluessel/nachmachen' });
    expect(canonicalLesen('  /ratgeber/schluesselcode-finden/  ')).toEqual({ pfad: '/ratgeber/schluesselcode-finden' });
    expect(canonicalLesen('/')).toEqual({ pfad: '/' });
    expect(canonicalLesen('/bks-pz-88')).toEqual({ pfad: '/bks-pz-88' });
    // Eine eigene Inhaltsseite (ein Abschnitt, freie Adresse) ist erlaubt.
    expect(canonicalLesen('/schluessel-fuer-vereine')).toEqual({ pfad: '/schluessel-fuer-vereine' });
    expect(canonicalPruefen('/schliessanlagen')).toBe(true);
  });

  it('kürzt volle Adressen der eigenen Domain beim Speichern auf den Pfad', () => {
    expect(canonicalLesen('https://schluesselmacher24.de/autoschluessel/kopieren')).toEqual({ pfad: '/autoschluessel/kopieren' });
    expect(canonicalLesen('https://www.schluesselmacher24.de/schluessel-nach-code/')).toEqual({ pfad: '/schluessel-nach-code' });
    expect(canonicalLesen('HTTPS://WWW.Schluesselmacher24.DE/ratgeber')).toEqual({ pfad: '/ratgeber' });
    expect(canonicalLesen('https://schluesselmacher24.de')).toEqual({ pfad: '/' });
    expect(canonicalLesen('schluesselmacher24.de/autoschluessel')).toEqual({ pfad: '/autoschluessel' });
    expect(canonicalZumSpeichern(' https://www.schluesselmacher24.de/autoschluessel/smart-key/ ')).toBe('/autoschluessel/smart-key');
    expect(canonicalZumSpeichern('/autoschluessel')).toBe('/autoschluessel');
  });

  it('lehnt fremde Domains ab, auch versteckt', () => {
    for (const fremd of [
      'https://beispiel-fremd.test/autoschluessel',
      'https://schluesselmacher24.de.beispiel-fremd.test/',
      'https://beispiel-fremd.test@schluesselmacher24.de/autoschluessel',
      'https://schluesselmacher24.de:8443/autoschluessel',
      '//beispiel-fremd.test/autoschluessel',
      '/\\beispiel-fremd.test',
      'beispiel-fremd.test/autoschluessel',
    ]) {
      expect(canonicalLesen(fremd), fremd).toEqual({ fehler: CANONICAL_MELDUNG.fremd });
    }
  });

  it('lehnt andere Protokolle als https ab', () => {
    for (const wert of ['http://schluesselmacher24.de/autoschluessel', 'javascript:alert(1)', 'ftp://schluesselmacher24.de/', 'mailto:info@beispiel.test']) {
      expect(canonicalLesen(wert), wert).toEqual({ fehler: CANONICAL_MELDUNG.protokoll });
    }
  });

  it('lehnt Backend, Schnittstellen, Kasse, Warenkorb, Bestell- und Vorgangsseiten ab', () => {
    for (const wert of [
      '/admin',
      '/admin/collections/seiten',
      '/api/zahlung/stripe',
      '/kasse',
      '/warenkorb',
      '/bestellung/abc123',
      '/konto',
      '/konto/anmelden',
      '/auftrag-bestaetigen/abc123',
      '/autoschluessel/termin-buchen/abc123',
      '/service-und-termin/terminstatus',
      'https://schluesselmacher24.de/kasse',
      'https://schluesselmacher24.de/autoschluessel/../admin',
    ]) {
      expect(canonicalLesen(wert), wert).toEqual({ fehler: CANONICAL_MELDUNG.gesperrt });
    }
    expect(CANONICAL_GESPERRT).toContain('/kasse');
  });

  it('lehnt Suchteil und Sprungmarke ab', () => {
    for (const wert of ['/autoschluessel/anfrage?leistung=fahrzeugoeffnung', '/autoschluessel#ablauf', 'https://schluesselmacher24.de/ratgeber?seite=2', '/ratgeber?']) {
      expect(canonicalLesen(wert), wert).toEqual({ fehler: CANONICAL_MELDUNG.suchteil });
    }
  });

  it('lehnt unklare Formen und unbekannte Bereiche ab', () => {
    for (const wert of ['autoschluessel/nachmachen', '/Autoschluessel', '/auto schluessel', '/autoschluessel//kopieren', '/autoschlüssel', '/sitemap.xml']) {
      expect(canonicalLesen(wert), wert).toEqual({ fehler: CANONICAL_MELDUNG.form });
    }
    // Erster Abschnitt ohne Route der Website, oder ein reservierter Name.
    for (const wert of ['/autoschlussel/nachmachen', '/impressum', '/ab']) {
      expect(canonicalLesen(wert), wert).toEqual({ fehler: CANONICAL_MELDUNG.unbekannt });
    }
    // Ungültiges bleibt beim Speichern stehen und fällt in der Prüfung auf.
    expect(canonicalZumSpeichern('https://beispiel-fremd.test/x')).toBe('https://beispiel-fremd.test/x');
    expect(canonicalPruefen('https://beispiel-fremd.test/x')).toBe(CANONICAL_MELDUNG.fremd);
  });

  it('Meldungen in Alltagssprache, ohne Gedankenstriche', () => {
    for (const meldung of Object.values(CANONICAL_MELDUNG)) {
      expect(meldung).not.toMatch(/[–—]/);
      expect(meldung.length).toBeLessThan(200);
    }
  });
});

describe('Entscheidung kanonischeAdresse', () => {
  const EIGEN = '/autoschluessel/kopieren';

  it('ohne Eintrag gilt die berechnete Adresse', () => {
    expect(kanonischeAdresse(undefined, EIGEN)).toBe(EIGEN);
    expect(kanonischeAdresse(null, EIGEN)).toBe(EIGEN);
    expect(kanonischeAdresse({}, EIGEN)).toBe(EIGEN);
    expect(istZweitfassung({}, EIGEN)).toBe(false);
  });

  it('ein gültiger Eintrag gilt und macht die Seite zur Zweitfassung', () => {
    const seo = { canonical: '/autoschluessel/nachmachen' };
    expect(kanonischeAdresse(seo, EIGEN)).toBe('/autoschluessel/nachmachen');
    expect(istZweitfassung(seo, EIGEN)).toBe(true);
    // Eine im Rückfall noch volle eigene Adresse wird ebenso gelesen.
    expect(kanonischeAdresse({ canonical: 'https://schluesselmacher24.de/autoschluessel/nachmachen' }, EIGEN)).toBe('/autoschluessel/nachmachen');
  });

  it('ein Eintrag auf die eigene Adresse gilt als leer', () => {
    for (const canonical of [EIGEN, `${EIGEN}/`, `https://www.schluesselmacher24.de${EIGEN}`]) {
      expect(kanonischeAdresse({ canonical }, EIGEN), canonical).toBe(EIGEN);
      expect(istZweitfassung({ canonical }, EIGEN), canonical).toBe(false);
    }
  });

  it('„Nicht in Suchmaschinen aufnehmen“ gewinnt', () => {
    const seo = { canonical: '/autoschluessel/nachmachen', noindex: true };
    expect(kanonischeAdresse(seo, EIGEN)).toBe(EIGEN);
    expect(istZweitfassung(seo, EIGEN)).toBe(false);
  });

  it('ein ungültiger Eintrag (etwa aus dem JSON-Rückfall) wird übergangen', () => {
    for (const canonical of ['https://beispiel-fremd.test/x', '/kasse', '/ratgeber?x=1', 'quatsch']) {
      expect(kanonischeAdresse({ canonical }, EIGEN), canonical).toBe(EIGEN);
    }
  });
});

describe('seoAdresse für generateMetadata', () => {
  it('liefert die Adresse und ohne Haken kein robots', () => {
    expect(seoAdresse(undefined, { canonical: '/ratgeber/a' })).toEqual({ alternates: { canonical: '/ratgeber/a' } });
    const meta = seoAdresse({ canonical: '/ratgeber/b' }, { canonical: '/ratgeber/a' });
    expect(meta).toEqual({ alternates: { canonical: '/ratgeber/b' } });
    expect('robots' in meta).toBe(false);
  });

  it('mit Haken: eigene Adresse und noindex', () => {
    expect(seoAdresse({ canonical: '/ratgeber/b', noindex: true }, { canonical: '/ratgeber/a' })).toEqual({
      alternates: { canonical: '/ratgeber/a' },
      robots: NOINDEX_AUS_ADMIN,
    });
  });

  it('ohne berechnete Adresse bleibt sie leer', () => {
    expect(seoAdresse({ canonical: '/ratgeber/b' }, { canonical: null })).toEqual({ alternates: { canonical: undefined } });
  });
});
