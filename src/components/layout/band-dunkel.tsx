import type { ReactNode } from 'react';

import { Bildrahmen, type BildrahmenProps } from '@/components/ui/bildrahmen';
import { GlyphUhr } from '@/components/visual/glyphen/uhr';
import { IrisReveal } from '@/components/visual/motion/iris-reveal';
import { BandDunkelBuehneSpaet } from '@/components/visual/motion/spaet-buehnen';
import { cn } from '@/lib/cn';

import type { BandDekor } from './band-dunkel-buehne';
import { BandSignatur } from './band-signatur';

/*
 * Dunkles Band (Dokument 07, Abschnitt 13; F3 Paket B6). Ersetzt `Section tone="ink"` für Beratung und Abschluss.
 * Links Text, Aktionen und Erreichbarkeit; rechts optional ein Bild (ab lg), darunter gestapelt auf dem Telefon.
 * Höchstens einmal je Seite. Der Wortlaut der Erreichbarkeit kommt vom Aufrufer aus den Einstellungen.
 * Motion-Paket M6: Hinter dem Text liegt eine leise Bühne (HUD-Raster, Lichtpunkte, ohne eigenes Bild ab 1280 px
 * die schwebende Explosionszeichnung des Zylinders); ein Bild öffnet sich als Iris-Blende.
 * Runde 7 (DESIGN.md): Ohne Bild und ohne eigene Bühne trägt das Band das Signaturmotiv seines Bereichs
 * (`BandSignatur`); die Zylinderzeichnung bleibt dann weg.
 */

export interface BandDunkelProps {
  titel: string;
  lead?: string;
  /** Aktionszeile, der Aufrufer gibt Hauptknopf „Anrufen“ und Kontur-Knopf (Terminanfrage) vor. */
  aktionen?: ReactNode;
  /** Erreichbarkeitszeilen im Wortlaut der Einstellungen, je Zeile mit Glyphe `uhr`. */
  zeilen?: string[];
  bildId?: BildrahmenProps['bildId'];
  foto?: BildrahmenProps['foto'];
  /** Zusatz unter Text und Bild in voller Breite, z. B. die Zusagen der Startseite (Dokument 08, Abschnitt 17). */
  children?: ReactNode;
  /** Schwebende Tiefenebene (Motion-Paket M6); Standard ohne Bild `zylinder`, mit Bild `keiner`. */
  dekor?: BandDekor;
  id?: string;
  className?: string;
}

/** Anzeigebreiten des Bildes im Band (Dokument 07, Abschnitt 13: 695 px ab lg, sonst Vollbreite minus Rand). */
const BILD_SIZES = '(min-width: 1024px) 695px, calc(100vw - 48px)';

export function BandDunkel({ titel, lead, aktionen, zeilen, bildId, foto, children, dekor, id, className }: BandDunkelProps) {
  const titelId = `${id ?? 'band-dunkel'}-titel`;
  const mitBild = Boolean(bildId || foto);
  const schmuck: BandDekor = dekor ?? (mitBild ? 'keiner' : 'zylinder');

  return (
    <section id={id} aria-labelledby={titelId} className={cn('flaeche-dunkel w-full', className)}>
      <div className="relative isolate [background:inherit]">
        <BandDunkelBuehneSpaet dekor={schmuck} />
        <div className="shell py-12 lg:pt-[88px] lg:pb-16">
          <div className={cn(mitBild && 'lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,695px)] lg:items-center lg:gap-12')}>
            <div className={cn(mitBild ? 'lg:max-w-[465px]' : 'max-w-[720px]')}>
              <h2 id={titelId} className="text-headline font-bold text-foreground">
                {titel}
              </h2>
              {lead && <p className="mt-3 text-lead text-foreground-muted">{lead}</p>}
              {aktionen && <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{aktionen}</div>}
              {zeilen && zeilen.length > 0 && (
                <ul className="mt-8 space-y-2">
                  {zeilen.map((zeile) => (
                    <li key={zeile} className="flex items-center gap-2 text-small text-foreground-muted">
                      <GlyphUhr size={16} className="shrink-0" />
                      <span>{zeile}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {mitBild && (
              <IrisReveal className="mt-12 lg:mt-0">
                <Bildrahmen bildId={bildId} foto={foto} ratio="16/9" radius="bild" einpassen="cover" sizes={BILD_SIZES} />
              </IrisReveal>
            )}
          </div>
          {children ? <div className="mt-12">{children}</div> : null}
        </div>
        {!mitBild && !dekor ? <BandSignatur /> : null}
      </div>
    </section>
  );
}
