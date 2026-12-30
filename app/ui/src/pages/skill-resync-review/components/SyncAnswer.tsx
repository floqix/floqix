import { AgeWords } from '@/lib/ageWords';
import type { DemoSync } from '../lib/demo-sync/demoSync';
import type { DemoSkill } from '../lib/interfaces/DemoSkill';
import { ShownWhileResyncing } from '../lib/shownWhileResyncing';
import { SyncWords } from '../lib/syncWords';
import { CopyFold } from './CopyFold';
import { NoProjects } from './NoProjects';
import { ProjectLine } from './ProjectLine';
import { ResyncAllButton } from './ResyncAllButton';
import { SyncIcon } from './SyncIcon';

// The one thing you want to know of a skill's copies, said at the top of its side panel: how many
// projects are out of sync, since when, and one near-black button that puts it right. Under it are
// only the projects that need it, and the rest are folded away. Once everything is synced, it's a
// line with a green check.
//
// Its look: a white card with the hairline edge and 8px corners, 12px in, its answer in 14px
// semibold after its 14px icon.
interface SyncAnswerProps {
  sync: DemoSync;
  skill: DemoSkill;
}

export function SyncAnswer({ sync, skill }: SyncAnswerProps) {
  const copies = sync.copiesOf(skill.name);
  const summary = sync.summaryOf(skill.name);
  const shown = ShownWhileResyncing.useShown(copies);
  const settled = (each: typeof copies) => each.filter((copy) => !shown.includes(copy));

  if (summary.total() === 0) {
    return (
      <div className="rounded-md border border-border bg-card p-3">
        <NoProjects skill={skill.name} />
      </div>
    );
  }
  return (
    <section data-sync-area tabIndex={-1} aria-label="Projects" className="flex flex-col gap-3 rounded-md border border-border bg-card p-3 outline-none">
      <div className="flex items-start gap-2">
        <span className="flex h-5 items-center">
          <SyncIcon state={summary.state()} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h3 className="text-title text-foreground">{SyncWords.headline(summary)}</h3>
          {shown.length > 0 && <p className="text-small text-pretty text-muted-foreground">You last changed {skill.name} {AgeWords.inWords(Date.now() - skill.versions[0].changedAt)}.</p>}
        </div>
      </div>
      <ResyncAllButton sync={sync} skill={skill.name} main />
      {shown.length > 0 && (
        <ul className="flex flex-col border-t border-border pt-1.5">
          {shown.map((copy) => (
            <ProjectLine key={copy.project.name} copy={copy} alone={summary.due().length === 1} onResync={() => sync.resync(skill.name, [copy.project.name])} />
          ))}
        </ul>
      )}
      {settled([...summary.synced(), ...summary.offline()]).length > 0 && (
        <div className="flex flex-col border-t border-border pt-1.5">
          <CopyFold label={`${settled(summary.synced()).length} synced`} copies={settled(summary.synced())} />
          <CopyFold label={`${summary.offline().length} offline`} copies={summary.offline()} />
        </div>
      )}
    </section>
  );
}
