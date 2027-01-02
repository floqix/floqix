import { useEffect, useRef, useState } from 'react';
import { DangerCircle } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { DemoVersions } from '../lib/demoVersions';
import type { SceneProps } from '../lib/interfaces/SceneProps';
import { DemoBanner } from './DemoBanner';
import { SessionView } from './SessionView';

// Floqix after an install that failed: it's the version you had, and says so, with Try again, which
// starts the demo again, and has the focus if you opened Floqix yourself.
export function FailedView({ run }: SceneProps) {
  const [closed, setClosed] = useState(false);
  const tryAgainRef = useRef<HTMLButtonElement>(null);
  const openedByHand = run.wasOpenedByHand();

  useEffect(() => {
    if (openedByHand) tryAgainRef.current?.focus({ preventScroll: true });
  }, [openedByHand]);

  function handleTryAgain() {
    run.reset();
  }

  function handleClose() {
    setClosed(true);
  }

  return (
    <SessionView
      banner={
        !closed && (
          <DemoBanner
            problem
            icon={<DangerCircle size={16} aria-hidden="true" />}
            actions={
              <button ref={tryAgainRef} type="button" onClick={handleTryAgain} className={DIALOG_BUTTONS_SMALL.primary}>
                Try again
              </button>
            }
            onClose={handleClose}
          >
            Couldn't install Floqix {DemoVersions.NEW}. You still have {DemoVersions.OLD}.
          </DemoBanner>
        )
      }
    />
  );
}
