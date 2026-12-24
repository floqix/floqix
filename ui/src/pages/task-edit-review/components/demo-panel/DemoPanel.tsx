import type { ComponentType } from 'react';
import { TaskPage } from '@/components/task-page/TaskPage';
import { DemoTasks } from '@/pages/task-edit-review/lib/demoTasks';
import type { OptionRowProps } from '@/pages/task-edit-review/lib/OptionRowProps';
import { DescriptionCursor } from '@/pages/task-edit-review/lib/descriptionCursor';
import { PanelCentre } from '@/pages/task-edit-review/lib/panelCentre';
import { SampleTasks } from '@/pages/task-edit-review/lib/sampleTasks';
import { DemoBar } from './components/DemoBar';
import { TasksTable } from './components/TasksTable';

// A demo: the app's panel, with the Tasks page as the app draws it but for its rows, which
// the option draws (Row), and in its place, once you open a task, the app's own page for
// it (TaskPage), the big task screen, with the cursor at the end of the description, ready
// to type. Tasks, at that page's top, goes back to the table as you left it, sorted,
// grouped, searched and scrolled as it was, as it stays there, hidden, meanwhile. Over the
// panel, a line says what to try (hint). endHeading names the narrow column at the end of
// the rows, for screen readers, for an option that has one.
interface DemoPanelProps {
  hint: string;
  Row: ComponentType<OptionRowProps>;
  endHeading?: string;
}

export function DemoPanel({ hint, Row, endHeading }: DemoPanelProps) {
  const demo = DemoTasks.useDemoTasks();
  const openTask = demo.openTask();

  return (
    <div className="flex flex-col gap-3">
      <DemoBar hint={hint} onStartOver={demo.startOver} />
      <div ref={PanelCentre.ref} className="h-[520px] overflow-hidden rounded-[12px] border border-border bg-background">
        <div hidden={openTask !== undefined} className="h-full">
          <TasksTable
            key={demo.run()}
            tasks={demo.tasks()}
            projects={SampleTasks.PROJECTS}
            Row={Row}
            endHeading={endHeading}
            onNewTask={demo.newTask}
            onCreateTask={demo.addNamed}
            onOpenTask={demo.open}
            onChangeTasks={demo.changeTasks}
            onDeleteTasks={demo.deleteTasks}
          />
        </div>
        {openTask && (
          <div key={openTask.id} ref={DescriptionCursor.ref} className="h-full">
            <TaskPage task={openTask} projects={SampleTasks.PROJECTS} onChange={(changes) => demo.changeTasks([openTask.id], changes)} onBack={demo.backToTable} />
          </div>
        )}
      </div>
    </div>
  );
}
