import { ColumnArea } from '@/lib/columnArea';
import { DemoBar } from '@/pages/create-task-review/components/DemoBar';
import { DemoTasksPage } from '@/pages/create-task-review/components/demo-tasks-page/DemoTasksPage';
import { DemoWindow } from '@/pages/create-task-review/components/demo-window/DemoWindow';
import { DemoTasks } from '@/pages/create-task-review/lib/demoTasks';
import { TaskBox } from './components/TaskBox';

// A new task written in a box that's always at the page's foot (TaskBox), where a chat has
// its text box, so the page needs no New task button and the table no last line.
export function BoxDemo() {
  const demo = DemoTasks.useDemoTasks();

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Press Create task, then write one of your own: its name, then Shift+Enter for a description. Enter creates it too."
        onStartOver={demo.startOver}
      />
      <DemoWindow demo={demo}>
        <DemoTasksPage demo={demo} />
        <div ref={ColumnArea.ref} className="shrink-0">
          <div className="centre-column px-4 pb-3">
            <TaskBox demo={demo} />
          </div>
        </div>
      </DemoWindow>
    </div>
  );
}
