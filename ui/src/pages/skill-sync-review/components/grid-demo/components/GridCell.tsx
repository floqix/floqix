import { SyncIcon } from '@/pages/skill-sync-review/components/SyncIcon';
import type { SkillSync } from '@/pages/skill-sync-review/lib/interfaces/SkillSync';
import { SyncWords } from '@/pages/skill-sync-review/lib/syncWords';

// A cell of option C's grid: how a skill stands on a target, as an icon. A click syncs it
// there, retries it where it failed, or stops syncing it (onClick). label names the two.
interface GridCellProps {
  label: string;
  sync: SkillSync;
  onClick: () => void;
}

export function GridCell({ label, sync, onClick }: GridCellProps) {
  function handleClick() {
    onClick();
  }

  return (
    <button
      type="button"
      aria-label={`${label}: ${SyncWords.state(sync)}`}
      title={sync.problem ?? SyncWords.state(sync)}
      onClick={handleClick}
      className="grid h-9 w-full cursor-pointer place-items-center rounded-md outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
    >
      <SyncIcon state={sync.state} />
    </button>
  );
}
