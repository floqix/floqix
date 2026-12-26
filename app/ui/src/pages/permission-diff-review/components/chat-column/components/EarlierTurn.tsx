import { ReplyMarkdown } from '@/components/claude-input/components/message-list/components/reply-markdown/ReplyMarkdown';
import { UserMessage } from '@/components/claude-input/components/message-list/components/turn/components/user-message/UserMessage';
import { WorkedFor } from '@/components/claude-input/components/message-list/components/turn/components/WorkedFor';

const REPLY = `Most of it keeps working, as the site keeps a copy of what you last opened.

**What works offline**

- The week's plan and its recipes, as they were when you last opened them.
- The shopping list, with what you've ticked off. The site sends that to the server once you're back online.
- Units, which the site converts by itself.

**What doesn't**

- Searching for a recipe you haven't opened, which the server does.
- Sharing a shopping list, as its link comes from the server.
- The email with the week's plan. If the server is down on Sunday evening, it goes out once it's up again.

While the site can't reach the server, it says so at the top of the page and tries again every 30 seconds. Nothing in the guide mentions this yet, so a page about it would help.`;

// How long Claude worked on it.
const WORKED_MS = 41_000;

// The turn before the one in which Claude asks, which every demo has, so there's a conversation
// to keep in view or to scroll back to. It ends in an empty row as tall as a reply's buttons.
interface EarlierTurnProps {
  at: number;
}

export function EarlierTurn({ at }: EarlierTurnProps) {
  return (
    <>
      <UserMessage text="What still works in Larder when the server is offline?" at={at} restored />
      <WorkedFor durationMs={WORKED_MS} />
      <ReplyMarkdown text={REPLY} cwd={undefined} />
      <div aria-hidden="true" className="-mt-2 h-7" />
    </>
  );
}
