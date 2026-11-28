'use client';

import { useFormFields } from '@payloadcms/ui';

import { beschreibungAnzeige, titelAnzeige, type LaengenAnzeige } from './seo-laenge';

/* Länge und Breite unter Seitentitel und Beschreibung der SEO-Angaben (FA-25-00): nur Hinweis, gelb außerhalb
 * der Projektregel; speichern lässt sich immer. Rechnung in seo-laenge.ts. */

function Anzeige({ angabe }: { angabe: LaengenAnzeige | null }) {
  if (!angabe) return null;
  const gelb = angabe.warnung
    ? {
        background: 'var(--theme-warning-100)',
        color: 'var(--theme-warning-800)',
        borderRadius: 'var(--style-radius-s)',
        padding: 'calc(var(--base) / 4) calc(var(--base) / 2)',
      }
    : {};
  return (
    <div className="field-description" aria-live="polite" style={{ marginTop: 'calc(var(--base) / 4)', overflowWrap: 'anywhere', ...gelb }}>
      {angabe.text}
    </div>
  );
}

/** Unter dem Seitentitel: Zeichen und Breite samt Zusatz, gelb über 580 px. */
export function SeoTitelLaenge({ path }: { path: string }) {
  const wert = useFormFields(([felder]) => felder[path]?.value);
  return <Anzeige angabe={titelAnzeige(wert)} />;
}

/** Unter der Beschreibung: Zeichen, gelb unter 120 und über 160. */
export function SeoBeschreibungLaenge({ path }: { path: string }) {
  const wert = useFormFields(([felder]) => felder[path]?.value);
  return <Anzeige angabe={beschreibungAnzeige(wert)} />;
}
