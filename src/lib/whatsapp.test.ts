import { describe, expect, it } from 'vitest';

import { whatsappLink, whatsappNachricht, whatsappNummer } from './whatsapp';

describe('WhatsApp-Knopf (A-166)', () => {
  it('nimmt nur internationale Nummern und gibt die Ziffern zurück', () => {
    // Erfundene Nummern (G4).
    expect(whatsappNummer('+49 151 2345 6789')).toBe('4915123456789');
    expect(whatsappNummer('+49 (151) 2345-6789')).toBe('4915123456789');
    expect(whatsappNummer('015123456789')).toBeNull();
    expect(whatsappNummer('+49 151 abc 6789')).toBeNull();
    expect(whatsappNummer('+0176')).toBeNull();
    expect(whatsappNummer('')).toBeNull();
    expect(whatsappNummer(undefined)).toBeNull();
    expect(whatsappNummer('+49 1234567890123456')).toBeNull();
  });

  it('schlägt je Bereich ein Thema vor, sonst eine allgemeine Frage', () => {
    expect(whatsappNachricht('/autoschluessel/marken/vw')).toBe('Hallo SCHLÜSSELMACHER24, ich habe eine Frage zu einem Autoschlüssel.');
    expect(whatsappNachricht('/bks-pz-88')).toContain('zu Schließzylindern');
    expect(whatsappNachricht('/shop/artikel')).toContain('zu einer Bestellung im Shop');
    expect(whatsappNachricht('/')).toBe('Hallo SCHLÜSSELMACHER24, ich habe eine Frage.');
    // Nur ganze Abschnitte: „/shopping“ ist nicht der Shop.
    expect(whatsappNachricht('/shopping')).toBe('Hallo SCHLÜSSELMACHER24, ich habe eine Frage.');
  });

  it('verspricht nichts und nennt keine Preise oder Zeiten', () => {
    for (const pfad of ['/', '/autoschluessel', '/schluessel-nach-code', '/schliessanlagen', '/kasse', '/branchen/praxis']) {
      // Der Firmenname enthält „24“; geprüft wird der Text danach.
      const text = whatsappNachricht(pfad).replace('SCHLÜSSELMACHER24', '');
      expect(text).not.toMatch(/€|\d|sofort|dringend|notfall|stunde|garantiert/i);
    }
  });

  it('baut den Link mit kodierter Nachricht und ohne Link bei fehlender Nummer', () => {
    const link = whatsappLink('+4915123456789', '/autoschluessel');
    expect(link).toMatch(/^https:\/\/api\.whatsapp\.com\/send\?phone=4915123456789&text=/);
    expect(decodeURIComponent(new URL(link!).searchParams.get('text')!)).toContain('Autoschlüssel');
    expect(whatsappLink(undefined, '/')).toBeNull();
  });

  it('nimmt statt des Vorschlags einen eigenen Text, etwa für große Mengen (REQ-30)', () => {
    const link = whatsappLink('+4915123456789', '/bks-pz-88', 'Ich brauche mehr als 20 Zylinder & Schlüssel.');
    expect(new URL(link!).searchParams.get('text')).toBe('Ich brauche mehr als 20 Zylinder & Schlüssel.');
    expect(whatsappLink('0151', '/', 'Text')).toBeNull();
  });
});
