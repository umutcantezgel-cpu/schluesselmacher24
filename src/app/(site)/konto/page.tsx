import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';

import { formatDateTime } from '@/lib/format';
import { KONTO_HREF, KONTO_LOESCHEN_HREF, KONTO_MELDUNGEN, SITZUNG_TAGE, kontoVorgangHref, kontoZiel, type KontoZiel } from '@/lib/konto/regeln';
import { ART_FUER_KUNDEN } from '@/lib/kundenstatus';
import type { KontoSitzung } from '@/lib/server/konto';
import { vorgaengeImKonto } from '@/lib/server/konto-vorgaenge';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { ButtonLink } from '@/components/ui/button';
import { Leerzustand } from '@/components/ui/leerzustand';
import { Seitenzahlen } from '@/components/ui/seitenzahlen';
import { STATUS_TON } from '@/components/vorgang/vorgang-stand';

import { AnmeldeFormular } from './anmelde-formular';
import { AbmeldeFormulare } from './konto-aktionen';
import { KontoNichtErreichbar, KontoRahmen } from './konto-rahmen';
import { kontoZugang } from './zugang';

export const metadata: Metadata = {
  title: 'Mein Konto',
  description: 'Ihre Vorgänge bei uns auf einen Blick. Anmeldung mit einem Link per E-Mail, ohne Passwort.',
  robots: { index: false, follow: false },
  referrer: 'strict-origin',
};

interface KontoSeiteProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function KontoSeite({ searchParams }: KontoSeiteProps) {
  // Persönliche Daten: immer zur Anfragezeit rendern, nie aus einem Seiten-Cache.
  await connection();
  const [suche, zugang] = await Promise.all([searchParams, kontoZugang()]);
  if (zugang === 'nicht-erreichbar') return <KontoNichtErreichbar />;
  if (zugang === 'abgemeldet') return <Anmeldung ziel={kontoZiel(suche.ziel)} meldung={suche.meldung} />;
  return <Uebersicht sitzung={zugang} seite={Math.max(1, Math.min(1000, Number.parseInt(String(suche.seite), 10) || 1))} />;
}

function Anmeldung({ ziel, meldung }: { ziel: KontoZiel; meldung: unknown }) {
  const text = typeof meldung === 'string' && Object.hasOwn(KONTO_MELDUNGEN, meldung) ? KONTO_MELDUNGEN[meldung as keyof typeof KONTO_MELDUNGEN] : null;
  return (
    <KontoRahmen
      title="Mein Konto"
      lead="Sehen Sie alle Vorgänge zu Ihrer E-Mail-Adresse auf einen Blick. Sie brauchen kein Passwort: Wir schicken Ihnen einen Link zum Anmelden."
    >
      {text && (
        <Alert tone="success" role="status" className="mb-6">
          {text}
        </Alert>
      )}
      {ziel === 'loeschen' && (
        <Alert className="mb-6">Zum Löschen Ihres Kontos melden Sie sich bitte zuerst an.</Alert>
      )}
      <AnmeldeFormular ziel={ziel} />
      <ul className="mt-8 max-w-measure list-disc space-y-2 pl-5 text-small leading-relaxed text-foreground-muted">
        <li>Das Konto ist freiwillig. Bestellen und anfragen können Sie immer auch ohne Konto.</li>
        <li>Sie bleiben {SITZUNG_TAGE} Tage angemeldet. Dafür setzen wir ein notwendiges Cookie.</li>
        <li>
          Nutzen mehrere Personen dasselbe Postfach, etwa in einer Firma, sehen alle dieselben Vorgänge.
        </li>
        <li>
          Den Stand eines einzelnen Vorgangs sehen Sie mit Vorgangsnummer und E-Mail-Adresse unter{' '}
          <Link href="/service-und-termin/terminstatus" className="font-semibold text-accent underline">
            Stand ansehen
          </Link>
          .
        </li>
      </ul>
    </KontoRahmen>
  );
}

async function Uebersicht({ sitzung, seite }: { sitzung: KontoSitzung; seite: number }) {
  const liste = await vorgaengeImKonto(sitzung, seite);
  return (
    <KontoRahmen title="Mein Konto" lead={`Ihre Vorgänge zur E-Mail-Adresse ${sitzung.email}.`}>
      {liste.vorgaenge.length === 0 ? (
        <Leerzustand
          className="py-6"
          titel="Hier stehen keine Vorgänge"
          satz="Zu dieser E-Mail-Adresse gibt es zurzeit keinen Vorgang. Haben Sie eine andere Adresse angegeben, melden Sie sich bitte mit dieser an."
          aktion={
            <ButtonLink href="/service-und-termin/kontakt" variant="secondary">
              Kontakt aufnehmen
            </ButtonLink>
          }
        />
      ) : (
        <section aria-labelledby="konto-vorgaenge">
          <h2 id="konto-vorgaenge" className="text-title font-bold text-foreground">
            Ihre Vorgänge
          </h2>
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {liste.vorgaenge.map((vorgang) => (
              <li key={vorgang.reference}>
                <Link
                  href={kontoVorgangHref(vorgang.reference)}
                  prefetch={false}
                  className="group flex min-h-touch flex-wrap items-center justify-between gap-x-4 gap-y-2 py-4"
                >
                  <span className="min-w-0">
                    <span className="block text-body font-semibold text-foreground group-hover:text-accent">
                      {ART_FUER_KUNDEN[vorgang.kind]}
                    </span>
                    <span className="block break-words font-mono text-small tabular-nums text-foreground">{vorgang.reference}</span>
                    <span className="block text-small text-foreground-muted">vom {formatDateTime(vorgang.createdAt)}</span>
                  </span>
                  <Badge tone={STATUS_TON[vorgang.status]}>{vorgang.statusLabel}</Badge>
                </Link>
              </li>
            ))}
          </ul>
          <Seitenzahlen
            aktuell={liste.seite}
            gesamt={liste.seiten}
            hrefFuer={(nummer) => (nummer === 1 ? KONTO_HREF : `${KONTO_HREF}?seite=${nummer}`)}
            className="mt-6"
          />
        </section>
      )}

      <section aria-labelledby="konto-anmeldung" className="mt-12 border-t border-border pt-8">
        <h2 id="konto-anmeldung" className="text-title font-bold text-foreground">
          Ihre Anmeldung
        </h2>
        <p className="mt-2 text-body text-foreground-muted">
          Sie sind auf diesem Gerät bis {formatDateTime(sitzung.laeuftAbAm)} Uhr angemeldet.
        </p>
        <div className="mt-5">
          <AbmeldeFormulare />
        </div>
        <Link href={KONTO_LOESCHEN_HREF} className="mt-4 inline-flex min-h-touch items-center font-semibold text-accent underline">
          Konto löschen
        </Link>
      </section>
    </KontoRahmen>
  );
}
