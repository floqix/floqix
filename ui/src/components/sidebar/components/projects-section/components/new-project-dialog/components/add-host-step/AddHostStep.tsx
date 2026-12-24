import type { Ref } from 'react';
import type { ContainerPlace } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/ContainerPlaceList';
import type { Host } from '@/lib/bridge';
import { LocalSetupSteps } from './components/local-setup-steps/LocalSetupSteps';
import { RemoteSetupSteps } from './components/remote-setup-steps/RemoteSetupSteps';

// Add a container, the step of the New project dialog that adds the app's container on a
// host, called a container, as the user asked: one page of numbered steps that tick
// themselves off (ContainerChecklist), as the user picked in a design review, which gets
// the container running at the place you picked, connects to it and signs Claude in there.
// On the local machine the app starts the container itself (LocalSetupSteps); on a remote
// host you run one command (RemoteSetupSteps), and the app connects by itself once it has.
// Either starts as the step shows, and stops as it goes. addressRef is the remote host's
// address, for the dialog to focus.
//
// The container goes to onAdd as soon as the app has connected to it, named by its address,
// or localhost for the local machine, with what reaches it (see HostLine), and onContinue
// goes on to a project in it, once Claude is signed in there or with that left for later.
// onBack goes back to where it runs, which it offers until then.
interface AddHostStepProps {
  place: ContainerPlace;
  addressRef?: Ref<HTMLInputElement>;
  onBack: () => void;
  onAdd: (host: Pick<Host, 'name' | 'address' | 'reach'>) => Host;
  onContinue: () => void;
}

export function AddHostStep({ place, addressRef, onBack, onAdd, onContinue }: AddHostStepProps) {
  if (place === 'local') return <LocalSetupSteps onBack={onBack} onAdd={onAdd} onContinue={onContinue} />;
  return <RemoteSetupSteps addressRef={addressRef} onBack={onBack} onAdd={onAdd} onContinue={onContinue} />;
}
