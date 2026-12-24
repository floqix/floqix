import { useState } from 'react';
import { AppWindow } from '@/pages/session-limit-review/components/app-window/AppWindow';
import { DemoChat } from '@/pages/session-limit-review/components/demo-chat/DemoChat';
import { DemoSidebar } from '@/pages/session-limit-review/components/demo-sidebar/DemoSidebar';
import { DemoStage } from '@/pages/session-limit-review/components/demo-stage/DemoStage';
import type { MarkKind } from '@/pages/session-limit-review/components/WaitingMark';
import { DemoProject } from '@/pages/session-limit-review/lib/demoProject';
import { AdvancedMenu } from './components/AdvancedMenu';

// Option B: a project's ⋯ has Advanced, whose own menu holds the limit, which applies as
// you pick it. There's no page or popup for the chat of a session that waits to lead to.
export function AdvancedMenuDemo() {
  const project = DemoProject.useDemoProject();
  const [mark, setMark] = useState<MarkKind>('clock');

  function handleStartOver() {}

  return (
    <DemoStage
      project={project}
      hint="Open the ⋮ beside website, point at Advanced and pick 2. Then send all five a message."
      mark={mark}
      onMarkChange={setMark}
      onStartOver={handleStartOver}
    >
      <AppWindow
        sidebar={<DemoSidebar project={project} mark={mark} menu={<AdvancedMenu name={DemoProject.NAME} limit={project.state().limit} onLimitChange={project.setLimit} />} />}
      >
        <DemoChat project={project} mark={mark} />
      </AppWindow>
    </DemoStage>
  );
}
