import { DemoChat } from '../lib/demoChat';
import { StoryControls } from './StoryControls';
import { DemoWindow } from './demo-window/DemoWindow';

// Option D: the side panel opens by itself as the first commit or pull request arrives,
// with it lit up, and stays as you leave it: closed once you close it.
export function AutoOpenDemo() {
  const chat = DemoChat.useDemoChat(true);

  return (
    <div className="flex flex-col gap-3">
      <StoryControls chat={chat} hint="Watch the side panel open by itself at the first commit. Close it, and the next ones leave it closed." />
      <DemoWindow chat={chat} />
    </div>
  );
}
