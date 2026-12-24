import { StepLine } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/StepLine';
import { TryAgain } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/TryAgain';
import type { RemoteComputer } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/remote-setup-steps/lib/RemoteComputer';
import { WaitingWords } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/remote-setup-steps/lib/waitingWords';
import { StepStatusIcon } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/StepStatusIcon';

// Under the command for another computer (computer), where the app has got to in reaching
// the container it starts. Until the container answers, it says in 12px grey that the app
// is waiting for it and connects by itself, so nothing needs pressing once the command has
// run, after a spinner, or an empty circle while there's nowhere to look yet; and what to
// check, once something looks wrong, while the app goes on trying (see WaitingWords). Then
// a line for connecting, which says it's the container the command started, and stays once
// it's done (StepLine). What keeps the app from ever connecting says why, with Try again
// (onRetry). A screen reader hears it as it changes.
interface WaitingLineProps {
  computer: RemoteComputer;
  onRetry: () => void;
}

export function WaitingLine({ computer, onRetry }: WaitingLineProps) {
  const { setup } = computer;
  const name = WaitingWords.nameOf(computer);
  const checks = WaitingWords.checks(computer);

  return (
    <div role="status">
      {setup?.step === 'pair' && <StepLine state="running" title={`Connecting to ${name}`} detail="Checking it's the one you started" />}
      {setup?.step === 'connected' && <StepLine state="done" title={`Connected to ${name}`} detail="It's the one you started" />}
      {setup?.step === 'failed' && (
        <StepLine state="failed" title={setup.problem.what.replace(/\.$/, '')}>
          <TryAgain fix={setup.problem.fix} onRetry={onRetry} />
        </StepLine>
      )}
      {(!setup || setup.step === 'look') && (
        <div className="grid grid-cols-[16px_minmax(0,1fr)] items-start gap-x-2.5 py-[3px] text-small-relaxed text-muted-foreground">
          <span className="mt-[1.6px] grid size-4 place-items-center">
            <StepStatusIcon state={setup ? 'running' : 'pending'} />
          </span>
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <p>{WaitingWords.line(computer)}</p>
            {checks.length > 0 && (
              <ul className="mt-1 flex list-disc flex-col gap-0.5 pl-4 text-foreground">
                {checks.map((check) => (
                  <li key={check}>{check}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
