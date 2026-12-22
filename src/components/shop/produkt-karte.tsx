import Link from 'next/link';
import type { ReactNode } from 'react';

import { Badge } from '@/components/ui/badge';
import { BildAnsicht, SZENENFOTOS, type BildAnsichtProps } from '@/components/ui/bild-ansicht';
import { Verfuegbarkeit } from '@/components/ui/verfuegbarkeit';
import { cn } from '@/lib/cn';
import type { Verfuegbarkeit as VerfuegbarkeitWert } from '@/lib/types';
import { typenZusammen } from '@/lib/wortfugen';

/*
 * Produktkarte für Produktlisten (Dokument 07, Abschnitt 11; Dokument 04, Abschnitt 10.2; F3 Paket B4).
 * Ruhige Karte auf hellgrauer Fläche, ohne Rand und Schatten. Seit dem Shop-Umbau (A-110, Plan E1-02) hat sie
 * unter einer Haarlinie eine Kaufzone: Preis mit Pflichtzusatz, Verfügbarkeit und darunter die Handlung aus
 * dem Slot `handlung` (z. B. `InDenWarenkorb` oder „Ausführung wählen“). Die Handlung liegt über dem
 * Kartenlink. Preis und Pflichtzusatz kommen fertig formatiert von außen (G9).
 */

export interface ProduktKarteProps {
  titel: string;
  href: string;
  /** Hersteller als Text, ohne Logo (R12). */
  hersteller?: string;
  artikelnummer?: string;
  /** Ein kurzer Satz unter dem Titel, nur aus den Daten (R4), z. B. was eine Schließung bedeutet. */
  text?: string;
  /** Fertig formatierter Preis, z. B. aus `preisAbText`; ohne Preis (nicht bestellbar) nur die Verfügbarkeit. */
  preis?: string;
  /** Neutrale Kennzeichnung aus den Daten, z. B. „Beispiel“ (R4); kein Werbeabzeichen. */
  kennzeichen?: string;
  /** Pflichtzusatz unter dem Preis, z. B. `<PreisHinweis alle />`. */
  preisHinweis?: ReactNode;
  /**
   * Satz in der Kaufzone, wo (noch) kein Preis steht, z. B. „Preise in Abstimmung, Bestellung bald möglich.“
   * (A-120). Nur ohne `preis`: Ein Betrag und dieser Satz schließen sich aus (R9).
   */
  preisErsatz?: string;
  verfuegbarkeit?: VerfuegbarkeitWert;
  lieferzeit?: string;
  /** Bild-ID der Karte; fehlt das Bild im Register, nennt der Platzhalter sie (`data-bild-id`). */
  bildId?: BildAnsichtProps['bildId'];
  /**
   * Das Bild zur `bildId`, vom Server nachgeschlagen (`registerbild` in `bildstelle-register.ts`): Die Karte steht auch
   * in Client-Listen, das Register bleibt auf dem Server. Ein `foto` hat Vorrang.
   */
  registerbild?: BildAnsichtProps['registerbild'];
  foto?: BildAnsichtProps['foto'];
  /**
   * Handlung unter der Kaufzone (A-110): Schnellkauf, „Ausführung wählen“ oder „Anfragen“. Ohne Angabe bleibt
   * der Titel der einzige Link der Karte.
   */
  handlung?: ReactNode;
  className?: string;
}

export function ProduktKarte({
  titel,
  href,
  hersteller,
  artikelnummer,
  text,
  preis,
  preisHinweis,
  preisErsatz,
  kennzeichen,
  verfuegbarkeit,
  lieferzeit,
  bildId,
  registerbild,
  foto,
  handlung,
  className,
}: ProduktKarteProps) {
  return (
    <article
      className={cn(
        'group relative flex h-full flex-col rounded-karte bg-surface-muted p-2 transition-transform duration-quick ease-standard bewegt:active:scale-[0.985]',
        // Fokusring um die ganze Karte, sobald der Titellink den Fokus hat (nicht bei der Handlung, die ihren eigenen Ring trägt).
        'has-[.karten-link:focus-visible]:ring-2 has-[.karten-link:focus-visible]:ring-ring has-[.karten-link:focus-visible]:ring-offset-2 has-[.karten-link:focus-visible]:ring-offset-background',
        className,
      )}
      data-ein="wait"
    >
      <BildAnsicht
        bildId={bildId}
        registerbild={registerbild}
        foto={foto}
        ratio="1/1"
        sizes="(min-width: 1280px) 330px, (min-width: 768px) 45vw, 100vw"
        // Produktfotos stehen ganz im Rahmen; ein Szenenfoto aus dem Register füllt ihn ohne weiße Bänder (A-177).
        einpassen={SZENENFOTOS.has(bildId ?? '') ? 'cover' : 'contain'}
        radius="bild"
        kaufweg
        // Ohne Foto und Registerbild am Telefon kein Bildfeld: In der einspaltigen Liste stand dort eine fast
        // bildschirmbreite leere Fläche (A-177). In der Wischleiste (Karten nebeneinander) und ab md hält der
        // Platzhalter die Titel bündig.
        className={cn(
          'sm24-foto-zoom overflow-hidden bg-surface',
          !registerbild && !foto && 'max-md:hidden max-md:[[data-wischleiste]_&]:block',
        )}
      />

      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        {(hersteller || kennzeichen) && (
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {hersteller && <p className="text-caption font-medium leading-5 text-foreground-muted">{hersteller}</p>}
            {kennzeichen && <Badge tone="neutral">{kennzeichen}</Badge>}
          </div>
        )}

        <h3 className="mt-1 text-lead font-bold leading-7 text-foreground">
          <Link
            href={href}
            className="karten-link text-foreground after:absolute after:inset-0 after:content-[''] focus-visible:outline-hidden zeiger:group-hover:underline"
          >
            {typenZusammen(titel)}
          </Link>
        </h3>

        {artikelnummer && (
          <p className="mt-2 font-mono text-caption leading-5 tabular-nums text-foreground-muted">{artikelnummer}</p>
        )}

        {text && <p className="mt-2 text-small leading-relaxed text-foreground-muted">{text}</p>}

        {/* Kaufzone unter einer Haarlinie (A-110): Preis, Pflichtzusatz, Verfügbarkeit, dann die Handlung. */}
        <div className="mt-auto pt-4">
          <div className="border-t border-border pt-4">
            {preis && <p className="text-title font-bold tabular-nums text-foreground">{preis}</p>}
            {preis && preisHinweis && <div className="mt-1">{preisHinweis}</div>}
            {!preis && preisErsatz && <p className="text-small font-semibold text-foreground">{preisErsatz}</p>}
            {verfuegbarkeit && (
              <Verfuegbarkeit wert={verfuegbarkeit} lieferzeit={lieferzeit} className={preis || preisErsatz ? 'mt-3' : undefined} />
            )}
            {!verfuegbarkeit && lieferzeit && (
              <p className="mt-3 text-small text-foreground-muted">Lieferzeit {lieferzeit}</p>
            )}
          </div>
          {handlung && <div className="relative z-10 mt-4">{handlung}</div>}
        </div>
      </div>
    </article>
  );
}
