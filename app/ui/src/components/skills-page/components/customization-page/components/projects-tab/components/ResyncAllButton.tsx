import { Refresh, Spinner } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { CopyStates } from '@/lib/copy-state/copyStates';
import type { ProjectCopy } from '@/components/skills-page/lib/project-copies/interfaces/ProjectCopy';
import { SyncWords } from '@/components/skills-page/components/customization-page/components/projects-tab/lib/syncWords';
import { LoopAnimation } from '@/lib/loopAnimation';

// The button that copies yours again to every project that needs it (due, onResync), such as "Resync
// 4 projects", or Try again once the last try failed in all of them. While that's under way (busy),
// it says Syncing… and can't be pressed. It's there only for two or more, as the row of a single one
// has a button that does the same.
//
// Its look is the page's near-black button, as it's what the tab is for, with a 14px icon before its
// words, which is a spinner while it's under way.
interface ResyncAllButtonProps {
  due: ProjectCopy[];
  busy: boolean;
  onResync: () => void;
}

export function ResyncAllButton({ due, busy, onResync }: ResyncAllButtonProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  function handleClick() {
    onResync();
  }

  if (!busy && due.length < 2) return null;

  return (
    <button type="button" disabled={busy} onClick={handleClick} className={PageButtons.PRIMARY_SM}>
      {busy ? <Spinner ref={spin} size={14} aria-hidden="true" /> : <Refresh size={14} aria-hidden="true" />}
      {busy ? CopyStates.SYNCING.label : SyncWords.resyncAll(due)}
    </button>
  );
}
