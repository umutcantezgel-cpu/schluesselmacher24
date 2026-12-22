'use client';

import { useState, type FormEvent } from 'react';

import { kontoLinkAnfordern, type KontoAntwort } from '@/lib/actions/konto';
import type { KontoZiel } from '@/lib/konto/regeln';
import { TextInput } from '@/components/forms/controls';
import { Field } from '@/components/forms/field';
import { SchutzFelder, useFormularSchutz } from '@/components/forms/formular-schutz';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

/** Anmeldelink anfordern. Die Antwort ist immer gleich, ob es zu der Adresse Vorgänge gibt oder nicht. */
export function AnmeldeFormular({ ziel }: { ziel: KontoZiel }) {
  const schutz = useFormularSchutz();
  const [email, setEmail] = useState('');
  const [laeuft, setLaeuft] = useState(false);
  const [antwort, setAntwort] = useState<KontoAntwort | null>(null);

  async function absenden(event: FormEvent) {
    event.preventDefault();
    setLaeuft(true);
    setAntwort(null);
    try {
      const ergebnis = await kontoLinkAnfordern({ email, ziel, schutz: await schutz.daten() });
      schutz.antwortBeachten(ergebnis);
      setAntwort(ergebnis);
    } catch {
      setAntwort({ ok: false, meldung: 'Der Link konnte gerade nicht angefordert werden. Bitte versuchen Sie es in einigen Minuten erneut.' });
    }
    setLaeuft(false);
  }

  return (
    <form onSubmit={absenden} className="relative rounded-karte bg-surface-muted p-5 md:p-6">
      <SchutzFelder schutz={schutz} />
      <noscript>
        <Alert tone="warning" className="mb-5">
          Um den Link anzufordern, schalten Sie bitte JavaScript in Ihrem Browser ein. Einen einzelnen Vorgang öffnen Sie
          auch ohne Anmeldung über den persönlichen Link in unserer E-Mail dazu.
        </Alert>
      </noscript>
      <Field label="E-Mail-Adresse" required hint="Die Adresse, die Sie bei Ihrem Auftrag oder Ihrer Anfrage angegeben haben.">
        {({ id, describedBy }) => (
          <TextInput
            id={id}
            aria-describedby={describedBy}
            type="email"
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        )}
      </Field>
      <Button type="submit" className="mt-5" loading={laeuft}>
        Link zum Anmelden anfordern
      </Button>
      {antwort && (
        <Alert tone={antwort.ok ? 'success' : 'warning'} role={antwort.ok ? 'status' : 'alert'} className="mt-5">
          {antwort.meldung}
        </Alert>
      )}
    </form>
  );
}
