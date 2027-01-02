import { motion, useReducedMotion } from 'motion/react';
import type { SentFile } from '@/lib/bridge';
import { CopyButton } from '@/components/common/copy-button/CopyButton';
import { ChatTime } from '@/components/claude-input/lib/chatTime';
import { MessageFold } from './components/message-fold/MessageFold';
import { SentFiles } from './components/sent-files/SentFiles';

// The bubble and any files above it fade in while rising 16px, and not at all under
// reduced motion, nor when the message was saved when the app last closed (restored):
// a conversation the app reopens is drawn as it was.
// The row under them doesn't move: it's hidden until you point at the message anyway.
const ENTER = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.18, ease: [0.16, 1, 0.3, 1] }, // ease-out-expo
} as const;

// A message you sent (text), at the right of the conversation, with the files you
// attached to it (files; see SentFiles) in a row above it, where a click on an image opens
// it large, through onOpenImage(name, url), and when you sent it (at, a Date.now() time;
// see ChatTime.format) and a button that copies it (CopyButton) on a row of their own under
// it. A message of files alone has no bubble, and nothing to copy.
//
// The bubble keeps the message's line breaks as typed, as wide as its text up to 78% of
// the column or 560px: 10px corners, 12px by 10px of padding, filled the light theme's
// opaque grey (secondary), in near-black 14px text at 1.58, the line height its
// bubbles show (see src/styles/typography.css). A long message folds to its first ten
// lines, with a button to open it (see MessageFold). The files sit 4px above it.
//
// The row is 28px tall, 8px under the bubble, and ends where the bubble does: the time
// in 11px, in the chat's grey (64% of near-black) with even-width digits, then 8px on,
// the button. Both show only while the pointer is on the message, bubble or row, or
// something in the row has focus, fading in over 150ms, and the row keeps its place
// while they're hidden, so what comes next never moves. Each message starts a turn,
// with a tick in the minimap, 18px under the turn before it: the conversation's 10px
// gap, and 8px more.
interface UserMessageProps {
  text: string;
  at: number;
  files?: SentFile[];
  restored?: boolean;
  onOpenImage: (name: string, url: string) => void;
}

export function UserMessage({ text, at, files = [], restored = false, onOpenImage }: UserMessageProps) {
  const reduceMotion = useReducedMotion();
  const when = ChatTime.format(at);
  const enter = { ...ENTER, initial: reduceMotion || restored ? false : ENTER.initial };

  return (
    <div data-turn-start="" className="group/message flex flex-col items-end gap-1 not-first:mt-2">
      {/* Files up to the bubble's widest, 78% of the column or 560px; more go on another
          row. */}
      {files.length > 0 && (
        <motion.div {...enter} className="max-w-[min(78%,560px)]">
          <SentFiles files={files} onOpenImage={onOpenImage} />
        </motion.div>
      )}
      {text && (
        <motion.div
          {...enter}
          className="max-w-[min(78%,560px)] rounded-[10px] bg-secondary px-3 py-2.5 text-reply text-foreground"
        >
          <MessageFold>
            <p className="whitespace-pre-wrap wrap-break-word">{text}</p>
          </MessageFold>
        </motion.div>
      )}
      <div className="mt-1 flex h-7 items-center gap-1">
        <div className="flex items-center gap-2 opacity-0 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/message:opacity-100 focus-within:opacity-100 motion-reduce:transition-none">
          {when && (
            <time
              dateTime={new Date(at).toISOString()}
              className="shrink-0 px-0.5 text-caption text-chat-muted tabular-nums"
            >
              {when}
            </time>
          )}
          {text && <CopyButton text={text} label="Copy user message" />}
        </div>
      </div>
    </div>
  );
}
