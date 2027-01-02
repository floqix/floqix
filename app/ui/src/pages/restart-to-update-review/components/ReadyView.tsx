import { useEffect, useRef } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { SceneProps } from '../lib/interfaces/SceneProps';
import { ReadyBanner } from './ReadyBanner';
import { SessionView } from './SessionView';

// Floqix with the new version downloaded and ready to install, as it is now. Restart to update plays
// what comes next. When you've gone back to here, that button has the focus.
export function ReadyView({ run }: SceneProps) {
  const restartRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (run.hasBeenUsed()) restartRef.current?.focus({ preventScroll: true });
  }, []);

  function handleRestart() {
    run.start();
  }

  return (
    <SessionView
      banner={
        <ReadyBanner run={run}>
          <button ref={restartRef} type="button" onClick={handleRestart} className={DIALOG_BUTTONS_SMALL.primary}>
            Restart to update
          </button>
        </ReadyBanner>
      }
    />
  );
}
