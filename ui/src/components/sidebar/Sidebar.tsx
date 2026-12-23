import type { ComponentProps } from 'react';
import { ResizablePanel } from '@/components/common/resizable-panel/ResizablePanel';
import { PerformanceRow } from './components/PerformanceRow';
import { ProjectsSection } from './components/projects-section/ProjectsSection';
import { SessionsSection } from './components/sessions-section/SessionsSection';
import { SettingsRow } from './components/SettingsRow';
import { SkillsRow } from './components/SkillsRow';
import { TasksSection } from './components/tasks-section/TasksSection';

// What the panel beside the sidebar shows: the chat of the session you're in, a page
// that one of the rows at the sidebar's foot opened in its place, or a task's page.
export type Page = 'chat' | 'skills' | 'performance' | 'settings' | 'task';

// The sidebar: its three sections, Sessions, then Projects, then Tasks (TasksSection),
// which holds the tasks, each written down for Claude, opens a task's page through
// onOpenTask(id), the one whose page is open being openTaskId, and adds and deletes them
// through onAddTask and onDeleteTask. It shows only while Tasks, a feature in
// development, is turned on (see FeaturesInDevelopment). Sessions (SessionsSection) holds
// the sessions in no project, and its + asks for a new one through onAddTab(null).
// Projects (ProjectsSection) holds the projects (projects), each with its sessions under
// it, and adds, folds, renames and deletes them through onAddProject, onToggleProject,
// onRenameProject and onDeleteProject; a project's + asks for a session in it through
// onAddTab(id). Projects also shows the hosts that projects can be on (hosts), and adds
// and removes them through onAddHost and onRemoveHost. A session's row reports the same
// in both, through what else the sidebar is given (listProps: onSelectTab, onRenameTab,
// onDeleteTab, onTabSeenChange and onReorderTabs; see SessionList). Drag the sidebar's
// right edge to resize it (see ResizablePanel).
//
// Each tab in tabs is a session, in the project numbered projectId or in none (see
// SessionList for the rest); selectedId is the one you're in, or null while a page is
// open in the chat's place (page), so no session's row is selected then. The sections
// scroll as one list, with no scrollbar: Windows draws it as a grey bar along the
// sidebar's edge. It still scrolls with the wheel and the keyboard. Under them, at the
// sidebar's foot, the Skills row (SkillsRow), the Performance row
// (PerformanceRow) and the Settings row (SettingsRow) stay in place as they
// scroll, and open their pages through
// onOpenPage, each selected while its page is open.
//
// The sidebar's parts take their colours from src/styles/colors.css: the
// sidebar's grey, grey text (muted-foreground) that turns near-black (foreground) on hover
// or when selected, and a fill of that near-black at 4% on hover (interactive-hover) and
// 7% when selected (interactive-active). Tailwind only finds class names written out in
// full, so don't build them from variables.

// The width in px: 240 to start with, and from 200 to 420 by dragging the edge.
// It's remembered between runs under WIDTH_KEY. The panel beside the sidebar keeps its
// content where it would be with the sidebar at its starting width (see CentrePanel).
export const DEFAULT_WIDTH = 240;
const MIN_WIDTH = 200;
const MAX_WIDTH = 420;
const WIDTH_KEY = 'sidebar-width';

// What Projects takes, but for all the tabs, and a new session's project, or null for
// none; what Tasks takes; and what the panel shows, with what opens a page there.
interface SidebarProps extends Omit<ComponentProps<typeof ProjectsSection>, 'onAddTab'>, ComponentProps<typeof TasksSection> {
  onAddTab: (projectId: number | null) => void;
  page: Page;
  onOpenPage: (page: Exclude<Page, 'chat' | 'task'>) => void;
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
  onDeleteProject,
  onAddHost,
  onRemoveHost,
  tasks,
  openTaskId,
  onAddTask,
  onOpenTask,
  onDeleteTask,
  page,
  onOpenPage,
  ...listProps
}: SidebarProps) {
  return (
    <ResizablePanel
      defaultWidth={DEFAULT_WIDTH}
      minWidth={MIN_WIDTH}
      maxWidth={MAX_WIDTH}
      storageKey={WIDTH_KEY}
    >
      <nav aria-label="Tabs" className="flex h-full flex-col bg-sidebar">
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-2 [scrollbar-width:none]">
          <SessionsSection
            tabs={tabs.filter((tab) => tab.projectId == null)}
            selectedId={selectedId}
            onAddTab={() => onAddTab(null)}
            {...listProps}
          />
          <ProjectsSection
            projects={projects}
            hosts={hosts}
            tabs={tabs.filter((tab) => tab.projectId != null)}
            selectedId={selectedId}
            onAddTab={onAddTab}
            onAddProject={onAddProject}
            onToggleProject={onToggleProject}
            onRenameProject={onRenameProject}
            onDeleteProject={onDeleteProject}
            onAddHost={onAddHost}
            onRemoveHost={onRemoveHost}
            {...listProps}
          />
          <TasksSection tasks={tasks} openTaskId={openTaskId} onAddTask={onAddTask} onOpenTask={onOpenTask} onDeleteTask={onDeleteTask} />
        </div>
        <SkillsRow selected={page === 'skills'} onOpen={() => onOpenPage('skills')} />
        <PerformanceRow selected={page === 'performance'} onOpen={() => onOpenPage('performance')} />
        <SettingsRow selected={page === 'settings'} onOpen={() => onOpenPage('settings')} />
      </nav>
    </ResizablePanel>
  );
}
