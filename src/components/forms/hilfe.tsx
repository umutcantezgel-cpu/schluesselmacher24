import type { ReactNode } from 'react';

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Erreichbarkeit as ErreichbarkeitAnzeige } from '@/components/vertrauen/erreichbarkeit';
import { cn } from '@/lib/cn';
import { telefonLink } from '@/lib/telefon';

import type { HilfeKontakt } from './hilfe-daten';

/* ==========================================================================
   Hilfe in mehrstufigen Formularen (FA Abschnitt 26, FA-QA-02)
   Ein Baustein für alle Formulare statt eigener Kästen je Formular: Telefon aus den Einstellungen mit
   der Erreichbarkeit im Wortlaut des Inhabers, Rückruf und „Später weitermachen“, dazu die Meldung
   nach einem Fehler beim Absenden und der Weg zum unvollständigen Schritt. Kein eigener Satz zu Zeiten.
   ========================================================================== */

/** Kennung des Hilfeblocks, für Tests und die Sichtprobe. */
export const HILFE_BLOCK = 'hilfe';

/**
 * Ziel „Rückruf erbitten“. Bewusst als `<a>` gesetzt, nicht als `next/link`: Ein Wechsel innerhalb der
 * App löst weder `beforeunload` noch `popstate` aus, und gewählte Dateien gingen ohne Rückfrage verloren.
 * `data-volle-navigation` nimmt den Verweis aus der Übergangsblende, die sonst ebenso innerhalb der App wechselt.
 */
export const RUECKRUF_HREF = '/beratung#rueckruf';

/**
 * Verweis im Satz mit 44-px-Trefferfläche, ohne die Zeile zu dehnen: Polster und gleich großer Gegenrand
 * heben sich im Zeilenkasten auf (mit `inline-flex min-h-touch` stand die Zeile 20 px höher als ihre Nachbarn, A-177).
 */
const ZIEL_IM_SATZ = '-my-3 inline-block py-3';

/** Telefonnummer im Satz, als Verweis, sobald sie sich wählen lässt. */
function Nummer({ telefon }: { telefon: string }) {
  const href = telefonLink(telefon);
  return href ? (
    <a href={href} className={cn(ZIEL_IM_SATZ, 'whitespace-nowrap font-semibold tabular-nums text-accent underline')}>
      {telefon}
    </a>
  ) : (
    <span className="whitespace-nowrap tabular-nums">{telefon}</span>
  );
}

/** Telefonnummer als Verweis, darunter die Erreichbarkeit; ohne Nummer nichts. */
export function TelefonHilfe({ telefon, erreichbarkeit, className }: HilfeKontakt & { className?: string }) {
  if (!telefon) return null;
  return (
    <div className={cn('flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-8', className)}>
      <p className="text-small text-foreground-muted">
        Rufen Sie uns an: <Nummer telefon={telefon} />
      </p>
      {erreichbarkeit && <ErreichbarkeitAnzeige angabe={erreichbarkeit} />}
    </div>
  );
}

/** Eine Zeile an den Maßen unter dem Aufmaß-Hinweis (REQ-54, FA-QA-02), kein zweiter Kasten; ohne Nummer nichts. */
export function TelefonZumMass({ hilfe }: { hilfe?: HilfeKontakt }) {
  if (!hilfe?.telefon) return null;
  return (
    <p className="text-small text-foreground-muted">
      Fragen zum Maß? Rufen Sie uns an: <Nummer telefon={hilfe.telefon} />.
    </p>
  );
}

export interface HilfeBlockProps {
  hilfe?: HilfeKontakt;
  /** Überschrift; Standard „Unsicher bei einer Angabe?“. */
  titel?: string;
  /** Ein Satz unter der Überschrift, etwa was zu tun ist, wenn ein Maß fehlt. */
  satz?: ReactNode;
  /** „Rückruf erbitten“ zeigen (nicht im Rückrufformular selbst). */
  rueckruf?: boolean;
  /** „Später weitermachen“ zeigen: Angaben bleiben auf dem Gerät, Dateien nicht. */
  spaeter?: boolean;
  /** Das Formular hat Dateien: Der Satz zu „Später weitermachen“ nennt, dass sie neu zu wählen sind. */
  mitDateien?: boolean;
  /** Ort im Formular, etwa „unterlagen“ oder „masse“ (für Tests und die Sichtprobe). */
  stelle?: string;
  className?: string;
}

