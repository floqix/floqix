import { useState } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { NumberedStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/NumberedStep';
import type { DemoStepsProps } from '../lib/interfaces/DemoStepsProps';
import type { SetupPhase } from '../lib/interfaces/SetupPhase';
import type { DemoRun } from '../lib/demoRun';
import { DemoFrame } from './DemoFrame';
import { PhaseExtras } from './PhaseExtras';
import { StepRow } from './StepRow';

// Option C: the numbered steps, with Install Claude Code a step of its own, each showing one
// row: the step it runs now, or once all are done, how many and how long. Show steps opens the
// whole list, with each command and how long it took, and a failure opens it by itself.
export function SummaryWithDetailsDemo() {
  return <DemoFrame Steps={SummaryWithDetailsSteps} />;
}

function SummaryWithDetailsSteps({ run, onRetry, onSignIn }: DemoStepsProps) {
  return (
    <ol className="flex flex-col">
      {run.phases.map((phase, index) => (
        <NumberedStep
          key={phase.title}
          number={index + 1}
          title={phase.title}
          done={run.phaseStateOf(index) === 'done'}
          waiting={run.phaseStateOf(index) === 'waiting'}
          last={index === run.phases.length - 1}
        >
          {phase.hostCommand && <PhaseExtras phase={phase} run={run} onSignIn={onSignIn} />}
          <PhaseSummary phase={phase} index={index} run={run} onRetry={onRetry} />
          {phase.signIn && <PhaseExtras phase={phase} run={run} onSignIn={onSignIn} />}
        </NumberedStep>
      ))}
    </ol>
  );
}

// One numbered step's row and its Show steps, which opens every step it runs.
interface PhaseSummaryProps {
  phase: SetupPhase;
  index: number;
  run: DemoRun;
  onRetry: () => void;
}

function PhaseSummary({ phase, index, run, onRetry }: PhaseSummaryProps) {
  const [open, setOpen] = useState(false);
  const state = run.phaseStateOf(index);
  const failed = state === 'failed';
  const shown = open || failed;
  const done = run.doneIn(index);
  const count = phase.commands.length;
  const seconds = phase.commands.slice(0, done).reduce((sum, command) => sum + command.seconds, 0);
  const now = done < count ? done : undefined;

  function handleToggle() {
    setOpen(!open);
  }

  if (state === 'waiting') return <p className="text-small-relaxed text-muted-foreground">{count === 1 ? '1 step' : `${count} steps`}</p>;

  return (
    <div className="flex flex-col gap-1.5">
      {!shown && now !== undefined && (
        <ol>
          <StepRow command={phase.commands[now]} state={run.stateOf(index, now)} onRetry={onRetry} />
        </ol>
      )}
      <button
        type="button"
        aria-expanded={shown}
        disabled={failed}
        onClick={handleToggle}
        className="flex w-fit cursor-pointer items-center gap-1 rounded-sm text-small-relaxed text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-default disabled:hover:text-muted-foreground"
      >
        <CollapseChevron open={shown} />
        {now === undefined ? `${count} of ${count} steps done · ${seconds}s` : `${done} of ${count} steps done`}
      </button>
      {shown && (
        <ol className="flex flex-col gap-2 border-l border-border pl-3">
          {phase.commands.map((command, commandIndex) => (
            <StepRow
              key={command.label}
              command={command}
              state={run.stateOf(index, commandIndex)}
              showCommand
              showOutput
              seconds={command.seconds}
              onRetry={onRetry}
            />
          ))}
        </ol>
      )}
    </div>
  );
}
