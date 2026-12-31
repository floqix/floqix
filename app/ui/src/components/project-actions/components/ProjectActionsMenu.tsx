import { useState, type Ref } from 'react';
import { Cog, Pencil, Trash } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { IconButton } from '@/components/common/IconButton';
import { MenuFocus } from '@/components/common/lib/menuFocus';
import { MenuStyles } from '@/components/common/lib/menuStyles';

// The ⋮ on a project's row and the menu it opens: Rename, Project settings, then below a
// line, Delete project. Choosing one calls onRename, onOpenSettings or onDelete: the row
// turns the name into a field to type the new one into, and ProjectActions opens the
// project's settings, or asks before deleting. name names the project for screen readers,
// as "Project actions for Website". ref is the ⋮.
//
// Its look: the quiet 24px button (IconButton) with lucide's vertical ellipsis at 14px
// and its 1.5 stroke, which stays lit while the menu is open; and the menu 6px to the
// right of it, lined up with its top, or in a table's row (inTable) 4px under it, its right
// edge on the button's, as in the app's other tables, drawn as a session's right-click menu
// is (see menuStyles), with Myna's pencil, cog and trash. Up and Down move between rows,
// Enter or a click chooses one, and Escape or a click outside closes it, as with any menu.
interface ProjectActionsMenuProps {
  ref?: Ref<HTMLButtonElement>;
  name: string;
  inTable: boolean;
  onRename: () => void;
  onOpenSettings: () => void;
  onDelete: () => void;
}

export function ProjectActionsMenu({ ref, name, inTable, onRename, onOpenSettings, onDelete }: ProjectActionsMenuProps) {
  const [open, setOpen] = useState(false);

  function handleRename() {
    onRename();
  }

  // The menu closes as the project's page opens, not a moment after, as it keeps the focus while
  // it's open, and the page takes it.
  function handleOpenSettings() {
    setOpen(false);
    onOpenSettings();
  }

  function handleDelete() {
    onDelete();
  }

  // Once the menu has gone, Radix puts focus back on the ⋮ a moment later. A choice may
  // have moved it on by then, to the field to rename the project in, its page or the
  // dialog that asks before deleting it, so it stays there.
  function handleCloseAutoFocus(event: Event) {
    MenuFocus.keepWhereChoiceMovedIt(event);
  }

  return (
    <DropdownMenu.Root open={open} onOpenChange={setOpen}>
      <DropdownMenu.Trigger asChild>
        <IconButton ref={ref} label={`Project actions for ${name}`}>
          <EllipsisVertical size={14} strokeWidth={1.5} aria-hidden="true" />
        </IconButton>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          side={inTable ? 'bottom' : 'right'}
          align={inTable ? 'end' : 'start'}
          sideOffset={inTable ? 4 : 6}
          collisionPadding={8}
          onCloseAutoFocus={handleCloseAutoFocus}
          className={`${MenuStyles.PANEL} origin-(--radix-dropdown-menu-content-transform-origin)`}
        >
          <DropdownMenu.Item onSelect={handleRename} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <Pencil size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Rename</span>
          </DropdownMenu.Item>
          <DropdownMenu.Item onSelect={handleOpenSettings} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <Cog size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Project settings</span>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
          <DropdownMenu.Item onSelect={handleDelete} className={`${MenuStyles.ROW} ${MenuStyles.ROW_RED}`}>
            <Trash size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Delete project</span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
