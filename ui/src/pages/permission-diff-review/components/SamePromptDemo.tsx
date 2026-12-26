import type { PromptedChatProps } from '@/pages/permission-diff-review/lib/interfaces/PromptedChatProps';
import { ChatColumn } from './chat-column/ChatColumn';
import { DemoPrompt } from './DemoPrompt';
import { DemoDiff } from './DemoDiff';
import { DemoFrame } from './demo-frame/DemoFrame';

// The option that only puts the real change in the permission prompt, whose box stays as it is.
export function SamePromptDemo() {
  return <DemoFrame hint="Find what changes in the last removed line: scroll the box down, then to the right. Then try Small edit." Chat={SamePromptChat} />;
}

function SamePromptChat({ sample, answer, takesFocus, onAnswer }: PromptedChatProps) {
  return (
    <ChatColumn sample={sample} answer={answer}>
      <DemoPrompt sample={sample} takesFocus={takesFocus} onAnswer={onAnswer}>
        <DemoDiff sample={sample} size="compact" />
      </DemoPrompt>
    </ChatColumn>
  );
}
