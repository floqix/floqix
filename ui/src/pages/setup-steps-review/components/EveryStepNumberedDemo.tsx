import { NumberedStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/NumberedStep';
import type { DemoStepsProps } from '../lib/interfaces/DemoStepsProps';
import type { SetupCommand } from '../lib/interfaces/SetupCommand';
import type { StepState } from '../lib/demoRun';
import { DemoFrame } from './DemoFrame';
import { PhaseExtras } from './PhaseExtras';
import { StepRow } from './StepRow';

// Option B: every step a numbered step of its own, one list from the address to signing in,
// under a grey heading for each part, each step's badge turning into a green check.
export function EveryStepNumberedDemo() {
  return <DemoFrame Steps={EveryStepNumberedSteps} />;
}

function EveryStepNumberedSteps({ run, onRetry, onSignIn }: DemoStepsProps) {
  return (
    <div className="flex flex-col gap-1">
      {run.phases.map((phase, index) => (
        <section key={phase.title} className="flex flex-col gap-2">
          <h5 className="pt-1 text-caption font-medium text-muted-foreground">{phase.title}</h5>
          {phase.hostCommand && <PhaseExtras phase={phase} run={run} onSignIn={onSignIn} />}
          <ol className="flex flex-col">
            {phase.commands.map((command, commandIndex) => {
              const state = run.stateOf(index, commandIndex);
              const lastOfAll = index === run.phases.length - 1 && commandIndex === phase.commands.length - 1;
              return (
                <NumberedStep
                  key={command.label}
                  number={run.firstOf(index) + commandIndex + 1}
                  title={command.label}
                  done={state === 'done'}
                  waiting={state === 'waiting'}
                  last={lastOfAll}
                >
                  <NumberedStepDetail command={command} state={state} onRetry={onRetry} />
                </NumberedStep>
              );
            })}
          </ol>
          {phase.signIn && <PhaseExtras phase={phase} run={run} onSignIn={onSignIn} />}
        </section>
      ))}
    </div>
  );
}

// What a numbered step says under its title: how far it has got or what it found, in grey, or
// when it failed, why and Try again (drawn as StepRow draws them, without its own label).
interface NumberedStepDetailProps {
  command: SetupCommand;
  state: StepState;
  onRetry: () => void;
}

function NumberedStepDetail({ command, state, onRetry }: NumberedStepDetailProps) {
  if (state === 'failed') {
    return (
      <ol>
        <StepRow command={{ ...command, label: 'Stopped' }} state="failed" onRetry={onRetry} />
      </ol>
    );
  }
  const line = state === 'done' ? command.result : state === 'running' ? (command.running ?? 'Running…') : undefined;
  return line ? <p className="text-small-relaxed text-muted-foreground">{line}</p> : null;
}
