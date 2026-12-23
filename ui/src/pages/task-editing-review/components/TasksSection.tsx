import { useState, type ReactNode } from 'react';
import { Plus } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';

// The Tasks section of a demo's sidebar, under Projects: the app's own heading
// (SectionHeading), "Tasks", now with a chevron, as there's something under it to fold
// away, and a + at its end, as Sessions and Projects have, which says "New task" when you
// point at it and asks for a new task through onNewTask, unfolding the section first if
// it's folded. Under it, its tasks' rows (children).
interface TasksSectionProps {
  onNewTask: () => void;
  children: ReactNode;
}

export function TasksSection({ onNewTask, children }: TasksSectionProps) {
  const [open, setOpen] = useState(true);

  function handleToggle() {
    setOpen(!open);
  }

  function handleNewTask() {
    setOpen(true);
    onNewTask();
  }

  return (
    <section aria-label="Tasks" className="flex shrink-0 flex-col">
      <SectionHeading label="Tasks" open={open} onToggle={handleToggle}>
        <IconButton label="New task" tooltip="New task" onClick={handleNewTask}>
          <Plus size={14} aria-hidden="true" />
        </IconButton>
      </SectionHeading>
      {open && <div className="flex flex-col gap-0.5 px-2 pt-0.5">{children}</div>}
    </section>
  );
}
