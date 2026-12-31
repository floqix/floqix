import { useRef, useState } from 'react';
import { Folder } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { ToolbarSearch } from '@/components/common/ToolbarSearch';
import { CopyStateIcon } from '@/components/skills-page/components/CopyStateIcon';
import type { CopyFilter } from '@/components/skills-page/components/customization-page/components/projects-tab/lib/copy-filter/copyFilter';
import { CopyStates } from '@/components/skills-page/lib/copy-state/copyStates';
import { CopyOrder } from '@/components/skills-page/components/customization-page/components/projects-tab/lib/copyOrder';
import type { ProjectCopy } from '@/components/skills-page/lib/ProjectCopy';
import { SyncWords } from '@/components/skills-page/components/customization-page/components/projects-tab/lib/syncWords';
import { CopiesTable } from './components/CopiesTable';
import { ResyncAllButton } from './components/ResyncAllButton';
import { SyncMeter } from './components/SyncMeter';

// The Projects tab of the page that something you've added opens (see CustomizationPage), called
// name: every project with how its copy of it is (copies), as the user picked from a design review.
// A bar over the table says how many are out of sync, synced and so on, and picks which the table
// shows (SyncMeter), a search finds one by its name, and Resync copies yours again (onResync, with
// the projects' IDs, which gives how the copies then are), to one project from its row or to all
// that need it at once (ResyncAllButton). With a single project there's only its row.
//
// The projects that need a resync come first, and none moves as it's synced (see CopyOrder). What a
// resync came to is in the rows, and said once to screen readers. The focus stays in the tab: on the
// row whose Resync you pressed, or on the tab once that row has gone, as when the table shows only
// what's out of sync.
//
// With no projects, or for what can't be copied to any, a line in place of it all says so.
interface ProjectsTabProps {
  name: string;
  copies: ProjectCopy[];
  onResync: (projectIds: number[]) => Promise<ProjectCopy[]>;
}

export function ProjectsTab({ name, copies, onResync }: ProjectsTabProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const order = CopyOrder.useCopyOrder();
  const [filter, setFilter] = useState<CopyFilter>();
  const [query, setQuery] = useState('');
  // Whether all that need it are being resynced, and what the last resync came to, in words.
  const [resyncingAll, setResyncingAll] = useState(false);
  const [result, setResult] = useState('');
  const due = copies.filter(({ state }) => state.needsResync);
  const uncopiable = copies.find(({ state }) => state === CopyStates.UNCOPIABLE);
  const words = query.trim().toLowerCase();
  const shown = order.sorted(copies).filter((copy) => (!filter || filter.matches(copy)) && copy.project.name.toLowerCase().includes(words));
  // A group with nothing left in it, as once all of it is synced, gives way to every project.
  if (filter && !copies.some((copy) => filter.matches(copy))) setFilter(undefined);

  // Copies yours again to the projects of these copies, and says what came of it.
  async function resync(these: ProjectCopy[]) {
    setResult('');
    const resynced = await onResync(these.map(({ project }) => project.id));
    setResult(SyncWords.result(name, resynced));
    requestAnimationFrame(keepFocus);
  }

  // Takes the focus once what had it has gone, so that the keyboard goes on from here.
  function keepFocus() {
    if (document.activeElement === document.body) sectionRef.current?.focus({ preventScroll: true });
  }

  function handleResync(copy: ProjectCopy) {
    resync([copy]).catch((error: unknown) => console.error("Couldn't resync a project:", error));
  }

  function handleResyncAll() {
    sectionRef.current?.focus({ preventScroll: true });
    setResyncingAll(true);
    resync(due)
      .catch((error: unknown) => console.error("Couldn't resync the projects:", error))
      .finally(() => setResyncingAll(false));
  }

  function handleClear() {
    setFilter(undefined);
    setQuery('');
    sectionRef.current?.focus({ preventScroll: true });
  }

  if (copies.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 border-t border-border pt-12 pb-8 text-center">
        <Folder size={20} aria-hidden="true" className="text-passive" />
        <div className="flex flex-col items-center gap-1">
          <p className="text-control font-medium text-foreground">No projects yet.</p>
          <p className="max-w-[46ch] text-control text-pretty text-muted-foreground">{SyncWords.noProjects(name)}</p>
        </div>
      </div>
    );
  }

  return (
    <section ref={sectionRef} tabIndex={-1} aria-label="Projects" className="flex flex-col gap-2 outline-none">
      {uncopiable ? (
        <p className="flex items-start gap-1.5 text-control text-pretty text-foreground">
          <span className="flex h-5 items-center">
            <CopyStateIcon state={uncopiable.state} />
          </span>
          {SyncWords.uncopiable(name, uncopiable.problem)}
        </p>
      ) : (
        <>
          {copies.length > 1 && (
            <>
              <SyncMeter copies={copies} picked={filter} onPick={setFilter} />
              <div className="flex min-h-7 flex-wrap items-center justify-end gap-1">
                <ToolbarSearch label="Search projects" query={query} onQueryChange={setQuery} />
                <ResyncAllButton due={due} busy={resyncingAll} onResync={handleResyncAll} />
              </div>
            </>
          )}
          <CopiesTable copies={shown} showsHosts={copies.some(({ host }) => host)} onResync={handleResync} />
          {shown.length === 0 && (
            <div className="flex flex-col items-center gap-1 py-12 text-center">
              <p className="text-control font-medium text-foreground">No projects match.</p>
              <button type="button" onClick={handleClear} className={PageButtons.QUIET_SM}>
                Clear search
              </button>
            </div>
          )}
        </>
      )}
      <p role="status" className="sr-only">
        {result}
      </p>
    </section>
  );
}
