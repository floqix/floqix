import { Plus } from '@mynaui/icons-react';
import { DemoBar } from '@/pages/create-task-review/components/DemoBar';
import { DemoTasksPage } from '@/pages/create-task-review/components/demo-tasks-page/DemoTasksPage';
import { DemoWindow } from '@/pages/create-task-review/components/demo-window/DemoWindow';
import { DemoTasks } from '@/pages/create-task-review/lib/demoTasks';
import { NewTaskForm } from './components/NewTaskForm';

// A new task written in the table itself, in a small form at its end, where the task's row
// will be (NewTaskForm). New task at the page's top and at the table's end both open it.
export function TableDemo() {
  const demo = DemoTasks.useDemoTasks();

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Press Create task, and the form stays for the next one. Cancel or Escape closes it, and New task, at the top or at the table's end, opens it."
        onStartOver={demo.startOver}
      />
      <DemoWindow demo={demo}>
        <DemoTasksPage demo={demo} onNewTask={demo.startWriting}>
          {demo.isWriting() ? (
            <NewTaskForm demo={demo} />
          ) : (
            <button
              type="button"
              onClick={demo.startWriting}
              className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-md px-2.5 text-small text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover"
            >
              <Plus size={14} aria-hidden="true" />
              New task
            </button>
          )}
        </DemoTasksPage>
      </DemoWindow>
    </div>
  );
}
