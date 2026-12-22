import type { ReportedArtifact } from '@/lib/bridge';
import { DemoChat } from '../lib/demoChat';
import { ArtifactLine } from './ArtifactLine';
import { StoryControls } from './StoryControls';
import { DemoWindow } from './demo-window/DemoWindow';

// Option B: each commit and pull request on a line of its own in the conversation, where
// Claude made it, which stays in view under "Worked for" and shows it in the side panel.
export function ConversationLineDemo() {
  const chat = DemoChat.useDemoChat();

  function line(artifact: ReportedArtifact) {
    return <ArtifactLine artifact={artifact} onShow={() => chat.showInPanel(artifact)} />;
  }

  return (
    <div className="flex flex-col gap-3">
      <StoryControls chat={chat} hint="Watch the conversation as Claude commits, then click a line to see it in the side panel." />
      <DemoWindow chat={chat} reportLine={line} />
    </div>
  );
}
