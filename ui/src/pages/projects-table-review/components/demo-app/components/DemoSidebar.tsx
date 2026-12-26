import { useState } from 'react';
import { Plus } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { ProjectItem } from '@/components/sidebar/components/projects-section/components/project-item/ProjectItem';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { SessionList } from '@/components/sidebar/components/session-list/SessionList';
import type { Tab } from '@/lib/bridge';
import type { DemoSessions } from '../../../lib/demoSessions';
import { PageRow } from './PageRow';

// A demo's sidebar, of the app's own headings and rows, so it does all they do: the sessions in
// no project, the projects with their sessions under them, and the rows that open pages, where
// All projects, over Tasks, opens the Projects page. In a narrow demo it's hidden, so that the page
// has room for every column.
interface DemoSidebarProps {
  demo: DemoSessions;
}

export function DemoSidebar({ demo }: DemoSidebarProps) {
  const [sessionsOpen, setSessionsOpen] = useState(true);
  const [projectsOpen, setProjectsOpen] = useState(true);
  const openSession = demo.openSession();
  const unread = needingYou(demo.sessions().filter((tab) => tab.projectId !== null));
  const listProps = {
    selectedId: openSession?.id ?? null,
    positionInLineOf: demo.positionInLineOf,
    onSelectTab: demo.selectTab,
    onRenameTab: demo.renameTab,
    onDeleteTab: demo.deleteTab,
    onTabReadChange: demo.setRead,
    onReorderTabs: demo.reorderTabs,
  };

  // How many of the sessions are unread, or wait on you.
  function needingYou(tabs: Tab[]) {
    return tabs.filter((tab) => tab.unseen || tab.asking).length;
  }

  function handleToggleSessions() {
    setSessionsOpen(!sessionsOpen);
  }

  function handleToggleProjects() {
    setProjectsOpen(!projectsOpen);
  }

  function handleOpenPage() {
    demo.openPage();
  }

  function handleNewSession() {
    demo.addTab(null);
  }

  function handleNewProject() {
    demo.say('Opens New project, as now.');
  }

  function handleOpenOther(page: string) {
    demo.say(`Opens the ${page} page, as now.`);
  }

  return (
    <nav aria-label="Sidebar" className="flex w-52 shrink-0 flex-col pb-2 @max-[950px]:hidden">
      <div className="flex min-h-0 flex-col overflow-y-auto [scrollbar-width:none]">
        <SectionHeading label="Sessions" open={sessionsOpen} unread={needingYou(demo.sessionsOf(null))} onToggle={handleToggleSessions}>
          <IconButton label="New session" tooltip="New session" onClick={handleNewSession}>
            <Plus size={14} aria-hidden="true" />
          </IconButton>
        </SectionHeading>
        {sessionsOpen && (
          <div className="px-2 pt-0.5">
            <SessionList tabs={demo.sessionsOf(null)} {...listProps} />
          </div>
        )}
        <SectionHeading label="Projects" open={projectsOpen} unread={unread} onToggle={handleToggleProjects}>
          <IconButton label="New project" tooltip="New project" onClick={handleNewProject}>
            <Plus size={14} aria-hidden="true" />
          </IconButton>
        </SectionHeading>
        {projectsOpen && (
          <div className="flex flex-col gap-0.5 px-2 pt-0.5">
            {demo.projects().map((project) => {
              const sessions = demo.sessionsOf(project.id);
              return (
                <ProjectItem
                  key={project.id}
                  name={project.name}
                  path={project.path}
                  host={demo.hostOf(project)?.name}
                  maxConcurrentSessions={project.maxConcurrentSessions}
                  open={project.open}
                  unread={needingYou(sessions)}
                  onToggle={() => demo.saveProject(project.id, { open: !project.open })}
                  onNewSession={() => demo.addTab(project.id)}
                  onRename={(name) => demo.saveProject(project.id, { name })}
                  onSaveSettings={(settings) => demo.saveProject(project.id, settings)}
                  onDelete={() => demo.deleteProject(project.id)}
                >
                  <SessionList tabs={sessions} {...listProps} />
                </ProjectItem>
              );
            })}
          </div>
        )}
      </div>
      <div className="mt-2 flex shrink-0 flex-col gap-0.5">
        <PageRow label="All projects" selected={openSession === undefined} onOpen={handleOpenPage} />
        <PageRow label="Tasks" onOpen={() => handleOpenOther('Tasks')} />
        <PageRow label="Hosts" onOpen={() => handleOpenOther('Hosts')} />
      </div>
      <div className="mt-auto flex shrink-0 flex-col gap-0.5 pt-2">
        <PageRow label="Skills" onOpen={() => handleOpenOther('Skills')} />
        <PageRow label="Performance" onOpen={() => handleOpenOther('Performance')} />
        <PageRow label="Settings" onOpen={() => handleOpenOther('Settings')} />
      </div>
    </nav>
  );
}
