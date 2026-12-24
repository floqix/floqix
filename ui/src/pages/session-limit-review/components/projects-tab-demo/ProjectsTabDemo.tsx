import { useState } from 'react';
import { SettingsRow } from '@/components/sidebar/components/SettingsRow';
import { ProjectMenu } from '@/components/sidebar/components/projects-section/components/project-item/components/ProjectMenu';
import { AppWindow } from '@/pages/session-limit-review/components/app-window/AppWindow';
import { DemoChat } from '@/pages/session-limit-review/components/demo-chat/DemoChat';
import { DemoSidebar } from '@/pages/session-limit-review/components/demo-sidebar/DemoSidebar';
import { DemoStage } from '@/pages/session-limit-review/components/demo-stage/DemoStage';
import type { MarkKind } from '@/pages/session-limit-review/components/WaitingMark';
import { DemoProject } from '@/pages/session-limit-review/lib/demoProject';
import { SettingsProjects } from './components/settings-projects/SettingsProjects';

// Option C: the app's Settings page has a Projects tab, with each project and its own
// Advanced, folded, with the limit in it. A project's ⋯ stays as it is. Change limit, in
// the chat of a session that waits its turn, opens the page with that project's Advanced
// open.
export function ProjectsTabDemo() {
  const project = DemoProject.useDemoProject();
  const [mark, setMark] = useState<MarkKind>('clock');
  // Whether Settings is open in the chat's place, and whether on the project's Advanced.
  const [page, setPage] = useState<'chat' | 'settings' | 'settings-advanced'>('chat');

  function handleOpenSettings() {
    setPage('settings');
  }

  function handleChangeLimit() {
    setPage('settings-advanced');
  }

  function handleOpenChat() {
    setPage('chat');
  }

  function handleNothing() {}

  return (
    <DemoStage
      project={project}
      hint="Open Settings at the bottom left, then Projects, then Advanced under website, and set Sessions at once to 2. Then send all five a message."
      mark={mark}
      onMarkChange={setMark}
      onStartOver={handleOpenChat}
    >
      <AppWindow
        sidebar={
          <DemoSidebar
            project={project}
            mark={mark}
            menu={<ProjectMenu name={DemoProject.NAME} onRename={handleNothing} onDelete={handleNothing} />}
            pageOpen={page !== 'chat'}
            foot={<SettingsRow selected={page !== 'chat'} onOpen={handleOpenSettings} />}
            onOpenChat={handleOpenChat}
          />
        }
      >
        {page === 'chat' ? (
          <DemoChat project={project} mark={mark} onChangeLimit={handleChangeLimit} />
        ) : (
          <SettingsProjects key={page} limit={project.state().limit} startOnAdvanced={page === 'settings-advanced'} onLimitChange={project.setLimit} />
        )}
      </AppWindow>
    </DemoStage>
  );
}
