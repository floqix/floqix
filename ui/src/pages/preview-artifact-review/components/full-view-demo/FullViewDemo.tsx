import { useState } from 'react';
import { DemoSessions } from '../../lib/demoSessions';
import { ArtifactPanel } from '../artifact-panel/ArtifactPanel';
import { DemoChat } from '../DemoChat';
import { DemoFrame } from '../DemoFrame';
import { DemoSidePanel } from '../DemoSidePanel';
import { FullView } from './components/FullView';

// Option C: a preview opens over the whole window, sidebar and all, with a bar that
// names the session that made it (see FullView), until its ✕ or Escape takes you back
// to the chat as you left it.
export function FullViewDemo() {
  const [selectedId, setSelectedId] = useState(DemoSessions.ALL[0].id);
  const [shown, setShown] = useState(false);
  const session = DemoSessions.byId(selectedId);
  const preview = shown ? session.preview : undefined;

  function open() {
    setShown(true);
  }

  function close() {
    setShown(false);
  }

  return (
    <DemoFrame
      selectedId={selectedId}
      onSelect={setSelectedId}
      overlay={preview ? <FullView session={session} preview={preview} onClose={close} /> : undefined}
    >
      <div className="relative flex min-w-0 flex-1">
        <DemoChat session={session} />
        <DemoSidePanel>
          <ArtifactPanel session={session} action="Open" onOpen={open} />
        </DemoSidePanel>
      </div>
    </DemoFrame>
  );
}
