import type { HostSetupView } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/lib/HostSetupView';
import { AppKey } from '@/lib/appKey';
import { HostLine } from '@/lib/hostLine';
import { WaitingWords } from '../lib/waitingWords';
import { CommandBox } from '@/components/CommandBox';
import { SetupStepSummary } from '@/components/setup-step-summary/SetupStepSummary';
import { RemoteSteps } from '../lib/remoteSteps';

// Getting the app's host server running on a remote host (host), in a container or on an SSH
// host itself, in the second step of Add a container and Add a host: the one command to run
// there (CommandBox), with the run's pairing code (code) in it, and where the app has got to in
// reaching what it starts, as steps that tick themselves off (RemoteSteps), which it looks for
// from the moment it has an address, so there's nothing to press once the command has run. A
// copy of the command goes to onCopy, and Try again, once something keeps the app from ever
// connecting, to onRetry.
interface RemoteSetupStepsProps {
  host: HostSetupView;
  code: string;
  onCopy: () => void;
  onRetry: () => void;
}

export function RemoteSetupSteps({ host, code, onCopy, onRetry }: RemoteSetupStepsProps) {
  const appKey = AppKey.useAppKey();

  return (
    <>
      {/* While the port isn't one, which its field says, the command has the usual one. */}
      <CommandBox kind={host.kind} appKey={appKey} code={code} port={HostLine.portOf(host.port) ?? HostLine.DEFAULT_PORT} onCopy={onCopy} />
      <SetupStepSummary steps={RemoteSteps.of(host)} label={`Connecting to ${WaitingWords.nameOf(host)}`} onRetry={onRetry} />
    </>
  );
}
