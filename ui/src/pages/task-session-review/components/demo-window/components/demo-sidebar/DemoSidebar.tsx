import { useState } from 'react';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { SidebarTab } from '@/components/sidebar/components/session-list/components/sidebar-tab/SidebarTab';
import type { DemoTasks } from '@/pages/task-session-review/lib/demoTasks';
import type { DemoSession } from '@/pages/task-session-review/lib/interfaces/DemoSession';
import { SessionState } from '@/pages/task-session-review/lib/sessionState';
import { DemoProjectRow } from './components/DemoProjectRow';
import { DemoTasksRow } from './components/DemoTasksRow';

// A demo's sidebar, made of the app's own headings and session rows: Sessions, with those
// in no project, Projects, with each project's under it, and the Tasks row, which opens
// the Tasks page. The rows work as in the app, so a session renamed, marked unread or
// deleted here changes in the table too. Leaves out what the demo has no use for: the +s,
// a project's ⋮, and the rows at the sidebar's foot.
interface DemoSidebarProps {
  demo: DemoTasks;
}

export function DemoSidebar({ demo }: DemoSidebarProps) {
  const [sessionsOpen, setSessionsOpen] = useState(true);
  const [projectsOpen, setProjectsOpen] = useState(true);
  const inNoProject = demo.sessions().filter((session) => session.projectId === null);
  const inProjects = demo.sessions().filter((session) => session.projectId !== null);

  function handleToggleSessions() {
    setSessionsOpen(!sessionsOpen);
  }

  function handleToggleProjects() {
    setProjectsOpen(!projectsOpen);
  }

  function rows(sessions: DemoSession[]) {
    return sessions.map((session) => (
      <SidebarTab
        key={session.id}
        title={session.title}
        selected={demo.openSession()?.id === session.id}
        working={session.working}
        asking={session.asking}
        failed={session.failed}
        unread={session.unseen}
        lastMessageAt={session.lastMessageAt}
        onSelect={() => demo.openChat(session.id)}
        onRename={(title) => demo.renameSession(session.id, title)}
        onDelete={() => demo.deleteSession(session.id)}
        onMarkUnread={() => demo.markUnread(session.id)}
      />
    ));
  }

  return (
    <nav aria-label="Sidebar" className="flex h-full flex-col overflow-y-auto pb-2 [scrollbar-width:none]">
      <SectionHeading label="Sessions" open={sessionsOpen} unread={inNoProject.filter(SessionState.needsYou).length} onToggle={handleToggleSessions} />
      {sessionsOpen && <div className="flex flex-col gap-0.5 px-2 pt-0.5">{rows(inNoProject)}</div>}
      <SectionHeading label="Projects" open={projectsOpen} unread={inProjects.filter(SessionState.needsYou).length} onToggle={handleToggleProjects} />
      {projectsOpen && (
        <div className="flex flex-col gap-0.5 px-2 pt-0.5">
          {demo.projects().map((project) => {
            const sessions = inProjects.filter((session) => session.projectId === project.id);
            return (
              <DemoProjectRow
                key={project.id}
                name={project.name}
                open={project.open}
                unread={sessions.filter(SessionState.needsYou).length}
                onToggle={() => demo.toggleProject(project.id)}
              >
                {rows(sessions)}
              </DemoProjectRow>
            );
          })}
        </div>
      )}
      <DemoTasksRow selected={!demo.openSession()} onOpen={demo.openTasksPage} />
    </nav>
  );
}
