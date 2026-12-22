import { useState, type ReactNode } from 'react';
import { Plus } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';

// The Tasks section of a demo's sidebar, under Projects: the app's own heading
// (SectionHeading), "Tasks", whose chevron folds its rows (children) away and brings them
// back, with a + at its end, which says "New task" when you point at it and opens the New
// task popup (onNewTask). While answers you haven't opened wait in its tasks (unread, how
// many), the heading is semibold and says how many, as Sessions and Projects do.
interface TasksSectionProps {
  unread?: number;
  onNewTask: () => void;
  children: ReactNode;
}

export function TasksSection({ unread = 0, onNewTask, children }: TasksSectionProps) {
  const [open, setOpen] = useState(true);

  function handleToggle() {
    setOpen(!open);
  }

  function handleNewTask() {
    onNewTask();
  }

  return (
    <section aria-label="Tasks" className="flex shrink-0 flex-col">
      <SectionHeading label="Tasks" open={open} unread={unread} onToggle={handleToggle}>
        <IconButton label="New task" tooltip="New task" onClick={handleNewTask}>
          <Plus size={14} aria-hidden="true" />
        </IconButton>
      </SectionHeading>
      {open && <div className="flex flex-col gap-0.5 px-2 pt-0.5">{children}</div>}
    </section>
  );
}
