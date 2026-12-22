// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { wacheEinrichten, type WachFenster } from '@/lib/flow/verlassen-warnung';
import { BERATER_NACHRICHT, useBeraterSchublade } from '@/lib/store/berater';

import { BeraterSchublade } from './berater-schublade';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const router = vi.hoisted(() => ({ push: vi.fn() }));
vi.mock('next/navigation', () => ({ usePathname: () => '/service-und-termin/kontakt', useRouter: () => router }));
// Der Testbrowser soll den eingebetteten Berater nicht vom Server laden.
vi.mock('@/lib/store/berater', async (original) => ({ ...(await original<typeof import('@/lib/store/berater')>()), BERATER_FENSTER: 'about:blank' }));

describe('Verweise aus dem KI-Berater (REQ-35, REQ-63)', () => {
  let kasten: HTMLElement;
  let wurzel: Root;
  const laden = vi.fn();

  /** Der eingebettete Berater meldet der Seite ein Ziel. */
  const wechseln = (href: string, herkunft: { origin?: string; source?: Window | null } = {}) =>
    act(async () => {
      window.dispatchEvent(
        new MessageEvent('message', {
          data: { typ: BERATER_NACHRICHT.navigation, href },
          origin: window.location.origin,
          source: kasten.querySelector('iframe')!.contentWindow,
          ...herkunft,
        }),
      );
    });

  beforeEach(async () => {
    vi.spyOn(window.location, 'assign').mockImplementation(laden);
    kasten = document.createElement('div');
    document.body.append(kasten);
    wurzel = createRoot(kasten);
    await act(async () => wurzel.render(<BeraterSchublade ueberWhatsApp={false} />));
    await act(async () => useBeraterSchublade.getState().oeffnen());
  });

  afterEach(async () => {
    await act(async () => wurzel.unmount());
    kasten.remove();
    vi.restoreAllMocks();
    laden.mockReset();
    router.push.mockReset();
  });

  it('wechselt in der App, solange nichts verloren ginge', async () => {
    await wechseln('/shop');
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/shop');
    expect(laden).not.toHaveBeenCalled();
  });

  it('lädt das Ziel bei gewählten Dateien neu, damit der Browser nachfragt, und wechselt danach wieder in der App', async () => {
    const aufheben = wacheEinrichten(window as unknown as WachFenster, undefined, { wache: false });
    await wechseln('/shop');
    expect(laden).toHaveBeenCalledExactlyOnceWith('/shop');
    expect(router.push).not.toHaveBeenCalled();

    aufheben();
    await wechseln('/ratgeber');
    expect(router.push).toHaveBeenCalledExactlyOnceWith('/ratgeber');
    expect(laden).toHaveBeenCalledTimes(1);
  });

  it('folgt nur dem eigenen Fenster und eigenen Pfaden', async () => {
    const aufheben = wacheEinrichten(window as unknown as WachFenster, undefined, { wache: false });
    await wechseln('/shop', { origin: 'https://example.org' });
    await wechseln('/shop', { source: window });
    await wechseln('//example.org');
    expect(laden).not.toHaveBeenCalled();
    expect(router.push).not.toHaveBeenCalled();
    aufheben();
  });
});
