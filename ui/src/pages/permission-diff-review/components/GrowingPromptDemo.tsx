import type { PromptedChatProps } from '@/pages/permission-diff-review/lib/interfaces/PromptedChatProps';
import { ChatColumn } from './chat-column/ChatColumn';
import { DemoPrompt } from './DemoPrompt';
import { DemoDiff } from './DemoDiff';
import { DemoFrame } from './demo-frame/DemoFrame';

// The option where the prompt's box is as tall as the change, up to half of the chat, and its long
// lines wrap.
export function GrowingPromptDemo() {
  return <DemoFrame hint="Look for the darker words: they're all that changes in those long lines. Then try the other changes, and see how tall the prompt gets." Chat={GrowingPromptChat} />;
}

function GrowingPromptChat({ sample, answer, takesFocus, onAnswer }: PromptedChatProps) {
  return (
    <ChatColumn sample={sample} answer={answer}>
      <DemoPrompt sample={sample} takesFocus={takesFocus} onAnswer={onAnswer}>
        <DemoDiff sample={sample} size="half" wraps />
      </DemoPrompt>
    </ChatColumn>
  );
}
