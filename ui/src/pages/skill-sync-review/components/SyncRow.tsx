import type { ReactNode } from 'react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { Switch } from '@/components/common/Switch';
import type { SkillSync } from '@/pages/skill-sync-review/lib/interfaces/SkillSync';
import { SyncWords } from '@/pages/skill-sync-review/lib/syncWords';
import { SyncIcon } from './SyncIcon';

// One skill on one target, in a panel's list: what the list is of (name, after icon), how
// it stands, with why when it failed and Retry, and a switch that syncs it there or stops
// (onTurn). detail is a grey line under the name, such as the folder.
interface SyncRowProps {
  name: string;
  icon?: ReactNode;
  detail?: string;
  sync: SkillSync;
  onTurn: (on: boolean) => void;
  onRetry: () => void;
}

export function SyncRow({ name, icon, detail, sync, onTurn, onRetry }: SyncRowProps) {
  function handleCheckedChange(checked: boolean) {
    onTurn(checked);
  }

  function handleRetry() {
    onRetry();
  }

  return (
    <li className="flex items-start gap-3 border-t border-border py-2.5 first:border-t-0">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="flex min-w-0 items-center gap-1.5 text-control font-medium text-foreground">
          {icon}
          <span className="truncate">{name}</span>
        </p>
        {detail && <p className="truncate font-mono text-caption text-muted-foreground">{detail}</p>}
        {sync.state !== 'off' && (
          <p role="status" className={`flex items-center gap-1.5 text-caption ${sync.state === 'failed' ? 'text-destructive' : 'text-muted-foreground'}`}>
            <SyncIcon state={sync.state} />
            {SyncWords.state(sync)}
          </p>
        )}
        {sync.problem && (
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-caption text-foreground">{sync.problem}</p>
            <button type="button" onClick={handleRetry} className={PageButtons.SECONDARY_SM}>
              Retry
            </button>
          </div>
        )}
      </div>
      <Switch checked={sync.state !== 'off'} onCheckedChange={handleCheckedChange} aria-label={`Sync to ${name}`} />
    </li>
  );
}
