import type { ReactNode } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { DemoHost } from '../lib/demo-host/demoHost';
import { StopsNote } from './StopsNote';

// Restarts what runs Claude on a host, under what that stops (StopsNote), with what else could
// help beside the button (children). It's the main button where it's likely to be what helps,
// and a grey one where it's only worth a try (quiet).
interface RestartOfferProps {
  host: DemoHost;
  quiet?: boolean;
  children?: ReactNode;
}

export function RestartOffer({ host, quiet = false, children }: RestartOfferProps) {
  function handleRestart() {
    host.restart();
  }

  return (
    <>
      <StopsNote host={host} />
      <div className="flex flex-wrap gap-2">
        <button type="button" onClick={handleRestart} className={quiet ? DIALOG_BUTTONS_SMALL.secondary : DIALOG_BUTTONS_SMALL.primary}>
          Restart {host.words.runner}
        </button>
        {children}
      </div>
    </>
  );
}
