import { UserMessage } from '@/components/claude-input/components/message-list/components/user-message/UserMessage';
import { ReplyMarkdown } from '@/components/claude-input/components/message-list/components/reply-markdown/ReplyMarkdown';
import type { DemoSession } from '../lib/interfaces/DemoSession';

// A demo session's chat (session), as the app draws one: what you asked and Claude's
// answer, in the conversation's column, and under them a stand-in for the text box, as a
// demo sends nothing.
//
// Its look: the conversation 44px down, clear of the side panel's button, in a column up
// to 640px wide, 16px in, scrolling on its own; the stand-in in the text box's white with
// its border and 16px corners, its placeholder in grey.
interface DemoChatProps {
  session: DemoSession;
}

export function DemoChat({ session }: DemoChatProps) {
  return (
    <div className="flex h-full min-w-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-11 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        <div className="mx-auto flex max-w-[640px] flex-col gap-2.5 pb-4">
          <UserMessage text={session.message} at={session.askedAt} restored />
          <ReplyMarkdown text={session.reply} cwd={undefined} />
        </div>
      </div>
      <div className="mx-auto w-full max-w-[672px] shrink-0 px-4 pb-3">
        <div className="flex h-[88px] rounded-2xl border bg-card px-7 py-5">
          <p className="text-prompt text-muted-foreground">Message the agent</p>
        </div>
      </div>
    </div>
  );
}
