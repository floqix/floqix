import { NewTaskPage } from '@/components/NewTaskPage';
import { TaskPage } from '@/components/task-page/TaskPage';
import { DemoTasks } from '@/pages/task-pickup-review/lib/demoTasks';
import type { PickupOption } from '@/pages/task-pickup-review/lib/interfaces/PickupOption';
import { PanelCentre } from '@/pages/task-pickup-review/lib/panelCentre';
import { DemoChat } from './components/DemoChat';
import { DemoSidebar } from './components/demo-sidebar/DemoSidebar';
import { DemoTasksPage } from './components/demo-tasks-page/DemoTasksPage';
import { StartableNewTaskPage } from './components/StartableNewTaskPage';
import { StartableTaskPage } from './components/StartableTaskPage';

// A small copy of the app for a demo: the sidebar, with the sessions, the projects and
// Tasks, and the panel beside it, which shows the Tasks page as the option has it (option),
// the page of a task or of a new one, or a session's chat. The pages of tasks are the app's
// own, but in an option with Start, which puts it on them too.
//
// Its look: the app's greys and corners, with the sidebar beside the panel where there's
// 780px for the two, as a wide side panel leaves. In less, the sidebar goes under the
// panel, which then takes the whole width, so the table keeps its columns, and in less than
// 350px it scrolls sideways. It's always as tall as what's on it, rather than scroll up and
// down inside the review.
interface DemoAppProps {
  option: PickupOption;
}

export function DemoApp({ option }: DemoAppProps) {
  const demo = DemoTasks.useDemoTasks();
  const page = demo.page();
  const task = demo.openTask();
  const session = demo.openSession();

  return (
    <div className="@container overflow-x-auto">
      <div className="flex min-w-[350px] flex-col overflow-hidden rounded-[10px] border border-border bg-sidebar select-none @min-[780px]:min-h-[520px] @min-[780px]:flex-row">
        <div
          ref={PanelCentre.ref}
          className="mx-2 mt-2 flex min-h-[440px] min-w-0 flex-col overflow-hidden rounded-[12px] bg-background @min-[780px]:order-last @min-[780px]:mb-2 @min-[780px]:ml-0 @min-[780px]:flex-1"
        >
          {page === 'tasks' && <DemoTasksPage demo={demo} option={option} />}
          {page === 'new-task' &&
            (option.start ? (
              <StartableNewTaskPage demo={demo} />
            ) : (
              <NewTaskPage
                draft={demo.draft()}
                projects={demo.projects()}
                onChange={demo.writeDraft}
                onCreate={demo.createDraft}
                onCancel={demo.discardDraft}
                onBack={demo.showTasks}
              />
            ))}
          {task &&
            (option.start ? (
              <StartableTaskPage key={task.id} demo={demo} task={task} />
            ) : (
              <TaskPage
                key={task.id}
                task={task}
                projects={demo.projects()}
                onChange={(changes) => demo.changeTasks([task.id], changes)}
                onBack={demo.showTasks}
              />
            ))}
          {session && <DemoChat session={session} />}
        </div>
        <DemoSidebar demo={demo} />
      </div>
    </div>
  );
}
