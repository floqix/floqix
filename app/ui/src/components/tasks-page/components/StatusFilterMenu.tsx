import { Check, ChevronDown } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { MenuStyles } from '@/components/common/lib/menuStyles';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import type { StatusFilter } from '@/components/tasks-page/lib/statusFilter';
import { ToolbarButton } from '@/components/tasks-page/lib/toolbarButton';
import type { Task } from '@/lib/bridge';
import { TaskStatuses } from '@/lib/task-status/taskStatuses';

// Show, in the Tasks page's toolbar, which filters the table by status, as the user picked
// from a design review: its button says what's shown (filter), such as "All but Done", and
// opens a menu of the statuses, each with a checkbox, its icon and how many of the tasks
// (tasks) are at it, hidden or not. Checking one, or clearing it, changes the table at once
// (onChange), and leaves the menu open for the next.
//
// Its look: the button as Group by's beside it (ToolbarButton), and the app's menu under it
// (see menuStyles), each row's box drawn as the app's checkbox is (Checkbox), which is a
// button of its own, so it can't go in a menu's item; the count at the row's end in light
// grey.
interface StatusFilterMenuProps {
  filter: StatusFilter;
  tasks: Task[];
  onChange: (filter: StatusFilter) => void;
}

export function StatusFilterMenu({ filter, tasks, onChange }: StatusFilterMenuProps) {
  function handleCheckedChange(status: string, checked: boolean) {
    onChange(checked ? filter.with(status) : filter.without(status));
  }

  // Radix closes the menu on a pick, unless it's told not to.
  function handleSelect(event: Event) {
    event.preventDefault();
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" aria-label={`Show statuses: ${filter.label()}`} className={ToolbarButton.LOOK}>
          <span className="text-muted-foreground">Show</span>
          {filter.label()}
          <ChevronDown size={14} aria-hidden="true" className="opacity-50" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={4}
          collisionPadding={16}
          className={`${MenuStyles.PANEL} origin-(--radix-dropdown-menu-content-transform-origin)`}
        >
          {TaskStatuses.ALL.map((status) => (
            <DropdownMenu.CheckboxItem
              key={status.text}
              checked={filter.has(status.text)}
              onCheckedChange={(checked) => handleCheckedChange(status.text, checked)}
              onSelect={handleSelect}
              className={`${MenuStyles.ROW} text-foreground`}
            >
              <span
                aria-hidden="true"
                className={`grid size-4 shrink-0 place-items-center rounded-sm border ${filter.has(status.text) ? 'border-primary bg-primary text-primary-foreground' : 'border-border-strong bg-field'}`}
              >
                <DropdownMenu.ItemIndicator>
                  <Check size={12} stroke={2.5} />
                </DropdownMenu.ItemIndicator>
              </span>
              <StatusIcon status={status} />
              <span className="min-w-0 flex-1 truncate">{status.label}</span>
              <span className="text-small text-passive tabular-nums">{tasks.filter((task) => task.status === status.text).length}</span>
            </DropdownMenu.CheckboxItem>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
