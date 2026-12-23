import { useState } from 'react';
import { DemoBar } from '@/pages/task-editing-review/components/DemoBar';
import { DemoWindow } from '@/pages/task-editing-review/components/demo-window/DemoWindow';
import { TaskDialog } from '@/pages/task-editing-review/components/TaskDialog';
import { TaskRow } from '@/pages/task-editing-review/components/TaskRow';
import { TasksSection } from '@/pages/task-editing-review/components/TasksSection';
import { DemoTaskList } from '@/pages/task-editing-review/lib/demoTaskList';
import type { DemoTask } from '@/pages/task-editing-review/lib/interfaces/DemoTask';

// Option A's demo, a popup, as New project's: the + beside Tasks opens New task
// (TaskDialog), and a click on a task's row opens Edit task, with its fields filled in,
// over the chat, which stays as it was. The task's row is selected while its popup is
// open.
export function PopupDemo() {
  const list = DemoTaskList.useDemoTaskList();
  const [dialogOpen, setDialogOpen] = useState(false);
  // The task the popup is for, or null for a new one. It stays as the popup closes, so
  // its title doesn't change as it fades out.
  const [editingId, setEditingId] = useState<number | null>(null);
  const editing = list.task(editingId);

  function handleNewTask() {
    setEditingId(null);
    setDialogOpen(true);
  }

  function handleOpen(id: number) {
    setEditingId(id);
    setDialogOpen(true);
  }

  function handleSave(fields: Omit<DemoTask, 'id'>) {
    if (editing) list.change(editing.id, fields);
    else list.add(fields);
    setDialogOpen(false);
  }

  function handleStartOver() {
    setDialogOpen(false);
    setEditingId(null);
    list.startOver();
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click + beside Tasks to make a task in a popup, or click a task to change it in the same popup. Point at a task for its trash."
        onStartOver={handleStartOver}
      />
      <DemoWindow
        tasks={
          <TasksSection onNewTask={handleNewTask}>
            {list.tasks().map((task) => (
              <TaskRow
                key={task.id}
                name={task.name}
                selected={dialogOpen && task.id === editingId}
                onOpen={() => handleOpen(task.id)}
                onDelete={() => list.delete(task.id)}
              />
            ))}
          </TasksSection>
        }
      />
      <TaskDialog open={dialogOpen} task={editing} onOpenChange={setDialogOpen} onSave={handleSave} />
    </div>
  );
}
