import { useId } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import type { DemoSync } from '../lib/demo-sync/demoSync';
import type { DemoSkill } from '../lib/interfaces/DemoSkill';
import { SyncWords } from '../lib/syncWords';
import { NoProjects } from './NoProjects';
import { ProjectTile } from './ProjectTile';
import { ResyncAllButton } from './ResyncAllButton';
import { SkillActions } from './SkillActions';
import { SkillSyncLabel } from './SkillSyncLabel';

// A skill's row in the list that unfolds in place (open, onToggle) to show its projects, side by
// side in as many columns as fit, under one sentence and the button that resyncs those that need
// it, and what else you can do with the skill at the foot.
//
// Its look: SkillRow's, with a chevron at its end, and under it, once open, a white card with the
// hairline edge and 8px corners. The status has a width of its own, and where the card is narrow its
// button a line of its own, so nothing moves as they change during a resync.
interface UnfoldingSkillProps {
  sync: DemoSync;
  skill: DemoSkill;
  open: boolean;
  onToggle: () => void;
}

export function UnfoldingSkill({ sync, skill, open, onToggle }: UnfoldingSkillProps) {
  const partId = useId();
  const summary = sync.summaryOf(skill.name);

  function handleToggle() {
    onToggle();
  }

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={partId}
        onClick={handleToggle}
        className="flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-md px-2 py-2.5 text-left outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate text-control font-medium text-foreground">{skill.name}</span>
          <span className={`block text-caption text-muted-foreground ${open ? 'text-pretty' : 'truncate'}`}>{skill.description}</span>
        </span>
        <span className="flex min-w-24 shrink-0 justify-end">
          <SkillSyncLabel summary={summary} />
        </span>
        <span className="flex text-muted-foreground">
          <CollapseChevron open={open} animated />
        </span>
      </button>
      {open && (
        <section id={partId} data-sync-area tabIndex={-1} aria-label={`${skill.name}'s projects`} className="mx-2 mt-1 mb-3 flex flex-col gap-3 rounded-md border border-border bg-card p-3 outline-none">
          {summary.total() === 0 ? (
            <NoProjects skill={skill.name} />
          ) : (
            <>
              <div className="flex flex-col items-start gap-2 @lg:min-h-7 @lg:flex-row @lg:items-center @lg:justify-between">
                <h2 className="text-control font-medium text-foreground">{SyncWords.headline(summary)}</h2>
                <ResyncAllButton sync={sync} skill={skill.name} main />
              </div>
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,13rem),1fr))] gap-x-5 gap-y-1">
                {sync.copiesOf(skill.name).map((copy) => (
                  <ProjectTile key={copy.project.name} copy={copy} onResync={() => sync.resync(skill.name, [copy.project.name])} />
                ))}
              </ul>
            </>
          )}
          <div className="flex flex-wrap items-center gap-1 border-t border-border pt-3">
            <SkillActions quiet />
          </div>
        </section>
      )}
    </div>
  );
}
