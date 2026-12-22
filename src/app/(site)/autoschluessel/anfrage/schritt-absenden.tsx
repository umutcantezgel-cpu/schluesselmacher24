import { KEY_KIND_OPTIONS } from '@/components/autoschluessel/optionen';
import { Card, CardBody } from '@/components/ui/card';
import { GlyphWaage } from '@/components/visual/glyphen/waage';
import {
  ANFRAGE_KOSTENLOS,
  ANFRAGE_WEITER,
  ERST_MIT_BUCHUNG,
  OHNE_TERMIN_OHNE_ZAHLUNG,
  PREIS_AUF_ANFRAGE,
  baujahrText,
} from '@/lib/autoschluessel-anfrage';
import { SCHRITTE_AUTOSCHLUESSEL_ANFRAGE } from '@/lib/wege/naechste-schritte-listen';

import type { AssistentData } from './schritte';
import { NACHREICHEN_WEG, OHNE_NACHWEIS_KEIN_SCHLUESSEL } from './unterlagen-pruefung';

/** Schritt 11 – Absenden: kostenlos und unverbindlich, ohne Preis und ohne Preisspanne (REQ-10). */
export function SchrittAbsenden({
  data,
  fahrzeug,
  leistung,
  reichtNach,
}: {
  data: Pick<AssistentData, 'year' | 'keyKind'>;
  fahrzeug: string;
  leistung?: string;
  /** Die Zulassungsbescheinigung fehlt noch und wird nachgereicht (REQ-08). */
  reichtNach: boolean;
}) {
  return (
    <div className="space-y-6">
      <Card variant="outline" className="rounded-none border-x-0">
        <CardBody className="px-0 md:px-0">
          <p className="text-small leading-relaxed text-foreground">
            <span className="mb-1 block text-caption font-semibold text-foreground-muted">Ihre Anfrage</span>
            {fahrzeug}, Baujahr <span className="tabular-nums">{baujahrText(data.year)}</span>,{' '}
            {data.keyKind ? KEY_KIND_OPTIONS[data.keyKind].label : ''}, {leistung}.
          </p>
        </CardBody>
      </Card>

      <div data-block="preis-auf-anfrage" className="space-y-1">
        <p className="text-caption font-semibold text-foreground-muted">Preis</p>
        <p className="text-title-sm font-semibold text-foreground">{PREIS_AUF_ANFRAGE}</p>
        <p className="max-w-measure text-small leading-relaxed text-foreground-muted">
          Wir prüfen Ihre Angaben und melden uns bei Ihnen, auf Wunsch rufen wir zurück.
        </p>
      </div>

      {reichtNach && (
        <div data-block="nachreichen" className="rounded-karte bg-surface-muted p-5 text-small leading-relaxed text-foreground-muted sm:p-6">
          <p className="font-semibold text-foreground">Ihre Zulassungsbescheinigung fehlt noch</p>
          <p className="mt-1">
            {NACHREICHEN_WEG} {OHNE_NACHWEIS_KEIN_SCHLUESSEL}
          </p>
        </div>
      )}

      <div role="note" className="flex items-start gap-2 rounded-karte bg-surface-muted p-5 text-small leading-relaxed text-foreground-muted sm:p-6">
        <GlyphWaage size={16} className="mt-0.5 shrink-0" />
        <div className="min-w-0">
          <p className="font-semibold text-foreground">{ANFRAGE_KOSTENLOS}</p>
          <p className="mt-1">{OHNE_TERMIN_OHNE_ZAHLUNG} {ANFRAGE_WEITER} {ERST_MIT_BUCHUNG}</p>
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-caption font-semibold text-foreground-muted">So geht es weiter</p>
        <ol className="space-y-3">
          {SCHRITTE_AUTOSCHLUESSEL_ANFRAGE.map((schritt) => (
            <li key={schritt.titel}>
              <span className="block text-body font-semibold text-foreground">{schritt.titel}</span>
              <span className="mt-0.5 block max-w-measure text-small leading-relaxed text-foreground-muted">{schritt.text}</span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
