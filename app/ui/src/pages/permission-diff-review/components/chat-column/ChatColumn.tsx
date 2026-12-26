import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react';
import { ReplyMarkdown } from '@/components/claude-input/components/message-list/components/reply-markdown/ReplyMarkdown';
import { ThinkingRow } from '@/components/claude-input/components/message-list/components/thinking-row/ThinkingRow';
import { TurnStopped } from '@/components/claude-input/components/message-list/components/turn/components/TurnStopped';
import { UserMessage } from '@/components/claude-input/components/message-list/components/turn/components/user-message/UserMessage';
import { WriteStep } from '@/components/claude-input/components/message-list/components/turn-steps/components/WriteStep';
import type { Answer } from '@/pages/permission-diff-review/lib/interfaces/PromptedChatProps';
import type { SampleChange } from '@/pages/permission-diff-review/lib/interfaces/SampleChange';
import { DemoTextBox } from './components/DemoTextBox';
import { EarlierTurn } from './components/EarlierTurn';

// How long Claude had worked when it asked, and how long before that you sent the message before.
const WORKED_MS = 12_000;
const EARLIER_MS = 6 * 60_000;

// The chat: the conversation, drawn with the app's own parts, and under it the permission prompt
// (children), then the text box once you've answered. The conversation has an earlier turn, your
// message and what Claude wrote. While the change waits for you, it then has what an option shows
// of it there (change), and the row that says so, as for a question of Claude's. Once you've
// allowed it, it has the change as the app shows one now, and once you've denied it, that you
// stopped Claude.
//
// It's at its end as Claude asks and as you answer, unless whoever holds conversationRef
// scrolls it elsewhere.
interface ChatColumnProps {
  sample: SampleChange;
  answer?: Answer;
  change?: ReactNode;
  conversationRef?: RefObject<HTMLDivElement | null>;
  children: ReactNode;
}

export function ChatColumn({ sample, answer, change, conversationRef, children }: ChatColumnProps) {
  const ownRef = useRef<HTMLDivElement>(null);
  const listRef = conversationRef ?? ownRef;
  const [startedAt] = useState(() => Date.now() - WORKED_MS);
  const { message, reply, closing, made, path, action } = sample;

  useLayoutEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [answer, listRef]);

  return (
    <div className="flex h-full min-w-0 flex-col">
      <div
        ref={listRef}
        role="group"
        aria-label="Conversation"
        className="min-h-0 flex-1 overflow-y-auto px-4 outline-none [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <div className="centre-column flex flex-col gap-2.5 pt-5 pb-4.5">
          <EarlierTurn at={startedAt - EARLIER_MS} />
          <UserMessage text={message} at={startedAt} restored />
          <ReplyMarkdown text={reply} cwd={undefined} />
          {answer === undefined && change}
          {answer === undefined && <ThinkingRow startedAt={startedAt} stepText="Waiting for your answer" settled />}
          {answer === 'allow' && (
            <>
              <WriteStep step={{ id: 'write', type: 'tool', tool: action === 'edit' ? 'Edit' : 'Write', kind: 'write', status: 'done', input: { file_path: path }, file: made }} />
              <ReplyMarkdown text={closing} cwd={undefined} />
            </>
          )}
          {answer === 'deny' && <TurnStopped />}
        </div>
      </div>
      <div className="px-4 pb-3">
        <div className="centre-column">{answer === undefined ? children : <DemoTextBox />}</div>
      </div>
    </div>
  );
}
