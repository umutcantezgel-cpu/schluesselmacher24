'use client';

import { useMotionValueEvent, useSpring } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';

import { cn } from '@/lib/cn';

import { SM24_ZAHL_FEDER } from './springs';
import { useBewegung } from './use-bewegung';

export interface NumberRollProps {
  value: number;
  /** Formatierung im Client (nur aus Client-Komponenten). */
  format?: (n: number) => string;
  /** Formatierung über Intl.NumberFormat (de-DE), auch aus Server-Komponenten. */
  optionen?: Intl.NumberFormatOptions;
  /** Text nach der Zahl, etwa „ Tage“. */
  suffix?: string;
  className?: string;
  /** Beim ersten Sichtbarwerden von 0 hochzählen (nur, wenn die Zahl beim Laden noch nicht im Bild war). */
  hochzaehlen?: boolean;
}

/**
 * Zahlenwalze (M0): Beträge und Kennzahlen laufen bei einer Änderung weich zum neuen Wert,
 * mit `tabular-nums` und überdämpfter Feder (kein Überschwingen, R9). Bei „ruhig“, auf dem
 * Server und ohne JavaScript steht nur der Endwert da. Vorleser bekommen immer den Endwert.
 */
// Kennung B-59 (Register K-007): Zahlen rollen ein, überdämpfte Feder.
export function NumberRoll({ value, format, optionen, suffix = '', className, hochzaehlen = false }: NumberRollProps) {
  const bewegung = useBewegung();
  const formatieren = useMemo(() => {
    if (format) return format;
    const intl = new Intl.NumberFormat('de-DE', optionen);
    return (n: number) => intl.format(n);
  }, [format, optionen]);
  const nachkomma = optionen?.maximumFractionDigits ?? optionen?.minimumFractionDigits ?? (format ? 2 : 0);
  const runden = (n: number) => {
    const faktor = 10 ** Math.min(4, Math.max(0, nachkomma));
    return Math.round(n * faktor) / faktor;
  };

  const ref = useRef<HTMLSpanElement>(null);
  const feder = useSpring(value, SM24_ZAHL_FEDER);
  const [anzeige, setAnzeige] = useState(value);
  const gestartet = useRef(false);

  useMotionValueEvent(feder, 'change', (wert) => setAnzeige(runden(wert)));

  useEffect(() => {
    if (bewegung !== 'an') {
      feder.jump(value);
      return;
    }
    if (hochzaehlen && !gestartet.current) {
      const element = ref.current;
      if (element && typeof IntersectionObserver !== 'undefined') {
        const r = element.getBoundingClientRect();
        const imBild = r.top < window.innerHeight && r.bottom > 0;
        if (!imBild) {
          feder.jump(0);
          const beobachter = new IntersectionObserver((eintraege) => {
            if (eintraege.some((e) => e.isIntersecting)) {
              gestartet.current = true;
              feder.set(value);
              beobachter.disconnect();
            }
          });
          beobachter.observe(element);
          return () => beobachter.disconnect();
        }
      }
    }
    gestartet.current = true;
    feder.set(value);
    return undefined;
  }, [value, bewegung, feder, hochzaehlen]);

  if (bewegung !== 'an') {
    return (
      <span ref={ref} className={cn('tabular-nums', className)}>
        {formatieren(value)}
        {suffix}
      </span>
    );
  }
  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      <span aria-hidden="true">
        {formatieren(anzeige)}
        {suffix}
      </span>
      <span className="sr-only">
        {formatieren(value)}
        {suffix}
      </span>
    </span>
  );
}
