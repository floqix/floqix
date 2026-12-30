import { useEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { ArrowRight, Refresh } from '@mynaui/icons-react';
import { LineCounts } from '@/components/claude-input/components/LineCounts';
import { ProposedDiff } from '@/components/claude-input/components/proposed-diff/ProposedDiff';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { CopyStates } from '../lib/copy-state/copyStates';
import { FocusAfterResync } from '../lib/focusAfterResync';
import type { DemoSkill } from '../lib/interfaces/DemoSkill';
import type { FileChange } from '../lib/interfaces/FileChange';
import type { SkillCopy } from '../lib/interfaces/SkillCopy';
import { ReviewDiffPlace } from '../lib/skill-diff/reviewDiffPlace';
import { SkillDiff } from '../lib/skill-diff/skillDiff';
import { CopyStatus } from './CopyStatus';

// What a resync would change in one project's copy (copy): its name and state with the button
// that resyncs it (onResync), a line where its own changes would go, and each file's diff. Where
// nothing would change, it says why, with the way to the next project that needs it (next,
// onNext). It takes the focus as it opens where you came to it that way (focusOnOpen).
interface ProjectChangesProps {
  skill: DemoSkill;
  copy: SkillCopy;
  next?: string;
  focusOnOpen: boolean;
  onNext: (project: string) => void;
  onResync: () => void;
}

export function ProjectChanges({ skill, copy, next, focusOnOpen, onNext, onResync }: ProjectChangesProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { project, state } = copy;
  const diff = new SkillDiff(skill, copy);
  const edited = diff.editedLines();

  useEffect(() => {
    if (focusOnOpen) sectionRef.current?.focus({ preventScroll: true });
  }, [focusOnOpen]);

  function handleResync(event: MouseEvent<HTMLButtonElement>) {
    onResync();
    FocusAfterResync.keep(event.currentTarget);
  }

  function handleNext() {
    if (next) onNext(next);
  }

  return (
    <section
      ref={sectionRef}
      data-sync-area
      tabIndex={-1}
      aria-label={project.name}
      className="flex min-h-0 min-w-0 flex-1 flex-col gap-3 overflow-y-auto p-4 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
        <div className="flex min-w-0 flex-col">
          <h2 className="truncate text-title text-foreground">{project.name}</h2>
          <CopyStatus copy={copy} />
        </div>
        {state.needsResync && (
          <button type="button" onClick={handleResync} className={PageButtons.PRIMARY_SM}>
            <Refresh size={14} aria-hidden="true" />
            {`${state.action === 'Resync' ? 'Resync' : 'Try again:'} ${project.name}`}
          </button>
        )}
      </div>
      {edited > 0 && state.needsResync && (
        <p className="text-small-relaxed text-pretty text-muted-foreground">
          {edited === 1 ? 'A line was' : `${edited} lines were`} added to this copy in the project. Resync removes {edited === 1 ? 'it' : 'them'}, as the diff shows in red.
        </p>
      )}
      {state.needsResync && diff.files().map((file) => <FileDiff key={file.change.path} file={file} />)}
      {!state.needsResync && !state.busy && (
        <NothingToChange>
          {state === CopyStates.OFFLINE ? `${project.host.name} is offline, so Floqix can't compare its copy.` : `${project.name} has your version. There's nothing to change.`}
          {next && (
            <button type="button" onClick={handleNext} className={PageButtons.SECONDARY_SM}>
              Next: {next}
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          )}
        </NothingToChange>
      )}
    </section>
  );
}

// One file's change (file): its name, what happens to it and how many lines it gains and loses,
// over the diff, in a box with the hairline edge and 8px corners.
interface FileDiffProps {
  file: FileChange;
}

function FileDiff({ file }: FileDiffProps) {
  const { kind, change } = file;
  return (
    <div className="shrink-0 overflow-hidden rounded-md border border-border bg-card">
      <div className="flex items-center gap-2 border-b border-border px-3 py-1.5">
        <span className="min-w-0 truncate font-mono text-small text-foreground">{change.path}</span>
        <span className="flex-1 text-caption text-muted-foreground">{kind}</span>
        <LineCounts additions={change.additions} deletions={change.deletions} />
      </div>
      <ProposedDiff change={change} place={ReviewDiffPlace.ONLY} waiting={false} />
    </div>
  );
}

// What the page says in place of a diff (children), in its middle.
interface NothingToChangeProps {
  children: ReactNode;
}

function NothingToChange({ children }: NothingToChangeProps) {
  return <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center text-control text-pretty text-muted-foreground">{children}</div>;
}
