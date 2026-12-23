import type { ReactNode } from 'react';
import { ChevronLeft, Minus, Plus, Square, X } from '@mynaui/icons-react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { IconButton } from '@/components/common/IconButton';
import { PerformanceRow } from '@/components/sidebar/components/PerformanceRow';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { SettingsRow } from '@/components/sidebar/components/SettingsRow';
import { SkillsRow } from '@/components/sidebar/components/SkillsRow';
import { PageButtons } from '@/components/skills-page/pageButtons';
import { TaskPage } from '@/components/task-page/TaskPage';
import type { DemoTasks } from '@/pages/tasks-dashboard-review/lib/demoTasks';
import type { DemoSession } from '@/pages/tasks-dashboard-review/lib/interfaces/DemoSession';
import { PanelCentre } from '@/pages/tasks-dashboard-review/lib/panelCentre';
import { SampleTasks } from '@/pages/tasks-dashboard-review/lib/sampleTasks';
import { DemoChat } from './components/DemoChat';
import { DemoSessionRow } from './components/DemoSessionRow';
import { TasksRow } from './components/TasksRow';

// A small copy of the app's window, for a demo to show the Tasks page in place: the title
// bar as the app draws it on Windows, with the window's buttons drawn but doing nothing;
// the sidebar, with the app's own Sessions and Projects headings, a session under
// Sessions, pantry under Projects with its session, and website folded, then the Tasks
// line (TasksRow), with no tasks under it; and beside it the panel. The panel shows what
// the demo (demo) has open: a session's chat, the Tasks page (tasksPage), which the
// option draws, or a task's page, the app's own (TaskPage), under a 40px bar with Tasks
// at its left, a quiet button that goes back to the Tasks page.
//
// A click on a session's row opens its chat, and on the Tasks line the Tasks page, which
// keeps the line selected, as does a task opened from it. The headings' +s and the rows
// at the sidebar's foot answer to the pointer as in the app, but do nothing here.
interface DemoWindowProps {
  demo: DemoTasks;
  tasksPage: ReactNode;
}

export function DemoWindow({ demo, tasksPage }: DemoWindowProps) {
  const page = demo.page();
  const openTask = demo.openTask();
  const session = SampleTasks.SESSIONS.find((each) => each.id === demo.sessionId());

  // What the parts that do nothing here call.
  function ignore() {}

  function sessionRow(each: DemoSession) {
    return (
      <DemoSessionRow
        key={each.id}
        title={each.title}
        minutesAgo={each.minutesAgo}
        selected={page === 'chat' && each.id === demo.sessionId()}
        onOpen={() => demo.openChat(each.id)}
      />
    );
  }

  let panel: ReactNode = null;
  if (page === 'tasks') panel = tasksPage;
  else if (page === 'task' && openTask) {
    panel = (
      <>
        <div className="flex h-10 shrink-0 items-center px-2">
          <button type="button" onClick={demo.openTasksPage} className={PageButtons.QUIET_SM}>
            <ChevronLeft size={14} aria-hidden="true" />
            Tasks
          </button>
        </div>
        <div className="min-h-0 flex-1">
          <TaskPage key={openTask.id} task={openTask} projects={SampleTasks.PROJECTS} onChange={(changes) => demo.changeTask(openTask.id, changes)} />
        </div>
      </>
    );
  } else if (session) panel = <DemoChat message={session.message} reply={session.reply} />;

  return (
    <div className="relative flex h-[640px] flex-col overflow-hidden rounded-[10px] border border-border bg-sidebar select-none">
      <div className="flex h-9 shrink-0 items-center justify-end">
        <div aria-hidden="true" className="flex h-full">
          <span className="grid h-full w-[46px] place-items-center text-muted-foreground">
            <Minus size={14} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} />
          </span>
          <span className="grid h-full w-[46px] place-items-center text-muted-foreground">
            <Square size={12} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} />
          </span>
          <span className="grid h-full w-[46px] place-items-center text-muted-foreground">
            <X size={14} />
          </span>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        <div className="flex w-[240px] shrink-0 flex-col">
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-2 [scrollbar-width:none]">
            <SectionHeading label="Sessions" open onToggle={ignore}>
              <IconButton label="New session">
                <Plus size={14} aria-hidden="true" />
              </IconButton>
            </SectionHeading>
            <div className="flex flex-col gap-0.5 px-2 pt-0.5">
              {SampleTasks.SESSIONS.filter((each) => each.projectId === null).map(sessionRow)}
            </div>
            <SectionHeading label="Projects" open onToggle={ignore}>
              <IconButton label="New project">
                <Plus size={14} aria-hidden="true" />
              </IconButton>
            </SectionHeading>
            <div className="flex flex-col gap-0.5 px-2 pt-0.5">
              {SampleTasks.PROJECTS.map((project) => {
                const sessions = SampleTasks.SESSIONS.filter((each) => each.projectId === project.id);
                return (
                  <div key={project.id} className="flex flex-col">
                    <div className="flex h-8 items-center gap-2 rounded-lg pr-1 pl-2.5 text-label font-medium text-muted-foreground">
                      <CollapseChevron open={sessions.length > 0} />
                      <span className="truncate">{project.name}</span>
                    </div>
                    {sessions.length > 0 && <div className="ml-3.5 flex flex-col gap-0.5 py-1">{sessions.map(sessionRow)}</div>}
                  </div>
                );
              })}
            </div>
            <TasksRow selected={page !== 'chat'} onOpen={demo.openTasksPage} />
          </div>
          <SkillsRow selected={false} onOpen={ignore} />
          <PerformanceRow selected={false} onOpen={ignore} />
          <SettingsRow selected={false} onOpen={ignore} />
        </div>

        <div ref={PanelCentre.ref} className="relative mr-2 mb-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-[12px] bg-background">
          {panel}
        </div>
      </div>
    </div>
  );
}
