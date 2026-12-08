import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Section, SectionHeading, wechselndeFlaechen } from './section';

const link = { href: '/autoschluessel', label: 'Alle Autoschlüssel' };

describe('SectionHeading', () => {
  it('zeigt H2 und Unterzeile, ohne Kicker, Nummer und Profillinie (Dokument 07, Abschnitt 17)', () => {
    const html = renderToStaticMarkup(
      <SectionHeading
        title="Schlüssel nach Maß"
        lead="Wir fertigen nach Vorlage."
        eyebrow="Leistungen"
        nummer="01"
        profillinie
      />,
    );
    expect(html).toMatch(/<h2 class="text-headline font-bold text-foreground">Schlüssel nach Maß<\/h2>/);
    expect(html).toContain('<p class="mt-3 max-w-measure text-lead text-foreground-muted">Wir fertigen nach Vorlage.</p>');
    expect(html).toContain('mb-8');
    expect(html).not.toContain('Leistungen');
    expect(html).not.toContain('>01<');
    expect(html).not.toContain('eyebrow');
    expect(html).not.toMatch(/font-mono|uppercase|tracking-label/);
  });

  it('rechts neben der Überschrift steht der Sektionslink nur ab 768 px (hidden md:flex)', () => {
    const html = renderToStaticMarkup(<SectionHeading title="Autoschlüssel" link={link} />);
    expect(html).toContain('<div class="hidden md:flex md:w-[387px] md:shrink-0 md:justify-end">');
    expect(html).toContain('href="/autoschluessel"');
    expect(html).toContain('Alle Autoschlüssel');
    expect(html).toContain('md:flex md:items-end md:justify-between');
  });
});

describe('Section', () => {
  it('rendert den Sektionslink unter dem Inhalt nur am Telefon (md:hidden)', () => {
    const html = renderToStaticMarkup(
      <Section link={link}>
        <p>Inhalt</p>
      </Section>,
    );
    expect(html).toContain('<div class="mt-8 md:hidden">');
    expect(html).toContain('href="/autoschluessel"');
    expect(html.indexOf('Inhalt')).toBeLessThan(html.indexOf('Alle Autoschlüssel'));
  });

  it('ohne Link rendert keine Sektionslinks', () => {
    const html = renderToStaticMarkup(
      <Section>
        <p>Inhalt</p>
      </Section>,
    );
    expect(html).not.toContain('Alle');
    expect(html).not.toContain('md:hidden');
  });

  it('bietet die Töne weiß, getönt, versenkt und dunkel; dunkel behält die Klasse flaeche-dunkel', () => {
    expect(renderToStaticMarkup(<Section tone="muted"><p>x</p></Section>)).toContain('bg-surface-muted');
    expect(renderToStaticMarkup(<Section tone="sunken"><p>x</p></Section>)).toContain('bg-surface-sunken');
    expect(renderToStaticMarkup(<Section tone="ink"><p>x</p></Section>)).toContain('flaeche-dunkel');
    expect(renderToStaticMarkup(<Section><p>x</p></Section>)).toContain('bg-surface');
  });
});

describe('Sektionslink mit Zähler (E2-07, A-110)', () => {
  it('hängt die Zahl in Klammern an den Linktext, mobil und am Desktop gleich', () => {
    const mit = { href: '/shop', label: 'Alle Artikel', anzahl: 12 };
    const kopf = renderToStaticMarkup(<SectionHeading title="Artikel" link={mit} />);
    const fuss = renderToStaticMarkup(
      <Section link={mit}>
        <p>Inhalt</p>
      </Section>,
    );
    expect(kopf).toContain('Alle Artikel (12)');
    expect(fuss).toContain('Alle Artikel (12)');
  });

  it('zählt auch eine Null mit', () => {
    const html = renderToStaticMarkup(<SectionHeading title="Artikel" link={{ href: '/x', label: 'Alle', anzahl: 0 }} />);
    expect(html).toContain('Alle (0)');
  });

  it('ohne Zahl bleibt der Linktext wie bisher', () => {
    const html = renderToStaticMarkup(<SectionHeading title="Artikel" link={{ href: '/x', label: 'Alle Artikel' }} />);
    expect(html).toContain('Alle Artikel');
    expect(html).not.toContain('(');
  });
});

describe('wechselndeFlaechen (A-118)', () => {
  it('wechselt nur bei sichtbaren Abschnitten, ab dem Ton davor', () => {
    expect(wechselndeFlaechen([true, true, true])).toEqual(['muted', 'default', 'muted']);
    const t = wechselndeFlaechen([false, true, false, true]);
    expect([t[1], t[3]]).toEqual(['muted', 'default']);
    expect(wechselndeFlaechen([true, true], 'muted')).toEqual(['default', 'muted']);
  });
});
