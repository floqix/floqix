import { ContainerCommand } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/lib/containerCommand';
import type { ContainerHostView } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/lib/ContainerHostView';
import { AppKey } from '@/components/sidebar/components/projects-section/components/new-project-dialog/lib/appKey';
import { HostLine } from '@/lib/hostLine';
import { CommandBox } from './components/CommandBox';
import { WaitingLine } from './components/WaitingLine';

// Getting the container running on a remote host (host), in Add a container's second step:
// the one command to run there (CommandBox), with the run's pairing code (code) in it, and
// where the app has got to in reaching the container it starts (WaitingLine), which it
// looks for from the moment it has an address, so there's nothing to press once the command
// has run. A copy of the command goes to onCopy, and Try again, once something keeps the
// app from ever connecting, to onRetry.
interface RemoteSetupStepsProps {
  host: ContainerHostView;
  code: string;
  onCopy: () => void;
  onRetry: () => void;
}

export function RemoteSetupSteps({ host, code, onCopy, onRetry }: RemoteSetupStepsProps) {
  const appKey = AppKey.useAppKey();

  return (
    <>
      {/* While the port isn't one, which its field says, the command has the usual one. */}
      <CommandBox appKey={appKey} code={code} port={HostLine.portOf(host.port) ?? ContainerCommand.PORT} onCopy={onCopy} />
      <WaitingLine host={host} onRetry={onRetry} />
    </>
  );
}
