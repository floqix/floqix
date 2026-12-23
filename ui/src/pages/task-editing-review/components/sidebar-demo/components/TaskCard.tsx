import { useId, useRef, useState, type ChangeEvent, type ReactNode } from 'react';
import { X } from '@mynaui/icons-react';
import { Popover } from 'radix-ui';
import { IconButton } from '@/components/common/IconButton';
import { ProjectSelect } from '@/pages/task-editing-review/components/ProjectSelect';
import type { DemoTask } from '@/pages/task-editing-review/lib/interfaces/DemoTask';

// The longest name a task takes, in characters, as long as a session's.
const MAX_NAME = 100;

// A task's card, which opens beside its row (children) while open is set, as Apple
// Reminders opens a reminder's details beside it: the task's name, its project
// (ProjectSelect) and, under a line, its description, which grows as you write. Each
// change goes to onChange as you type, with nothing to save. The ✕ in its top right
// corner, Escape or a click anywhere else close it through onOpenChange(false); a click on
// its own row is left to the row, which opens and closes it. It opens with the cursor in
// the name, or with focusDescription in the description, as for a task just named in
// the sidebar.
//
// Its look: a white card 320px wide, 16px to the right of its row's end, so it sits over
// the chat just past the sidebar, its top lined up with the row's, moved up as far as it
// takes to stay 12px inside the demo's window (data-demo-window, see DemoWindow), as it
// would stay inside the app's. It has 10px corners, a card's hairline for an edge, as a
// menu over the chat has (see MenuStyles.PANEL_EDGED), and a soft shadow, 16px of
// padding and 12px between its parts. The name is in 14px semibold, as a popup's title;
// Project in 13px grey 12px before its 28px button; the description in the 14px body
// text, six lines tall at least and fourteen at most, scrolling with a thin scrollbar
// past that. The placeholders are light grey. It fades in and grows from 95% over 120ms,
// as a popup does, and fades out over 70ms; under reduced motion it doesn't animate.
interface TaskCardProps {
  task: DemoTask;
  open: boolean;
  focusDescription: boolean;
  onOpenChange: (open: boolean) => void;
  onChange: (changes: Partial<Omit<DemoTask, 'id'>>) => void;
  children: ReactNode;
}

export function TaskCard({ task, open, focusDescription, onOpenChange, onChange, children }: TaskCardProps) {
  // The row the card opens beside, kept as state so that the card knows the demo's window
  // it must stay inside once the row is on the page.
  const [row, setRow] = useState<HTMLDivElement | null>(null);
  const demoWindow = row?.closest('[data-demo-window]') ?? null;
  const nameRef = useRef<HTMLInputElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);
  const projectFieldId = useId();

  function handleOpenAutoFocus(event: Event) {
    event.preventDefault();
    const field = focusDescription ? descriptionRef.current : nameRef.current;
    field?.focus();
  }

  // A press on the card's own row, or focus going to it, is left to the row's click,
  // which opens and closes the card, rather than closing it first.
  function handleInteractOutside(event: Event) {
    const target = event.target;
    if (target instanceof Node && row?.contains(target)) event.preventDefault();
  }

  function handleNameChange(event: ChangeEvent<HTMLInputElement>) {
    onChange({ name: event.target.value });
  }

  function handleProjectChange(projectId: number | null) {
    onChange({ projectId });
  }

  function handleDescriptionChange(event: ChangeEvent<HTMLTextAreaElement>) {
    onChange({ description: event.target.value });
  }

  return (
    <Popover.Root open={open} onOpenChange={onOpenChange}>
      <Popover.Anchor asChild>
        <div ref={setRow}>{children}</div>
      </Popover.Anchor>
      <Popover.Portal>
        <Popover.Content
          side="right"
          align="start"
          sideOffset={16}
          alignOffset={-10}
          collisionPadding={12}
          collisionBoundary={demoWindow}
          onOpenAutoFocus={handleOpenAutoFocus}
          onInteractOutside={handleInteractOutside}
          aria-label={task.name.trim() || 'New task'}
          className="relative z-50 flex w-[320px] origin-(--radix-popover-content-transform-origin) flex-col gap-3 rounded-[10px] border border-border bg-popover p-4 text-foreground shadow-popover outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 data-[state=open]:duration-120 data-[state=open]:ease-[cubic-bezier(0.23,1,0.32,1)] data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=closed]:duration-70 data-[state=closed]:ease-[cubic-bezier(0.4,0,1,1)] motion-reduce:animate-none"
        >
          <input
            ref={nameRef}
            aria-label="Name"
            value={task.name}
            onChange={handleNameChange}
            maxLength={MAX_NAME}
            autoComplete="off"
            placeholder="Task name"
            className="min-w-0 appearance-none border-0 bg-transparent p-0 pr-7 text-body font-semibold text-foreground outline-none selection:bg-selection selection:text-foreground placeholder:text-passive"
          />
          <div className="flex items-center gap-3">
            <label htmlFor={projectFieldId} className="text-control text-muted-foreground">
              Project
            </label>
            <ProjectSelect id={projectFieldId} projectId={task.projectId} size="page" onChange={handleProjectChange} />
          </div>
          <div className="h-px bg-divider" />
          <textarea
            ref={descriptionRef}
            aria-label="Description"
            value={task.description}
            onChange={handleDescriptionChange}
            placeholder="Add a description: what Claude should do, and how you'll know it's done."
            className="max-h-[14lh] min-h-[6lh] w-full resize-none appearance-none border-0 bg-transparent p-0 text-body text-foreground outline-none field-sizing-content [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] placeholder:text-passive"
          />
          <span className="absolute top-3 right-3 flex">
            <Popover.Close asChild>
              <IconButton label="Close">
                <X size={14} aria-hidden="true" />
              </IconButton>
            </Popover.Close>
          </span>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
