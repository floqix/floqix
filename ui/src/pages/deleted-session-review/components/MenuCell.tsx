import { Play } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { MenuStyles } from '@/components/common/menuStyles';
import type { DeletedSessionCellProps } from '../lib/interfaces/DeletedSessionCellProps';

// Option C's cell: option B's icon and word as a quiet button, which gets a fill as you
// point at it, as the row's other cells do. Its menu says what became of the session, and
// starts Claude on the task in a new one (onStart).
export function MenuCell({ displayId, Icon, onStart }: DeletedSessionCellProps) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={`Session on ${displayId}: Deleted`}
          className="flex h-7 cursor-pointer items-center gap-1.5 rounded-md pr-0.5 pl-2.5 text-small whitespace-nowrap text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover focus-visible:text-foreground data-[state=open]:bg-interactive-active data-[state=open]:text-foreground"
        >
          <Icon size={14} aria-hidden="true" className="-mx-px shrink-0" />
          Deleted
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={4}
          collisionPadding={8}
          className={`${MenuStyles.PANEL} origin-(--radix-dropdown-menu-content-transform-origin)`}
        >
          <DropdownMenu.Label className="px-2 py-1.5 text-caption-snug text-muted-foreground">
            You deleted this session, and its conversation can't be restored.
          </DropdownMenu.Label>
          <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
          <DropdownMenu.Item onSelect={onStart} className={`${MenuStyles.ROW_WITH_NOTE} ${MenuStyles.ROW_GREY}`}>
            <span className="flex h-5 items-center">
              <Play size={15} aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              Start again
              <span className="text-caption-snug text-muted-foreground">Claude starts on it in a new session</span>
            </span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
