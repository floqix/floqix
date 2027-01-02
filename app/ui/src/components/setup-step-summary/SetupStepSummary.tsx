import { useState } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { MeterBar } from '@/components/common/MeterBar';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { MeterSizes } from '@/components/common/lib/meter-size/meterSizes';
import { MeterTones } from '@/components/common/lib/meter-tone/meterTones';
import { MeasuredTime } from '@/components/MeasuredTime';
import { StepLine } from '@/components/StepLine';
import { TryAgain } from '@/components/TryAgain';
import type { SetupStep } from '@/lib/interfaces/SetupStep';
import { SetupStepStates } from '@/lib/setup-step-state/setupStepStates';
import { StepTimes } from './lib/stepTimes';

// The steps of one part of setting a container or an SSH host up (steps), each a line that
// ticks itself off (StepLine), as the user picked in a design review: folded, it shows only the
// step under way, or that waits on you, with what it shows or asks of you, and under it, after
// a chevron, how many of the steps are done, or once all are, how long they took. That opens
// every step, each with the command it runs in 12px mono, where it runs one, and how long it
// took. A step that fails opens them by itself, with why and Try again (onRetry), while it's
// failed. One that waits for you to say that it may go on has a button for it (onAction). Before
// any has started, it says only how many there are. One step alone shows as its line, with
// nothing to open. A screen reader hears the step under way each time it changes; the list is
// named label.
interface SetupStepSummaryProps {
  steps: SetupStep[];
  label: string;
  onRetry: () => void;
  onAction?: () => void;
}

export function SetupStepSummary({ steps, label, onRetry, onAction }: SetupStepSummaryProps) {
  const [open, setOpen] = useState(false);
  const times = StepTimes.useStepTimes(steps);
  const current = steps.find((step) => step.state !== SetupStepStates.DONE && step.state !== SetupStepStates.FOUND);
  const failed = current?.state === SetupStepStates.FAILED;
  const shown = open || failed;
  const done = steps.filter((step) => step.state === SetupStepStates.DONE || step.state === SetupStepStates.FOUND).length;
  const total = times.total(steps);
  const started = steps.some((step) => step.state !== SetupStepStates.PENDING);

  function handleToggle() {
    setOpen(!open);
  }

  if (steps.length === 1) {
    return (
      <>
        <Announcement step={current} label={label} />
        <SetupStepLine step={steps[0]} took={times.of(steps[0])} withCommand={false} onRetry={onRetry} onAction={onAction} />
      </>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <Announcement step={current} label={label} />
      {!shown && current && <SetupStepLine step={current} took={undefined} withCommand={false} onRetry={onRetry} onAction={onAction} />}
      <button
        type="button"
        aria-expanded={shown}
        disabled={failed}
        onClick={handleToggle}
        className="flex w-fit cursor-pointer items-center gap-1 rounded-sm py-0.5 text-small text-muted-foreground tabular-nums outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default disabled:hover:text-muted-foreground"
      >
        <CollapseChevron open={shown} />
        {!started ? `${steps.length} steps` : current ? `${done} of ${steps.length} steps done` : `${steps.length} steps done${total === undefined ? '' : ' in'}`}
        {started && !current && total !== undefined && <MeasuredTime time={StepTimes.words(total)} />}
      </button>
      {shown && (
        <ol aria-label={label} className="flex flex-col gap-px border-l border-border pl-3">
          {steps.map((step) => (
            <li key={step.id}>
              <SetupStepLine step={step} took={times.of(step)} withCommand onRetry={onRetry} onAction={onAction} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

// What a screen reader hears of the steps (label): the one under way (step), or that all are
// done.
interface AnnouncementProps {
  step?: SetupStep;
  label: string;
}

function Announcement({ step, label }: AnnouncementProps) {
  return (
    <p role="status" className="sr-only">
      {step ? `${step.title}. ${step.fix ?? ''}` : `${label}: done.`}
    </p>
  );
}

// One step's line, with what came of it and how long it took (took, in ms) after it, the
// command it runs under it (withCommand), and what it shows or asks of you: a download's
// progress, what to do while it waits on you, with the button for it where it has one, what to
// check, or Try again once it has failed.
interface SetupStepLineProps {
  step: SetupStep;
  took?: number;
  withCommand: boolean;
  onRetry: () => void;
  onAction?: () => void;
}

function SetupStepLine({ step, took, withCommand, onRetry, onAction }: SetupStepLineProps) {
  function handleAction() {
    onAction?.();
  }

  return (
    <StepLine state={step.state} title={step.title} detail={step.detail} time={took === undefined ? undefined : StepTimes.words(took)}>
      {withCommand && step.command && <code className="font-mono text-small-code text-muted-foreground [overflow-wrap:anywhere]">{step.command}</code>}
      {step.progress !== undefined && step.state === SetupStepStates.RUNNING && (
        <div className="pb-1">
          <MeterBar size={MeterSizes.SMALL} parts={[{ value: step.progress, tone: MeterTones.PASSIVE }]} total={1} />
        </div>
      )}
      {step.state === SetupStepStates.NEEDS_INPUT && step.fix && <p className="text-small-relaxed text-muted-foreground [overflow-wrap:anywhere]">{step.fix}</p>}
      {step.action !== undefined && (
        <div className="pb-1">
          <button type="button" onClick={handleAction} className={DIALOG_BUTTONS_SMALL.primary}>
            {step.action}
          </button>
        </div>
      )}
      {step.checks && step.checks.length > 0 && step.state !== SetupStepStates.DONE && (
        <ul className="flex list-disc flex-col gap-0.5 pl-4 text-small-relaxed text-foreground [overflow-wrap:anywhere]">
          {step.checks.map((check) => (
            <li key={check}>{check}</li>
          ))}
        </ul>
      )}
      {step.state === SetupStepStates.FAILED && <TryAgain fix={step.fix ?? ''} keepsFocus={step.keepsFocus} onRetry={onRetry} />}
    </StepLine>
  );
}
