import { HostIcon } from '@/pages/skill-sync-review/components/HostIcon';
import type { SyncTarget } from '@/pages/skill-sync-review/lib/interfaces/SyncTarget';
import { SyncWords } from '@/pages/skill-sync-review/lib/syncWords';

// A container, or a project on a host, in option D's list: its name, its sync folder, and
// how many skills it has, or how many failed (failed). A click opens its skills.
interface TargetRowProps {
  target: SyncTarget;
  folder: string;
  synced: number;
  failed: number;
  selected: boolean;
  onSelect: () => void;
}

export function TargetRow({ target, folder, synced, failed, selected, onSelect }: TargetRowProps) {
  const skills = synced === 1 ? '1 skill' : `${synced} skills`;

  function handleClick() {
    onSelect();
  }

  return (
    <button
      type="button"
      aria-expanded={selected}
      onClick={handleClick}
      className={[
        'flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-md px-2 py-2.5 text-left outline-none focus-visible:bg-interactive-hover',
        selected ? 'bg-interactive-hover' : 'hover:bg-interactive-hover',
      ].join(' ')}
    >
      <HostIcon kind={target.kind} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-control font-medium text-foreground">{SyncWords.target(target)}</span>
        <span className="block truncate font-mono text-caption text-muted-foreground">{folder}</span>
      </span>
      <span className={`shrink-0 text-caption tabular-nums ${failed > 0 ? 'font-medium text-destructive' : 'text-muted-foreground'}`}>
        {failed > 0 ? `${failed} failed` : target.offline ? 'Offline' : skills}
      </span>
    </button>
  );
}
