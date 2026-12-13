import Link from 'next/link';
import { Section, SectionHeading } from '@/components/layout/section';
import { ablaufText, type AblaufWerte } from '@/components/rubrik/rubrik-ablauf';
import { Zahlkreis } from '@/components/ui/zahlkreis';
import { getRubrik, getRubriken, getSettings } from '@/lib/data';
import { ablaufWerte } from '@/lib/kundenservice/ablauf';
import { nachweisGruppen, nachweisInWorten } from '@/lib/kundenservice/nachweise';
import { ABSCHLUSS_TEXT, ANTWORTWEG_SATZ, abschlussHeute, unterlagenInWorten } from '@/lib/kundenservice/wege';
import type { Rubrik } from '@/lib/types';

export interface AnfrageKontextProps {
  rubrik: Rubrik;
  /** Werte für `{anzahlung}` und `{vorlauf}` in den Schritten (`ablaufWerte` aus den Einstellungen). */
  werte: AblaufWerte;
  /** Ohne Schritte, wenn die Seite den Ablauf schon selbst zeigt (etwa „Beratung“). */
  mitSchritten?: boolean;
}

/**
 * „So läuft Ihre Anfrage ab“ unter dem Formular einer Anfrageseite (M2-T06): Schritte, Unterlagen, Nachweis (R13)
 * und Antwortweg aus den Rubrikdaten, mit denselben Sätzen wie „Formulare und Anfragen“ im Kundenservice (R1).
 */
export function AnfrageKontext({ rubrik, werte, mitSchritten = true }: AnfrageKontextProps) {
  const unterlagen = unterlagenInWorten(rubrik);
  const abschluss = ABSCHLUSS_TEXT[abschlussHeute(rubrik)];
  const schritte = mitSchritten ? rubrik.ablauf : [];
  return (
    <Section tight labelledBy="anfrage-ablauf-titel">
      <SectionHeading id="anfrage-ablauf-titel" title="So läuft Ihre Anfrage ab" lead={rubrik.erklaerung} />
      <div className={schritte.length > 0 ? 'grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-16' : 'max-w-3xl'}>
        {schritte.length > 0 && (
          <ol className="space-y-6">
            {schritte.map((schritt, index) => (
              <li key={schritt.titel} className="flex gap-4">
                <Zahlkreis n={index + 1} />
                <div className="min-w-0">
                  <p className="font-semibold text-foreground">{schritt.titel}</p>
                  {schritt.text && <p className="mt-1 max-w-measure text-foreground-muted">{ablaufText(schritt.text, werte)}</p>}
                </div>
              </li>
            ))}
          </ol>
        )}
        <dl className="divide-y divide-border border-y border-border">
          {unterlagen.length > 0 && (
            <div className="py-4">
              <dt className="text-small font-semibold text-foreground">Unterlagen</dt>
              <dd className="mt-1 text-foreground-muted">{unterlagen.join(', ')}</dd>
            </div>
          )}
          <div className="py-4">
            <dt className="text-small font-semibold text-foreground">Nachweis der Berechtigung</dt>
            <dd className="mt-1 text-foreground-muted">{nachweisInWorten(rubrik)}</dd>
          </div>
          <div className="py-4">
            <dt className="text-small font-semibold text-foreground">{abschluss.titel}</dt>
            <dd className="mt-1 text-foreground-muted">{abschluss.satz}</dd>
          </div>
          <div className="py-4">
            <dt className="text-small font-semibold text-foreground">Unsere Antwort</dt>
            <dd className="mt-1 text-foreground-muted">
              {ANTWORTWEG_SATZ}{' '}
              <Link href="/service-und-termin/terminstatus" className="font-semibold text-foreground underline underline-offset-4">
                Stand Ihres Auftrags
              </Link>
            </dd>
          </div>
        </dl>
      </div>
    </Section>
  );
}

/** Der Baustein zur Rubrik `id`, nur solange sie live ist (sonst zeigt die Seite schon einen Hinweis statt Formular). */
export async function RubrikAnfrageKontext({ id, mitSchritten }: { id: string; mitSchritten?: boolean }) {
  const [rubrik, settings] = await Promise.all([getRubrik(id), getSettings()]);
  if (rubrik?.status !== 'live') return null;
  return <AnfrageKontext rubrik={rubrik} werte={ablaufWerte(settings)} mitSchritten={mitSchritten} />;
}

/**
 * Für Formulare ohne eigene Rubrik (Anfrage zu einer Leistung, Kontakt; M2-T06): der Antwortweg und die Wege, die
 * einen Nachweis verlangen (R13), gruppiert wie auf „Nachweise und Unterlagen“ im Kundenservice.
 */
export async function AllgemeinerAnfrageKontext() {
  const gruppen = nachweisGruppen(await getRubriken()).filter((gruppe) => gruppe.nachweis !== 'keiner');
  return (
    <Section tight labelledBy="anfrage-antwort-titel">
      <SectionHeading
        id="anfrage-antwort-titel"
        title="Antwort und passende Wege"
        lead={ANTWORTWEG_SATZ}
      />
      <p className="max-w-measure text-foreground-muted">
        Den Stand sehen Sie unter{' '}
        <Link href="/service-und-termin/terminstatus" className="font-semibold text-foreground underline underline-offset-4">
          Stand Ihres Auftrags
        </Link>
        . Geht es um einen Schlüssel, nutzen Sie bitte den passenden Weg. Dort fragen wir den Nachweis ab, den wir für die
        Anfertigung brauchen.
      </p>
      {gruppen.length > 0 && (
        <dl className="mt-8 grid gap-x-12 gap-y-6 md:grid-cols-2">
          {gruppen.map((gruppe) => (
            <div key={gruppe.nachweis} className="border-t border-border pt-4">
              <dt className="text-small font-semibold text-foreground">{gruppe.label}</dt>
              <dd className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                {gruppe.wege.map((weg) => (
                  <Link key={weg.id} href={weg.href} className="inline-flex min-h-touch items-center text-small font-semibold text-accent underline-offset-4 hover:underline">
                    {weg.name}
                  </Link>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </Section>
  );
}
