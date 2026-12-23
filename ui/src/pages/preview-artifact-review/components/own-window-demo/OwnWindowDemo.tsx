import { useState } from 'react';
import { DemoSessions } from '../../lib/demoSessions';
import { ArtifactPanel } from '../artifact-panel/ArtifactPanel';
import { DemoChat } from '../DemoChat';
import { DemoFrame } from '../DemoFrame';
import { DemoSidePanel } from '../DemoSidePanel';
import { PreviewWindow } from './components/preview-window/PreviewWindow';

// Option D: a preview opens in a window of its own, one for each preview, whose title
// and strip name the session that made it (see PreviewWindow). Opening it again brings
// its window to the front rather than opening another, and its card says the window is
// open. Windows from several sessions can be open at once, and Go to the chat takes the
// app to the session a window came from.
export function OwnWindowDemo() {
  const [selectedId, setSelectedId] = useState(DemoSessions.ALL[0].id);
  // The sessions whose preview's window is open, the one in front last.
  const [windows, setWindows] = useState<number[]>([]);
  const session = DemoSessions.byId(selectedId);
  const opened = windows.includes(session.id);

  function open() {
    toFront(session.id);
  }

  function toFront(id: number) {
    setWindows((ids) => [...ids.filter((other) => other !== id), id]);
  }

  function close(id: number) {
    setWindows((ids) => ids.filter((other) => other !== id));
  }

  // The open windows, in the sidebar's order of their sessions, which never changes, so
  // bringing one to the front doesn't move it in the page, which would end a drag.
  const overlay = DemoSessions.ALL.map((from, place) => {
    if (!from.preview || !windows.includes(from.id)) return null;
    return (
      <PreviewWindow
        key={from.id}
        session={from}
        preview={from.preview}
        place={place}
        front={windows.at(-1) === from.id}
        onFront={() => toFront(from.id)}
        onGoToChat={() => setSelectedId(from.id)}
        onClose={() => close(from.id)}
      />
    );
  });

  return (
    <DemoFrame selectedId={selectedId} onSelect={setSelectedId} overlay={windows.length > 0 ? overlay : undefined}>
      <div className="relative flex min-w-0 flex-1">
        <DemoChat session={session} />
        <DemoSidePanel>
          <ArtifactPanel
            session={session}
            action={opened ? 'Show its window' : 'Open in a window'}
            note={opened ? 'Its window is open' : undefined}
            onOpen={open}
          />
        </DemoSidePanel>
      </div>
    </DemoFrame>
  );
}
