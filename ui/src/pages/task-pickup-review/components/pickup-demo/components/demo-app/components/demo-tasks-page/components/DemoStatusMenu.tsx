import type { ReactNode } from 'react';
import { DropdownMenu } from 'radix-ui';
import { MenuStyles } from '@/components/common/menuStyles';
import { StatusIcon } from '@/components/tasks-page/components/StatusIcon';
import type { Task } from '@/lib/bridge';
import { TaskFields } from '@/lib/taskFields';

// What picking To do does, as its row says, for a task Claude hasn't worked on, one it has,
// and several tasks at once (claude).
const TO_DO_NOTES = {
  starts: 'Claude starts on it in a new session',
  resumes: 'Claude picks it up again in its session',
  startsEach: 'Claude starts on each in its own session',
};

// How the button that opens the menu looks (look): a cell of the table, or a button of the
// bar for the rows selected, as the app's own (see FieldMenu); or the narrow end of a task's
// Start button.
const LOOKS = {
  cell: 'flex h-7 max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-small text-foreground outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover data-[state=open]:bg-interactive-active',
  startEnd:
    'flex h-6 w-5 shrink-0 cursor-pointer items-center justify-center rounded-r-md text-muted-foreground outline-none hover:bg-interactive-active hover:text-foreground focus-visible:bg-interactive-active data-[state=open]:bg-interactive-active data-[state=open]:text-foreground',
};

// The colours of a status in the menu, as the app's menu has them: grey, near-black under
// the pointer, and near-black on a 7% fill while it's the one picked.
const PICK_COLOURS = `${MenuStyles.ROW_GREY} data-[state=checked]:bg-interactive-active data-[state=checked]:text-foreground data-[state=checked]:[&_svg]:text-foreground`;

// A task's status, picked from the app's menu of them (see StatusMenu), in which To do now
// says what it does, in a second line under its name: status is the one picked, or undefined
// for none, as for several tasks at once, and children the button that opens it. label names
// that button for screen readers.
//
// Its look: the app's menu, with the line in 11px grey, as the permission modes have theirs.
interface DemoStatusMenuProps {
  label: string;
  status: Task['status'] | undefined;
  claude: keyof typeof TO_DO_NOTES;
  look: keyof typeof LOOKS;
  onChange: (status: Task['status']) => void;
  children: ReactNode;
}

export function DemoStatusMenu({ label, status, claude, look, onChange, children }: DemoStatusMenuProps) {
  function handleValueChange(picked: string) {
    const option = TaskFields.STATUSES.find((each) => each.value === picked);
    if (option) onChange(option.value);
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button type="button" aria-label={label} className={LOOKS[look]}>
          {children}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={4}
          collisionPadding={16}
          className="z-50 flex w-max max-w-80 min-w-44 origin-(--radix-dropdown-menu-content-transform-origin) flex-col gap-px overflow-hidden rounded-lg border border-border-overlay bg-popover p-1 text-foreground shadow-popover outline-none data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)]"
        >
          <DropdownMenu.RadioGroup value={status ?? ''} onValueChange={handleValueChange} className="flex flex-col gap-px">
            {TaskFields.STATUSES.map((option) =>
              option.value === 'todo' ? (
                <DropdownMenu.RadioItem
                  key={option.value}
                  value={option.value}
                  className={`relative flex cursor-default items-start gap-2.5 rounded-md px-2 py-1.5 text-control outline-none select-none focus:bg-interactive-hover ${PICK_COLOURS}`}
                >
                  <span className="flex h-5 items-center">
                    <StatusIcon status={option.value} />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    {option.label}
                    <span className="text-caption-snug text-muted-foreground">{TO_DO_NOTES[claude]}</span>
                  </span>
                </DropdownMenu.RadioItem>
              ) : (
                <DropdownMenu.RadioItem key={option.value} value={option.value} className={`${MenuStyles.ROW} ${PICK_COLOURS}`}>
                  <StatusIcon status={option.value} />
                  <span className="min-w-0 flex-1 truncate">{option.label}</span>
                </DropdownMenu.RadioItem>
              ),
            )}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
