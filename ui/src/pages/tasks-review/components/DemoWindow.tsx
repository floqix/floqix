import type { ReactNode } from 'react';
import { Minus, Plus, Square, X } from '@mynaui/icons-react';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { IconButton } from '@/components/common/IconButton';
import { PerformanceRow } from '@/components/sidebar/components/PerformanceRow';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { SettingsRow } from '@/components/sidebar/components/SettingsRow';
import { SkillsRow } from '@/components/sidebar/components/SkillsRow';
import { SampleTasks } from '@/pages/tasks-review/lib/sampleTasks';

// A small copy of the app's window, for a demo to show tasks in place: the title bar as
// the app draws it on Windows, with the window's buttons drawn but doing nothing; the
// sidebar, with the app's own Sessions and Projects headings, the sessions in no project
// (sessions) under Sessions, and pantry under Projects, with its sessions
// (projectSessions), then the demo's Tasks section (tasks), and the Skills, Performance
// and Settings rows at its foot; and beside it the panel, with what the demo opens there
// (panel). The headings, their +s and the rows at the foot answer to the pointer as in
// the app, but do nothing here: only the Tasks section works.
interface DemoWindowProps {
  sessions: ReactNode;
  projectSessions: ReactNode;
  tasks: ReactNode;
  panel: ReactNode;
}

export function DemoWindow({ sessions, projectSessions, tasks, panel }: DemoWindowProps) {
  // What the parts that do nothing here call.
  function ignore() {}

  return (
    <div className="relative flex h-[600px] flex-col overflow-hidden rounded-[10px] border border-border bg-sidebar select-none">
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
            <div className="flex flex-col gap-0.5 px-2 pt-0.5">{sessions}</div>
            <SectionHeading label="Projects" open onToggle={ignore}>
              <IconButton label="New project">
                <Plus size={14} aria-hidden="true" />
              </IconButton>
            </SectionHeading>
            <div className="flex flex-col gap-0.5 px-2 pt-0.5">
              <div className="flex h-8 items-center gap-2 rounded-lg pr-1 pl-2.5 text-label font-medium text-muted-foreground">
                <CollapseChevron open />
                <span className="truncate">{SampleTasks.PROJECT}</span>
              </div>
              <div className="ml-3.5 flex flex-col gap-0.5 py-1">{projectSessions}</div>
            </div>
            {tasks}
          </div>
          <SkillsRow selected={false} onOpen={ignore} />
          <PerformanceRow selected={false} onOpen={ignore} />
          <SettingsRow selected={false} onOpen={ignore} />
        </div>

        <div className="relative mr-2 mb-2 flex min-w-0 flex-1 flex-col overflow-hidden rounded-[12px] bg-background">{panel}</div>
      </div>
    </div>
  );
}
