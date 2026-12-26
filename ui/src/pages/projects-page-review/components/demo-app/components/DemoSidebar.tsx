import { useState } from 'react';
import { List, Plus } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { ProjectItem } from '@/components/sidebar/components/projects-section/components/project-item/ProjectItem';
import { SectionHeading } from '@/components/sidebar/components/SectionHeading';
import { SessionList } from '@/components/sidebar/components/session-list/SessionList';
import type { Tab } from '@/lib/bridge';
import type { WayIn } from '../../../lib/demoScenario';
import type { DemoSessions } from '../../../lib/demoSessions';
import { PageRow } from './PageRow';
import { ProjectsHeading } from './ProjectsHeading';

// A demo's sidebar, of the app's own headings and rows, so it does all they do: the sessions in
// no project, the projects with their sessions under them, and the rows that open pages. The way
// in to the Projects page is where wayIn says. With pinnedOnly, it has only the projects option
// D keeps in it, and where no row beside them says All projects, how many more there are, which
// opens the page too.
interface DemoSidebarProps {
  demo: DemoSessions;
  wayIn: WayIn;
  pinnedOnly: boolean;
}

export function DemoSidebar({ demo, wayIn, pinnedOnly }: DemoSidebarProps) {
  const [sessionsOpen, setSessionsOpen] = useState(true);
  const [projectsOpen, setProjectsOpen] = useState(true);
  const openSession = demo.openSession();
  const onPage = openSession === undefined;
  const listed = demo.projects().filter(({ id }) => !pinnedOnly || demo.isInSidebar(id));
  const more = wayIn === 'heading' || wayIn === 'button' ? demo.projects().length - listed.length : 0;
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

  const newProject = (
    <IconButton label="New project" tooltip="New project" onClick={handleNewProject}>
      <Plus size={14} aria-hidden="true" />
    </IconButton>
  );

  return (
    <nav aria-label="Sidebar" className="flex w-52 shrink-0 flex-col pb-2 @max-[620px]:h-96 @max-[620px]:w-full">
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
        {wayIn === 'heading' ? (
          <ProjectsHeading open={projectsOpen} selected={onPage} unread={unread} onToggle={handleToggleProjects} onOpen={handleOpenPage}>
            {newProject}
          </ProjectsHeading>
        ) : (
          <SectionHeading label="Projects" open={projectsOpen} unread={unread} onToggle={handleToggleProjects}>
            <span className="flex items-center gap-0.5">
              {/* Lit while its page is open, as an icon button is while its menu is. */}
              {wayIn === 'button' && (
                <IconButton
                  label="All projects"
                  tooltip="All projects"
                  aria-current={onPage ? 'page' : undefined}
                  data-state={onPage ? 'open' : 'closed'}
                  onClick={handleOpenPage}
                >
                  <List size={14} aria-hidden="true" />
                </IconButton>
              )}
              {newProject}
            </span>
          </SectionHeading>
        )}
        {projectsOpen && (
          <div className="flex flex-col gap-0.5 px-2 pt-0.5">
            {wayIn === 'first' && <PageRow label="All projects" selected={onPage} inList onOpen={handleOpenPage} />}
            {listed.map((project) => {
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
            {more > 0 && <PageRow label={`${more} more`} inList onOpen={handleOpenPage} />}
          </div>
        )}
      </div>
      <div className="mt-2 flex shrink-0 flex-col gap-0.5">
        {wayIn === 'row' && <PageRow label="All projects" selected={onPage} onOpen={handleOpenPage} />}
        <PageRow label="Tasks" onOpen={() => handleOpenOther('Tasks')} />
        <PageRow label="Hosts" onOpen={() => handleOpenOther('Hosts')} />
      </div>
      <div className="mt-auto flex shrink-0 flex-col gap-0.5 pt-2 @max-[620px]:hidden">
        <PageRow label="Skills" onOpen={() => handleOpenOther('Skills')} />
        <PageRow label="Performance" onOpen={() => handleOpenOther('Performance')} />
        <PageRow label="Settings" onOpen={() => handleOpenOther('Settings')} />
      </div>
    </nav>
  );
}
