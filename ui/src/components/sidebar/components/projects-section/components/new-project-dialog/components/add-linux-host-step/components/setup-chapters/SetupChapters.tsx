import { useId, useState } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { HostSetupChapters } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupChapters';
import { HostSetupStatus } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupStatus';
import type { SetupChapterId } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupSteps';
import type { LinuxHost } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/interfaces/LinuxHost';
import type { SetupChapter } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/interfaces/SetupChapter';
import type { SetupStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/interfaces/SetupStep';
import { StepStatusIcon } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/StepStatusIcon';
import type { SetupStepState } from '@/components/sidebar/components/projects-section/components/new-project-dialog/lib/setupStepStyles';
import { SetupStepRow } from './components/SetupStepRow';
import { SetupTime } from './lib/setupTime';

// A host's setup, told in three chapters, Connect, Install and Finish, as the user picked
// in a design review (see AddLinuxHostStep's notes), one under another. The chapter under
// way is open, with its steps; one that has finished folds to a line of what it achieved;
// one still to come says what's in it. A chapter that waits on the user, or failed, opens
// by itself, to bring what to do forward, and once the host is ready, they all fold. The
// user can open or fold any chapter, which stays as they left it until the chapter moves
// on.
interface SetupChaptersProps {
  steps: readonly SetupStep[];
  host: LinuxHost;
  // The host's ID, once it has been added.
  hostId: number | undefined;
  // The command that authorizes the app there, for a step to show again.
  accessCommand: string | undefined;
  onRetry: () => void;
  onFixWithClaude?: (step: SetupStep) => void;
}

export function SetupChapters({ steps, host, hostId, accessCommand, onRetry, onFixWithClaude }: SetupChaptersProps) {
  // Each chapter the user opened or folded, and in which of its states.
  const [toggled, setToggled] = useState<Partial<Record<SetupChapterId, { state: SetupStepState; open: boolean }>>>({});
  const chapters = HostSetupChapters.of(steps);
  const ready = HostSetupStatus.isReady(steps);
  const underWay = chapters.find((chapter) => !HostSetupChapters.isFinished(chapter));

  // Whether a chapter is open by itself: one that asks something of the user, and while
  // the host isn't ready, the first that hasn't finished.
  function opensByItself(chapter: SetupChapter) {
    if (chapter.state === 'needs' || chapter.state === 'failed') return true;
    return !ready && chapter === underWay;
  }

  function isOpen(chapter: SetupChapter) {
    const choice = toggled[chapter.id];
    return choice?.state === chapter.state ? choice.open : opensByItself(chapter);
  }

  function handleToggle(chapter: SetupChapter) {
    setToggled({ ...toggled, [chapter.id]: { state: chapter.state, open: !isOpen(chapter) } });
  }

  return (
    <div className="-mx-3 flex flex-col gap-0.5">
      {chapters.map((chapter) => (
        <SetupChapterSection
          key={chapter.id}
          chapter={chapter}
          host={host}
          hostId={hostId}
          open={isOpen(chapter)}
          accessCommand={accessCommand}
          onToggle={() => handleToggle(chapter)}
          onRetry={onRetry}
          onFixWithClaude={onFixWithClaude}
        />
      ))}
    </div>
  );
}

// One of the three chapters of a host's setup (see SetupChapters): a heading that's a
// button, which opens or folds it, and while open, its steps under the heading, the
// whole chapter in a well, the canvas's grey with a hairline and 8px corners. The heading
// has the chapter's indicator; its title, 14px semibold, grey before it starts, with what's in
// it under it in 12px grey while it's folded; or, once it has finished, the line that
// says what it achieved, in 13px, with what else there's to say under it, such as what it
// found already there; at the right, which of its steps it's on, "2 of 3", or "Needs you" in
// amber or "Failed" in red, and how long it has taken, in 11px figures; and the chevron.
interface SetupChapterSectionProps {
  chapter: SetupChapter;
  host: LinuxHost;
  // The host's ID, once it has been added.
  hostId: number | undefined;
  open: boolean;
  // The command that authorizes the app there, for a step to show again.
  accessCommand: string | undefined;
  onToggle: () => void;
  onRetry: () => void;
  onFixWithClaude?: (step: SetupStep) => void;
}

function SetupChapterSection({ chapter, host, hostId, open, accessCommand, onToggle, onRetry, onFixWithClaude }: SetupChapterSectionProps) {
  const stepsId = useId();
  const finished = HostSetupChapters.isFinished(chapter);
  const summary = finished ? HostSetupChapters.summary(chapter, host) : null;
  const under = summary ? summary.under : chapter.state === 'pending' && !open ? HostSetupChapters.contents(chapter) : null;
  const position = HostSetupChapters.position(chapter);

  return (
    <section className={`rounded-lg border ${open ? 'border-border bg-background' : 'border-transparent'}`}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={stepsId}
          onClick={onToggle}
          className="grid w-full cursor-pointer grid-cols-[16px_minmax(0,1fr)_auto_14px] items-start gap-x-2.5 rounded-lg px-3 py-2.5 text-left outline-none transition-[background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-interactive-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-interactive-active motion-reduce:transition-none"
        >
          <span className="mt-0.5 grid size-4 place-items-center">
            <StepStatusIcon state={chapter.state} />
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            {summary ? (
              <span className="text-control text-foreground">{summary.line}</span>
            ) : (
              <span className={`text-title ${chapter.state === 'pending' ? 'text-muted-foreground' : 'text-foreground'}`}>{HostSetupChapters.heading(chapter.id, host)}</span>
            )}
            {under && <span className="text-small text-muted-foreground">{under}</span>}
          </span>
          <span className="flex h-5 items-center gap-2.5 whitespace-nowrap">
            {chapter.state === 'needs' && <span className="text-small font-medium text-needs-input">Needs you</span>}
            {chapter.state === 'failed' && <span className="text-small font-medium text-destructive">Failed</span>}
            {chapter.state === 'running' && position && <span className="text-small text-muted-foreground tabular-nums">{position}</span>}
            {chapter.elapsed !== null && <span className="min-w-8 text-right text-caption text-muted-foreground tabular-nums">{SetupTime.format(chapter.elapsed)}</span>}
          </span>
          <span className="mt-[3px] grid place-items-center">
            <CollapseChevron open={open} tone="muted" />
          </span>
        </button>
      </h3>
      {open && (
        <ol id={stepsId} aria-label={HostSetupChapters.heading(chapter.id, host)} className="flex flex-col gap-px pr-3 pb-2.5 pl-[30px]">
          {chapter.steps.map((step) => (
            <SetupStepRow key={step.id} step={step} host={host} hostId={hostId} accessCommand={accessCommand} onRetry={onRetry} onFixWithClaude={onFixWithClaude} />
          ))}
        </ol>
      )}
    </section>
  );
}
