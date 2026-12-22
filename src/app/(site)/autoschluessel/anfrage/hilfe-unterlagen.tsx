import { RUECKRUF_HREF } from '@/components/forms/hilfe';
import { erreichbarkeitSatz } from '@/lib/erreichbarkeit';
import { telefonLink } from '@/lib/telefon';
import type { Erreichbarkeit } from '@/lib/types';

/**
 * Hilfe statt Ausstieg (FA-KERN-02, A-048): Wer mit Fotos oder Fahrzeugschein nicht weiterkommt, ruft an, macht
 * später weiter (die Angaben bleiben auf diesem Gerät gespeichert) oder erbittet einen Rückruf. Der Rückruf ist
 * nur eine Kontaktbitte über die bestehende Beratung, kein Auftrag und kein Weg zu einem Schlüssel.
 */
export function HilfeBeiUnterlagen({ telefon, erreichbarkeit }: { telefon?: string; erreichbarkeit?: Erreichbarkeit }) {
  const telefonHref = telefonLink(telefon);
  return (
    <div className="rounded-karte bg-surface-muted p-5 sm:p-6">
      <p className="text-body font-semibold text-foreground">Sie kommen hier nicht weiter?</p>
      <ul className="mt-2 max-w-measure space-y-2 text-small text-foreground-muted">
        {telefon && (
          <li>
            Rufen Sie uns an:{' '}
            {telefonHref ? (
              <a href={telefonHref} className="font-semibold tabular-nums text-accent">
                {telefon}
              </a>
            ) : (
              <span className="tabular-nums">{telefon}</span>
            )}
            {erreichbarkeit && <span className="block">{erreichbarkeitSatz(erreichbarkeit)}</span>}
          </li>
        )}
        <li>
          Später weitermachen: Ihre Angaben bleiben auf diesem Gerät gespeichert. Die Fotos wählen Sie dann bitte erneut aus.
        </li>
        <li>
          {/* Volle Navigation, damit die Rückfrage vor dem Verlassen greift (RUECKRUF_HREF). */}
          <a href={RUECKRUF_HREF} data-volle-navigation="" className="font-semibold text-accent underline">
            Rückruf erbitten
          </a>
          : Wir rufen Sie an und klären Ihre Fragen.
        </li>
      </ul>
      <p className="mt-3 max-w-measure text-small text-foreground-muted">
        Die Unterlagen schützen Sie vor Missbrauch: Wir fertigen Fahrzeugschlüssel nur für Berechtigte.
      </p>
    </div>
  );
}
