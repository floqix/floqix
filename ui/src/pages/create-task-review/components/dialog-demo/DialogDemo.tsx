import { DemoBar } from '@/pages/create-task-review/components/DemoBar';
import { DemoTasksPage } from '@/pages/create-task-review/components/demo-tasks-page/DemoTasksPage';
import { DemoWindow } from '@/pages/create-task-review/components/demo-window/DemoWindow';
import { NewTaskLine } from '@/pages/create-task-review/components/NewTaskLine';
import { DemoTasks } from '@/pages/create-task-review/lib/demoTasks';
import { NewTaskDialog } from './components/NewTaskDialog';

// A new task written in a dialog over the Tasks page (NewTaskDialog).
export function DialogDemo() {
  const demo = DemoTasks.useDemoTasks();

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Press Create task, then New task to write one of your own. Close it halfway with its ✕, and it's there when you press New task again."
        onStartOver={demo.startOver}
      />
      <DemoWindow demo={demo} dialog={demo.isWriting() && <NewTaskDialog demo={demo} />}>
        <DemoTasksPage demo={demo} onNewTask={demo.startWriting}>
          <NewTaskLine demo={demo} />
        </DemoTasksPage>
      </DemoWindow>
    </div>
  );
}
