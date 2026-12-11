import { BandDunkel } from '@/components/layout/band-dunkel';
import type { BandDekor } from '@/components/layout/band-dunkel-buehne';
import { ButtonLink } from '@/components/ui/button';
import { erreichbarkeit } from '@/lib/erreichbarkeit';
import { kontakt } from '@/lib/rechtliches/firma';
import { telefonLink } from '@/lib/telefon';
import type { Settings } from '@/lib/types';

/*
 * Abschluss der Themenwelten (Fusionslauf T2; Dokument 09, Abschnitt 2.7): das dunkle Band genau einmal je
 * Seite, ohne Bild (das Werkstattbild bleibt der Startseite vorbehalten). Hauptknopf „Anrufen“ mit der Nummer
 * aus den Einstellungen, daneben der Kontur-Knopf zur Anfrage der Seite, darunter die Erreichbarkeit im
 * Wortlaut der Einstellungen (R9). Ohne veröffentlichte Nummer wird die Anfrage zum Hauptknopf.
 */

export interface AbschlussBandProps {
  settings: Pick<Settings, 'company' | 'reachability'>;
  /** Anfrage der Seite, z. B. `/autoschluessel/anfrage` mit „Termin anfragen“. */
  anfrage: { href: string; label: string };
  titel?: string;
  lead?: string;
  id?: string;
  /** Schwebende Tiefenebene des Bandes (Motion-Paket M6); Standard `zylinder`. */
  dekor?: BandDekor;
}

export function AbschlussBand({
  settings,
  anfrage,
  titel = 'Beratung und Kontakt',
  lead,
  id = 'abschluss',
  dekor,
}: AbschlussBandProps) {
  const { telefon: nummer } = kontakt(settings.company);
  const href = telefonLink(nummer);
  const erreichbar = erreichbarkeit(settings);
  return (
    <BandDunkel
      id={id}
      titel={titel}
      lead={lead}
      dekor={dekor}
      zeilen={[erreichbar.kernaussage, ...erreichbar.zeilen]}
      aktionen={
        <>
          {nummer && href ? (
            <ButtonLink href={href} size="lg" className="w-full sm:w-auto">
              Anrufen
            </ButtonLink>
          ) : null}
          <ButtonLink href={anfrage.href} size="lg" variant={nummer && href ? 'secondary' : 'primary'} className="w-full sm:w-auto">
            {anfrage.label}
          </ButtonLink>
        </>
      }
    />
  );
}
