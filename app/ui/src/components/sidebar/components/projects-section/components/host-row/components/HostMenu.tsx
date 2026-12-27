import { Trash } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { IconButton } from '@/components/common/IconButton';
import { MenuFocus } from '@/components/common/lib/menuFocus';
import { MenuStyles } from '@/components/common/lib/menuStyles';

// The ⋮ on a host's row and the menu it opens, with one row, Remove container, or Remove
// host for a Linux host where Claude runs directly (sshHost), which calls onRemove; HostRow
// asks before removing it. name names it for screen readers, as "Container actions for
// build-box". It looks and works as a project's ⋮ menu does (ProjectActionsMenu).
interface HostMenuProps {
  name: string;
  sshHost: boolean;
  onRemove: () => void;
}

export function HostMenu({ name, sshHost, onRemove }: HostMenuProps) {
  const kind = sshHost ? 'host' : 'container';

  function handleRemove() {
    onRemove();
  }

  // Once the menu has gone, Radix puts focus back on the ⋮ a moment later. The choice
  // may have moved it on by then, to the dialog that asks before removing the host, so it
  // stays there.
  function handleCloseAutoFocus(event: Event) {
    MenuFocus.keepWhereChoiceMovedIt(event);
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <IconButton label={`${sshHost ? 'Host' : 'Container'} actions for ${name}`}>
          <EllipsisVertical size={14} strokeWidth={1.5} aria-hidden="true" />
        </IconButton>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          side="right"
          align="start"
          sideOffset={6}
          collisionPadding={8}
          onCloseAutoFocus={handleCloseAutoFocus}
          className={`${MenuStyles.PANEL} origin-(--radix-dropdown-menu-content-transform-origin)`}
        >
          <DropdownMenu.Item onSelect={handleRemove} className={`${MenuStyles.ROW} ${MenuStyles.ROW_RED}`}>
            <Trash size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Remove {kind}</span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
