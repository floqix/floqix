import { ArrowDown } from '@mynaui/icons-react';
import { PageButtons } from '@/components/common/lib/pageButtons';
import { ChatColumn } from '@/pages/permission-diff-review/components/chat-column/ChatColumn';
import { DemoPrompt } from '@/pages/permission-diff-review/components/DemoPrompt';
import { DemoFrame } from '@/pages/permission-diff-review/components/demo-frame/DemoFrame';
import type { PromptedChatProps } from '@/pages/permission-diff-review/lib/interfaces/PromptedChatProps';
import { AskedChange } from './components/AskedChange';
import { ChangeInView } from './lib/changeInView';

// The option where the conversation shows the change, all of it, and the prompt only asks.
export function InConversationDemo() {
  return <DemoFrame hint="Scroll the conversation until the change is out of view, and look at the prompt. Then allow it, and see what stays in the conversation." Chat={InConversationChat} />;
}

// Only a row comes after the change in the conversation, so while the change is out of view, the
// conversation is scrolled up from it, and the prompt has a button that goes back down to it.
function InConversationChat({ sample, answer, takesFocus, onAnswer }: PromptedChatProps) {
  const view = ChangeInView.useChangeInView();

  function handleShow() {
    view.show();
  }

  return (
    <ChatColumn sample={sample} answer={answer} conversationRef={view.conversation} change={<AskedChange ref={view.change} sample={sample} />}>
      <DemoPrompt
        sample={sample}
        takesFocus={takesFocus}
        onAnswer={onAnswer}
        aside={
          view.isInView() ? undefined : (
            <button type="button" onClick={handleShow} className={PageButtons.QUIET_SM}>
              <ArrowDown size={14} aria-hidden="true" />
              Show the change
            </button>
          )
        }
      />
    </ChatColumn>
  );
}
