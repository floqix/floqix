import { DemoChat } from '../lib/demoChat';
import { ButtonCount } from './ButtonCount';
import { StoryControls } from './StoryControls';
import { DemoWindow } from './demo-window/DemoWindow';

// Option A: a count on the side panel's button of what arrived while the panel was
// closed, which opening the panel clears, the new ones lighting up in it.
export function CountDemo() {
  const chat = DemoChat.useDemoChat();

  return (
    <div className="flex flex-col gap-3">
      <StoryControls chat={chat} hint="Watch the side panel's button in the top right corner as Claude commits, then click it." />
      <DemoWindow chat={chat} onButton={<ButtonCount count={chat.unseen()} />} />
    </div>
  );
}
