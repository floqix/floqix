import { useState } from 'react';
import { DemoBar } from '@/pages/task-editing-review/components/DemoBar';
import { DemoWindow } from '@/pages/task-editing-review/components/demo-window/DemoWindow';
import { TaskRow } from '@/pages/task-editing-review/components/TaskRow';
import { TasksSection } from '@/pages/task-editing-review/components/TasksSection';
import { DemoTaskList } from '@/pages/task-editing-review/lib/demoTaskList';
import { NewTaskRow } from './components/NewTaskRow';
import { TaskCard } from './components/TaskCard';

// Option D's demo, in the sidebar itself: the + beside Tasks adds a row at the end of its
// list with a field for the new task's name (NewTaskRow). Enter keeps it and opens the
// task's card beside its row (TaskCard), with the cursor in the description, for the
// rest; clicking away keeps the name alone. A click on a task's row opens its card, or
// closes it if it's open, and what you change there is kept as you type. The chat stays
// as it was all along. The task's row is selected while its card is open.
export function SidebarDemo() {
  const list = DemoTaskList.useDemoTaskList();
  const [adding, setAdding] = useState(false);
  const [cardTaskId, setCardTaskId] = useState<number | null>(null);
  // Whether the card opens with the cursor in the description, as for a task just named.
  const [focusDescription, setFocusDescription] = useState(false);

  function handleNewTask() {
    setCardTaskId(null);
    setAdding(true);
  }

  function handleAdd(name: string) {
    const id = list.add({ name, description: '', projectId: null });
    setAdding(false);
    setFocusDescription(true);
    setCardTaskId(id);
  }

  function handleKeep(name: string) {
    list.add({ name, description: '', projectId: null });
    setAdding(false);
  }

  function handleCancelAdding() {
    setAdding(false);
  }

  function handleOpen(id: number) {
    setFocusDescription(false);
    setCardTaskId(cardTaskId === id ? null : id);
  }

  function handleCardOpenChange(open: boolean) {
    if (!open) setCardTaskId(null);
  }

  function handleDelete(id: number) {
    if (id === cardTaskId) setCardTaskId(null);
    list.delete(id);
  }

  function handleStartOver() {
    setAdding(false);
    setCardTaskId(null);
    list.startOver();
  }

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Click + beside Tasks and type a name, then Enter: the task's card opens beside it for the rest. Click a task to open its card, where everything is kept as you type."
        onStartOver={handleStartOver}
      />
      <DemoWindow
        tasks={
          <TasksSection onNewTask={handleNewTask}>
            {list.tasks().map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                open={task.id === cardTaskId}
                focusDescription={focusDescription}
                onOpenChange={handleCardOpenChange}
                onChange={(changes) => list.change(task.id, changes)}
              >
                <TaskRow
                  name={task.name}
                  selected={task.id === cardTaskId}
                  onOpen={() => handleOpen(task.id)}
                  onDelete={() => handleDelete(task.id)}
                />
              </TaskCard>
            ))}
            {adding && <NewTaskRow onAdd={handleAdd} onKeep={handleKeep} onCancel={handleCancelAdding} />}
          </TasksSection>
        }
      />
    </div>
  );
}
