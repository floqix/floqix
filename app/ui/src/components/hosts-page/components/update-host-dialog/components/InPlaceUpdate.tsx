import { SetupStepSummary } from '@/components/setup-step-summary/SetupStepSummary';
import type { Host } from '@/lib/bridge';
import type { InPlaceUpdateState } from '../lib/in-place-update-state/inPlaceUpdateState';
import { InPlaceUpdateSteps } from '../lib/inPlaceUpdateSteps';
import { RemoteHostServer } from '../lib/remoteHostServer';
import { UpdateCommand } from './UpdateCommand';

// The update of a remote host (host) whose host server updates itself, to latest, once Update
// has started it (state): installing that version there, and restarting, as steps that tick
// themselves off, with Try again on an install that failed (onRetry). When that fails, or the
// host takes longer than a restart does to come back, the command that updates it from the
// outside shows too, which recreates a container, so that also gets it a newer image, when it's
// that that kept the version from being installed.
interface InPlaceUpdateProps {
  host: Host;
  latest: string;
  state: InPlaceUpdateState;
  onRetry: () => void;
}

export function InPlaceUpdate({ host, latest, state, onRetry }: InPlaceUpdateProps) {
  const overdue = RemoteHostServer.useOverdue(state);
  const { name } = host;
  const failed = state.isFailed();

  return (
    <>
      <SetupStepSummary steps={InPlaceUpdateSteps.of(state, { name, latest, overdue })} label={`Updating ${name}`} onRetry={onRetry} />
      {(failed || overdue) && (
        <UpdateCommand host={host}>
          {failed ? 'If it keeps failing' : "If it doesn't come back"}, run this on {name}, as you did to add it
          {host.linux ? ':' : '. It recreates the container, so what Claude installed there with sudo is lost.'}
        </UpdateCommand>
      )}
    </>
  );
}
