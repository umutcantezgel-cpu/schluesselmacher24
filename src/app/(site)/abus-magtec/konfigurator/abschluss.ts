'use client';

import { useRouter } from 'next/navigation';

import { submitRecord } from '@/lib/actions/records';
import { preiseBestaetigt } from '@/lib/zylindersystem/kern';
import type { ZylinderSystemDaten } from '@/lib/zylindersystem/typen';
import { useCartStore } from '@/lib/store/cart';
import { useFormularSchutz } from '@/components/forms/formular-schutz';
import type { SystemAbschluss } from '@/components/zylindersystem/anfrage-schritt';

/*
 * Abschluss der Magtec-Konfiguratoren (Paket B28-MAGTEC-01): Der Schalter `preiseBestaetigt` in den Daten
 * entscheidet. Mit freigegebenen Preisen derselbe Kassenweg wie bei BKS PZ 88 (Warenkorbposition, die der
 * Server prüft und neu rechnet); sonst die kostenlose Anfrage mit der vollständigen Zusammenstellung. Die
 * Freigabe ist so nur ein Datenwechsel.
 */
export function useMagtecAbschluss(daten: ZylinderSystemDaten): SystemAbschluss {
  const router = useRouter();
  const addMagtec = useCartStore((state) => state.addMagtec);
  const schutz = useFormularSchutz();
  if (preiseBestaetigt(daten)) {
    return {
      art: 'warenkorb',
      inDenWarenkorb: (bestellung, summeCents) => {
        addMagtec(bestellung, summeCents);
        router.push('/warenkorb');
      },
    };
  }
  return { art: 'anfrage', senden: submitRecord, schutz };
}
