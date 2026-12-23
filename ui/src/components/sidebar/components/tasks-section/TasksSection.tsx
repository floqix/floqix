import { Plus } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { SectionFold } from '@/components/sidebar/lib/sectionFold';
import type { Task } from '@/lib/bridge';
import { FeaturesInDevelopment } from '@/services/features-in-development/featuresInDevelopment';
import { TaskRow } from './components/TaskRow';

// The sidebar's Tasks section, under Projects: the tasks (tasks), each written down for
// Claude, under the "Tasks" heading (SectionHeading), which folds them away and brings
// them back, with a + at its end that says "New task" when you point at it and asks for a
// new task through onAddTask, whose page opens in the chat's place (see Sessions). The
// sidebar remembers between runs whether it's folded. When one of its tasks is opened
// while it's folded (openTaskId), such as a new one from the +, it opens again to show
// its row, which isn't remembered (see SectionFold).
//
// Each task is a row (TaskRow), which opens the task's page through onOpenTask(id), and
// whose trash deletes the task, after asking, through onDeleteTask(id). The row of the
// task whose page is open (openTaskId) is selected.
//
// As the user asked, tasks are a feature in development (see FeaturesInDevelopment.TASKS):
// until Tasks is turned on in Settings' In development tab, the sidebar has no Tasks
// section at all, and it comes and goes at once as its switch is flipped.
interface TasksSectionProps {
  tasks: Task[];
  openTaskId: number | null;
  onAddTask: () => void;
  onOpenTask: (id: number) => void;
  onDeleteTask: (id: number) => void;
}

export function TasksSection({ tasks, openTaskId, onAddTask, onOpenTask, onDeleteTask }: TasksSectionProps) {
  const features = FeaturesInDevelopment.useFeaturesInDevelopment();
  const fold = SectionFold.useSectionFold('tasks', tasks, openTaskId);
  const open = fold.isOpen();

  function handleToggle() {
    fold.toggle();
  }

  function handleAdd() {
    onAddTask();
  }

  if (!features.isOn(FeaturesInDevelopment.TASKS.id)) return null;

  return (
    <section aria-label="Tasks" className="flex shrink-0 flex-col">
      <SectionHeading label="Tasks" open={open} onToggle={handleToggle}>
        <IconButton label="New task" tooltip="New task" onClick={handleAdd}>
          <Plus size={14} aria-hidden="true" />
        </IconButton>
      </SectionHeading>
      {open && (
        <div className="flex flex-col gap-0.5 px-2 pt-0.5">
          {tasks.map((task) => (
            <TaskRow
              key={task.id}
              name={task.name}
              selected={task.id === openTaskId}
              onOpen={() => onOpenTask(task.id)}
              onDelete={() => onDeleteTask(task.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
