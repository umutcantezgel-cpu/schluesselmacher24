'use client';

import { whatsappLink } from '@/lib/whatsapp';
import { cn } from '@/lib/cn';
import { Button, ButtonLink } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';

/*
 * Mehr Zylinder, als eine Zusammenstellung fasst (REQ-30): Der Konfigurator bremst vor einem Tippfehler (20 statt 200)
 * und führt große Mengen in ein persönliches Angebot per E-Mail oder WhatsApp. Der Dialog öffnet nur nach einer
 * Bedienung, nie beim Laden; derselbe Satz mit denselben Wegen steht danach als Zeile unter dem Feld.
 */

/** E-Mail und WhatsApp-Nummer aus den Einstellungen; was fehlt, bietet der Konfigurator nicht an. */
export interface Sonderanfrage {
  email?: string;
  whatsapp?: string;
}

interface MengenWege {
  /** Name des Systems, etwa „BKS PZ 88“. */
  name: string;
  /** Größte Stückzahl einer Zusammenstellung. */
  hoechstens: number;
  kontakt?: Sonderanfrage;
  /** Bisherige Auswahl für die Nachricht, je Zeile Stückzahl, Bauform und Maße (`auswahlZeilen`). */
  auswahl?: string[];
  /** Die Auswahl nennt die Stückzahl der Zusammenstellung, nicht die gewünschte: Die Nachricht bittet um diese Zahl. */
  mengeOffen?: boolean;
}

/**
 * Links für das Angebot; ohne E-Mail und Nummer führt der Weg ins Kontaktformular. Beide Nachrichten nehmen die Auswahl
 * mit, damit niemand sie abtippt (Wettbewerbs-Check, Prinzip 5).
 */
export function mengenWege({ name, hoechstens, kontakt, auswahl = [], mengeOffen = false }: MengenWege) {
  const text = [
    `Hallo SCHLÜSSELMACHER24, ich brauche mehr als ${hoechstens} Zylinder ${name} und hätte gern ein Angebot.`,
    ...(auswahl.length ? [`Meine Auswahl bisher${mengeOffen ? ' (gewünschte Stückzahl bitte ergänzen)' : ''}:`, ...auswahl] : []),
  ];
  const mail = kontakt?.email
    ? `mailto:${kontakt.email}?subject=${encodeURIComponent(`Angebot für mehr als ${hoechstens} Zylinder ${name}`)}&body=${encodeURIComponent(text.join('\r\n'))}`
    : null;
  const whatsapp = whatsappLink(kontakt?.whatsapp, '', text.join('\n'));
  const per = mail && whatsapp ? 'per E-Mail oder WhatsApp' : mail ? 'per E-Mail' : whatsapp ? 'per WhatsApp' : 'über das Kontaktformular';
  return {
    mail,
    whatsapp,
    kontaktformular: mail || whatsapp ? null : '/service-und-termin/kontakt',
    satz: `Benötigen Sie mehr als ${hoechstens} Stück? Schreiben Sie uns kurz ${per}. Wir erstellen ein individuelles Angebot.`,
  };
}

const VERWEIS = 'inline-flex min-h-touch items-center font-semibold text-accent underline';

/** Satz und Wege als ruhige Zeile unter dem Feld oder der Liste, sobald die Zusammenstellung voll ist. */
export function MengenHinweis({ className, ...wege }: MengenWege & { className?: string }) {
  const { satz, mail, whatsapp, kontaktformular } = mengenWege({ ...wege, mengeOffen: true });
  return (
    <div className={cn('text-small leading-relaxed text-foreground-muted', className)} data-mengen-hinweis>
      <p>{satz}</p>
      <p className="flex flex-wrap gap-x-6">
        {whatsapp && (
          <a href={whatsapp} target="_blank" rel="noopener noreferrer nofollow" className={VERWEIS}>
            WhatsApp schreiben
          </a>
        )}
        {mail && (
          <a href={mail} className={VERWEIS}>
            E-Mail schreiben
          </a>
        )}
        {kontaktformular && (
          <a href={kontaktformular} className={VERWEIS}>
            Zum Kontaktformular
          </a>
        )}
      </p>
    </div>
  );
}

/** Anlass des Dialogs: gewünschte Stückzahl eines Zylinders und die, auf der sein Feld jetzt steht; leer über „hinzufügen“. */
export interface MengenAnlass {
  uid?: string;
  wunsch?: number;
  gesetzt?: number;
}

export function MengenDialog({
  anlass,
  beiSchliessen,
  ...wege
}: MengenWege & { anlass: MengenAnlass | null; beiSchliessen: () => void }) {
  const { wunsch, gesetzt } = anlass ?? {};
  const { satz, mail, whatsapp, kontaktformular } = mengenWege({ ...wege, mengeOffen: wunsch === undefined });
  // Plus bei voller Zahl meldet genau eine mehr; alles darüber kann nur getippt sein.
  const getippt = wunsch !== undefined && gesetzt !== undefined && wunsch > gesetzt + 1;
  return (
    <Dialog
      offen={anlass !== null}
      beiSchliessen={beiSchliessen}
      titel={`Mehr als ${wege.hoechstens} Stück?`}
      className="max-w-3xl"
      aktionen={
        <>
          <Button variant="outline" size="lg" onClick={beiSchliessen}>
            Weiter mit {wege.hoechstens} Stück
          </Button>
          {mail && (
            <ButtonLink href={mail} variant="outline" size="lg">
              E-Mail schreiben
            </ButtonLink>
          )}
          {whatsapp && (
            <ButtonLink href={whatsapp} target="_blank" rel="noopener noreferrer nofollow" size="lg">
              WhatsApp schreiben
            </ButtonLink>
          )}
          {kontaktformular && (
            <ButtonLink href={kontaktformular} size="lg">
              Zum Kontaktformular
            </ButtonLink>
          )}
        </>
      }
    >
      {getippt && (
        <p className="mb-3">
          Sie haben {wunsch} eingegeben. War das ein Tippfehler? Wir haben die Stückzahl auf {gesetzt} gesetzt
          {gesetzt < wege.hoechstens ? `, zusammen mit den übrigen sind das ${wege.hoechstens} Zylinder` : ''}.
        </p>
      )}
      <p>{satz}</p>
    </Dialog>
  );
}
