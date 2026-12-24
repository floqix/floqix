import { StepLine } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/StepLine';
import { HostCommand } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/components/HostCommand';
import { NumberedStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/NumberedStep';
import type { ConnectionStepsProps } from '@/pages/host-connection-review/lib/interfaces/ConnectionStepsProps';
import { DemoCommand } from '@/pages/host-connection-review/lib/demoCommand';
import { AddressStep } from './AddressStep';
import { NoAnswerChecks } from './NoAnswerChecks';

// Option C: the command comes first, as nothing in it depends on the address, and entering
// the address is what connects.
export function CommandFirstSteps({ connection }: ConnectionStepsProps) {
  const { address, port, found } = connection.view();
  const connected = found?.step === 'connected';
  const name = address.trim() || 'the host';

  return (
    <ol className="flex flex-col">
      <NumberedStep number={1} title="Run this on the host" done={found?.step === 'pair' || connected}>
        <HostCommand command={DemoCommand.TEXT} host="the host" />
        <p className="text-small-relaxed text-muted-foreground">Run it as the user you want Claude to run as. When it's done, it prints the host's addresses.</p>
      </NumberedStep>
      <NumberedStep number={2} title="Enter the host's address" done={connected} last>
        <AddressStep connection={connection} />
        <div role="status">
          {!found && <StepLine state="pending" title="The app connects as soon as you enter it" />}
          {found?.step === 'look' && found.found === 'looking' && <StepLine state="running" title={`Looking for ${name}`} />}
          {found?.step === 'look' && found.found === 'unauthorized' && (
            <StepLine state="running" title={`${name} answers, but the command hasn't run there yet`} detail="The app keeps trying" />
          )}
          {found?.step === 'look' && found.found === 'no-answer' && (
            <StepLine state="running" title={`No answer from ${name} yet`} detail="Still trying">
              <NoAnswerChecks port={port} />
            </StepLine>
          )}
          {found?.step === 'pair' && <StepLine state="running" title={`Connecting to ${name}`} detail="Verifying the pairing code" />}
          {connected && <StepLine state="done" title={`Connected to ${name}`} />}
        </div>
      </NumberedStep>
    </ol>
  );
}
