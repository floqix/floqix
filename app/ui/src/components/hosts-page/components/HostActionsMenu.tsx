import { useRef, useState } from 'react';
import { FolderPlus, Trash } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { IconButton } from '@/components/common/IconButton';
import { MenuFocus } from '@/components/common/lib/menuFocus';
import { MenuStyles } from '@/components/common/lib/menuStyles';
import { RemoveHostDialog } from '@/components/RemoveHostDialog';
import { HostStatuses } from '@/services/hostStatuses';
import type { HostListing } from '../lib/interfaces/HostListing';
import { LocalMachineKind } from '../lib/listing-kind/localMachineKind';
import { SshHostKind } from '../lib/listing-kind/sshHostKind';

// The ⋮ at the end of a host's row on the Hosts page, and at the top of the host's own page
// (listing), and its menu: New project, which starts one there (onNewProject), but on a host
// that was never set up, where a project couldn't run, and, but on the local machine, Remove
// container or Remove host, which asks first (RemoveHostDialog) and then calls onRemove. It
// looks and works as a task's ⋮ does (TaskMenu).
interface HostActionsMenuProps {
  listing: HostListing;
  onNewProject: () => void;
  onRemove: () => void;
}

export function HostActionsMenu({ listing, onNewProject, onRemove }: HostActionsMenuProps) {
  const [confirming, setConfirming] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { host, name, kind, projects } = listing;
  const canRunProjects = !host || !HostStatuses.neverSetUp(host);

  function handleNewProject() {
    onNewProject();
  }

  function handleRemoveRequest() {
    setConfirming(true);
  }

  function handleRemove() {
    setConfirming(false);
    onRemove();
  }

  // The choice may have moved focus to a dialog by the time the menu has gone.
  function handleCloseAutoFocus(event: Event) {
    MenuFocus.keepWhereChoiceMovedIt(event);
  }

  return (
    <>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger asChild>
          <IconButton ref={buttonRef} label={`Actions for ${name}`}>
            <EllipsisVertical size={14} strokeWidth={1.5} aria-hidden="true" />
          </IconButton>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="end"
            sideOffset={4}
            collisionPadding={8}
            onCloseAutoFocus={handleCloseAutoFocus}
            className={`${MenuStyles.PANEL} origin-(--radix-dropdown-menu-content-transform-origin)`}
          >
            {canRunProjects && (
              <DropdownMenu.Item onSelect={handleNewProject} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
                <FolderPlus size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
                <span className="min-w-0 truncate">New project</span>
              </DropdownMenu.Item>
            )}
            {!(kind instanceof LocalMachineKind) && canRunProjects && <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />}
            {!(kind instanceof LocalMachineKind) && (
              <DropdownMenu.Item onSelect={handleRemoveRequest} className={`${MenuStyles.ROW} ${MenuStyles.ROW_RED}`}>
                <Trash size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
                <span className="min-w-0 truncate">Remove {kind instanceof SshHostKind ? 'host' : 'container'}</span>
              </DropdownMenu.Item>
            )}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      <RemoveHostDialog
        name={name}
        hasProjects={projects.length > 0}
        open={confirming}
        onOpenChange={setConfirming}
        onRemove={handleRemove}
        returnFocusTo={buttonRef}
      />
    </>
  );
}
