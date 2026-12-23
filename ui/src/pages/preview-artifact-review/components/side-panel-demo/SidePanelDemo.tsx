import { useState } from 'react';
import { DemoSessions } from '../../lib/demoSessions';
import { ArtifactPanel } from '../artifact-panel/ArtifactPanel';
import { DemoChat } from '../DemoChat';
import { DemoFrame } from '../DemoFrame';
import { DemoSidePanel } from '../DemoSidePanel';
import { PanelPreview } from './components/PanelPreview';

// Option A: a preview opens in the chat's side panel, in the list's place, as a commit's
// view does, and the panel widens to most of the chat for it (see PanelPreview), until
// the back arrow takes it back to the list. Each session's panel keeps its own, so going
// to another session and back finds the preview as you left it.
export function SidePanelDemo() {
  const [selectedId, setSelectedId] = useState(DemoSessions.ALL[0].id);
  // The sessions whose panel shows their preview rather than the list.
  const [previewing, setPreviewing] = useState<number[]>([]);
  const session = DemoSessions.byId(selectedId);
  const preview = previewing.includes(session.id) ? session.preview : undefined;

  function open() {
    setPreviewing((ids) => [...ids, session.id]);
  }

  function back() {
    setPreviewing((ids) => ids.filter((id) => id !== session.id));
  }

  return (
    <DemoFrame selectedId={selectedId} onSelect={setSelectedId}>
      <div className="relative flex min-w-0 flex-1">
        <DemoChat session={session} />
        <DemoSidePanel wide={preview !== undefined}>
          {preview ? <PanelPreview key={session.id} preview={preview} onBack={back} /> : <ArtifactPanel session={session} action="Open" onOpen={open} />}
        </DemoSidePanel>
      </div>
    </DemoFrame>
  );
}
