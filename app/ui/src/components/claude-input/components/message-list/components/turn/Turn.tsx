import { memo } from 'react';
import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import type { Transition } from 'motion/react';
import type { TurnItem } from '@/components/claude-input/components/message-list/lib/turn-items/turnItem';
import { TurnItems } from '@/components/claude-input/components/message-list/lib/turn-items/turnItems';
import type { ChatMessage, Host, WrittenStep } from '@/lib/bridge';
import { MessageRoles } from '@/lib/messageRoles';
import type { ForkResult } from '@/lib/interfaces/ForkResult';
import { ReplyMarkdown } from '@/components/reply-markdown/ReplyMarkdown';
import { TurnSteps } from '../turn-steps/TurnSteps';
import { ReplyActions } from './components/reply-actions/ReplyActions';
import { SignedInLine } from './components/SignedInLine';
import { SignInCard } from './components/SignInCard';
import { TurnError } from './components/TurnError';
import { TurnStopped } from './components/TurnStopped';
import { UserMessage } from './components/user-message/UserMessage';
import { WorkedFor } from './components/WorkedFor';

// "Worked for" fades in over 240ms where the thinking row was, with the answer under it.
// Under reduced motion it shows at once.
const FADE_IN: Transition = { duration: 0.24, ease: [0.22, 1, 0.36, 1] }; // ease-out-quint

// The parts of a turn sit 10px apart: your message with its row, "Worked for" and the
// answer. The next message comes 18px under the turn, the gap between turns.
//
// The conversation always ends the same way, so its last line keeps the same
// distance from the text box: a 28px row, then 18px of bottom padding down to the box.
// While Claude works, the row is the thinking row, 10px under your message's row, and while
// the session waits its turn to run, the row that says so (WaitingRow). Once it answers,
// it's the row that ends the answer: under a reply, 4px down, its buttons and time
// (ReplyActions); under an error or a stop, TurnError's or TurnStopped's own. A reply with
// nothing in it to copy gets this empty row instead, when it ends the conversation. The
// row's 4px margin merges with the bottom margin of whatever ends the reply, such as a
// list.
const ANSWER_ROW = <div aria-hidden="true" className="mt-1 h-7" />;

// One message of the conversation (message, at index in it): what you sent, or Claude's
// answer, headed by how long Claude took on it (workedMs), with the steps it took on the
// way: those that fold under "Worked for", and those that stay in view after it. The
// answer is a reply, what went wrong (see TurnError), or that you stopped it (see
// TurnStopped). A note with no time, such as one saying the app closed before the answer
// came, has no heading. When what went wrong at the conversation's end is that Claude isn't
// signed in on the chat's host (signInHost), or isn't installed there, a card sees to it, in
// place of the error, with no heading unless Claude had started on it (see SignInCard,
// which sends your message again through onSendAgain); a message that went again then says
// so under it (see SignedInLine). working says whether Claude is working on a later message,
// waiting whether it's to once it's the session's turn to run, latest whether this is the
// latest answer, and endsConversation whether the conversation ends here.
// rollbackable says whether the conversation can be rolled back to before it (see
// RollbackPoints.of), which gives a reply its row even when it has no text to copy, so a
// turn that only changed files isn't left without a way back. A click on an image in the
// message or the reply opens it large, through onOpenImage(name, url).
//
// Drawn again only when one of these changes: a message stays the same once it's in the
// conversation, so the steps Claude takes, which come in many times a second when many
// chats are working, redraw only the end of the conversation, not every message before
// it. renderText, onRollback, onFork, onOpenCommand, onSendAgain and onOpenImage are the
// list's, which stay the same functions from one render to the next (see MessageList and
// TurnHandlers).
interface TurnProps {
  message: ChatMessage;
  index: number;
  cwd?: string;
  working: boolean;
  waiting: boolean;
  latest: boolean;
  endsConversation: boolean;
  rollbackable: boolean;
  reduceMotion?: boolean;
  signInHost?: Host;
  renderText: (step: WrittenStep) => ReactNode;
  onRollback?: (index: number) => void;
  onFork?: (index: number) => Promise<ForkResult>;
  onOpenCommand?: (id: string) => void;
  onSendAgain?: (account?: string) => void;
  onOpenImage: (name: string, url: string) => void;
}

export const Turn = memo(function Turn({
  message,
  index,
  cwd,
  working,
  waiting,
  latest,
  endsConversation,
  rollbackable,
  reduceMotion,
  signInHost,
  renderText,
  onRollback,
  onFork,
  onOpenCommand,
  onSendAgain,
  onOpenImage,
}: TurnProps) {
  // A message saved when the app last closed (restored) is drawn in place.
  if (MessageRoles.isUser(message)) {
    return (
      <>
        <UserMessage text={message.text} at={message.at} files={message.files} restored={message.restored} onOpenImage={onOpenImage} />
        {message.signedIn && <SignedInLine account={message.signedIn.account} restored={message.restored} />}
      </>
    );
  }
  const items = TurnItems.of(message.steps ?? []);
  const folded: TurnItem[] = message.workedMs === undefined ? [] : items.filter((item) => !TurnItems.staysInView(item));
  const kept = items.filter((item) => !folded.includes(item));
  const rollback = rollbackable && onRollback ? () => onRollback(index) : undefined;
  const fork = message.forkPoint && onFork ? () => onFork(index) : undefined;
  const neverStarted = signInHost !== undefined && items.length === 0;
  return (
    <>
      {message.workedMs !== undefined && !neverStarted && (
        <motion.div
          initial={reduceMotion || message.restored ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={FADE_IN}
        >
          <WorkedFor durationMs={message.workedMs}>
            {folded.length > 0 ? <TurnSteps items={folded} cwd={cwd} enter={false} renderText={renderText} onOpenCommand={onOpenCommand} /> : undefined}
          </WorkedFor>
        </motion.div>
      )}
      <TurnSteps items={kept} cwd={cwd} enter={false} renderText={renderText} onOpenCommand={onOpenCommand} />
      {MessageRoles.isClaude(message) ? (
        // A reply is one hover area with its copy-and-time row, so pointing anywhere on
        // it brings up its time.
        <div className="group/message">
          <ReplyMarkdown text={message.text} cwd={cwd} onOpenImage={onOpenImage} />
          {/* A reply with nothing to copy has no time either. */}
          {message.text?.trim() ? (
            <ReplyActions
              text={message.text}
              at={message.at}
              onRollback={rollback}
              onFork={fork}
              working={working}
              waiting={waiting}
              latest={latest}
            />
          ) : rollback ? (
            <ReplyActions onRollback={rollback} onFork={fork} working={working} waiting={waiting} latest={latest} />
          ) : (
            endsConversation && !working && ANSWER_ROW
          )}
        </div>
      ) : message.role === 'stopped' ? (
        <TurnStopped onRollback={rollback} onFork={fork} working={working} waiting={waiting} latest={latest} />
      ) : signInHost ? (
        <SignInCard host={signInHost} restored={message.restored} onSendAgain={onSendAgain} />
      ) : MessageRoles.isError(message) ? (
        <TurnError text={message.text} />
      ) : null}
    </>
  );
});
