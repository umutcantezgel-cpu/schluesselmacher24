import Link from 'next/link';

import { storageStatus } from '@/lib/integrations';
import { NACHWEIS_MELDUNG, type NachweisArt } from '@/lib/nachweis/arten';
import { karteUnklar, nachweisAnsicht } from '@/lib/nachweis/stand';
import type { BusinessRecord } from '@/lib/types';
import { Alert } from '@/components/ui/alert';

import { NachweisFormularSpaet } from './nachweis-formular-spaet';

/** Was fehlt, ausgeschrieben für den Kunden. */
const FEHLT: Record<NachweisArt, string> = {
  fahrzeugschein: 'der Fahrzeugschein (Zulassungsbescheinigung Teil I)',
  berechtigung: 'Ihr Berechtigungsnachweis',
  sicherungskarte: 'die Sicherungskarte mit Vorder- und Rückseite',
};

/** Nachweis nachreichen (E-07): was fehlt und das Hochladen. Ohne offenen Nachweis steht hier nichts. */
export function NachweisBereich({ record, token }: { record: BusinessRecord; token: string }) {
  const ansicht = nachweisAnsicht(record);
  if (!ansicht) return null;
  const { stand, fehlt, arten } = ansicht;
  // „Weiß ich nicht“ zur Sicherungskarte (E-06): Der Kunde muss nichts tun, außer das Team fragt nach.
  const nurUnklar = karteUnklar(record) && fehlt.length === 1 && record.status !== 'wartet-auf-kunde';
  const erledigt = stand === 'liegt-vor' && fehlt.length === 0;

  return (
    <section id="nachweis" className="scroll-mt-28 border-t border-border pt-8">
      <h2 className="text-title-sm font-semibold text-foreground">{erledigt ? 'Ihr Nachweis' : 'Nachweis hochladen'}</h2>
      <p className="mt-2 max-w-measure text-small leading-relaxed text-foreground-muted">
        {erledigt
          ? 'Ihr Nachweis liegt uns vor. Wir prüfen ihn.'
          : nurUnklar
            ? 'Sie wissen nicht, ob es zu Ihrem Schlüssel eine Sicherungskarte gibt. Wir prüfen das vor der Fertigung. Finden Sie eine Karte, laden Sie hier bitte beide Seiten hoch. Sonst müssen Sie nichts tun.'
            : fehlt.length > 0
              ? `Uns fehlt noch ${fehlt.map((art) => FEHLT[art]).join(' und ')}. Ohne diesen Nachweis fertigen wir keinen Schlüssel.`
              : 'Uns fehlt noch ein Nachweis von Ihnen. Welcher, steht in unserer E-Mail.'}
      </p>
      {storageStatus().configured ? (
        <NachweisFormularSpaet recordId={record.id} token={token} arten={arten} eingeklappt={erledigt} />
      ) : (
        !erledigt && (
          <Alert tone="warning" className="mt-4">
            {NACHWEIS_MELDUNG.ohneAblage}{' '}
            <Link href="/service-und-termin/kontakt" className="font-semibold text-accent underline">
              Zur Kontaktseite
            </Link>
          </Alert>
        )
      )}
    </section>
  );
}