/**
 * Hilfeblock „Unsicher bei einer Angabe?“ nach dem Muster der gemeinsamen Fahrzeugschlüssel-Anfrage:
 * Telefon mit Erreichbarkeit, Rückruf und, wo es passt, „Später weitermachen“.
 */
export function HilfeBlock({
  hilfe,
  titel = 'Unsicher bei einer Angabe?',
  satz = 'Wir helfen Ihnen beim Ausfüllen.',
  rueckruf = true,
  spaeter = false,
  mitDateien = false,
  stelle,
  className,
}: HilfeBlockProps) {
  return (
    <div data-block={HILFE_BLOCK} data-stelle={stelle} className={cn('rounded-karte border border-border bg-surface-muted p-4', className)}>
      <p className="text-body font-semibold text-foreground">{titel}</p>
      {satz && <p className="mt-1 max-w-measure text-small text-foreground-muted">{satz}</p>}
      <TelefonHilfe telefon={hilfe?.telefon} erreichbarkeit={hilfe?.erreichbarkeit} className="mt-2" />
      {(rueckruf || spaeter) && (
        <ul className="mt-3 max-w-measure space-y-2 text-small text-foreground-muted">
          {spaeter && (
            <li>
              Später weitermachen: Ihre Angaben bleiben auf diesem Gerät gespeichert.
              {mitDateien && ' Die Dateien wählen Sie dann bitte erneut aus.'}
            </li>
          )}
          {rueckruf && (
            <li>
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- bewusst volle Navigation, damit die Rückfrage vor dem Verlassen greift (RUECKRUF_HREF, verlassen-warnung.ts) */}
              <a href={RUECKRUF_HREF} data-volle-navigation="" className={cn(ZIEL_IM_SATZ, 'font-semibold text-accent underline')}>
                Rückruf erbitten
              </a>
              : Wir rufen Sie an und klären Ihre Fragen.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

/**
 * Meldung nach einem Fehler beim Absenden: der Grund, dass die Angaben erhalten bleiben, und was der
 * Kunde tun kann (noch einmal versuchen oder anrufen). Wird sofort angesagt (`role="alert"`).
 */
export function AbsendeFehler({
  fehler,
  hilfe,
  titel = 'Absenden nicht möglich',
  className = 'mb-6',
}: {
  fehler: string;
  hilfe?: HilfeKontakt;
  titel?: string;
  className?: string;
}) {
  return (
    <Alert tone="warning" title={titel} className={className} role="alert">
      <p>{fehler}</p>
      <p className="mt-2" data-absende-hilfe>
        Ihre Angaben bleiben erhalten. Versuchen Sie es noch einmal
        {hilfe?.telefon ? (
          <>
            {' '}oder rufen Sie uns an: <Nummer telefon={hilfe.telefon} />.
          </>
        ) : (
          <>
            {' '}oder{' '}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- bewusst volle Navigation, damit die Rückfrage vor dem Verlassen greift (RUECKRUF_HREF, verlassen-warnung.ts) */}
            <a href={RUECKRUF_HREF} data-volle-navigation="" className={cn(ZIEL_IM_SATZ, 'font-semibold text-accent underline')}>
              erbitten Sie einen Rückruf
            </a>
            .
          </>
        )}
      </p>
    </Alert>
  );
}

/**
 * Im letzten Schritt: Es fehlt noch etwas, meist Dateien nach einem Neuladen der Seite. Sagt es und
 * führt mit einem Knopf zum unvollständigen Schritt.
 */
export function OffenerSchritt({ text, schritt, onGehe }: { text: string; schritt: string; onGehe: () => void }) {
  return (
    <Alert tone="warning" title="Es fehlt noch etwas" className="mb-6" role="status">
      <p>{text}</p>
      <Button type="button" variant="outline" className="mt-3" onClick={onGehe}>
        Zum Schritt „{schritt}“
      </Button>
    </Alert>
  );
}
