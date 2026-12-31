import type { ReactNode } from 'react';
import { DropdownMenu } from 'radix-ui';
import { PickerButton } from './components/PickerButton';

// A button in the row under the text box (see PickerButton), saying what's picked
// (button), named label for screen readers, with title as its tooltip, that opens a menu
// of what can be picked (children) 6px above it, lined up with its left edge. The menu is
// the permission mode menu's (see PermissionModePicker): a white panel 320px wide with
// 10px corners, a faint edge and a soft shadow, 4px of padding and 1px between rows. It
// fades in from 98% size over 150ms and out over 100ms, and when the window is too short
// for every row, it scrolls without a scrollbar, and says so to what's in it (its container
// type, scroll-state), for its foot to stay in sight then (see PickerFold). It can open over
// the title bar, where it takes clicks rather than dragging the window (see WindowTitlebar).
interface PickerMenuProps {
  button: ReactNode;
  label: string;
  title: string;
  children: ReactNode;
}

export function PickerMenu({ button, label, title, children }: PickerMenuProps) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <PickerButton aria-label={label} title={title}>
          {button}
        </PickerButton>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          side="top"
          align="start"
          sideOffset={6}
          collisionPadding={16}
          className="z-50 flex max-h-(--radix-dropdown-menu-content-available-height) w-80 max-w-[calc(100vw-2rem)] origin-(--radix-dropdown-menu-content-transform-origin) flex-col gap-px [container-type:scroll-state] overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none] rounded-lg border border-border-overlay bg-popover p-1 shadow-popover outline-none [-webkit-app-region:no-drag] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)]"
        >
          {children}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
