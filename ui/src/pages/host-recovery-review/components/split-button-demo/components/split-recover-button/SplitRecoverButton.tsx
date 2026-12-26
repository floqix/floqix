import { useRef, useState } from 'react';
import { Refresh } from '@mynaui/icons-react';
import type { DemoHost } from '../../../../lib/demo-host/demoHost';
import { DemoStatus } from '../../../../lib/demoStatus';
import { BusySpinner } from '../../../BusySpinner';
import { RepairMenu } from './components/RepairMenu';
import { RestartDialog } from './components/RestartDialog';

// The button of the other options (see RecoverButton) as a split button, as Start is on the
// Tasks page (see StatusCell there), with an arrow after it that opens every repair there is
// (RepairMenu). A restart asks first while Claude is working there, as it stops that.
interface SplitRecoverButtonProps {
  host: DemoHost;
}

export function SplitRecoverButton({ host }: SplitRecoverButtonProps) {
  const arrowRef = useRef<HTMLButtonElement>(null);
  const [asking, setAsking] = useState(false);
  const { name } = host.words;
  const { fix } = DemoStatus.of(host);

  function handlePress() {
    if (fix === 'Sign in') host.signIn();
    else host.reconnect();
  }

  function handleRestart() {
    if (host.sessions().working().length > 0 && !host.isOffline()) setAsking(true);
    else host.restart();
  }

  return (
    <>
      {host.activity() ? (
        <BusySpinner />
      ) : (
        <span className="flex h-6 w-fit shrink-0 items-center rounded-md bg-secondary">
          <button
            type="button"
            aria-label={fix === 'Sign in' ? `Sign in on ${name}` : `Reconnect ${name}`}
            title={fix ? undefined : 'Reconnect'}
            onClick={handlePress}
            className="flex h-6 min-w-6 cursor-pointer items-center justify-center rounded-l-md px-1.5 text-small font-medium text-foreground outline-none hover:bg-interactive-active focus-visible:bg-interactive-active"
          >
            {fix ?? <Refresh size={14} aria-hidden="true" className="text-muted-foreground" />}
          </button>
          <span aria-hidden="true" className="h-3.5 w-px bg-border" />
          <RepairMenu ref={arrowRef} host={host} onRestart={handleRestart} />
        </span>
      )}
      <RestartDialog host={host} open={asking} onOpenChange={setAsking} returnFocusTo={arrowRef} />
    </>
  );
}
