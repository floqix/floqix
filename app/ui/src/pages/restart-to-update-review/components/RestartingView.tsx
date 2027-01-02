import { Spinner } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { LoopAnimation } from '@/lib/loopAnimation';
import type { SceneProps } from '../lib/interfaces/SceneProps';
import { ReadyBanner } from './ReadyBanner';
import { SessionView } from './SessionView';

// Floqix once you've selected Restart to update, until it closes: the button says that it restarts, as
// the app's other buttons say what they're busy with. The page draws it, so it goes on moving while
// starting the installer holds up the rest of Floqix.
export function RestartingView({ run }: SceneProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  return (
    <SessionView
      banner={
        <ReadyBanner run={run} restarting>
          <button type="button" disabled className={DIALOG_BUTTONS_SMALL.primary}>
            <Spinner ref={spin} size={14} aria-hidden="true" />
            Restarting…
          </button>
        </ReadyBanner>
      }
    />
  );
}
