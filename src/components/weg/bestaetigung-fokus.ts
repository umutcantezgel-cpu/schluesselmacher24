'use client';

import { useEffect, useRef } from 'react';

import { scrollVerhalten } from '@/lib/bewegung';

/**
 * Nach dem Absenden ersetzt eine Bestätigung das Formular an derselben Stelle: Blick und Fokus gehen auf ihren Anfang,
 * damit niemand mitten in den übermittelten Angaben steht und Hilfsmittel die Überschrift ansagen. Der Rahmen umschließt
 * die Bestätigung, die Überschrift trägt `tabIndex={-1}`.
 */
export function useBestaetigungFokus() {
  const rahmen = useRef<HTMLDivElement>(null);
  const ueberschrift = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    rahmen.current?.scrollIntoView?.({ block: 'start', behavior: scrollVerhalten() });
    ueberschrift.current?.focus({ preventScroll: true });
  }, []);

  return { rahmen, ueberschrift };
}
