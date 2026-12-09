import { useRef, type ReactNode } from 'react';
import { Pencil, Trash } from '@mynaui/icons-react';
import { ContextMenu } from 'radix-ui';
import { MenuStyles } from '@/components/common/menuStyles';

// The menu a right-click on a tab's row opens (children, the row): Rename, then below a
// line, Delete session. Choosing one calls onRename or onDelete; SidebarTab turns the
// title into a field you type the new name into, or asks before deleting. title names
// the tab for screen readers, as "Rename Tab 1".
//
// Rename waits until the menu has faded out, 100ms, before it calls onRename. While a
// menu fades, moving the pointer over its rows or off them still gives them the
// keyboard, so a field that opened meanwhile lost the keyboard to it and closed again
// at once, and Rename had to be chosen twice. And the menu then fades out as it does
// for any other choice, rather than vanishing with the row's title.
//
// It opens where the pointer is, with Myna's pencil or trash on its rows and a hairline
// between the two (see menuStyles for the panel and its rows). Up and Down move between
// rows, Enter or a click chooses one, and Escape or a click outside closes it, as with
// any menu.
interface TabMenuProps {
  title: string;
  onRename: () => void;
  onDelete: () => void;
  children: ReactNode;
}

export function TabMenu({ title, onRename, onDelete, children }: TabMenuProps) {
  // Whether Rename was chosen, for when the menu has gone.
  const renameChosen = useRef(false);

  function handleRename() {
    renameChosen.current = true;
  }

  function handleDelete() {
    onDelete();
  }

  // Once the menu has gone, Radix puts focus back where it was before, a moment later.
  // After Rename, it's the field's to take instead, so the renaming starts here. A choice
  // may have moved focus on by then, to the delete popup, so it stays there.
  function handleCloseAutoFocus(event: Event) {
    if (renameChosen.current) {
      renameChosen.current = false;
      event.preventDefault();
      onRename();
      return;
    }
    const active = document.activeElement;
    const menu = event.currentTarget;
    if (active && active !== document.body && menu instanceof Node && !menu.contains(active)) event.preventDefault();
  }

  return (
    <ContextMenu.Root>
      <ContextMenu.Trigger asChild>{children}</ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content
          onCloseAutoFocus={handleCloseAutoFocus}
          className={`${MenuStyles.PANEL} origin-(--radix-context-menu-content-transform-origin)`}
        >
          <ContextMenu.Item aria-label={`Rename ${title}`} onSelect={handleRename} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <Pencil size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Rename</span>
          </ContextMenu.Item>
          <ContextMenu.Separator className={MenuStyles.SEPARATOR} />
          <ContextMenu.Item onSelect={handleDelete} className={`${MenuStyles.ROW} ${MenuStyles.ROW_RED}`}>
            <Trash size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Delete session</span>
          </ContextMenu.Item>
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
}
