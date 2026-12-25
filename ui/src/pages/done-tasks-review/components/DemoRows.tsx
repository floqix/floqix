import { ReorderList } from '@/components/common/reorder-list/ReorderList';
import { TaskRow } from '@/components/tasks-page/components/task-row/TaskRow';
import type { Task } from '@/lib/bridge';
import { DemoTasks } from '../lib/demoTasks';

// Rows of a demo's table (tasks), as the Tasks page draws and drags them, with those
// selected (selected). Opening a task or its session does nothing in a demo.
interface DemoRowsProps {
  demo: DemoTasks;
  tasks: Task[];
  selected: number[];
  sorted: boolean;
  onSelect: (id: number, on: boolean) => void;
  onSelectOnly: (id: number) => void;
  onSelectRange: (id: number) => void;
}

export function DemoRows({ demo, tasks, selected, sorted, onSelect, onSelectOnly, onSelectRange }: DemoRowsProps) {
  function nameOf(id: number) {
    return tasks.find((task) => task.id === id)?.name ?? 'Task';
  }

  function handleReorder(_ids: number[], id: number, overId: number) {
    demo.move(id, overId);
  }

  function handleOpen() {}

  return (
    <ReorderList ids={tasks.map((task) => task.id)} nameOf={nameOf} disabled={sorted} onReorder={handleReorder}>
      <tbody>
        {tasks.map((task) => (
          <TaskRow
            key={task.id}
            task={task}
            projects={DemoTasks.PROJECTS}
            session={DemoTasks.sessionOf(task)}
            positionInLine={undefined}
            selected={selected.includes(task.id)}
            onSelect={onSelect}
            onSelectOnly={onSelectOnly}
            onSelectRange={onSelectRange}
            onOpen={handleOpen}
            onOpenSession={handleOpen}
            onChange={demo.change}
            onDelete={demo.delete}
          />
        ))}
      </tbody>
    </ReorderList>
  );
}
