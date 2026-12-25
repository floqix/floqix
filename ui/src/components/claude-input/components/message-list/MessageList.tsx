import { useCallback, useMemo, useRef, useSyncExternalStore } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Transition } from 'motion/react';
import { Rollback } from '@/components/claude-input/lib/rollback/rollback';
import type { ChatMessage, Host, PermissionAnswer, PermissionRequest, QuestionsAnswer, SendResult, Step } from '@/lib/bridge';
import type { PositionInLine } from '@/lib/interfaces/PositionInLine';
import { StepLabels } from './lib/step-labels/stepLabels';
import { JumpToLatest } from './components/JumpToLatest';
import { LastPromptBar } from './components/last-prompt-bar/LastPromptBar';
import { QuestionStep } from './components/question-step/QuestionStep';
import type { ForkResult } from '@/lib/interfaces/ForkResult';
import { ThinkingRow } from './components/thinking-row/ThinkingRow';
import { Turn } from './components/turn/Turn';
import { TurnMinimap } from './components/turn-minimap/TurnMinimap';
import { TurnSteps } from './components/turn-steps/TurnSteps';
import { WaitingRow } from './components/WaitingRow';
import { StepText } from '../step-text/StepText';
import { EdgeFade } from './lib/edgeFade';
import { FollowEnd } from './lib/followEnd';
import { LiveStep } from './lib/liveStep';
import { Minimap } from './lib/minimap';
import { PromptNavigation } from './lib/prompt-navigation/promptNavigation';
import { ScrollKeys } from './lib/scrollKeys';
import { TurnHandlers } from './lib/turnHandlers';
import type { Asking } from './lib/interfaces/Asking';
import { TurnItems, type TextOrThinking } from './lib/turn-items/turnItems';
import { TurnPlaces } from './lib/turnPlaces';

// The conversation, oldest first: what you sent as grey bubbles on the right (see
// UserMessage), Claude's replies with their Markdown drawn (see ReplyMarkdown), what
// went wrong when Claude couldn't answer (see TurnError), with what signs it in when it's
// signed out on the chat's host (see SignInCard), and where you stopped Claude before it
// answered (see TurnStopped). Its scrollbar is the turn minimap at its right edge (see
// TurnMinimap), and a bar over it keeps your last message in view once it has scrolled
// away (see LastPromptBar).
//
// Between your message and the answer come the steps Claude took on the way (see
// TurnItems.of): its tool calls, back-to-back ones folded into one line (StepRun), each
// file it changed (WriteStep), the text it wrote between them, and a summary of its
// thinking when claude sent one (ThinkingStep). Each subagent Claude started is drawn
// instead as the Claude Code extension for VS Code draws one, as the user asked, with the
// steps it took (AgentStep). While Claude works they come in as it takes them (steps).
// Once it answers, they fold under "Worked for" (WorkedFor), except what stays in view
// (see TurnItems.staysInView): as the Claude Code extension for VS Code shows them, as
// the user asked, each file it changed, with its diff, and each subagent; and a run with
// a call that failed. Those go between "Worked for" and the answer.
//
// A message you send rises into place (see UserMessage), and Claude's replies and errors
// appear in place.

// When the reply comes, the thinking row fades out over 120ms where it was. It leaves
// the layout at once (popLayout), so "Worked for" takes its place instead of waiting
// under it. Under reduced motion it goes at once.
const LEAVE: Transition = { duration: 0.12, ease: [0.22, 1, 0.36, 1] }; // ease-out-quint

// workingSince is when the prompt Claude is working on was sent (a Date.now() time), or
// null while it isn't working on one, and steps the steps it has taken on it so far. cwd
// is the folder Claude works in, the project's, if the chat is in one. A reply, or a
// turn you stopped, that the conversation can be rolled back to before (see
// Rollback.points) has a Roll back button, which asks for the rollback through
// onRollback(index), with the turn's index in messages; it's disabled while Claude works.
// One that says where the conversation can be forked at it (forkPoint) has a Fork
// button, which asks for the fork through onFork(index) and shows what that resolves
// with. It forks while Claude works too, and says when the fork gets the files as they
// are now: those of a turn before the latest answer, or ones Claude is still changing.
// A command Claude ran in the background opens its card through onOpenCommand(id), with
// its step's ID.
//
// The questions Claude waits on you to answer in the run working now (questions,
// claude's requests for them, in the run with the ID runId) are asked where Claude asked
// them, at the call that asks them, or at the end of the turn under way when its call
// hasn't come (see QuestionStep), and your answers go to onAnswer. Meanwhile the live row
// says Claude waits for your answer.
//
// While the session waits its turn to run, in the project named projectName (waiting; see
// ConcurrencyLimit), with your last message or with your answer to what Claude asked, a row
// says where it is in line in the live row's place, from which you can start it now
// (onStartNow) or change the project's limit (onChangeLimit; see WaitingRow).
//
// While the conversation ends with Claude not being signed in on the chat's host, it's
// signed in there from a card at its end (signInHost, the host; see SignInCard), which can
// send your message again through onSendAgain(account), when there's one Claude hadn't
// started on.
interface MessageListProps {
  messages: ChatMessage[];
  workingSince: number | null;
  steps?: Step[];
  questions?: PermissionRequest[];
  runId?: string | null;
  waiting?: PositionInLine;
  projectName?: string;
  cwd: string | undefined;
  signInHost?: Host;
  onAnswer?: (answer: PermissionAnswer | QuestionsAnswer) => Promise<SendResult>;
  onStartNow?: () => void;
  onChangeLimit?: () => void;
  onRollback?: (index: number) => void;
  onFork?: (index: number) => Promise<ForkResult | undefined>;
  onOpenCommand?: (id: string) => void;
  onSendAgain?: (account: string | undefined) => void;
}

