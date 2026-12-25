import { Box, Servers } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { Switch } from '@/components/common/Switch';
import { SyncIcon } from '@/components/skills-page/components/SyncIcon';
import type { Skill, SyncTarget } from '@/lib/bridge';
import { SyncTargets } from '@/lib/syncTargets';
import { SkillSyncs } from '@/services/skillSyncs';
import { SyncedAgo } from './SyncedAgo';

// What a row says of a sync that isn't done, or couldn't be.
const WORDS = { syncing: 'Syncing…', waiting: 'Offline, syncs when it reconnects', failed: "Couldn't sync" };

// A container, or a project on an SSH host (target), in a skill's details: its name, after
// the icon the sidebar has for it, the folder the skill goes in there, how the skill stands
// there while it's synced, with why when it couldn't be and Retry, and a switch that syncs
// it there or no longer does, which deletes it there.
//
// Its look: rows under each other with hairlines between, the name in 13px medium, the
// folder under it in 11px monospace grey, truncated to fit, and the state in 11px, red once
// it has failed.
interface SyncRowProps {
  skill: Skill;
  target: SyncTarget;
}

export function SyncRow({ skill, target }: SyncRowProps) {
  const syncs = SkillSyncs.useSkillSyncs();
  const sync = syncs.on(skill.path, target);
  const name = SyncTargets.nameOf(target);
  const folder = SyncTargets.syncFolder(target);
  const HostIcon = target.host.linux ? Servers : Box;

  function handleCheckedChange(checked: boolean) {
    syncs.turn(skill.path, target.host.id, target.folder, checked);
  }

  function handleRetry() {
    syncs.turn(skill.path, target.host.id, target.folder, true);
  }

  return (
    <li className="flex items-start gap-3 border-t border-border py-2.5 first:border-t-0">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="flex min-w-0 items-center gap-1.5 text-control font-medium text-foreground">
          <HostIcon size={14} aria-hidden="true" className="shrink-0 text-muted-foreground" />
          <span className="truncate">{name}</span>
        </p>
        <p title={folder} className="truncate font-mono text-caption text-muted-foreground">
          {folder}
        </p>
        {sync && (
          <p role="status" className={`flex items-center gap-1.5 text-caption ${sync.state === 'failed' ? 'text-destructive' : 'text-muted-foreground'}`}>
            <SyncIcon state={sync.state} />
            {sync.state === 'synced' ? <SyncedAgo at={sync.syncedAt} /> : WORDS[sync.state]}
          </p>
        )}
        {sync?.state === 'failed' && (
          <div className="flex flex-col items-start gap-2">
            <p className="text-caption text-foreground">{sync.problem}</p>
            <button type="button" onClick={handleRetry} className={PageButtons.SECONDARY_SM}>
              Retry
            </button>
          </div>
        )}
      </div>
      <Switch checked={sync !== undefined} onCheckedChange={handleCheckedChange} aria-label={`Sync to ${name}`} />
    </li>
  );
}
