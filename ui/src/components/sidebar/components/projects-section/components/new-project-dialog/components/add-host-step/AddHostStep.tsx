import type { Ref } from 'react';
import type { Host, HostKind } from '@/lib/bridge';
import { AddressFields } from './components/AddressFields';
import { HostChecklist } from './components/HostChecklist';
import { LocalSetupSteps } from '../../../../../../../local-setup-steps/LocalSetupSteps';
import { NumberedStep } from './components/NumberedStep';
import { RemoteSetupSteps } from './components/remote-setup-steps/RemoteSetupSteps';
import { HostSetupRun } from './lib/host-setup-run/hostSetupRun';
import { WaitingWords } from './lib/waitingWords';

// Add a container and Add a host, the step of the New project dialog that adds the app's
// container on a host, called a container, or an SSH host, where Claude runs directly, as kind
// says. As the user asked, the two follow one model, so they're one page of numbered steps
// that tick themselves off (HostChecklist), as the user picked in a design review. First comes
// the host's address and port (AddressFields), which, as the user asked, can be the local
// machine's or a remote host's, so nothing asks which of the two it is; then getting the app's
// host server running there, which one command does (RemoteSetupSteps), but for a container on
// the local machine, which the app gets running itself (LocalSetupSteps), with the command
// showing until there's an address; and then signing Claude in. The app goes on by itself from
// the moment it has an address (HostSetupRun), and stops as the step goes: the first step
// ticks itself off once the host is found, and the second once the app has connected to it.
// addressRef is the address, for the dialog to focus.
//
// The host goes to onAdd as soon as the app has connected to it, named by its address, or
// localhost for the local machine, with what reaches it (see HostLine), and onContinue goes on
// to a project there, once Claude is signed in there or with that left for later. onBack goes
// back to which kind of host to add, which it offers until then.
interface AddHostStepProps {
  kind: HostKind;
  addressRef?: Ref<HTMLInputElement>;
  onBack: () => void;
  onAdd: (host: Pick<Host, 'name' | 'address' | 'reach' | 'linux'>) => Host;
  onContinue: () => void;
}

export function AddHostStep({ kind, addressRef, onBack, onAdd, onContinue }: AddHostStepProps) {
  const run = HostSetupRun.useHostSetupRun(window.hosts, kind);
  const host = run.host();
  const name = WaitingWords.nameOf(host);
  const reached = run.reached();
  const connected = reached !== undefined;

  return (
    <HostChecklist name={name} reached={reached} startSteps={2} onBack={onBack} onAdd={onAdd} onContinue={onContinue}>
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
    </HostChecklist>
  );
}
