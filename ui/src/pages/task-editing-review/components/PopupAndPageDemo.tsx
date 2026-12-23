import { useState } from 'react';
import { DemoBar } from '@/pages/task-editing-review/components/DemoBar';
import { DemoWindow } from '@/pages/task-editing-review/components/demo-window/DemoWindow';
import { TaskDialog } from '@/pages/task-editing-review/components/TaskDialog';
import { TaskPage } from '@/pages/task-editing-review/components/TaskPage';
import { TaskRow } from '@/pages/task-editing-review/components/TaskRow';
import { TasksSection } from '@/pages/task-editing-review/components/TasksSection';
import { DemoTaskList } from '@/pages/task-editing-review/lib/demoTaskList';
import type { DemoTask } from '@/pages/task-editing-review/lib/interfaces/DemoTask';

// Option C's demo, a popup to make a task and a page to open it: the + beside Tasks opens
// New task (TaskDialog), as in A, and Create task adds the task under Tasks, leaving the
// chat as it was. A click on a task's row opens it in the chat's place (TaskPage), as in
// B, where what you change is kept as you type. A click on a session's row goes back to
// its chat; deleting the task that's open does too.
export function PopupAndPageDemo() {
  const list = DemoTaskList.useDemoTaskList();
  const [creating, setCreating] = useState(false);
  const [openTaskId, setOpenTaskId] = useState<number | null>(null);
  const openTask = list.task(openTaskId);

  function handleNewTask() {
    setCreating(true);
  }

  function handleCreate(fields: Omit<DemoTask, 'id'>) {
    list.add(fields);
    setCreating(false);
  }

  function handleOpen(id: number) {
    setOpenTaskId(id);
  }

  function handleOpenChat() {
    setOpenTaskId(null);
  }

  function handleDelete(id: number) {
    if (id === openTaskId) setOpenTaskId(null);
    list.delete(id);
  }

  function handleStartOver() {
    setCreating(false);
    setOpenTaskId(null);
    list.startOver();
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click + beside Tasks to make a task in a popup. Click a task to open it in the chat's place, where you change it as you type, or a session to go back to its chat."
        onStartOver={handleStartOver}
      />
      <DemoWindow
        tasks={
          <TasksSection onNewTask={handleNewTask}>
            {list.tasks().map((task) => (
              <TaskRow
                key={task.id}
                name={task.name}
                selected={task.id === openTaskId}
                onOpen={() => handleOpen(task.id)}
                onDelete={() => handleDelete(task.id)}
              />
            ))}
          </TasksSection>
        }
        page={openTask && <TaskPage key={openTask.id} task={openTask} onChange={(changes) => list.change(openTask.id, changes)} />}
        onOpenChat={handleOpenChat}
      />
      <TaskDialog open={creating} onOpenChange={setCreating} onSave={handleCreate} />
    </div>
  );
}
