import type { Ref } from 'react';
import { Box, Infinity as InfinityIcon, LockOpen, Servers, Shield } from '@mynaui/icons-react';
import { ChoiceTile } from '@/components/sidebar/components/projects-section/components/new-project-dialog/components/ChoiceTile';

// What New project's Add a container or host asks, as the user picked in a design review:
// which kind of host to add, a tile for each (ChoiceTile), Container and SSH host. Each
// says what it is, then, a line each and in the same order, what it means for the project's
// sessions and for what Claude can reach, as design systems ask of choices to compare.
// Which kind a host is, is picked once, here, as it's added, so New project's first step
// asks only where. Container goes on to Add a container (onAddContainer), and SSH host to
// Add a host (onAddSshHost), which sets up a Linux host where Claude runs directly, as you.
// As the user asked, the switch that turns on adding a container turns on adding a host too
// (see FeaturesInDevelopment.HOSTS), so both can be picked whenever this step shows.
// firstRef is Container's tile, for the dialog to focus.
//
// Its look: the tiles 6px apart, 20px in from the dialog's sides, with a box for the
// container and servers for the host.
interface HostKindListProps {
  firstRef?: Ref<HTMLButtonElement>;
  onAddContainer: () => void;
  onAddSshHost: () => void;
}

export function HostKindList({ firstRef, onAddContainer, onAddSshHost }: HostKindListProps) {
  return (
    <div className="flex flex-col gap-1.5 px-5 pt-1 pb-2">
      <ChoiceTile
        ref={firstRef}
        icon={<Box size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
        name="Container"
        description="The app's container, with Docker, on your local machine or a remote host."
        meanings={[
          { icon: <InfinityIcon size={12} aria-hidden="true" className="shrink-0 text-muted-foreground" />, text: "Keeps going while you're offline" },
          { icon: <Shield size={12} aria-hidden="true" className="shrink-0 text-muted-foreground" />, text: 'Claude sees only the container' },
        ]}
        onClick={onAddContainer}
      />
      <ChoiceTile
        icon={<Servers size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />}
        name="SSH host"
        description="A Linux host you reach over SSH, where Claude runs directly, as you."
        meanings={[
          { icon: <InfinityIcon size={12} aria-hidden="true" className="shrink-0 text-muted-foreground" />, text: "Keeps going while you're offline" },
          { icon: <LockOpen size={12} aria-hidden="true" className="shrink-0 text-muted-foreground" />, text: 'Claude can use the whole host' },
        ]}
        onClick={onAddSshHost}
      />
    </div>
  );
}
