import type { ReactNode } from 'react';
import { Check, Minus, Plus, Square, X } from '@mynaui/icons-react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { IconButton } from '@/components/common/IconButton';
import { PerformanceRow } from '@/components/sidebar/components/PerformanceRow';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { SettingsRow } from '@/components/sidebar/components/SettingsRow';
import { SkillsRow } from '@/components/sidebar/components/SkillsRow';
import { TaskPage } from '@/components/task-page/TaskPage';
import type { DemoTasks } from '@/pages/create-task-review/lib/demoTasks';
import type { DemoSession } from '@/pages/create-task-review/lib/DemoSession';
import { PanelCentre } from '@/pages/create-task-review/lib/panelCentre';
import { SampleTasks } from '@/pages/create-task-review/lib/sampleTasks';
import { DemoChat } from './components/DemoChat';
import { DemoSessionRow } from './components/DemoSessionRow';
import { DemoTasksRow } from './components/DemoTasksRow';

// A small copy of the app's window, for a demo to show making a task in place: the title
// bar as the app draws it on Windows, with the window's buttons drawn but doing nothing;
// the sidebar, with the app's own headings, a session under Sessions, pantry under
// Projects with its session, website folded, and Tasks; and beside it the panel. The
// panel shows what the demo (demo) has open: the Tasks page, as the option has it
// (children), the page of a task you've made, the app's own (TaskPage), or a session's
// chat, to leave a half-written task for and come back from.
//
// As in every option, a task's page says Saved at its top right, in 12px grey after a
// green tick, once it has kept a change, as nothing else on it does.
//
// The headings' +s and the rows at the sidebar's foot answer to the pointer as in the app,
// but do nothing here. A dialog (dialog) is drawn over the whole small window, which can't
// be used until it closes, as the app's can't.
interface DemoWindowProps {
  demo: DemoTasks;
  dialog?: ReactNode;
  children: ReactNode;
}

export function DemoWindow({ demo, dialog, children }: DemoWindowProps) {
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

      <div inert={Boolean(dialog)} className="flex min-h-0 flex-1">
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
            <DemoTasksRow selected={page !== 'chat'} onOpen={demo.openTasksPage} />
          </div>
          <SkillsRow selected={false} onOpen={ignore} />
          <PerformanceRow selected={false} onOpen={ignore} />
          <SettingsRow selected={false} onOpen={ignore} />
        </div>

        <div ref={PanelCentre.ref} className="relative mr-2 mb-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-[12px] bg-background">
          {page === 'tasks' && children}
          {page === 'chat' && session && <DemoChat message={session.message} reply={session.reply} />}
          {openTask && (
            <TaskPage
              key={openTask.id}
              task={openTask}
              projects={SampleTasks.PROJECTS}
              onChange={(changes) => demo.changeTasks([openTask.id], changes)}
              onBack={demo.openTasksPage}
            />
          )}
          {openTask && demo.isSaved() && (
            <p role="status" className="absolute top-0 right-4 flex h-10 items-center gap-1.5 text-small text-muted-foreground">
              <Check size={14} aria-hidden="true" className="shrink-0 text-success" />
              Saved
            </p>
          )}
        </div>
      </div>
      {dialog}
    </div>
  );
}
