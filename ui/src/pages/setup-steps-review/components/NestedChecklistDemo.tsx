import { NumberedStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/NumberedStep';
import type { DemoStepsProps } from '../lib/interfaces/DemoStepsProps';
import { DemoFrame } from './DemoFrame';
import { PhaseExtras } from './PhaseExtras';
import { StepRow } from './StepRow';

// Option A: the numbered steps as they are, with Install Claude Code a step of its own, and
// under each, a row for every step it runs, each ticking itself off with a green check.
export function NestedChecklistDemo() {
  return <DemoFrame Steps={NestedChecklistSteps} />;
}

function NestedChecklistSteps({ run, onRetry, onSignIn }: DemoStepsProps) {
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
          <ol className="flex flex-col gap-1.5">
            {phase.commands.map((command, commandIndex) => (
              <StepRow key={command.label} command={command} state={run.stateOf(index, commandIndex)} onRetry={onRetry} />
            ))}
          </ol>
          {phase.signIn && <PhaseExtras phase={phase} run={run} onSignIn={onSignIn} />}
        </NumberedStep>
      ))}
    </ol>
  );
}
