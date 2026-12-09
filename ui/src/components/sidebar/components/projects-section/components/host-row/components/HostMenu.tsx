import { Trash } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { IconButton } from '@/components/common/IconButton';
import { MenuStyles } from '@/components/common/menuStyles';

// The ⋯ on a host's row and the menu it opens, with one row, Remove host, which calls
// onRemove; HostRow asks before removing it. name names the host for screen readers, as
// "Host actions for build-box". It looks and works as a project's ⋯ menu does
// (ProjectMenu).
interface HostMenuProps {
  name: string;
  onRemove: () => void;
}

export function HostMenu({ name, onRemove }: HostMenuProps) {
  function handleRemove() {
    onRemove();
  }

  // Once the menu has gone, Radix puts focus back on the ⋯ a moment later. The choice
  // may have moved it on by then, to the popup that asks before removing the host, so it
  // stays there.
  function handleCloseAutoFocus(event: Event) {
    const active = document.activeElement;
    const menu = event.currentTarget;
    if (active && active !== document.body && menu instanceof Node && !menu.contains(active)) event.preventDefault();
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <IconButton label={`Host actions for ${name}`}>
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
            <span className="min-w-0 truncate">Remove host</span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
