'use client';

import { useActionState, type ReactNode } from 'react';

import { kontoAbmelden, kontoAnmelden, kontoLoeschen, type KontoAntwort } from '@/lib/actions/konto';
import { Alert } from '@/components/ui/alert';
import { Button, type ButtonProps } from '@/components/ui/button';

type Aktion = (vorher: KontoAntwort | null, formData: FormData) => Promise<KontoAntwort>;

interface AktionsFormularProps {
  aktion: Aktion;
  knopf: string;
  variant?: ButtonProps['variant'];
  /** Felder des Formulars. */
  children?: ReactNode;
}

/** Ein Knopf, eine Server-Aktion: Bei Erfolg leitet sie weiter, sonst steht hier die Meldung. Geht auch ohne JavaScript. */
function AktionsFormular({ aktion, knopf, variant, children }: AktionsFormularProps) {
  const [antwort, absenden, laeuft] = useActionState(aktion, null);
  return (
    <form action={absenden}>
      {children}
      <Button type="submit" variant={variant} loading={laeuft}>
        {knopf}
      </Button>
      {antwort && (
        <Alert tone="warning" role="alert" className="mt-5">
          {antwort.meldung}
        </Alert>
      )}
    </form>
  );
}

/** Löst den Link aus der Mail ein. Der Aufruf der Seite allein verbraucht ihn nicht. */
export function EinloeseFormular({ token }: { token: string }) {
  return (
    <AktionsFormular aktion={kontoAnmelden} knopf="Jetzt anmelden">
      <input type="hidden" name="t" value={token} />
    </AktionsFormular>
  );
}

export function AbmeldeFormulare() {
  return (
    <div className="flex flex-wrap items-start gap-3">
      <AktionsFormular aktion={kontoAbmelden} knopf="Abmelden" variant="secondary" />
      <AktionsFormular aktion={kontoAbmelden} knopf="Auf allen Geräten abmelden" variant="ghost">
        <input type="hidden" name="umfang" value="ueberall" />
      </AktionsFormular>
    </div>
  );
}

export function LoeschFormular() {
  return (
    <AktionsFormular aktion={kontoLoeschen} knopf="Konto endgültig löschen" variant="danger">
      <label className="mb-5 flex min-h-touch cursor-pointer items-start gap-3 text-body text-foreground">
        <input type="checkbox" name="bestaetigt" value="ja" required className="mt-1 h-5 w-5 shrink-0 accent-accent" />
        <span>Ja, bitte löschen Sie mein Konto. Das lässt sich nicht rückgängig machen.</span>
      </label>
    </AktionsFormular>
  );
}
