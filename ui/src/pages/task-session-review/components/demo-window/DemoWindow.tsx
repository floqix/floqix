import { Activity } from 'react';
import { NewTaskPage } from '@/components/NewTaskPage';
import { TaskPage } from '@/components/task-page/TaskPage';
import { DemoTasks } from '@/pages/task-session-review/lib/demoTasks';
import type { SessionColumn } from '@/pages/task-session-review/lib/interfaces/SessionColumn';
import { PanelCentre } from '@/pages/task-session-review/lib/panelCentre';
import { DemoBar } from './components/DemoBar';
import { DemoChat } from './components/demo-chat/DemoChat';
import { DemoSidebar } from './components/demo-sidebar/DemoSidebar';
import { TasksTable } from './components/tasks-table/TasksTable';

// A demo: a copy of the app's window, on the Tasks page, whose table has the option's
// column for the session that picked each task up (column). A click on a session there
// opens its chat in the page's place, as in the app, and Tasks goes back to the table as
// you left it, sorted, grouped, searched and scrolled, as it stays there, hidden,
// meanwhile. A task's name opens the app's own page for it, and New task the app's own
// page to write one on. Over the window, a line says what to try (hint).
//
// The sidebar shows only where there's room for it beside a table at the app's full
// width, 720px. Where there isn't, the table has the window to itself, and a session's
// chat has Tasks in a bar at its top, as a task's page does.
interface DemoWindowProps {
  hint: string;
  column: SessionColumn;
}

export function DemoWindow({ hint, column }: DemoWindowProps) {
  const demo = DemoTasks.useDemoTasks();
  const openTask = demo.openTask();
  const openSession = demo.openSession();

  return (
    <div className="@container/demo flex flex-col gap-3">
      <DemoBar hint={hint} onStartOver={demo.startOver} />
      <div className="flex h-[640px] overflow-hidden rounded-[12px] border border-border bg-sidebar select-none">
        <div className="hidden w-56 shrink-0 @min-[62rem]/demo:block">
          <DemoSidebar demo={demo} />
        </div>
        <div className="min-w-0 flex-1 overflow-hidden bg-background @min-[62rem]/demo:my-2 @min-[62rem]/demo:mr-2 @min-[62rem]/demo:rounded-[12px]">
          <Activity mode={demo.page() === 'tasks' ? 'visible' : 'hidden'}>
            <TasksTable key={demo.run()} demo={demo} column={column} />
          </Activity>
          {openSession && (
            <DemoChat
              key={openSession.id}
              session={openSession}
              onAllow={() => demo.allow(openSession.id)}
              onDeny={() => demo.deny(openSession.id)}
              onBack={demo.openTasksPage}
            />
          )}
          {openTask && (
            <div key={openTask.id} ref={PanelCentre.ref} className="h-full">
              <TaskPage task={openTask} projects={demo.projects()} onChange={(changes) => demo.changeTasks([openTask.id], changes)} onBack={demo.openTasksPage} />
            </div>
          )}
          {demo.page() === 'new-task' && (
            <div ref={PanelCentre.ref} className="h-full">
              <NewTaskPage
                draft={demo.draft()}
                projects={demo.projects()}
                onChange={demo.changeDraft}
                onCreate={demo.createDraft}
                onCancel={demo.discardDraft}
                onBack={demo.openTasksPage}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
