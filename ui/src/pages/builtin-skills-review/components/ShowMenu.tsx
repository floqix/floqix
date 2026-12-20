import { Check } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { IconButton } from '@/components/common/IconButton';
import { MenuStyles } from '@/components/common/menuStyles';

// The ⋯ in a demo's header and its menu: under a small "Show" heading, one row naming the
// skills that come with Floqix (label), with a check while they show (shown). Choosing it
// shows them or hides them again (onShownChange).
//
// Its look is the project's ⋯ menu's (ProjectMenu): the quiet button with lucide's
// vertical ellipsis, and the menu under it, lined up with its right edge, the heading in
// the + menu's small faint capitals.
interface ShowMenuProps {
  label: string;
  shown: boolean;
  onShownChange: (shown: boolean) => void;
}

export function ShowMenu({ label, shown, onShownChange }: ShowMenuProps) {
  function handleCheckedChange(checked: boolean) {
    onShownChange(checked);
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <IconButton label="More ways to view skills">
          <EllipsisVertical size={14} strokeWidth={1.5} aria-hidden="true" />
        </IconButton>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          side="bottom"
          align="end"
          sideOffset={6}
          collisionPadding={8}
          className={`${MenuStyles.PANEL} origin-(--radix-dropdown-menu-content-transform-origin)`}
        >
          <DropdownMenu.Label className="px-2 pt-1 pb-1 text-micro-wide text-passive">Show</DropdownMenu.Label>
          <DropdownMenu.CheckboxItem checked={shown} onCheckedChange={handleCheckedChange} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <span className="flex size-[15px] items-center justify-center">
              <DropdownMenu.ItemIndicator className="flex">
                <Check size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
              </DropdownMenu.ItemIndicator>
            </span>
            <span className="min-w-0 truncate">{label}</span>
          </DropdownMenu.CheckboxItem>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
