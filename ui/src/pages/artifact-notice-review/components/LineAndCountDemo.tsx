import type { ReportedArtifact } from '@/lib/bridge';
import { DemoChat } from '../lib/demoChat';
import { ArtifactLine } from './ArtifactLine';
import { ButtonCount } from './ButtonCount';
import { StoryControls } from './StoryControls';
import { DemoWindow } from './demo-window/DemoWindow';

// Option G: B's line in the conversation for each commit and pull request, and A's count
// on the side panel's button of what you haven't seen.
export function LineAndCountDemo() {
  const chat = DemoChat.useDemoChat();

  function line(artifact: ReportedArtifact) {
    return <ArtifactLine artifact={artifact} onShow={() => chat.showInPanel(artifact)} />;
  }

  return (
    <div className="flex flex-col gap-3">
      <StoryControls chat={chat} hint="Watch the conversation and the side panel's button as Claude commits, then click either." />
      <DemoWindow chat={chat} reportLine={line} onButton={<ButtonCount count={chat.unseen()} />} />
    </div>
  );
}
