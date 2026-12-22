import { ChevronDown } from '@mynaui/icons-react';
import { DropdownMenu } from 'radix-ui';
import { MenuStyles } from '@/components/common/menuStyles';
import type { DemoTask } from '@/pages/tasks-review/lib/interfaces/DemoTask';
import { TaskMark } from '@/pages/tasks-review/components/TaskMark';

// The four places a task can stand, in order, with their names.
const STATUSES: { status: DemoTask['status']; label: string }[] = [
  { status: 'todo', label: 'To do' },
  { status: 'in-progress', label: 'In progress' },
  { status: 'in-review', label: 'In review' },
  { status: 'done', label: 'Done' },
];

// Where a task stands (status), on its ticket, as Jira shows a work item's: its mark
// (TaskMark) and its name in a round-ended outline, which opens a menu of the four to
// move it to another, reported through onChange. Claude moves it too: in progress as it
// starts, in review once it has answered.
//
// Its look: 26px tall, 8px in at the sides, 13px medium near-black text after the mark,
// and a 12px chevron; pointing at it tints it 4%. The menu is the app's (see menuStyles),
// each row with its mark, the one it's at in near-black.
interface StatusPillProps {
  status: DemoTask['status'];
  onChange: (status: DemoTask['status']) => void;
}

export function StatusPill({ status, onChange }: StatusPillProps) {
  const current = STATUSES.find((each) => each.status === status) ?? STATUSES[0];

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button
          type="button"
          aria-label={`Status: ${current.label}`}
          className="inline-flex h-[26px] shrink-0 cursor-pointer items-center gap-1 rounded-full border border-border pr-2 pl-1 text-control font-medium text-foreground outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover data-[state=open]:bg-interactive-active"
        >
          <TaskMark status={status} />
          <span>{current.label}</span>
          <ChevronDown size={12} aria-hidden="true" className="text-muted-foreground" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          collisionPadding={8}
          className={`${MenuStyles.PANEL} origin-(--radix-dropdown-menu-content-transform-origin)`}
        >
          {STATUSES.map((each) => (
            <DropdownMenu.Item
              key={each.status}
              onSelect={() => onChange(each.status)}
              className={`${MenuStyles.ROW} ${each.status === status ? 'text-foreground' : 'text-muted-foreground focus:text-foreground'}`}
            >
              <TaskMark status={each.status} />
              <span className="min-w-0 truncate">{each.label}</span>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
