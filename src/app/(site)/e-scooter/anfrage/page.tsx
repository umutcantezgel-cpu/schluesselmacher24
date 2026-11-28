import type { Metadata } from 'next';

import { ANFRAGE_FORMULAR } from '@/lib/fahrzeuge/anfrage-klassen';
import { seoAdresse } from '@/lib/seo/kanonisch';
import { seoDerSeite } from '@/lib/seo/seiten-seo';
import { FahrzeugAnfrageSeite, seitenMetadata } from '@/components/fahrzeug-anfrage/seiten';
import { KlassenSeitenDaten } from '@/components/seo/seiten-daten';

export async function generateMetadata(): Promise<Metadata> {
  // Eigene kanonische Adresse dieser Seite; noindex nach dem Schalter der Klasse (seitenMetadata).
  return { ...(await seitenMetadata('e-scooter', 'anfrage')), ...seoAdresse(await seoDerSeite(ANFRAGE_FORMULAR['e-scooter'].anfrage), { canonical: ANFRAGE_FORMULAR['e-scooter'].anfrage }) };
}

/** Anfrage der Klasse „e-scooter“ im gemeinsamen Ablauf (FA-KERN-02B). */
export default async function AnfragePage() {
  return (
    <>
      <KlassenSeitenDaten klasse="e-scooter" art="anfrage" />
      <FahrzeugAnfrageSeite klasse="e-scooter" />
    </>
  );
}
