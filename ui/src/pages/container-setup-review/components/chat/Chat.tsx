import { useEffect, useRef, type ReactNode } from 'react';
import { ReplyMarkdown } from '@/components/claude-input/components/message-list/components/reply-markdown/ReplyMarkdown';
import { ThinkingRow } from '@/components/claude-input/components/message-list/components/thinking-row/ThinkingRow';
import { UserMessage } from '@/components/claude-input/components/message-list/components/user-message/UserMessage';
import { DemoConversation } from '@/pages/container-setup-review/lib/demoConversation';
import { ChatTextBox } from './components/ChatTextBox';

// A chat in a demo's window, laid out as the app's (see ClaudeInput), with its own message
// bubbles, thinking row and replies: the conversation, and the text box under it, with a
// message ready to send unless the chat has one already. An option's card goes at the top
// of the conversation (cardOnTop), or after the first message you sent, as that's what
// found Claude signed out (cardAfterMessage). What you send goes to onSend; a message held
// back shows over the text box, saying what it waits for (heldFor).
interface ChatProps {
  conversation: DemoConversation;
  heldFor?: string;
  cardOnTop?: ReactNode;
  cardAfterMessage?: ReactNode;
  onSend: (text: string) => void;
}

export function Chat({ conversation, heldFor = '', cardOnTop, cardAfterMessage, onSend }: ChatProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const { turns, held } = conversation.state();
  const working = conversation.working();
  const answers = turns.filter((turn) => turn.reply !== null).length;

  // The conversation's end stays in view as it grows.
  useEffect(() => {
    if (turns.length) listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [turns.length, answers]);

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div
        ref={listRef}
        role="log"
        aria-label="Conversation"
        className="min-h-0 flex-1 overflow-y-auto px-4 pt-4 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
      >
        <div className="flex flex-col gap-2.5 pb-4">
          {cardOnTop}
          {turns.map((turn, index) => (
            <div key={turn.id} className="flex flex-col gap-2.5">
              <UserMessage text={turn.prompt} at={turn.at} />
              {index === 0 && cardAfterMessage}
              {turn.reply !== null && <ReplyMarkdown text={turn.reply} cwd={undefined} />}
              {turn.reply === null && working && <ThinkingRow startedAt={turn.at} />}
            </div>
          ))}
        </div>
      </div>
      <div className="px-4 pb-3">
        <ChatTextBox draft={turns.length ? '' : DemoConversation.PROMPT} held={held} heldFor={heldFor} onSend={onSend} />
      </div>
    </div>
  );
}
