import { StepLine } from '@/components/StepLine';
import type { Host } from '@/lib/bridge';
import { SetupStepStates } from '@/lib/setup-step-state/setupStepStates';
import { UpdateCommand } from './UpdateCommand';

// The update of a remote host (host) that you run a command for: one that's offline, or whose
// host server is from before it could update itself, which it can from then on (updatesItself).
// Under the command, a line waits for the host to come back.
interface CommandUpdateProps {
  host: Host;
  updatesItself: boolean;
}

export function CommandUpdate({ host, updatesItself }: CommandUpdateProps) {
  return (
    <>
      <UpdateCommand host={host}>
        Run this on {host.name}, as you did to add it{updatesItself ? ':' : '. From then on, you can update it from here.'}
      </UpdateCommand>
      <div role="status" className="flex flex-col">
        <StepLine state={SetupStepStates.PENDING} title={`Waiting for ${host.name} to restart`} detail="The app connects again by itself" />
      </div>
    </>
  );
}