export function MessageList({
  messages,
  workingSince,
  steps = [],
  questions = [],
  runId = null,
  waiting,
  projectName = '',
  cwd,
  signInHost,
  onAnswer,
  onStartNow,
  onChangeLimit,
  onRollback,
  onFork,
  onOpenCommand,
  onSendAgain,
}: MessageListProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const spacerRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  // Whether Claude works on a reply now, rather than wait for the session's turn to run.
  const live = workingSince !== null && !waiting;
  // Keeps you at the end of the conversation while you're there, with your latest
  // message near the top, and brings you back to it when you send one (see FollowEnd).
  const follow = FollowEnd.useFollowEnd(listRef, contentRef, spacerRef, messages, live);
  // Where each message you sent is in the list.
  const turns = TurnPlaces.useTurnPlaces(listRef, contentRef);
  // Where the minimap's ticks go and which turn you're reading.
  const minimap = Minimap.useTurnMinimap(listRef, contentRef, turns);
  // Which of your messages the bar over the list shows, and what takes you to one.
  const navigation = PromptNavigation.usePromptNavigation(listRef, contentRef, turns, follow);
  // Which edges of the list fade out (see EdgeFade).
  const fade = EdgeFade.useEdgeFade(listRef, contentRef);
  // The step the live row names while Claude works on it, if any (see LiveStep). While your
  // answer to what Claude asked waits for the session's turn, the step it's about stays that
  // one, though the row says the session waits, so nothing moves as either row takes the
  // other's place.
  const liveStep = LiveStep.useLiveStep(steps, workingSince !== null);
  // Where the latest answer is in messages, whose fork, while Claude isn't working, gets
  // the files as that answer left them.
  const latestAnswer = messages.findLastIndex((message) => message.role !== 'user');
  // The answers the conversation can be rolled back to before.
  const rollbackable = useMemo(() => Rollback.points(messages), [messages]);
  // The jump-to-latest button shows while the list isn't following and isn't at its
  // end. Not following isn't enough: the end can come to you, with nowhere to jump.
  const following = useSyncExternalStore(follow.subscribe, follow.isFollowing);
  const atEnd = useSyncExternalStore(minimap.subscribe, () => minimap.getSnapshot().atEnd);
  // The same functions from one render to the next, so a message's Turn isn't drawn
  // again only because the list was: renderText while the folder stays the same, and
  // what a turn's buttons call (see TurnHandlers).
  const renderText = useCallback((step: TextOrThinking) => <StepText step={step} cwd={cwd} />, [cwd]);
  const handlers = TurnHandlers.useTurnHandlers(onRollback, onFork, onOpenCommand, onSendAgain);
  // What Claude waits on you to answer in the turn under way, and those of its questions
  // whose call hasn't come, which are asked at the turn's end.
  const asking: Asking = { requests: questions, runId, onAnswer };
  const callless = questions.filter((request) => !steps.some((step) => step.id === request.toolUseId));

  // A key that could take you up the conversation lets the scroll it causes decide
  // whether you stay at the end, as a wheel does (see ScrollKeys).
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (ScrollKeys.scrollsUp(event)) follow.pause();
  }

  // Pressing something that opens more of the conversation, such as "Show more" under
  // a long message you sent, stops the following, so the list doesn't pull what you're
  // opening away from you. A button that opens a menu doesn't, and nor does a press
  // anywhere else.
  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.target instanceof Element && event.target.closest('[aria-expanded]:not([aria-haspopup])')) follow.release();
  }

  return (
    <>
      <LastPromptBar navigation={navigation} messages={messages} />
      {/* The conversation reaches out over ClaudeInput's side padding, 16px on the left and
          44px on the right, to the chat's edges, so the minimap sits 4px in from the edge;
          the list puts the padding back for the messages, which keeps the minimap's room at
          the right clear of them. Nothing paints outside it. */}
      <div className="relative -mr-11 -ml-4 flex min-h-0 flex-1 flex-col [contain:layout_paint]">
        <div
          ref={listRef}
          // The conversation, for screen readers: a log, whose new messages they announce.
          // Focusable from a click, so the keyboard can scroll it.
          role="log"
          aria-live="polite"
          aria-label="Conversation"
          tabIndex={-1}
          onScroll={() => {
            follow.scrolled();
            minimap.measure();
            navigation.measure();
            fade.sync();
          }}
          onScrollEnd={follow.scrollEnded}
          // A wheel or swipe that could take you up lets the scroll it causes decide
          // whether you stay at the end.
          onWheel={(event) => follow.wheeled(event.deltaY)}
          onTouchMove={follow.pause}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          // It never scrolls sideways: wide tables and code scroll in their own frames.
          // Its own scrollbar is hidden: the minimap takes its place. The browser's
          // scroll anchoring is off, so only FollowEnd moves the list when its content
          // changes. It's positioned, so the minimap can measure the messages' places
          // in it. Its edges fade (conversation-list, in MessageList.css).
          className="conversation-list relative min-h-0 flex-1 overflow-x-hidden overflow-y-auto pr-11 pl-4 outline-none [overflow-anchor:none] [scrollbar-width:none]"
        >
          {/* In the panel's column (centre-column), which stays put as the panels beside
              it change. Positioned, so the thinking row fades where it was once it leaves
              the layout, and scrolls with the conversation while it does. The first message
              starts 20px down. */}
          <div ref={contentRef} className="centre-column relative flex flex-col gap-2.5 pt-5 pb-4.5">
            {messages.map((message, index) => (
              <Turn
                key={index}
                message={message}
                index={index}
                cwd={cwd}
                working={workingSince !== null}
                waiting={waiting !== undefined}
                latest={index === latestAnswer}
                endsConversation={index === messages.length - 1}
                rollbackable={rollbackable.has(index)}
                reduceMotion={reduceMotion}
                signInHost={index === messages.length - 1 ? signInHost : undefined}
                renderText={renderText}
                onRollback={onRollback ? handlers.rollbackAt : undefined}
                onFork={onFork ? handlers.forkAt : undefined}
                onOpenCommand={onOpenCommand ? handlers.openCommand : undefined}
                onSendAgain={index === messages.length - 1 && onSendAgain ? handlers.sendAgain : undefined}
              />
            ))}
            {workingSince !== null && (
              <TurnSteps
                items={TurnItems.of(steps)}
                cwd={cwd}
                enter
                renderText={renderText}
                onOpenCommand={onOpenCommand ? handlers.openCommand : undefined}
                liveRowStep={liveStep}
                asking={asking}
              />
            )}
            {workingSince !== null &&
              callless.map((request) => <QuestionStep key={request.id} request={request} runId={runId} onAnswer={onAnswer} />)}
            {/* While the session waits its turn to run, in the place of the row below. It goes
                at once, rather than fade out, so a button of its that had the focus gives it
                up, and the cursor goes back to the text box (see PermissionPromptFocus). */}
            {waiting && (
              <WaitingRow
                position={waiting}
                projectName={projectName}
                onStartNow={onStartNow}
                onChangeLimit={() => onChangeLimit?.()}
              />
            )}
            {/* While Claude works on the reply, 10px under your message's row (see ThinkingRow).
                Keyed by when the prompt was sent, so each prompt gets a row of its own. A
                file Claude changes is named there by its path, which wraps. */}
            <AnimatePresence mode="popLayout">
              {live && (
                <motion.div
                  key={workingSince}
                  exit={{ opacity: 0 }}
                  transition={reduceMotion ? { duration: 0 } : LEAVE}
                >
                  <ThinkingRow
                    startedAt={workingSince}
                    stepText={questions.length > 0 ? 'Waiting for your answer' : liveStep && StepLabels.liveStepText(liveStep, cwd)}
                    settled={questions.length > 0 || (liveStep !== undefined && !StepLabels.stepInProgress(liveStep))}
                    wraps={questions.length === 0 && liveStep?.kind === 'write'}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {/* Room under the conversation, so your latest message can sit near the top
              when the list is at its end (FollowEnd sizes it). */}
          <div ref={spacerRef} aria-hidden="true" className="pointer-events-none" />
        </div>
        <TurnMinimap minimap={minimap} messages={messages} onUserScroll={follow.pause} onJump={follow.jumping} />
        {/* Over the middle of the conversation's column, wherever the column sits: a row
            as wide as the list inside its padding, at its foot, holding the column. */}
        {!following && !atEnd && (
          <div className="absolute right-11 bottom-0 left-4">
            <div className="centre-column relative">
              <JumpToLatest onJump={follow.jumpToLatest} />
            </div>
          </div>
        )}
      </div>
    </>
  );
}
