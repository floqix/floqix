import type { Ref } from 'react';
import { ContainerChecklist } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/ContainerChecklist';
import { NumberedStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/components/NumberedStep';
import { AppKey } from '@/components/sidebar/components/projects-section/components/new-project-dialog/lib/appKey';
import type { Host } from '@/lib/bridge';
import { HostLine } from '@/lib/hostLine';
import { AddressFields } from './components/AddressFields';
import { CommandBox } from './components/CommandBox';
import { WaitingLine } from './components/WaitingLine';
import { ContainerCommand } from './lib/containerCommand';
import { RemoteSetupRun } from './lib/remoteSetupRun';
import { WaitingWords } from './lib/waitingWords';

// Add a container on another computer: two numbered steps, where the app reaches that
// computer (AddressFields), and the one command to run there (CommandBox), and then
// signing Claude in (ContainerChecklist). The app looks for the container from the moment
// it has an address (RemoteSetupRun), so there's nothing to press once the command has
// run: the first step ticks itself off as the computer answers, and the second as the app
// has connected to the container the command started (WaitingLine). The computer's address
// names its container. addressRef is the address, for the popup to focus.
interface RemoteSetupStepsProps {
  addressRef?: Ref<HTMLInputElement>;
  onBack: () => void;
  onAdd: (host: Pick<Host, 'name' | 'address' | 'reach'>) => Host;
  onContinue: () => void;
}

export function RemoteSetupSteps({ addressRef, onBack, onAdd, onContinue }: RemoteSetupStepsProps) {
  const run = RemoteSetupRun.useRemoteSetupRun();
  const appKey = AppKey.useAppKey();
  const computer = run.computer();
  const { setup } = computer;
  const name = WaitingWords.nameOf(computer);
  const reach = setup?.step === 'connected' ? setup.reach : undefined;

  return (
    <ContainerChecklist name={name} reach={reach} startSteps={2} onBack={onBack} onAdd={onAdd} onContinue={onContinue}>
      <NumberedStep number={1} title="Where the app reaches it" done={WaitingWords.found(computer) === 'found'}>
        <AddressFields ref={addressRef} computer={computer} connected={reach !== undefined} onAddressChange={run.changeAddress} onPortChange={run.changePort} />
      </NumberedStep>
      <NumberedStep number={2} title={`Run this on ${name}`} done={reach !== undefined}>
        {/* While the port isn't one, which its field says, the command has the usual one. */}
        <CommandBox appKey={appKey} code={run.code} port={HostLine.portOf(computer.port) ?? ContainerCommand.PORT} onCopy={run.commandCopied} />
        <WaitingLine computer={computer} onRetry={run.retry} />
      </NumberedStep>
    </ContainerChecklist>
  );
}
