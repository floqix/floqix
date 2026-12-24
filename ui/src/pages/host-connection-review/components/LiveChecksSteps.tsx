import { StepLine } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/StepLine';
import { HostCommand } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/components/HostCommand';
import { NumberedStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/NumberedStep';
import type { SetupStepState } from '@/components/sidebar/components/projects-section/components/new-project-dialog/lib/setupStepStyles';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import type { ConnectionStepsProps } from '@/pages/host-connection-review/lib/interfaces/ConnectionStepsProps';
import { DemoCommand } from '@/pages/host-connection-review/lib/demoCommand';
import { AddressStep } from './AddressStep';
import { NoAnswerChecks } from './NoAnswerChecks';

// Option B: today's two steps, and a third that shows each check the app makes as it
// connects, when it next tries, and a button to try at once.
export function LiveChecksSteps({ connection }: ConnectionStepsProps) {
  const { address, port, found, nextLogin } = connection.view();
  const connected = found?.step === 'connected';
  const name = address.trim() || 'the host';
  const answers = found !== undefined && (found.step !== 'look' || found.found === 'unauthorized');
  const noAnswer = found?.step === 'look' && found.found === 'no-answer';
  const waits = found?.step === 'look' && found.found === 'unauthorized';
  const authorized = found?.step === 'pair' || connected;

  let reach: SetupStepState = found ? 'running' : 'pending';
  if (answers) reach = 'done';
  let authorize: SetupStepState = waits ? 'running' : 'pending';
  if (authorized) authorize = 'done';
  let verify: SetupStepState = authorized ? 'running' : 'pending';
  if (connected) verify = 'done';

  function handleCheckNow() {
    connection.checkNow();
  }

  return (
    <ol className="flex flex-col">
      <NumberedStep number={1} title="Enter the host's address" done={answers}>
        <AddressStep connection={connection} />
      </NumberedStep>
      <NumberedStep number={2} title={`Run this on ${name}`} done={authorized}>
        <HostCommand command={DemoCommand.TEXT} host={name} />
        <p className="text-small-relaxed text-muted-foreground">Run it as the user you want Claude to run as. It uses sudo to create a system user, floqix, which the app logs in as.</p>
      </NumberedStep>
      <NumberedStep number={3} title="The app connects by itself" done={connected} waiting={!found} last>
        <div className="flex flex-col rounded-lg border border-border bg-background px-3 py-2">
          <StepLine state={reach} title={`Reach ${name}`} detail={noAnswer ? 'No answer yet. Still trying' : `Port ${port}`}>
            {noAnswer && <NoAnswerChecks port={port} />}
          </StepLine>
          <StepLine state={authorize} title="Log in with the app's key" detail={waits ? 'Waiting for the command to run' : undefined} />
          <StepLine state={verify} title="Verify the pairing code" />
          <div className="mt-1.5 flex h-7 items-center justify-between gap-3">
            <span className="text-small text-muted-foreground tabular-nums">{waits && nextLogin !== null ? `Tries again in ${nextLogin} s` : ''}</span>
            {waits && (
              <button type="button" onClick={handleCheckNow} className={DIALOG_BUTTONS_SMALL.secondary}>
                Check now
              </button>
            )}
          </div>
        </div>
      </NumberedStep>
    </ol>
  );
}
