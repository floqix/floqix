import type { MouseEvent } from 'react';
import { Refresh } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { CopyStates } from '../lib/copy-state/copyStates';
import type { DemoSync } from '../lib/demo-sync/demoSync';
import { FocusAfterResync } from '../lib/focusAfterResync';
import type { DemoSkill } from '../lib/interfaces/DemoSkill';
import { SyncWords } from '../lib/syncWords';
import { SyncIcon } from './SyncIcon';

// The skills that are out of sync, at the top of the Skills page, each with the names of the
// projects that need it, so that you see what's behind without opening anything: Resync on each
// (or Try again), and Resync all for every one, where there's more than one. A click on a skill
// opens it (onSelect).
//
// Its look: a 14px medium heading with Resync all in near-black at its end, over a white card with
// the hairline edge, a 1px line between its rows.
interface OutOfSyncSectionProps {
  sync: DemoSync;
  skills: DemoSkill[];
  selected?: string;
  onSelect: (skill: string) => void;
}

export function OutOfSyncSection({ sync, skills, selected, onSelect }: OutOfSyncSectionProps) {
  const due = skills.filter((skill) => sync.summaryOf(skill.name).due().length > 0);

  function handleResyncAll(event: MouseEvent<HTMLButtonElement>) {
    sync.resyncAll();
    FocusAfterResync.keep(event.currentTarget);
  }

  return (
    <section data-sync-area tabIndex={-1} aria-label="Out of sync" className="flex flex-col gap-2 outline-none">
      <div className="flex min-h-7 items-center justify-between gap-3">
        <h2 className="text-label font-medium text-foreground">Out of sync</h2>
        {due.length > 1 && (
          <button type="button" onClick={handleResyncAll} className={PageButtons.PRIMARY_SM}>
            <Refresh size={14} aria-hidden="true" />
            Resync all
          </button>
        )}
      </div>
      <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-md border border-border bg-card">
        {skills.map((skill) => (
          <OutOfSyncRow key={skill.name} sync={sync} skill={skill} selected={skill.name === selected} onSelect={() => onSelect(skill.name)} />
        ))}
      </ul>
    </section>
  );
}

// One of those skills: its icon, its name, which projects need it, and its Resync.
interface OutOfSyncRowProps {
  sync: DemoSync;
  skill: DemoSkill;
  selected: boolean;
  onSelect: () => void;
}

function OutOfSyncRow({ sync, skill, selected, onSelect }: OutOfSyncRowProps) {
  const summary = sync.summaryOf(skill.name);
  const [due, failed, underWay] = [summary.due(), summary.failed(), summary.underWay()].map((copies) => copies.map((copy) => copy.project.name));
  const action = failed.length > 0 && failed.length === due.length ? 'Try again' : 'Resync';

  function handleResync(event: MouseEvent<HTMLButtonElement>) {
    sync.resync(skill.name);
    FocusAfterResync.keep(event.currentTarget);
  }

  return (
    <li data-sync-area tabIndex={-1} className={`flex items-center gap-2 pr-3 outline-none ${selected ? 'bg-interactive-hover' : 'hover:bg-interactive-hover'}`}>
      <button type="button" onClick={onSelect} className="flex min-w-0 flex-1 cursor-pointer items-start gap-2.5 py-2.5 pl-3 text-left outline-none focus-visible:underline">
        <span className="flex h-5 items-center">
          <SyncIcon state={summary.state()} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-control font-medium text-foreground">{skill.name}</span>
          <span className="block text-caption text-pretty text-muted-foreground">
            {underWay.length > 0 && `${summary.state() === CopyStates.CHECKING ? 'Checking' : 'Syncing to'} ${SyncWords.names(underWay, 4)}…`}
            {underWay.length === 0 && failed.length > 0 && `Couldn't sync to ${SyncWords.names(failed)}: Floqix can't write to its folder`}
            {underWay.length === 0 && failed.length === 0 && `In ${SyncWords.names(due, 5)}`}
          </span>
        </span>
      </button>
      {due.length > 0 && (
        <button
          type="button"
          aria-label={`${action}: ${skill.name}`}
          onClick={handleResync}
          className="h-6 shrink-0 cursor-pointer rounded-md bg-secondary px-2 text-small font-medium text-foreground outline-none hover:bg-interactive-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {action}
        </button>
      )}
    </li>
  );
}
