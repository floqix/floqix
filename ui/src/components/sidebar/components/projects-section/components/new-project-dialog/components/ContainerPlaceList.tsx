import type { Ref } from 'react';
import { Monitor, Servers } from '@mynaui/icons-react';
import { ChoiceTile } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/ChoiceTile';

// Where a container that Add a container adds runs: on the local machine, where the app
// starts it itself, or on a remote host, where you run a command.
export type ContainerPlace = 'local' | 'remote';

// Where the container should run, which Add a container asks first, as the user picked in a
// design review, a tile for each place (ChoiceTile), in place of whether there's one
// already: Local machine, where the app starts the container or connects to the one that's
// there, and Remote host, where you run one command. Picking one goes on to setting it up
// there, which starts at once (onPick). firstRef is Local machine's tile, for the dialog to
// focus.
interface ContainerPlaceListProps {
  firstRef?: Ref<HTMLButtonElement>;
  onPick: (place: ContainerPlace) => void;
}

export function ContainerPlaceList({ firstRef, onPick }: ContainerPlaceListProps) {
  return (
    <div className="flex flex-col gap-1.5 px-5 pt-1 pb-2">
      <ChoiceTile
        ref={firstRef}
        icon={<Monitor size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
        name="Local machine"
        description="The app starts it with Docker, or connects to the one already here."
        onClick={() => onPick('local')}
      />
      <ChoiceTile
        icon={<Servers size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
        name="Remote host"
        description="You run one command there, and the app connects to it by itself."
        onClick={() => onPick('remote')}
      />
    </div>
  );
}
