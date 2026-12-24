import { useState } from 'react';
import { AppWindow } from '@/pages/session-limit-review/components/app-window/AppWindow';
import { DemoChat } from '@/pages/session-limit-review/components/demo-chat/DemoChat';
import { DemoSidebar } from '@/pages/session-limit-review/components/demo-sidebar/DemoSidebar';
import { DemoStage } from '@/pages/session-limit-review/components/demo-stage/DemoStage';
import type { MarkKind } from '@/pages/session-limit-review/components/WaitingMark';
import { DemoProject } from '@/pages/session-limit-review/lib/demoProject';
import { ProjectSettingsPopup } from './components/project-settings-popup/ProjectSettingsPopup';
import { SettingsMenu } from './components/SettingsMenu';

// Option A: a project's ⋯ has Project settings, which opens a popup with the project's name
// and folder, and Advanced, folded, with the limit in it. Change limit, in the chat of a
// session that waits its turn, opens the popup with Advanced open.
export function SettingsPopupDemo() {
  const project = DemoProject.useDemoProject();
  const [mark, setMark] = useState<MarkKind>('clock');
  // Whether the popup is open, and whether on Advanced.
  const [popup, setPopup] = useState<'closed' | 'open' | 'on-advanced'>('closed');

  function handleOpenSettings() {
    setPopup('open');
  }

  function handleChangeLimit() {
    setPopup('on-advanced');
  }

  function handleClose() {
    setPopup('closed');
  }

  function handleSave(limit: number | null) {
    project.setLimit(limit);
    setPopup('closed');
  }

  return (
    <DemoStage
      project={project}
      hint="Open the ⋮ beside website, then Project settings, then Advanced, and set Sessions at once to 2. Then send all five a message."
      mark={mark}
      onMarkChange={setMark}
      onStartOver={handleClose}
    >
      <AppWindow
        sidebar={<DemoSidebar project={project} mark={mark} menu={<SettingsMenu name={DemoProject.NAME} onOpenSettings={handleOpenSettings} />} />}
        popup={
          popup !== 'closed' && (
            <ProjectSettingsPopup limit={project.state().limit} startOnAdvanced={popup === 'on-advanced'} onSave={handleSave} onClose={handleClose} />
          )
        }
      >
        <DemoChat project={project} mark={mark} onChangeLimit={handleChangeLimit} />
      </AppWindow>
    </DemoStage>
  );
}
