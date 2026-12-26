import { ChevronDown } from '@mynaui/icons-react';
import { Popover } from 'radix-ui';
import { AvailableWords } from '../../../lib/availableWords';
import type { DemoTask } from '../../../lib/demoTask';
import { Attention } from '../../Attention';
import { AvailableList } from './AvailableList';

// The line beside a task's project that says what it adds, with a server that needs a look,
// if there's one, and the list of it all that a click on it opens under it (AvailableList).
// Naming a skill from the list puts the cursor in the description, which closes it, as does
// Escape or a click anywhere else.
//
// Its look: a quiet button at least 28px tall, in 12px grey that darkens, with a 4% fill, as
// you point at it, and 7% while it's open, ending in the project picker's chevron. The panel
// is the project picker's menu, 460px wide where there's room, and scrolls past 420px.
interface AvailablePopoverProps {
  task: DemoTask;
}

export function AvailablePopover({ task }: AvailablePopoverProps) {
  const attention = AvailableWords.attention(task.own());

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          type="button"
          className="flex min-h-7 max-w-full cursor-pointer flex-wrap items-center gap-x-2 gap-y-0.5 rounded-md px-2 py-1 text-left text-small text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover focus-visible:text-foreground data-[state=open]:bg-interactive-active data-[state=open]:text-foreground"
        >
          <span>{AvailableWords.summary(task)}</span>
          <span className="flex items-center gap-2">
            {attention && <Attention state={attention.state} words={attention.words} />}
            <ChevronDown size={14} aria-hidden="true" className="shrink-0 opacity-50" />
          </span>
        </button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          collisionPadding={16}
          aria-label={`What Claude has ${task.whereLabel()}`}
          className="z-50 flex max-h-[min(420px,var(--radix-popover-content-available-height))] w-[min(460px,var(--radix-popover-content-available-width))] origin-(--radix-popover-content-transform-origin) flex-col gap-2 overflow-y-auto rounded-lg border border-border-overlay bg-popover p-1 text-foreground shadow-popover outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-98 data-[state=closed]:duration-100 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-98 data-[state=open]:duration-150 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)]"
        >
          <AvailableList task={task} />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
