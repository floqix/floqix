import type { MouseEvent } from 'react';
import { Refresh, Spinner } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { LoopAnimation } from '@/lib/loopAnimation';
import { CopyStates } from '../lib/copy-state/copyStates';
import type { DemoSync } from '../lib/demo-sync/demoSync';
import { FocusAfterResync } from '../lib/focusAfterResync';
import { SyncWords } from '../lib/syncWords';

// The button that resyncs a skill in every project that needs it, such as "Resync 4 projects", or
// Try again once all that's left has failed. While the last of them are being copied it says so and
// can't be pressed, and with nothing to resync there's no button, nor for a single project whose own
// button does the same (beside). It's near-black where it's what its place is for (main), and light
// grey otherwise.
interface ResyncAllButtonProps {
  sync: DemoSync;
  skill: string;
  main?: boolean;
  beside?: boolean;
}

export function ResyncAllButton({ sync, skill, main = false, beside = false }: ResyncAllButtonProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();
  const summary = sync.summaryOf(skill);
  const count = summary.due().length;
  const syncing = summary.underWay().some((copy) => copy.state === CopyStates.SYNCING);

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    sync.resync(skill);
    FocusAfterResync.keep(event.currentTarget);
  }

  if ((count === 0 || (count === 1 && beside)) && !syncing) return null;
  return (
    <button type="button" disabled={count === 0} onClick={handleClick} className={main ? PageButtons.PRIMARY_SM : PageButtons.SECONDARY_SM}>
      {count === 0 ? <Spinner ref={spin} size={14} aria-hidden="true" /> : <Refresh size={14} aria-hidden="true" />}
      {count === 0 ? 'Syncing…' : SyncWords.resyncAll(summary)}
    </button>
  );
}
