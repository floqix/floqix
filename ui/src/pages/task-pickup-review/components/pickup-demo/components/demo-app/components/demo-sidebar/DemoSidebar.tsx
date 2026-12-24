import { useState } from 'react';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import type { DemoTasks } from '@/pages/task-pickup-review/lib/demoTasks';
import type { DemoSession } from '@/pages/task-pickup-review/lib/interfaces/DemoSession';
import { DemoProjectRow } from './components/DemoProjectRow';
import { DemoSessionRow } from './components/DemoSessionRow';
import { DemoTasksRow } from './components/DemoTasksRow';

// A demo's sidebar (demo), as the app's: the sessions in no project under Sessions, the
// others in theirs under Projects, and Tasks. A click on a session opens its chat, and one
// on Tasks the Tasks page. It leaves out the buttons that make a session or a project, and
// the rows at the sidebar's foot, as the demos are about tasks.
//
// Its look: 212px wide beside the panel. Under it, where there's no room beside, Sessions
// and Tasks are at the left of the width and Projects at the right, or one under another
// in less than 480px.
interface DemoSidebarProps {
  demo: DemoTasks;
}

export function DemoSidebar({ demo }: DemoSidebarProps) {
  const [sessionsOpen, setSessionsOpen] = useState(true);
  const [projectsOpen, setProjectsOpen] = useState(true);
  const page = demo.page();

  function handleSessionsToggle() {
    setSessionsOpen(!sessionsOpen);
  }

  function handleProjectsToggle() {
    setProjectsOpen(!projectsOpen);
  }

  function sessionRow(session: DemoSession) {
    return <DemoSessionRow key={session.id} demo={demo} session={session} selected={session === demo.openSession()} />;
  }

  return (
    <div className="grid shrink-0 grid-cols-1 content-start pb-2 @min-[480px]:grid-cols-2 @min-[480px]:grid-rows-[auto_1fr] @min-[780px]:w-[212px] @min-[780px]:grid-cols-1 @min-[780px]:grid-rows-none">
      <div className="flex min-w-0 flex-col">
        <SectionHeading label="Sessions" open={sessionsOpen} onToggle={handleSessionsToggle} />
        {sessionsOpen && <div className="flex flex-col gap-0.5 px-2 pt-0.5">{demo.sessionsIn(null).map(sessionRow)}</div>}
      </div>
      <div className="flex min-w-0 flex-col @min-[480px]:row-span-2 @min-[780px]:row-span-1">
        <SectionHeading label="Projects" open={projectsOpen} onToggle={handleProjectsToggle} />
        {projectsOpen && (
          <div className="flex flex-col gap-0.5 px-2 pt-0.5">
            {demo.projects().map((project) => (
              <div key={project.id} className="flex flex-col">
                <DemoProjectRow demo={demo} project={project} />
                {project.open && <div className="ml-3.5 flex flex-col gap-0.5 py-1">{demo.sessionsIn(project.id).map(sessionRow)}</div>}
              </div>
            ))}
          </div>
        )}
      </div>
      <DemoTasksRow selected={page === 'tasks' || page === 'task' || page === 'new-task'} onOpen={demo.showTasks} />
    </div>
  );
}
