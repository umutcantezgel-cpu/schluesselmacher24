import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { Field } from './field';
import { TextInput } from './controls';

const klassen = (html: string) => /class="([^"]*)"/.exec(html)?.[1].split(' ') ?? [];

describe('Field', () => {
  it('setzt das Label in text-small semibold mit 8 px Abstand zum Feld', () => {
    const html = renderToStaticMarkup(
      <Field label="Name">{(p) => <TextInput id={p.id} />}</Field>,
    );
    expect(html).toContain('class="flex flex-col gap-2"');
    expect(html).toContain('class="text-small font-semibold text-foreground"');
    expect(html).not.toContain('(Pflichtangabe)');
  });

  it('zeigt Pflicht wie bisher mit Stern und sr-Zusatz', () => {
    const html = renderToStaticMarkup(
      <Field label="Name" required>{(p) => <TextInput id={p.id} />}</Field>,
    );
    expect(html).toContain('(Pflichtangabe)');
    expect(html).toContain('*');
  });

  it('zeigt den Hilfetext in text-foreground-muted', () => {
    const html = renderToStaticMarkup(
      <Field label="Name" hint="Vollständig, wie im Ausweis.">{(p) => <TextInput id={p.id} />}</Field>,
    );
    const hilfe = /<p [^>]*class="([^"]*)"[^>]*>Vollständig/.exec(html);
    expect(hilfe).not.toBeNull();
    expect(klassen(`class="${hilfe![1]}"`)).toEqual(expect.arrayContaining(['text-small', 'text-foreground-muted']));
  });

  it('zeigt den Fehler mit Glyphe warnung 16 px vorneweg, verborgen für Hilfstechnik, und role alert', () => {
    const html = renderToStaticMarkup(
      <Field label="Name" error="Bitte geben Sie Ihren Namen ein.">
        {(p) => <TextInput id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} />}
      </Field>,
    );
    expect(html).toMatch(/<p [^>]*role="alert"[^>]*>/);
    expect(html).toContain('Bitte geben Sie Ihren Namen ein.');
    const fehler = /<p [^>]*class="([^"]*)"[^>]*role="alert"[^>]*>(.*?)<\/p>/.exec(html);
    expect(fehler).not.toBeNull();
    expect(fehler![1].split(' ')).toEqual(expect.arrayContaining(['text-small', 'text-danger']));
    expect(fehler![2]).toMatch(/<svg[^>]*width="16"[^>]*aria-hidden="true"/);
    expect(html).toContain('aria-invalid="true"');
    expect(html).toMatch(/aria-describedby="[^"]*-error"/);
  });

  it('verbindet das Feld mit Hinweis und Fehler per aria-describedby', () => {
    const html = renderToStaticMarkup(
      <Field label="Name" hint="Hinweis" error="Fehler">
        {(p) => <TextInput id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} />}
      </Field>,
    );
    const id = /<input [^>]*id="([^"]+)"/.exec(html)?.[1];
    expect(id).toBeTruthy();
    expect(html).toContain(`for="${id}"`);
    expect(html).toMatch(new RegExp(`aria-describedby="${id}-hint ${id}-error"`));
  });
});
