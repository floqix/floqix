import type { Ref } from 'react';
import { AddressFields } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/AddressFields';
import { NumberedStep } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/NumberedStep';
import type { Host } from '@/lib/bridge';
import { ContainerChecklist } from './components/ContainerChecklist';
import { LocalSetupSteps } from './components/local-setup-steps/LocalSetupSteps';
import { RemoteSetupSteps } from './components/remote-setup-steps/RemoteSetupSteps';
import { ContainerSetupRun } from './lib/container-setup-run/containerSetupRun';
import { WaitingWords } from './lib/waitingWords';

// Add a container, the step of the New project dialog that adds the app's container on a
// host, called a container, as the user asked: one page of numbered steps that tick
// themselves off (ContainerChecklist), as the user picked in a design review. First comes
// the host's address and port (AddressFields), which, as the user asked, can be the local
// machine's or a remote host's, so nothing asks which of the two it is; then getting the
// container running there, which the app does itself on the local machine
// (LocalSetupSteps), and one command does on a remote host (RemoteSetupSteps), with the
// command showing until there's an address; and then signing Claude in. The app goes on by
// itself from the moment it has an address (ContainerSetupRun), and stops as the step
// goes: the first step ticks itself off once the host is found, and the second once the app
// has connected to the container. addressRef is the address, for the dialog to focus.
//
// The container goes to onAdd as soon as the app has connected to it, named by its address,
// or localhost for the local machine, with what reaches it (see HostLine), and onContinue
// goes on to a project in it, once Claude is signed in there or with that left for later.
// onBack goes back to which kind of host to add, which it offers until then.
interface AddHostStepProps {
  addressRef?: Ref<HTMLInputElement>;
  onBack: () => void;
  onAdd: (host: Pick<Host, 'name' | 'address' | 'reach'>) => Host;
  onContinue: () => void;
}

export function AddHostStep({ addressRef, onBack, onAdd, onContinue }: AddHostStepProps) {
  const run = ContainerSetupRun.useContainerSetupRun(window.hosts);
  const host = run.host();
  const name = WaitingWords.nameOf(host);
  const reach = run.reach();
  const connected = reach !== undefined;

  return (
    <ContainerChecklist name={name} reach={reach} startSteps={2} onBack={onBack} onAdd={onAdd} onContinue={onContinue}>
      <NumberedStep number={1} title="Enter the host's address" done={WaitingWords.lookup(host) === 'found'}>
        <AddressFields
          ref={addressRef}
          address={host.address}
          port={host.port}
          problem={host.problem}
          lookup={WaitingWords.lookup(host)}
          connected={connected}
          onAddressChange={run.changeAddress}
          onPortChange={run.changePort}
        />
      </NumberedStep>
      <NumberedStep number={2} title={host.localSetup ? 'Start the container on your local machine' : `Run this on ${name}`} done={connected}>
        {host.localSetup ? (
          <LocalSetupSteps setup={host.localSetup} onRetry={run.retry} />
        ) : (
          <RemoteSetupSteps host={host} code={run.code} onCopy={run.commandCopied} onRetry={run.retry} />
        )}
      </NumberedStep>
    </ContainerChecklist>
  );
}
