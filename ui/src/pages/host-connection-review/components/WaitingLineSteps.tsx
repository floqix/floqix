import { StepLine } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/StepLine';
import { HostCommand } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/components/HostCommand';
import { NumberedStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/NumberedStep';
import type { ConnectionStepsProps } from '@/pages/host-connection-review/lib/interfaces/ConnectionStepsProps';
import { DemoCommand } from '@/pages/host-connection-review/lib/demoCommand';
import { AddressStep } from './AddressStep';
import { NoAnswerChecks } from './NoAnswerChecks';

// Option A: today's two steps, with one line under the command that says what the app is
// waiting for.
export function WaitingLineSteps({ connection }: ConnectionStepsProps) {
  const { address, port, found } = connection.view();
  const connected = found?.step === 'connected';
  const name = address.trim() || 'the host';

  return (
    <ol className="flex flex-col">
      <NumberedStep number={1} title="Enter the host's address" done={connected}>
        <AddressStep connection={connection} />
      </NumberedStep>
      <NumberedStep number={2} title={`Run this on ${name}`} done={connected} last>
        <HostCommand command={DemoCommand.TEXT} host={name} />
        <p className="text-small-relaxed text-muted-foreground">Run it as the user you want Claude to run as. It uses sudo to create a system user, floqix, which the app logs in as.</p>
        <div role="status">
          {!found && <StepLine state="pending" title="Enter the host's address, and the app connects by itself" />}
          {found?.step === 'look' && found.found === 'looking' && <StepLine state="running" title={`Looking for ${name}`} />}
          {found?.step === 'look' && found.found === 'unauthorized' && (
            <StepLine state="running" title="Waiting for the command to run" detail="The app then connects by itself" />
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
