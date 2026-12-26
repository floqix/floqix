import { MeterBar } from '@/components/common/MeterBar';
import type { DemoStepsProps } from '../lib/interfaces/DemoStepsProps';
import { DemoFrame } from './DemoFrame';
import { PhaseExtras } from './PhaseExtras';
import { StepRow } from './StepRow';

// Option D: a log of the whole setup, as a CI run shows its steps, in place of the numbered
// steps: over it, which step of how many runs now, with a bar; then every step under a heading
// for its part, each with the command it runs in mono and how long it took, and when one
// fails, the last of what it printed.
export function CommandLogDemo() {
  return <DemoFrame Steps={CommandLogSteps} />;
}

function CommandLogSteps({ run, onRetry, onSignIn }: DemoStepsProps) {
  const current = run.current();
  const step = Math.min(run.at + 1, run.total);
  const headline = current
    ? `Step ${step} of ${run.total}: ${current.command.label}`
    : run.signedIn
      ? `All ${run.total} steps done, and Claude is signed in`
      : `All ${run.total} steps done. Sign Claude in to finish.`;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <p className={`text-control font-semibold ${run.failed ? 'text-destructive' : 'text-foreground'}`}>{headline}</p>
        <MeterBar parts={[{ value: run.at, tone: run.failed ? 'destructive' : 'success' }]} total={run.total} />
      </div>
      {run.phases.map((phase, index) => (
        <section key={phase.title} className="flex flex-col gap-2">
          <h5 className={`text-small font-medium ${run.phaseStateOf(index) === 'waiting' ? 'text-muted-foreground' : 'text-foreground'}`}>{phase.title}</h5>
          {phase.hostCommand && <PhaseExtras phase={phase} run={run} onSignIn={onSignIn} />}
          <ol className="flex flex-col gap-2">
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
          {phase.signIn && <PhaseExtras phase={phase} run={run} onSignIn={onSignIn} />}
        </section>
      ))}
    </div>
  );
}
