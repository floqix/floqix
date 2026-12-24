import { DemoBar } from '@/pages/create-task-review/components/DemoBar';
import { DemoTasksPage } from '@/pages/create-task-review/components/demo-tasks-page/DemoTasksPage';
import { DemoWindow } from '@/pages/create-task-review/components/demo-window/DemoWindow';
import { NewTaskLine } from '@/pages/create-task-review/components/NewTaskLine';
import { DemoTasks } from '@/pages/create-task-review/lib/demoTasks';
import { NewTaskPage } from './components/NewTaskPage';

// A new task written on the page New task opens today, which now ends in Cancel and Create
// task (NewTaskPage).
export function PageDemo() {
  const demo = DemoTasks.useDemoTasks();

  return (
    <div className="flex flex-col gap-3">
      <DemoBar
        hint="Press Create task, then New task to write one of your own. Leave one halfway, and it's there when you press New task again."
        onStartOver={demo.startOver}
      />
      <DemoWindow demo={demo}>
        {demo.isWriting() ? (
          <NewTaskPage demo={demo} />
        ) : (
          <DemoTasksPage demo={demo} onNewTask={demo.startWriting}>
            <NewTaskLine demo={demo} />
          </DemoTasksPage>
        )}
      </DemoWindow>
    </div>
  );
}
