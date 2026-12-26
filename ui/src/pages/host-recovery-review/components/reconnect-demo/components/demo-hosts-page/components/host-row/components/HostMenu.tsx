import { FolderPlus, Trash } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { IconButton } from '@/components/common/IconButton';
import { MenuStyles } from '@/components/common/lib/menuStyles';

const ICON = { size: 15, viewBox: '1.2 1.2 21.6 21.6', stroke: 1.35 };

// The ⋮ at the end of a host's row, with what it has today (see HostActionsMenu), light grey, as
// the design doesn't change it and it does nothing here.
interface HostMenuProps {
  name: string;
  noun: 'container' | 'host';
}

export function HostMenu({ name, noun }: HostMenuProps) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <IconButton label={`Actions for ${name}`}>
          <EllipsisVertical size={14} strokeWidth={1.5} aria-hidden="true" />
        </IconButton>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="end" sideOffset={4} collisionPadding={8} className={`${MenuStyles.PANEL} origin-(--radix-dropdown-menu-content-transform-origin)`}>
          <DropdownMenu.Item disabled className={`${MenuStyles.ROW} ${MenuStyles.ROW_UNAVAILABLE}`}>
            <FolderPlus {...ICON} aria-hidden="true" />
            <span className="min-w-0 truncate">New project</span>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
          <DropdownMenu.Item disabled className={`${MenuStyles.ROW} ${MenuStyles.ROW_UNAVAILABLE}`}>
            <Trash {...ICON} aria-hidden="true" />
            <span className="min-w-0 truncate">Remove {noun}</span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
