'use client';

import { useRouter } from 'next/navigation';

import { submitRecord } from '@/lib/actions/records';
import type { SystemBestellung } from '@/lib/zylindersystem/typen';
import { useFormularSchutz } from '@/components/forms/formular-schutz';

import type { SystemAbschluss } from './anfrage-schritt';

/**
 * Abschluss der Konfiguratoren für Zylindersysteme (Paket B28-MAGTEC-01, REQ-24): der Warenkorb des Systems und die
 * kostenlose Anfrage. Welcher Weg gilt, entscheidet der Ablauf aus den Daten: ohne freigegebene Preise
 * (`preiseBestaetigt`) und bei Zylindern ohne Preis (verkürzt, Sondermaß) immer die Anfrage.
 */
export function useSystemAbschluss(hinzufuegen: (bestellung: SystemBestellung, summeCents: number) => void): SystemAbschluss {
  const router = useRouter();
  const schutz = useFormularSchutz();
  return {
    inDenWarenkorb: (bestellung, summeCents) => {
      hinzufuegen(bestellung, summeCents);
      router.push('/warenkorb');
    },
    senden: submitRecord,
    schutz,
  };
}
