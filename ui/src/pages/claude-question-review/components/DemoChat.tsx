import { useRef, type ReactNode } from 'react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { ReplyMarkdown } from '@/components/claude-input/components/message-list/components/reply-markdown/ReplyMarkdown';
import { UserBubble } from '@/pages/claude-question-review/components/UserBubble';
import { ConversationScroll } from '../lib/conversationScroll';
import { SampleQuestions } from '../lib/sampleQuestions';

// A demo's chat, drawn as the app draws one, in the centre panel's white, 680px tall: the
// conversation, in a column up to 640px wide, which scrolls as the chat's does (see
// ConversationScroll), by its latest turn (latest): an earlier message of yours and
// Claude's reply, then your latest message (UserBubble), Claude's reply, and what the
// demo adds (conversation); and under it, in the same column, what sits at the chat's
// bottom (bottom), the text box or what takes its place. Over it, a line on where the
// questions sit and what to try (hint), and Start over at its right (onStartOver).
interface DemoChatProps {
  hint: string;
  latest: string;
  conversation?: ReactNode;
  bottom: ReactNode;
  onStartOver: () => void;
}

export function DemoChat({ hint, latest, conversation, bottom, onStartOver }: DemoChatProps) {
  const conversationRef = useRef<HTMLDivElement>(null);
  const turnRef = useRef<HTMLDivElement>(null);
  ConversationScroll.useScrollFollowsTurns(conversationRef, turnRef, latest);

  function handleStartOver() {
    onStartOver();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-small text-muted-foreground">{hint}</p>
        <button type="button" onClick={handleStartOver} className={DIALOG_BUTTONS_SMALL.secondary}>
          Start over
        </button>
      </div>
      <div className="flex h-[680px] flex-col rounded-[12px] border border-border bg-background">
        <div
          ref={conversationRef}
          className="min-h-0 flex-1 overflow-y-auto px-6 pt-6 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
        >
          <div className="mx-auto flex max-w-[640px] flex-col gap-4 pb-4">
            <UserBubble text={SampleQuestions.EARLIER_MESSAGE} />
            <ReplyMarkdown text={SampleQuestions.EARLIER_REPLY} cwd={undefined} />
            <div ref={turnRef} className="mt-4">
              <UserBubble text={SampleQuestions.MESSAGE} />
            </div>
            <ReplyMarkdown text={SampleQuestions.REPLY} cwd={undefined} />
            {conversation}
          </div>
        </div>
        <div className="mx-auto w-full max-w-[688px] shrink-0 px-6 pb-4">{bottom}</div>
      </div>
    </div>
  );
}
