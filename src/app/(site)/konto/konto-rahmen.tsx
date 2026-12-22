import type { ReactNode } from 'react';
import Link from 'next/link';

import { getSettings } from '@/lib/data';
import { KONTO_HREF } from '@/lib/konto/regeln';
import { KONTO_LINK } from '@/lib/navigation';
import { kontakt } from '@/lib/rechtliches/firma';
import { telefonLink } from '@/lib/telefon';
import { PageHeader } from '@/components/layout/page-header';
import { Alert } from '@/components/ui/alert';

interface KontoRahmenProps {
  title: string;
  lead?: string;
  /** Unterseite: eigener Eintrag hinter „Mein Konto“ im Pfad. */
  crumb?: { href: string; label: string };
  children: ReactNode;
}

/** Gemeinsamer Rahmen der Seiten unter /konto. */
export function KontoRahmen({ title, lead, crumb, children }: KontoRahmenProps) {
  return (
    <>
      {/* Lange E-Mail-Adressen brechen am Telefon um, statt die Seite zu verbreitern. */}
      <PageHeader art="arbeit" title={title} lead={lead} leadClassName="break-words" crumbs={[KONTO_LINK, ...(crumb ? [crumb] : [])]} />
      <div className="shell py-8 md:py-12">
        <div className="max-w-3xl">{children}</div>
      </div>
    </>
  );
}

/** Ohne Datenbank oder Mailversand, abgeschaltet oder gestört: die Wege, die trotzdem offen sind. */
export async function KontoNichtErreichbar() {
  const settings = await getSettings().catch(() => null);
  const telefon = settings ? kontakt(settings.company).telefon : undefined;
  const anruf = telefonLink(telefon);
  return (
    <KontoRahmen title="Mein Konto">
      <Alert tone="warning" title="Das Konto ist gerade nicht erreichbar">
        <p>
          Den Stand Ihres Auftrags sehen Sie auch ohne Konto: mit Vorgangsnummer und E-Mail-Adresse unter{' '}
          <Link href="/service-und-termin/terminstatus" className="font-semibold underline">
            Stand ansehen
          </Link>
          .
        </p>
        <p className="mt-2">
          Bei Fragen {telefon && anruf && (
            <>
              rufen Sie uns an unter{' '}
              <a href={anruf} className="whitespace-nowrap font-semibold underline">
                {telefon}
              </a>{' '}
              oder{' '}
            </>
          )}
          schreiben Sie uns über die{' '}
          <Link href="/service-und-termin/kontakt" className="font-semibold underline">
            Kontaktseite
          </Link>
          .
        </p>
      </Alert>
    </KontoRahmen>
  );
}

/** Zurück zur Übersicht, unter dem Inhalt der Unterseiten. */
export function ZurUebersicht() {
  return (
    <Link href={KONTO_HREF} className="inline-flex min-h-touch items-center font-semibold text-accent underline">
      Zurück zu Ihren Vorgängen
    </Link>
  );
}
