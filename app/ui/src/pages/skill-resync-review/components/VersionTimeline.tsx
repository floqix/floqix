import type { MouseEvent } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { CopyGroups } from '../lib/copyGroups';
import type { DemoSync } from '../lib/demo-sync/demoSync';
import { FocusAfterResync } from '../lib/focusAfterResync';
import type { CopyGroup } from '../lib/interfaces/CopyGroup';
import type { DemoSkill } from '../lib/interfaces/DemoSkill';
import { CopyStates } from '../lib/copy-state/copyStates';
import { PlaceIcon } from './PlaceIcon';
import { SyncIcon } from './SyncIcon';

// A skill's versions down a line, the one it's at now at the top, each with the projects that have
// it, and under them those whose copy is none of its versions (CopyGroups). Each group but the top
// one has a Resync, and a project that's resynced moves up to the top, over 300ms, or at once under
// reduced motion.
//
// Its look: a dot for each group, near-black for your version and hollow for the rest, on a 1px
// line; its title in 13px medium with a line in 11px grey under it, and its projects as grey pills.
interface VersionTimelineProps {
  sync: DemoSync;
  skill: DemoSkill;
}

export function VersionTimeline({ sync, skill }: VersionTimelineProps) {
  const groups = CopyGroups.of(skill, sync.copiesOf(skill.name));
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}>
      <ol className="flex flex-col">
        {groups.map((group) => (
          <VersionGroup key={group.id} group={group} onResync={() => sync.resync(skill.name, group.copies.map((copy) => copy.project.name))} />
        ))}
      </ol>
    </MotionConfig>
  );
}

// One group of the timeline (group), with a button that resyncs all of it (onResync) where that
// would do something.
interface VersionGroupProps {
  group: CopyGroup;
  onResync: () => void;
}

function VersionGroup({ group, onResync }: VersionGroupProps) {
  const { title, line, copies, current } = group;
  const due = copies.filter((copy) => copy.state.needsResync);
  const failed = copies.filter((copy) => copy.state === CopyStates.COULDNT_SYNC);
  const names = due.map((copy) => copy.project.name).join(', ');

  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    onResync();
    FocusAfterResync.keep(event.currentTarget);
  }

  return (
    <motion.li layout="position" data-sync-area tabIndex={-1} className="group/version relative flex flex-col gap-1.5 pb-5 pl-6 outline-none last:pb-0">
      <span aria-hidden="true" className="absolute top-2.5 bottom-0 left-1 w-px bg-timeline-line group-last/version:hidden" />
      <span aria-hidden="true" className={`absolute top-1.5 left-0 size-2.25 rounded-full border ${current ? 'border-primary bg-primary' : 'border-muted-foreground bg-background'}`} />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-control font-medium text-foreground">{title}</p>
          <p className="text-caption text-pretty text-muted-foreground">{line}</p>
        </div>
        {due.length > 0 && (
          <button
            type="button"
            aria-label={`${failed.length > 0 ? 'Try again' : 'Resync'}: ${names}`}
            onClick={handleClick}
            className="h-6 shrink-0 cursor-pointer rounded-md bg-secondary px-2 text-small font-medium text-foreground outline-none hover:bg-interactive-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {failed.length > 0 ? 'Try again' : due.length === 1 ? 'Resync' : `Resync ${due.length}`}
          </button>
        )}
      </div>
      <ul className="flex flex-wrap gap-1">
        {copies.map((copy) => (
          <motion.li key={copy.project.name} layoutId={copy.project.name} className="flex max-w-full items-center gap-1.5 rounded-md bg-secondary px-1.5 py-0.5 text-small text-foreground">
            <SyncIcon state={copy.state} />
            <span className="truncate">{copy.project.name}</span>
            <span className="sr-only">, {copy.state.label}</span>
            <PlaceIcon host={copy.project.host} />
          </motion.li>
        ))}
      </ul>
      {copies.length === 0 && <p className="text-caption text-passive">No project has it yet.</p>}
      {failed.map((copy) => (
        <p key={copy.project.name} className="text-caption text-pretty text-destructive">
          {copy.state.label}
          {copy.state.separator}
          {copy.state.note(copy)}.
        </p>
      ))}
    </motion.li>
  );
}
