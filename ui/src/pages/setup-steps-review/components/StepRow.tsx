import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { SetupCommand } from '../lib/interfaces/SetupCommand';
import type { StepState } from '../lib/demoRun';
import { StepIcon } from './StepIcon';

// The words a screen reader hears before each step, for its state.
const STATE_WORDS: Record<StepState, string> = { waiting: 'Not started:', running: 'In progress:', done: 'Done:', failed: 'Failed:' };

// One step of a setup as a row: its icon (StepIcon), what it does in 12px, near-black once it
// has started and grey before, and at the end, in grey, what it found or how far it has got.
// It can also show the command it runs on the host, in 12px mono (showCommand), how long it
// took (seconds, once it's done), and when it fails, why in red, the last of what the command
// printed (showOutput), and Try again (onRetry).
interface StepRowProps {
  command: SetupCommand;
  state: StepState;
  showCommand?: boolean;
  showOutput?: boolean;
  seconds?: number;
  onRetry: () => void;
}

export function StepRow({ command, state, showCommand = false, showOutput = false, seconds, onRetry }: StepRowProps) {
  const side = state === 'done' ? command.result : state === 'running' ? command.running : undefined;

  function handleRetry() {
    onRetry();
  }

  return (
    <li data-step-state={state} className="grid grid-cols-[16px_minmax(0,1fr)] gap-x-2">
      <StepIcon state={state} />
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span className={`text-small-relaxed [overflow-wrap:anywhere] ${state === 'waiting' ? 'text-muted-foreground' : 'text-foreground'}`}>
            <span className="sr-only">{STATE_WORDS[state]} </span>
            {command.label}
          </span>
          {(side || (seconds !== undefined && state === 'done')) && (
            <span className="text-small-relaxed text-muted-foreground tabular-nums">
              {side}
              {seconds !== undefined && state === 'done' ? `${side ? ' · ' : ''}${seconds}s` : ''}
            </span>
          )}
        </div>
        {showCommand && command.command && <code className="font-mono text-small-code text-muted-foreground [overflow-wrap:anywhere]">{command.command}</code>}
        {state === 'failed' && (
          <div className="flex flex-col items-start gap-2">
            <p className="text-small-relaxed text-destructive">{command.problem}</p>
            {showOutput && command.output && (
              <pre className="w-full overflow-x-auto rounded-md border border-command-border bg-command-card px-2.5 py-2 font-mono text-small-code whitespace-pre-wrap text-command-text">
                {command.output}
              </pre>
            )}
            <button type="button" onClick={handleRetry} className={DIALOG_BUTTONS_SMALL.secondary}>
              Try again
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
