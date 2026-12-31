import { Profiler } from 'react';
import { CentrePanel } from '@/components/CentrePanel';
import { CrashPanel, ErrorBoundary } from '@/components/common/error-boundary/ErrorBoundary';
import { EarlyDevelopmentBanner } from '@/components/early-development-banner/EarlyDevelopmentBanner';
import { Sidebar } from '@/components/sidebar/Sidebar';
import { Sessions } from '@/components/sidebar/services/sessions/sessions';
import { UpdateBanner } from '@/components/update-banner/UpdateBanner';
import { UsageLimitBanner } from '@/components/usage-limit-banner/UsageLimitBanner';
import { WindowTitlebar } from '@/components/window-titlebar/WindowTitlebar';
import type { SavedSessions } from '@/lib/bridge';
import { PanelPages } from '@/lib/panel-pages/panelPages';
import { ProjectPageTabs } from '@/lib/project-tabs/projectPageTabs';
import { SettingsPageTabs } from '@/lib/settings-tabs/settingsPageTabs';
import { PagePerformance } from '@/services/page-performance/pagePerformance';

// The app's main page, which only lays out its parts: the sidebar of tabs (Sidebar), and
// beside it the centre panel (CentrePanel), which shows the chat of the tab you're in, a
// page the sidebar opened in its place, or a project's page, under the banner that says
// when a newer version of the app is out (UpdateBanner) and the one that says when your
// plan's limit is reached (UsageLimitBanner). The tabs, and what the panel shows, are kept
// by Sessions, which says how they behave, and the page hands them to both, with each
// chat's conversation as the app last closed with it (saved). The usage-limit indicator and
// banner open Settings' Usage tab. React's Profiler times the sidebar for the Performance
// page (see recordRender), as the panel times its chats and pages.
interface MainPageProps {
  saved?: SavedSessions;
}

export function MainPage({ saved }: MainPageProps) {
  const sessions = Sessions.useSessions();
  const { recordRender } = PagePerformance.usePagePerformance();

  return (
    // The page has the sidebar's grey, which shows around the panel. On Windows the
    // title bar runs across the top (WindowTitlebar), with the sidebar and the panel
    // under it. A crash in the sidebar takes only its own place, at its default width
    // (see ErrorBoundary), as one in a chat or a page of the panel takes only its own.
    <div className="flex h-screen flex-col bg-sidebar">
      <WindowTitlebar />
      <div className="flex min-h-0 flex-1">
        <ErrorBoundary fallback={(tryAgain, error) => <CrashPanel onTryAgain={tryAgain} error={error} inSidebar />}>
          <Profiler id="sidebar" onRender={recordRender}>
            <Sidebar
              tabs={sessions.tabs}
              projects={sessions.projects}
              hosts={sessions.hosts}
              selectedId={sessions.openTabId}
              positionInLineOf={sessions.positionInLineOf}
              onAddTab={sessions.addTab}
              onSelectTab={sessions.selectTab}
              onRenameTab={sessions.renameTab}
              onDeleteTab={sessions.deleteTab}
              onTabReadChange={sessions.setRead}
              onReorderTabs={sessions.reorderTabs}
              onAddProject={sessions.addProject}
              onToggleProject={sessions.toggleProject}
              onRenameProject={sessions.renameProject}
              openProjectId={sessions.openProjectId}
              onOpenProjectSettings={(id) => sessions.openProject(id, ProjectPageTabs.SETTINGS)}
              onDeleteProject={sessions.deleteProject}
              onAddHost={sessions.addHost}
              onRemoveHost={sessions.removeHost}
              page={sessions.page}
              onOpenPage={sessions.openPage}
            />
          </Profiler>
        </ErrorBoundary>
        <CentrePanel
          tabs={sessions.tabs}
          openTabId={sessions.openTabId}
          page={sessions.page}
          pageUnder={sessions.pageUnder}
          projectPages={sessions.projectPages}
          backFrom={sessions.backFrom}
          onOpenProject={sessions.openProject}
          onShowProjectTab={sessions.showProjectTab}
          onCloseProject={sessions.closeProject}
          onStartSessionIn={sessions.startSessionIn}
          onTurnCustomization={sessions.turnCustomization}
          settingsTab={sessions.settingsTab}
          tasks={sessions.tasks}
          openTask={sessions.openTask}
          taskDraft={sessions.taskDraft}
          projects={sessions.projects}
          hosts={sessions.hosts}
          sessionOf={sessions.sessionOf}
          onNewTask={() => sessions.openPage(PanelPages.NEW_TASK)}
          onChangeTaskDraft={sessions.changeTaskDraft}
          onDiscardTaskDraft={sessions.discardTaskDraft}
          onCreateTask={sessions.createTask}
          onCreateAndStartTask={sessions.createAndStartTask}
          onCreateTaskNamed={sessions.createTaskNamed}
          onOpenTask={sessions.selectTask}
          onChangeTasks={sessions.changeTasks}
          onMoveTask={sessions.moveTask}
          onDeleteTasks={sessions.deleteTasks}
          onOpenTasks={() => sessions.openPage(PanelPages.TASKS)}
          onOpenTab={sessions.selectTab}
          openHostId={sessions.openHostId}
          onOpenHost={sessions.openHost}
          onOpenHosts={() => sessions.openPage(PanelPages.HOSTS)}
          onReconnectHost={sessions.reconnectHost}
          onRemoveHost={sessions.removeHost}
          onAddTab={sessions.addTab}
          onRenameProject={sessions.renameProject}
          onDeleteProject={sessions.deleteProject}
          restored={saved?.chats}
          folderOf={sessions.folderOf}
          projectOf={sessions.projectOf}
          hostOf={sessions.hostOf}
          positionInLineOf={sessions.positionInLineOf}
          onTabRunOrWait={sessions.runOrWait}
          onTabLeaveLine={sessions.leaveLine}
          onTabStoppedWaiting={sessions.updateStoppedWaiting}
          onSaveProjectSettings={sessions.saveProjectSettings}
          taskPromptOf={sessions.taskPromptOf}
          taskImagesOf={sessions.taskImagesOf}
          onTabTaskPromptSent={sessions.updatePickedUp}
          onTabMessage={sessions.updateAfterMessage}
          onRenameTab={sessions.renameTab}
          onTabWorkingChange={sessions.updateWorking}
          onTabBackgroundWorkChange={sessions.updateBackgroundWork}
          onTabFailedChange={sessions.updateFailed}
          onTabDone={sessions.notifyTabDone}
          onTabPermission={sessions.notifyTabPermission}
          onTabAskingChange={sessions.updateAsking}
          onForkTab={sessions.forkTab}
          onOpenSkills={() => sessions.openPage(PanelPages.SKILLS)}
          onOpenUsage={() => sessions.openSettings(SettingsPageTabs.USAGE)}
          onOpenSettings={sessions.openSettings}
          banner={
            <>
              <EarlyDevelopmentBanner />
              <UpdateBanner />
              <UsageLimitBanner onOpenUsage={() => sessions.openSettings(SettingsPageTabs.USAGE)} />
            </>
          }
        />
      </div>
    </div>
  );
}
