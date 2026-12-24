import { Cog, Pencil, Trash } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { IconButton } from '@/components/common/IconButton';
import { MenuStyles } from '@/components/common/menuStyles';

// Option A's ⋯ on a project's row (name), drawn as the app's own (ProjectMenu), with one
// row more, Project settings, under Rename (onOpenSettings). Rename and Delete project do
// nothing in the demo.
interface SettingsMenuProps {
  name: string;
  onOpenSettings: () => void;
}

export function SettingsMenu({ name, onOpenSettings }: SettingsMenuProps) {
  function handleOpenSettings() {
    onOpenSettings();
  }

  // The popup takes the focus, so the ⋯ doesn't get it back.
  function handleCloseAutoFocus(event: Event) {
    event.preventDefault();
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <IconButton label={`Project actions for ${name}`}>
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
          <DropdownMenu.Item className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <Pencil size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Rename</span>
          </DropdownMenu.Item>
          <DropdownMenu.Item onSelect={handleOpenSettings} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <Cog size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Project settings</span>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
          <DropdownMenu.Item className={`${MenuStyles.ROW} ${MenuStyles.ROW_RED}`}>
            <Trash size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Delete project</span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
