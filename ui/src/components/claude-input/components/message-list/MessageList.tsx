// Partly adapted from the reference design's grouping of a turn's tool calls into runs,
// and which of them stay in view once it's done (turnItems and staysInView below); see
// THIRD_PARTY_NOTICES.md. Modified from the original: written for the steps this app
// keeps (see src/components/claude-input/claudeSteps.main.ts); and, as the Claude Code
// extension for VS Code shows them, as the user asked, a file Claude changes kept out of
// the runs, on its own with its diff, and so is each subagent, with the steps it takes,
// both staying in view once the turn is done, as does each command Claude runs in the
// background.

import { Fragment, memo, useCallback, useMemo, useRef, useSyncExternalStore } from 'react';
import type { KeyboardEvent, PointerEvent, ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import type { Transition } from 'motion/react';
import { BackgroundCommands, type BackgroundCommandCall } from '@/components/claude-input/lib/backgroundCommands';
import { Rollback } from '@/components/claude-input/lib/rollback/rollback';
import { Subagents } from '@/components/claude-input/subagents';
import type { ChatMessage, Host, PermissionAnswer, PermissionRequest, QuestionsAnswer, SendResult, Step, ToolStep } from '@/lib/bridge';
import type { PositionInLine } from '@/lib/interfaces/PositionInLine';
import { StepLabels } from './stepLabels';
import { AgentStep } from '@/components/claude-input/components/agent-step/AgentStep';
import { BackgroundCommandStep } from './components/BackgroundCommandStep';
import { JumpToLatest } from './components/JumpToLatest';
import { LastPromptBar } from './components/last-prompt-bar/LastPromptBar';
import { QuestionStep } from './components/question-step/QuestionStep';
import { ReplyActions } from './components/reply-actions/ReplyActions';
import type { ForkResult } from '@/lib/interfaces/ForkResult';
import { ReplyMarkdown } from './components/reply-markdown/ReplyMarkdown';
import { SignedInLine } from './components/SignedInLine';
import { SignInCard } from './components/SignInCard';
import { StepRun } from './components/step-run/StepRun';
import { ThinkingRow } from './components/thinking-row/ThinkingRow';
import { ThinkingStep } from './components/thinking-step/ThinkingStep';
import { TurnError } from './components/TurnError';
import { TurnMinimap } from './components/turn-minimap/TurnMinimap';
import { TurnStopped } from './components/TurnStopped';
import { UserMessage } from './components/user-message/UserMessage';
import { WaitingRow } from './components/WaitingRow';
import { WorkedFor } from './components/WorkedFor';
import { WriteStep } from './components/WriteStep';
import { EdgeFade } from './edgeFade';
import { FollowEnd } from './followEnd';
import { LiveStep } from './liveStep';
import { Minimap } from './minimap';
import type { AgentItem } from './lib/interfaces/AgentItem';
import { PromptNavigation } from './lib/prompt-navigation/promptNavigation';
import { ScrollKeys } from './lib/scrollKeys';
import { TurnHandlers } from './lib/turnHandlers';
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
// turnItems): its tool calls, back-to-back ones folded into one line (StepRun), each
// file it changed (WriteStep), the text it wrote between them, and a summary of its
// thinking when claude sent one (ThinkingStep). Each subagent Claude started is drawn
// instead as the Claude Code extension for VS Code draws one, as the user asked, with
// the steps it took (AgentStep). While Claude works they come in as it takes them
// (steps). Once it answers, they fold under "Worked for" (WorkedFor), except what stays
// in view (see staysInView): as the Claude Code extension for VS Code shows them, as the
// user asked, each file it changed, with its diff, and each subagent; and a run with a
// call that failed. Those go between "Worked for" and the answer.
//
// A message you send rises into place (see UserMessage), and Claude's replies and errors
// appear in place.

// When the reply comes, the thinking row fades out over 120ms where it was. It leaves
// the layout at once (popLayout), so "Worked for" takes its place instead of waiting
// under it. Under reduced motion it goes at once.
const LEAVE: Transition = { duration: 0.12, ease: [0.22, 1, 0.36, 1] }; // ease-out-quint

// "Worked for" fades in over 240ms in that place, with the answer under it. Under
// reduced motion it shows at once.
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

// A stretch of text Claude wrote, or a summary of its thinking: a step that isn't a
// tool call.
type TextOrThinking = Exclude<Step, ToolStep>;

// What turnItems makes of a turn's steps.
type TurnItem =
  | { kind: 'run'; key: string; steps: ToolStep[] }
  | { kind: 'write'; key: string; step: ToolStep }
  | { kind: 'question'; key: string; step: ToolStep }
  | { kind: 'background-command'; key: string; step: BackgroundCommandCall }
  | { kind: 'text' | 'thinking'; key: string; step: TextOrThinking }
  | AgentItem;

// What Claude waits on you to answer in the run working now (requests: claude's
// requests for the questions it asks you; see QuestionStep), and the run's ID, for the
// turn under way to ask them, and what takes your answer (onAnswer).
type Asking = {
  requests: PermissionRequest[];
  runId: string | null;
  onAnswer?: (answer: PermissionAnswer | QuestionsAnswer) => Promise<SendResult>;
};

// A turn's steps as the chat draws them, in order: back-to-back tool calls as one run
// ({ kind: 'run', key, steps }); on its own each file Claude changed ('write'), each call
// that asked you questions ('question'), each command it ran in the background
// ('background-command'), each stretch of text Claude wrote ('text') and each thinking
// summary ('thinking'), as { kind, key, step }; and each subagent, its call with the
// steps it took (those whose parent is the call), as { kind: 'agent', key, step, steps }.
// A run keeps its first step's ID as its key, so it stays the same element as more steps
// join it.
function turnItems(steps: Step[]) {
  const items: TurnItem[] = [];
  const agents = new Map<string, AgentItem>();
  for (const step of steps) {
    if (step.parent) {
      agents.get(step.parent)?.steps.push(step);
    } else if (Subagents.isAgentCall(step)) {
      const item: AgentItem = { kind: 'agent', key: step.id, step, steps: [] };
      agents.set(step.id, item);
      items.push(item);
    } else if (BackgroundCommands.isBackgroundCommandCall(step)) {
      items.push({ kind: 'background-command', key: step.id, step });
    } else if (step.type === 'tool' && step.kind === 'question') {
      items.push({ kind: 'question', key: step.id, step });
    } else if (step.type === 'tool' && step.kind !== 'write') {
      const last = items.at(-1);
      if (last?.kind === 'run') last.steps.push(step);
      else items.push({ kind: 'run', key: step.id, steps: [step] });
    } else if (step.type === 'tool') {
      items.push({ kind: 'write', key: step.id, step });
    } else {
      items.push({ kind: step.type, key: step.id, step });
    }
  }
  return items;
}

// Whether an item stays in view once its turn is done, rather than folding under
// "Worked for": as the Claude Code extension for VS Code shows them, as the user asked,
// a file Claude changed, with its diff, and a subagent, with its steps; a command it ran
// in the background, which runs on after the turn as a subagent does; the questions
// Claude asked you, with your answers, which Claude went on from; and a run holding a
// call that failed.
function staysInView(item: TurnItem) {
  if (item.kind === 'write' || item.kind === 'agent' || item.kind === 'background-command' || item.kind === 'question') return true;
  return item.kind === 'run' && item.steps.some(StepLabels.isFailedCall);
}

// Text Claude wrote between its steps, or a summary of its thinking (step), drawn as a
// reply is, with its links to files from the folder Claude works in (cwd), the thinking
// in its frame. A subagent's are drawn the same way (see AgentStep), in the
// conversation and in the chat's map of its subagents (see AgentMap).
export function renderStepText(step: TextOrThinking, cwd: string | undefined) {
  if (step.type === 'thinking') {
    return (
      <ThinkingStep>
        <ReplyMarkdown text={step.text} cwd={cwd} tone="thinking" />
      </ThinkingStep>
    );
  }
  return <ReplyMarkdown text={step.text} cwd={cwd} />;
}

// A turn's steps as the conversation draws them (items, see turnItems), 10px apart like
// the rest of the turn, or 8px in the fold. A file Claude changed is named by its path
// from the folder Claude works in (cwd), and text Claude wrote is drawn by renderText
// (see renderStepText). enter fades in a run as it forms, while Claude works, and a
// subagent's steps as they come. The step the live row names (liveRowStep, see
// LiveStep.useLiveStep) is left out until it moves up from there. A command in the
// background opens its card through onOpenCommand, given its step's ID. A call that asks
// you questions asks them while claude waits on your answer (asking, for the turn under
// way; see QuestionStep).
function renderItems(
  items: TurnItem[],
  cwd: string | undefined,
  enter: boolean,
  renderText: (step: TextOrThinking) => ReactNode,
  onOpenCommand?: (id: string) => void,
  liveRowStep?: ToolStep,
  asking?: Asking,
) {
  return items.map((item) => {
    if (item.kind === 'run') {
      const shown = item.steps.filter((step) => step !== liveRowStep);
      return shown.length > 0 && <StepRun key={item.key} steps={shown} enter={enter} />;
    }
    if (item.kind === 'write') return item.step !== liveRowStep && <WriteStep key={item.key} step={item.step} cwd={cwd} />;
    if (item.kind === 'question') {
      const request = asking?.requests.find((each) => each.toolUseId === item.step.id);
      return <QuestionStep key={item.key} step={item.step} request={request} runId={asking?.runId} onAnswer={asking?.onAnswer} />;
    }
    if (item.kind === 'background-command') {
      const { id } = item.step;
      return item.step !== liveRowStep && <BackgroundCommandStep key={item.key} step={item.step} onOpen={onOpenCommand ? () => onOpenCommand(id) : undefined} />;
    }
    if (item.kind === 'agent') {
      return <AgentStep key={item.key} step={item.step} steps={item.steps} live={enter} renderText={renderText} />;
    }
    return <Fragment key={item.key}>{renderText(item.step)}</Fragment>;
  });
}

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
// Rollback.points), which gives a reply its row even when it has no text to copy, so a
// turn that only changed files isn't left without a way back.
//
// Drawn again only when one of these changes: a message stays the same once it's in the
// conversation, so the steps Claude takes, which come in many times a second when many
// chats are working, redraw only the end of the conversation, not every message before
// it. renderText, onRollback, onFork, onOpenCommand and onSendAgain are the list's, which
// stay the same functions from one render to the next (see MessageList and TurnHandlers).
interface TurnProps {
  message: ChatMessage;
  index: number;
  cwd: string | undefined;
  working: boolean;
  waiting: boolean;
  latest: boolean;
  endsConversation: boolean;
  rollbackable: boolean;
  reduceMotion: boolean | null;
  signInHost?: Host;
  renderText: (step: TextOrThinking) => ReactNode;
  onRollback?: (index: number) => void;
  onFork?: (index: number) => Promise<ForkResult | undefined>;
  onOpenCommand?: (id: string) => void;
  onSendAgain?: (account: string | undefined) => void;
}

const Turn = memo(function Turn({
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
}: TurnProps) {
  // A message saved when the app last closed (restored) is drawn in place.
  if (message.role === 'user') {
    return (
      <>
        <UserMessage text={message.text} at={message.at} files={message.files} restored={message.restored} />
        {message.signedIn && <SignedInLine account={message.signedIn.account} restored={message.restored} />}
      </>
    );
  }
  const items = turnItems(message.steps ?? []);
  const folded: TurnItem[] = message.workedMs === undefined ? [] : items.filter((item) => !staysInView(item));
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
          <WorkedFor durationMs={message.workedMs}>{folded.length > 0 ? renderItems(folded, cwd, false, renderText, onOpenCommand) : undefined}</WorkedFor>
        </motion.div>
      )}
      {renderItems(kept, cwd, false, renderText, onOpenCommand)}
      {message.role === 'claude' ? (
        // A reply is one hover area with its copy-and-time row, so pointing anywhere on
        // it brings up its time.
        <div className="group/message">
          <ReplyMarkdown text={message.text} cwd={cwd} />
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
      ) : (
        <TurnError text={message.text} />
      )}
    </>
  );
});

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
  const renderText = useCallback((step: TextOrThinking) => renderStepText(step, cwd), [cwd]);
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
            {workingSince !== null &&
              renderItems(turnItems(steps), cwd, true, renderText, onOpenCommand ? handlers.openCommand : undefined, liveStep, asking)}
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
