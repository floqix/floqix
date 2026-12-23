import { useState } from 'react';
import { DemoSessions } from '../../lib/demoSessions';
import { ArtifactPanel } from '../artifact-panel/ArtifactPanel';
import { DemoChat } from '../DemoChat';
import { DemoFrame } from '../DemoFrame';
import { DemoSidePanel } from '../DemoSidePanel';
import { PreviewPage } from '../PreviewPage';
import { SessionTabs } from './components/SessionTabs';

// Option B: a preview opens in a tab of its session, beside Chat, in a strip over the
// centre panel (see SessionTabs), and takes the whole panel, side panel and all, until
// you go back to Chat or close the tab. Each session keeps its own tabs, so going to
// another session and back finds them as you left them.
export function ChatTabDemo() {
  const [selectedId, setSelectedId] = useState(DemoSessions.ALL[0].id);
  // The sessions with their preview open in a tab, and of those, the ones on it.
  const [withTab, setWithTab] = useState<number[]>([]);
  const [onPreview, setOnPreview] = useState<number[]>([]);
  const [reload, setReload] = useState(0);
  const session = DemoSessions.byId(selectedId);
  const tabbed = withTab.includes(session.id) ? session.preview : undefined;
  const viewing = tabbed !== undefined && onPreview.includes(session.id);

  function open() {
    setWithTab((ids) => (ids.includes(session.id) ? ids : [...ids, session.id]));
    showPreview();
  }

  function showPreview() {
    setOnPreview((ids) => (ids.includes(session.id) ? ids : [...ids, session.id]));
  }

  function showChat() {
    setOnPreview((ids) => ids.filter((id) => id !== session.id));
  }

  function close() {
    setWithTab((ids) => ids.filter((id) => id !== session.id));
    showChat();
  }

  function reloadPreview() {
    setReload((count) => count + 1);
  }

  return (
    <DemoFrame selectedId={selectedId} onSelect={setSelectedId}>
      <div className="flex min-w-0 flex-1 flex-col">
        <SessionTabs preview={tabbed} viewing={viewing} onChat={showChat} onPreview={showPreview} onClose={close} onReload={reloadPreview} />
        {viewing && tabbed ? (
          <div className="min-h-0 flex-1">
            <PreviewPage preview={tabbed} reload={reload} />
          </div>
        ) : (
          <div className="relative flex min-h-0 flex-1">
            <DemoChat session={session} />
            <DemoSidePanel>
              <ArtifactPanel
                session={session}
                action={tabbed ? 'Go to its tab' : 'Open in a tab'}
                note={tabbed ? 'Open in a tab' : undefined}
                onOpen={open}
              />
            </DemoSidePanel>
          </div>
        )}
      </div>
    </DemoFrame>
  );
}
