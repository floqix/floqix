import type { ReactNode } from 'react';
import { DropdownMenu } from 'radix-ui';
import { MenuFocus } from '@/components/common/lib/menuFocus';
import { MenuStyles } from '@/components/common/lib/menuStyles';
import type { DemoHost } from '../lib/demoHost';
import type { Repair } from '../lib/repairOutcome';
import { RepairMenuRows } from './RepairMenuRows';

// The Repair menu, which opens from the button it's given (children), such as Repair in a chat's
// banner, and reports what you pick through onRepair.
interface RepairMenuProps {
  host: DemoHost;
  onRepair: (repair: Repair) => void;
  children: ReactNode;
}

export function RepairMenu({ host, onRepair, children }: RepairMenuProps) {
  // The choice may have moved focus to a dialog by the time the menu has gone.
  function handleCloseAutoFocus(event: Event) {
    MenuFocus.keepWhereChoiceMovedIt(event);
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{children}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={4}
          collisionPadding={8}
          onCloseAutoFocus={handleCloseAutoFocus}
          className={`${MenuStyles.PANEL_EDGED} origin-(--radix-dropdown-menu-content-transform-origin)`}
        >
          <RepairMenuRows host={host} onRepair={onRepair} />
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
