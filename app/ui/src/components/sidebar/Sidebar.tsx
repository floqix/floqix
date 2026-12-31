import type { ComponentProps } from 'react';
import { ResizablePanel } from '@/components/common/resizable-panel/ResizablePanel';
import type { PanelPage } from '@/lib/panel-pages/panelPage';
import { PanelPages } from '@/lib/panel-pages/panelPages';
import { AllProjectsRow } from './components/AllProjectsRow';
import { HostsRow } from './components/HostsRow';
import { PerformanceRow } from './components/PerformanceRow';
import { ProjectsSection } from './components/projects-section/ProjectsSection';
import { SessionsSection } from './components/sessions-section/SessionsSection';
import { SettingsRow } from './components/SettingsRow';
import { SkillsRow } from './components/SkillsRow';
import { TasksRow } from './components/TasksRow';

// The sidebar: its two sections, Sessions, then Projects, and under them the Tasks row
// (TasksRow), which opens the Tasks page through onOpenPage(PanelPages.TASKS), and is selected
// while it or a page it opened is open. The All projects row (AllProjectsRow), over it,
// opens the Projects page in the same way, and the Hosts row (HostsRow), under it, the
// Hosts page. All projects shows only while Projects page, a feature in development, is
// turned on (see FeaturesInDevelopment).
// Sessions (SessionsSection) holds the sessions in no project, and its + asks for a new one
// through onAddTab().
// Projects (ProjectsSection) holds the projects (projects), each with its sessions under
// it, and adds, folds, renames and deletes them, and opens their pages on their settings,
// through onAddProject, onToggleProject, onRenameProject, onDeleteProject and
// onOpenProjectSettings, marking the one whose page is open (openProjectId); a project's +
// asks for a session in it through onAddTab(id).
// Projects also shows the hosts that projects can be on (hosts), and adds and removes them
// through onAddHost and onRemoveHost. A session's row shows and reports the same in both,
// through what else the sidebar is given (listProps: positionInLineOf, onSelectTab,
// onRenameTab, onDeleteTab, onTabReadChange and onReorderTabs; see SessionList). Drag the
// sidebar's right edge to resize it (see ResizablePanel).
//
// Each tab in tabs is a session, in the project with the ID projectId or in none (see
// SessionList for the rest); selectedId is the one you're in, or undefined while a page is
// open in the chat's place (page), so no session's row is selected then. The sections
// scroll as one list, with no scrollbar: Windows draws it as a grey bar along the
// sidebar's edge. It still scrolls with the wheel and the keyboard. The list is only as
// tall as what's in it, until it runs out of room and scrolls, so the Tasks row, right
// after it, sits under Projects, and stays in view over the foot's rows however many
// sessions there are, as the user asked, and so do the All projects row over it and the
// Hosts row under it. The first of the three is 8px under Projects, as a heading is, and
// each of the others 2px under the one before. At the sidebar's foot, the Skills row
// (SkillsRow), the Performance row (PerformanceRow) and the Settings row (SettingsRow)
// stay in place as the list scrolls, and open their pages through onOpenPage, each
// selected while its page is open.
//
// The sidebar's parts take their colours from src/styles/colors.css: the
// sidebar's grey, grey text (muted-foreground) that turns near-black (foreground) on hover
// or when selected, and a fill of that near-black at 4% on hover (interactive-hover) and
// 7% when selected (interactive-active). Tailwind only finds class names written out in
// full, so don't build them from variables.

// The width in px: 240 by default, and from 200 to 420 by dragging the edge, but in a
// narrow window, no wider than leaves the panel beside it 440, its margin and all, so the
// sidebar narrows before the panel does. It's remembered between runs under WIDTH_KEY. The
// panel beside the sidebar keeps its content where it would be with the sidebar at its
// default width (see CentrePanel).
export const DEFAULT_WIDTH = 240;
const MIN_WIDTH = 200;
const MAX_WIDTH = 420;
const ROOM_BESIDE = 440;
const WIDTH_KEY = 'sidebar-width';

// What Projects takes, but for all the tabs, and a new session's project, left out for
// none; and what the panel shows, with what opens a page there.
interface SidebarProps extends ComponentProps<typeof ProjectsSection> {
  onAddTab: (projectId?: number) => void;
  page: PanelPage;
  onOpenPage: (page: PanelPage) => void;
}

export function Sidebar({
  tabs,
  projects,
  hosts,
  selectedId,
  onAddTab,
  onAddProject,
  onToggleProject,
  onRenameProject,
  openProjectId,
  onOpenProjectSettings,
  onDeleteProject,
  onAddHost,
  onRemoveHost,
  page,
  onOpenPage,
  ...listProps
}: SidebarProps) {
  return (
    <ResizablePanel
      defaultWidth={DEFAULT_WIDTH}
      minWidth={MIN_WIDTH}
      maxWidth={MAX_WIDTH}
      roomBeside={ROOM_BESIDE}
      storageKey={WIDTH_KEY}
    >
      <nav aria-label="Sidebar" className="flex h-full flex-col bg-sidebar">
        <div className="flex min-h-0 flex-col overflow-y-auto [scrollbar-width:none]">
          <SessionsSection
            tabs={tabs.filter((tab) => tab.projectId === undefined)}
            selectedId={selectedId}
            onAddTab={() => onAddTab()}
            {...listProps}
          />
          <ProjectsSection
            projects={projects}
            hosts={hosts}
            tabs={tabs.filter((tab) => tab.projectId !== undefined)}
            selectedId={selectedId}
            onAddTab={onAddTab}
            onAddProject={onAddProject}
            onToggleProject={onToggleProject}
            onRenameProject={onRenameProject}
            openProjectId={openProjectId}
            onOpenProjectSettings={onOpenProjectSettings}
            onDeleteProject={onDeleteProject}
            onAddHost={onAddHost}
            onRemoveHost={onRemoveHost}
            {...listProps}
          />
        </div>
        <div className="flex shrink-0 flex-col gap-0.5 pt-2">
          <AllProjectsRow selected={page === PanelPages.PROJECTS} onOpen={() => onOpenPage(PanelPages.PROJECTS)} />
          <TasksRow selected={page.onTasks()} onOpen={() => onOpenPage(PanelPages.TASKS)} />
          <HostsRow hosts={hosts} selected={page === PanelPages.HOSTS} onOpen={() => onOpenPage(PanelPages.HOSTS)} />
        </div>
        <div className="mt-auto flex shrink-0 flex-col pt-2">
          <SkillsRow selected={page === PanelPages.SKILLS} onOpen={() => onOpenPage(PanelPages.SKILLS)} />
          <PerformanceRow selected={page === PanelPages.PERFORMANCE} onOpen={() => onOpenPage(PanelPages.PERFORMANCE)} />
          <SettingsRow selected={page === PanelPages.SETTINGS} onOpen={() => onOpenPage(PanelPages.SETTINGS)} />
        </div>
      </nav>
    </ResizablePanel>
  );
}
