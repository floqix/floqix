import { useId, type ReactNode } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { StepStatusIcon } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/components/setup-chapters/components/StepStatusIcon';
import type { SetupStepState } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupSteps';
import { Elapsed } from '@/pages/container-setup-review/components/Elapsed';

// One chapter of a container's setup, drawn as Add a host draws its own (SetupChapters): a
// heading that's a button, which opens or folds it, and while open, what's in it
// (children), the whole chapter in a well, the canvas's grey with a hairline and 8px
// corners. The heading has the chapter's mark; its title in 14px semibold, grey before it
// starts, with what's in it under it in 12px grey (contents); or, once it has finished,
// what it achieved, in 13px (achieved); at the right, "Needs you" in amber while it waits
// on you, and how long it has taken, from when it began (began) to when it ended (ended),
// in 11px figures; and the chevron. What it holds unfolds and folds over 200ms, so you see
// where it went as the setup moves on by itself, and at once under reduced motion.
interface ChapterSectionProps {
  mark: SetupStepState;
  title: string;
  contents: string;
  achieved: string;
  began: number | undefined;
  ended: number | undefined;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}

export function ChapterSection({ mark, title, contents, achieved, began, ended, open, onToggle, children }: ChapterSectionProps) {
  const contentId = useId();
  const finished = mark === 'done';
  const waiting = mark === 'pending';

  function handleToggle() {
    onToggle();
  }

  return (
    <section className={`rounded-lg border transition-[background-color,border-color] duration-200 motion-reduce:transition-none ${open ? 'border-border bg-background' : 'border-transparent'}`}>
      <h5>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={contentId}
          onClick={handleToggle}
          className="grid w-full cursor-pointer grid-cols-[16px_minmax(0,1fr)_auto_14px] items-start gap-x-2.5 rounded-lg px-3 py-2.5 text-left outline-none transition-[background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-interactive-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-interactive-active motion-reduce:transition-none"
        >
          <span className="mt-0.5 grid size-4 place-items-center">
            <StepStatusIcon state={mark} />
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            {finished ? (
              <span className="text-control text-foreground">{achieved}</span>
            ) : (
              <span className={`text-title ${waiting ? 'text-muted-foreground' : 'text-foreground'}`}>{title}</span>
            )}
            {waiting && !open && <span className="text-small text-muted-foreground">{contents}</span>}
          </span>
          <span className="flex h-5 items-center gap-2.5 whitespace-nowrap">
            {mark === 'needs' && <span className="text-small font-medium text-needs-input">Needs you</span>}
            {began !== undefined && <Elapsed from={began} to={ended} />}
          </span>
          <span className="mt-[3px] grid place-items-center">
            <CollapseChevron open={open} tone="muted" animated />
          </span>
        </button>
      </h5>
      <div className={`grid transition-[grid-template-rows] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div id={contentId} inert={!open} className="min-h-0 overflow-hidden">
          <div className="pt-1 pr-3 pb-3.5 pl-[38px]">{children}</div>
        </div>
      </div>
    </section>
  );
}
