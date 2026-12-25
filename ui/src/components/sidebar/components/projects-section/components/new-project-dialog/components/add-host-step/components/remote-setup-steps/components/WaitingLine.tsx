import { StepLine } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/StepLine';
import { TryAgain } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/TryAgain';
import { HostKindWords } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/lib/hostKindWords';
import type { HostSetupView } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/lib/HostSetupView';
import { WaitingWords } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/lib/waitingWords';
import { StepStatusIcon } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/StepStatusIcon';

// Under the command for a remote host (host), where the app has got to in reaching what it
// starts there. Until that answers, it says in 12px grey that the app is waiting for it and
// connects by itself, so nothing needs pressing once the command has run, after a spinner, or
// an empty circle while there's nowhere to look yet; and what to check, once something looks
// wrong, while the app goes on trying (see WaitingWords). Then a line for connecting, which
// says it's where the command ran, and stays once it's done (StepLine). What keeps the app from
// ever connecting says why, with Try again (onRetry). A screen reader hears it as it changes.
interface WaitingLineProps {
  host: HostSetupView;
  onRetry: () => void;
}

export function WaitingLine({ host, onRetry }: WaitingLineProps) {
  const { remoteSetup } = host;
  const name = WaitingWords.nameOf(host);
  const checks = WaitingWords.checks(host);
  const { expected } = HostKindWords.of(host.kind);

  return (
    <div role="status">
      {remoteSetup?.step === 'pair' && <StepLine state="running" title={`Connecting to ${name}`} detail={`Checking it's ${expected}`} />}
      {remoteSetup?.step === 'connected' && <StepLine state="done" title={`Connected to ${name}`} detail={`It's ${expected}`} />}
      {remoteSetup?.step === 'failed' && (
        <StepLine state="failed" title={remoteSetup.problem.what.replace(/\.$/, '')}>
          <TryAgain fix={remoteSetup.problem.fix} onRetry={onRetry} />
        </StepLine>
      )}
      {(!remoteSetup || remoteSetup.step === 'look') && (
        <div className="grid grid-cols-[16px_minmax(0,1fr)] items-start gap-x-2.5 py-[3px] text-small-relaxed text-muted-foreground">
          <span className="mt-[1.6px] grid size-4 place-items-center">
            <StepStatusIcon state={remoteSetup ? 'running' : 'pending'} />
          </span>
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <p>{WaitingWords.line(host)}</p>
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
