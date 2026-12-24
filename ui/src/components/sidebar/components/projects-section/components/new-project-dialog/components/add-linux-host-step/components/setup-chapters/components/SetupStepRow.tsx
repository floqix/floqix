import { useEffect, useId, useRef, useState } from 'react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { MeterBar } from '@/components/common/MeterBar';
import { HostCommand } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/components/HostCommand';
import { HostSetupSteps } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/hostSetupSteps';
import type { LinuxHost } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/interfaces/LinuxHost';
import type { SetupStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/lib/interfaces/SetupStep';
import { SetupTime } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/components/setup-chapters/lib/setupTime';
import type { LinuxSetupOutputLine, LinuxSetupStepState } from '@/lib/bridge';
import { StepStatusIcon } from './StepStatusIcon';

// The colour of a step's line, by where it is: grey before it starts, medium-weight while
// it runs, and medium-weight in the amber or red of what it asks of you.
const TITLE: Record<LinuxSetupStepState, string> = {
  pending: 'text-muted-foreground',
  running: 'font-medium text-foreground',
  done: 'text-foreground',
  found: 'text-foreground',
  needs: 'font-medium text-needs-input',
  failed: 'font-medium text-destructive-heading',
};

// How each kind of line the step ran shows in its output.
const OUTPUT_LINE: Record<LinuxSetupOutputLine['kind'], string> = {
  command: 'text-foreground',
  output: 'text-muted-foreground',
  error: 'text-destructive',
  note: 'text-passive',
};

// One step of a chapter of a host's setup, as the user picked in a design review (see
// AddLinuxHostStep's notes): its mark, its line in 13px with what it found, did or is
// doing after it in 12px grey, how long it has taken at the right in 11px figures, and a
// chevron. The row is a button that opens what the step ran on the host under it, in
// 12px mono in a well, each command after a grey $, its errors in red; one that failed
// opens it by itself, and either way it stays as the user leaves it until the step moves
// on. A step that hasn't started is grey and opens nothing.
//
// Under the row, whatever its state, what goes with the step: a download's thin bar; the
// command that authorizes the app, to run on the host again, once the app has waited a while
// for the host to respond, or couldn't verify it; the command that signs in to Claude there,
// while the step waits on the user, with the app saying it checks again every 5 seconds; and
// Try again once it failed, which takes the focus, with Fix with Claude beside it when
// there's somewhere for it to go (onFixWithClaude).
interface SetupStepRowProps {
  step: SetupStep;
  host: LinuxHost;
  // The command that authorizes the app there, to run again.
  accessCommand: string | undefined;
  onRetry: () => void;
  onFixWithClaude?: (step: SetupStep) => void;
}

export function SetupStepRow({ step, host, accessCommand, onRetry, onFixWithClaude }: SetupStepRowProps) {
  const outputId = useId();
  const retryRef = useRef<HTMLButtonElement>(null);
  // Whether the user opened or closed the output, and in which state of the step.
  const [toggled, setToggled] = useState<{ state: LinuxSetupStepState; open: boolean } | null>(null);
  const open = step.state !== 'pending' && (toggled?.state === step.state ? toggled.open : step.state === 'failed');
  const detail = HostSetupSteps.detail(step, host);
  const time = step.started === null ? '' : SetupTime.format(step.elapsed);
  // How much of a download has come, while one does.
  const downloaded = step.state === 'running' ? step.progress : null;
  const asksForAccess = accessCommand !== undefined && HostSetupSteps.asksForAccess(step);
  const hasMore = downloaded !== null || asksForAccess || step.command !== null || open || step.state === 'failed';

  // A step that failed takes the focus, for Try again.
  useEffect(() => {
    if (step.state === 'failed') retryRef.current?.focus();
  }, [step.state]);

  function handleToggle() {
    setToggled({ state: step.state, open: !open });
  }

  function handleFix() {
    onFixWithClaude?.(step);
  }

  const row = (
    <>
      <span className="mt-0.5 grid size-4 place-items-center">
        <StepStatusIcon state={step.state} />
      </span>
      <span className="min-w-0 text-control [overflow-wrap:anywhere]">
        <span className={TITLE[step.state]}>{HostSetupSteps.title(step, host)}</span>
        {detail && <span className={`ml-1.5 text-small text-muted-foreground ${step.progress === null ? '' : 'tabular-nums'}`}>{detail}</span>}
      </span>
      <span className={`mt-0.5 min-w-8 text-right text-caption tabular-nums ${step.state === 'running' ? 'text-foreground' : 'text-muted-foreground'}`}>{time}</span>
    </>
  );

  return (
    <li className="flex flex-col">
      {step.state === 'pending' ? (
        <div className="grid grid-cols-[16px_minmax(0,1fr)_auto_14px] items-start gap-x-2.5 rounded-md px-2 py-[3px]">{row}</div>
      ) : (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={outputId}
          onClick={handleToggle}
          className="grid cursor-pointer grid-cols-[16px_minmax(0,1fr)_auto_14px] items-start gap-x-2.5 rounded-md px-2 py-[3px] text-left outline-none transition-[background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-interactive-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-interactive-active motion-reduce:transition-none"
        >
          {row}
          <span className="mt-[3px] grid place-items-center">
            <CollapseChevron open={open} tone="muted" />
          </span>
        </button>
      )}
      {hasMore && (
        <div className="flex flex-col gap-2 pt-1 pr-2 pb-2 pl-[34px]">
          {downloaded !== null && <MeterBar thin parts={[{ value: downloaded, tone: 'passive' }]} total={1} />}
          {asksForAccess && <HostCommand command={accessCommand} host={host.address} copyLabel="Copy the command" />}
          {step.command !== null && <HostCommand command={step.command} host={host.address} copyLabel="Copy the command" />}
          {step.state === 'needs' && (
            <p className="flex items-center gap-1.5 text-small text-muted-foreground">
              <StepStatusIcon state="running" />
              Checking again every 5 seconds
            </p>
          )}
          {open && (
            <div
              id={outputId}
              role="log"
              aria-label={`What this step ran on ${host.address}`}
              className="max-h-36 overflow-y-auto rounded-lg border border-border bg-background px-3 py-2 font-mono text-small-relaxed [overflow-wrap:anywhere] [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
            >
              {step.output.length === 0 && <div className={OUTPUT_LINE.note}>Nothing yet</div>}
              {step.output.map((output, i) => (
                <div key={i} className={OUTPUT_LINE[output.kind]}>
                  {output.kind === 'command' && <span className="text-passive">$ </span>}
                  {output.text}
                </div>
              ))}
            </div>
          )}
          {step.state === 'failed' && (
            <div className="flex gap-2">
              <button ref={retryRef} type="button" onClick={onRetry} className={DIALOG_BUTTONS_SMALL.primary}>
                Try again
              </button>
              {onFixWithClaude && (
                <button type="button" onClick={handleFix} className={DIALOG_BUTTONS_SMALL.secondary}>
                  Fix with Claude
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </li>
  );
}

