import { useState } from 'react';
import { DemoBar } from '@/pages/task-editing-review/components/DemoBar';
import { DemoWindow } from '@/pages/task-editing-review/components/demo-window/DemoWindow';
import { TaskPage } from '@/pages/task-editing-review/components/TaskPage';
import { TaskRow } from '@/pages/task-editing-review/components/TaskRow';
import { TasksSection } from '@/pages/task-editing-review/components/TasksSection';
import { DemoTaskList } from '@/pages/task-editing-review/lib/demoTaskList';

// Option B's demo, a page in the chat's place: the + beside Tasks makes a task at once,
// with no name yet, and opens it in the chat's place (TaskPage), with the cursor in its
// name, and a click on a task's row opens it there too. What you change there is kept as
// you type. A task left with neither a name nor a description goes when you open
// something else, as Apple Notes drops a note left empty. A click on a session's row
// goes back to its chat; deleting the task that's open does too.
export function PageDemo() {
  const list = DemoTaskList.useDemoTaskList();
  const [openTaskId, setOpenTaskId] = useState<number | null>(null);
  // The task the + has just made, whose page opens with the cursor in its name.
  const [newTaskId, setNewTaskId] = useState<number | null>(null);
  const openTask = list.task(openTaskId);

  // Leaves the task open in the chat's place, deleting it if it was left blank.
  function leaveOpenTask() {
    list.deleteIfBlank(openTaskId);
  }

  function handleNewTask() {
    leaveOpenTask();
    const id = list.add({ name: '', description: '', projectId: null });
    setNewTaskId(id);
    setOpenTaskId(id);
  }

  function handleOpen(id: number) {
    if (id === openTaskId) return;
    leaveOpenTask();
    setNewTaskId(null);
    setOpenTaskId(id);
  }

  function handleOpenChat() {
    leaveOpenTask();
    setOpenTaskId(null);
  }

  function handleDelete(id: number) {
    if (id === openTaskId) setOpenTaskId(null);
    list.delete(id);
  }

  function handleStartOver() {
    setOpenTaskId(null);
    setNewTaskId(null);
    list.startOver();
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click + beside Tasks: a new task opens in the chat's place, with the cursor in its name, and everything is kept as you type. Click a task to open it, or a session to go back to its chat."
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
        page={
          openTask && (
            <TaskPage
              key={openTask.id}
              task={openTask}
              focusName={openTask.id === newTaskId}
              onChange={(changes) => list.change(openTask.id, changes)}
            />
          )
        }
        onOpenChat={handleOpenChat}
      />
    </div>
  );
}
