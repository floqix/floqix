import { useState, type ReactNode } from 'react';
import { Minus, Plus, Square, X } from '@mynaui/icons-react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { IconButton } from '@/components/common/IconButton';
import { PerformanceRow } from '@/components/sidebar/components/PerformanceRow';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { SettingsRow } from '@/components/sidebar/components/SettingsRow';
import { SkillsRow } from '@/components/sidebar/components/SkillsRow';
import type { DemoSession } from '@/pages/task-editing-review/lib/interfaces/DemoSession';
import { SampleTasks } from '@/pages/task-editing-review/lib/sampleTasks';
import { DemoChat } from './components/DemoChat';
import { DemoSessionRow } from './components/DemoSessionRow';

// A small copy of the app's window, for a demo to show tasks in place: the title bar as
// the app draws it on Windows, with the window's buttons drawn but doing nothing; the
// sidebar, with the app's own Sessions and Projects headings, a session under Sessions,
// pantry under Projects with its session, and website folded, then the demo's Tasks
// section (tasks), and the Skills, Performance and Settings rows at its foot; and beside
// it the panel, showing what the demo opens in the chat's place (page), or with none, the
// chat of the session whose row is selected.
//
// A click on a session's row opens its chat, and reports through onOpenChat, for the
// demo to close what it had open in the chat's place. The headings, their +s and the
// rows at the foot answer to the pointer as in the app, but do nothing here: only the
// sessions' rows and the Tasks section work. What opens beside a row, such as a task's
// card, stays inside the window as it would inside the app's (data-demo-window).
interface DemoWindowProps {
  tasks: ReactNode;
  page?: ReactNode;
  onOpenChat?: () => void;
}

export function DemoWindow({ tasks, page, onOpenChat }: DemoWindowProps) {
  const [openSessionId, setOpenSessionId] = useState(SampleTasks.FIRST_OPEN_SESSION);
  const openSession = SampleTasks.SESSIONS.find((session) => session.id === openSessionId);

  // What the parts that do nothing here call.
  function ignore() {}

  function handleOpenSession(id: number) {
    setOpenSessionId(id);
    onOpenChat?.();
  }

  function sessionRow(session: DemoSession) {
    return (
      <DemoSessionRow
        key={session.id}
        title={session.title}
        minutesAgo={session.minutesAgo}
        selected={!page && session.id === openSessionId}
        onOpen={() => handleOpenSession(session.id)}
      />
    );
  }

  return (
    <div data-demo-window="" className="relative flex h-[560px] flex-col overflow-hidden rounded-[10px] border border-border bg-sidebar select-none">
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
              {SampleTasks.SESSIONS.filter((session) => session.projectId === null).map(sessionRow)}
            </div>
            <SectionHeading label="Projects" open onToggle={ignore}>
              <IconButton label="New project">
                <Plus size={14} aria-hidden="true" />
              </IconButton>
            </SectionHeading>
            <div className="flex flex-col gap-0.5 px-2 pt-0.5">
              {SampleTasks.PROJECTS.map((project) => {
                const sessions = SampleTasks.SESSIONS.filter((session) => session.projectId === project.id);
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
            {tasks}
          </div>
          <SkillsRow selected={false} onOpen={ignore} />
          <PerformanceRow selected={false} onOpen={ignore} />
          <SettingsRow selected={false} onOpen={ignore} />
        </div>

        <div className="relative mr-2 mb-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-[12px] bg-background">
          {page ?? (openSession && <DemoChat message={openSession.message} reply={openSession.reply} />)}
        </div>
      </div>
    </div>
  );
}
