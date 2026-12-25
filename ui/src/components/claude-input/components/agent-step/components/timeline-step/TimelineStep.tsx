// One entry on a subagent's timeline (see AgentStep), drawn as the Claude Code extension
// for VS Code draws a step, as the user asked. Our own code, written to look and read
// as the extension's steps do, with the chat's colours and text styles.

import { memo, useState, type ReactNode } from 'react';
import { motion, useReducedMotion, type BezierDefinition } from 'motion/react';
import { Diff } from '@/components/claude-input/components/Diff';
import { Subagents } from '@/components/claude-input/lib/subagents';
import { ToolTitle } from '@/components/claude-input/lib/tool-title/toolTitle';
import { TimelineEnd } from '@/components/claude-input/components/agent-step/lib/timelineEnd';
import type { Step, TextStep, ThinkingStep, ToolStep } from '@/lib/bridge';
import { LoopAnimation } from '@/lib/loopAnimation';
import { ToolCallBox } from './components/tool-call-box/ToolCallBox';
import type { Todo } from './lib/Todo';

const EASE: BezierDefinition = [0.22, 1, 0.36, 1]; // ease-out-quint

// Escape sequences a terminal reads as colours and cursor moves, which would show
// here as clutter such as [0m.
const ANSI = /\x1b\[[0-?]*[ -/]*[@-~]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g;

// The chat's grey, 64% of near-black, for what a step did, as a step's row names it; and
// what it did it to, at 65%, a little darker.
const MUTED = 'text-chat-muted';
const TARGET = 'text-step-target';

// The state an entry's dot shows (see TimelineStep.css), as the extension works it out: a
// call under way while the turn is (live), one that went fine or failed once its
// result came, and as failed both one you stopped, which the extension shows as cut
// short, and, once the turn is over, one that never got a result. Text and thinking
// have none.
function dotState(step: Step, live: boolean) {
  if (step.type !== 'tool') return 'none';
  if (step.status === 'running') return live ? 'running' : 'failed';
  return step.status === 'done' ? 'done' : 'failed';
}

// A running entry's dot (its ::before, see TimelineStep.css) blinks: gone halfway through
// each second and back, at an even pace. Run with element.animate rather than as a CSS
// animation, so it keeps off the page's main thread (see LoopAnimation.useLoopAnimation).
const BLINK: Keyframe[] = [{ opacity: 1 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }];

// One entry (step, see src/components/claude-input/lib/tab-claude/claude-steps/claudeSteps.main.ts): the call that
// started the subagent, or a step the subagent took. A tool call has its title (see
// ToolTitle.of) on a 20px row, as a step's row in the conversation has it, then what came
// of it under it, as the extension shows each tool (see Body), and then footer, when
// there is one. Text and thinking are drawn by renderText, as the conversation draws
// Claude's own. It draws its own dot and its piece of the line that joins the dots
// (TimelineStep.css), by whether it's the timeline's first entry (first) and its last
// (last). While the turn is under way (live), an entry fades in over 200ms as it comes.
// It's drawn again only when one of these changes, not each time the subagent gets a
// new step.
interface TimelineStepProps {
  step: Step;
  live?: boolean;
  first?: boolean;
  last?: boolean;
  footer?: ReactNode;
  renderText: (step: TextStep | ThinkingStep) => ReactNode;
}

export const TimelineStep = memo(function TimelineStep({
  step,
  live = false,
  first = false,
  last = false,
  footer,
  renderText,
}: TimelineStepProps) {
  const reduceMotion = useReducedMotion();
  const state = dotState(step, live);
  const blink = LoopAnimation.useLoopAnimation<HTMLDivElement>(BLINK, { duration: 1000, pseudoElement: '::before' }, state === 'running');
  return (
    <motion.div
      ref={blink}
      initial={reduceMotion || !live ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: reduceMotion ? 0 : 0.2, ease: EASE }}
      data-state={state}
      data-first={first || undefined}
      data-last={last || undefined}
      className="timeline-step min-w-0 max-w-full"
    >
      {step.type === 'tool' ? (
        <>
          <Title step={step} />
          <Body step={step} />
          {footer}
        </>
      ) : (
        renderText(step)
      )}
    </motion.div>
  );
});

// A tool call's title, in the extension's words: "Agent: Say hello", "Bash Print hello",
// "Read notes.txt (lines 1-20)". It's set as a step's row in the conversation sets one
// (see StepRow), as the user asked: 12px text on a 20px row, the tool's name in the
// chat's grey and what it acted on a little darker, with any note after it in the grey.
// Up to two lines, then truncated.
interface TitleProps {
  step: ToolStep;
}

function Title({ step }: TitleProps) {
  const { name, detail, note } = ToolTitle.of(step);
  return (
    <div className={`line-clamp-2 max-w-full py-0.5 text-small break-words ${MUTED}`}>
      {name}
      {detail ? (
        <>
          {' '}
          <span className={`break-all ${TARGET}`}>{detail}</span>
        </>
      ) : null}
      {note ? ` ${note}` : null}
    </div>
  );
}

// The text of a command's result as claude gave it: its exit code first when it
// exited non-zero, then what it printed.
function commandOutput(step: ToolStep) {
  const printed = (step.output ?? '').replace(ANSI, '').replace(/\r\n?/g, '\n');
  return step.exitCode ? `Exit code ${step.exitCode}\n${printed}` : printed;
}

// A tool's input or answer that was too big to keep (see payload in
// src/components/claude-input/lib/tab-claude/claude-steps/claudeSteps.main.ts), in words: what it was and how big.
function cutNote(what: string, size: number) {
  const kb = size < 1024 ? `${size} B` : `${Math.round(size / 1024)} KB`;
  return `This ${what} (${kb}) was larger than the app keeps, so it wasn't kept.`;
}

// What a call was given, as JSON, for a tool the extension has no drawing of its own for.
function inputRow(step: ToolStep) {
  const { cut, size, ...fields } = step.input ?? {};
  if (cut && typeof size === 'number') return { label: 'IN', text: cutNote('input', size) };
  return Object.keys(fields).length > 0 ? { label: 'IN', text: JSON.stringify(fields, null, 2) } : null;
}

// What a call answered, or why it failed.
function outputRow(step: ToolStep) {
  const result = step.result;
  if (typeof result !== 'string' && result?.cut) return { label: 'OUT', text: cutNote('answer', result.size) };
  return typeof result === 'string' && result.trim() ? { label: 'OUT', text: result, error: step.status === 'failed' } : null;
}

// How many files a search found, or how many lines it printed, as the extension says
// it under the search's title.
function searchSummary(tool: string, result: string) {
  const lines = result.split(/\r?\n/).filter((line) => line.trim());
  if (tool === 'Glob') {
    const found = lines.length === 1 && lines[0].trim() === 'No files found' ? 0 : lines.length;
    return found === 0 ? 'No files found' : `Found ${found} ${found === 1 ? 'file' : 'files'}`;
  }
  if (lines.length === 0 || /^No matches found/.test(lines[0].trim())) return 'No matches found';
  return `${lines.length} ${lines.length === 1 ? 'line' : 'lines'} of output`;
}

// What a write did, as the extension says it under its title: how many lines a new
// file has, or how many an edit added or took away.
function writeSummary(step: ToolStep) {
  const verb = step.tool === 'Write' ? 'Write' : 'Edit';
  if (step.status === 'failed') return `${verb} failed`;
  const additions = step.file?.additions ?? 0;
  if (step.tool === 'Write') return `${additions} ${additions === 1 ? 'line' : 'lines'}`;
  const change = additions - (step.file?.deletions ?? 0);
  if (change > 0) return `Added ${change} ${change === 1 ? 'line' : 'lines'}`;
  if (change < 0) return `Removed ${-change} ${change === -1 ? 'line' : 'lines'}`;
  return 'Modified';
}

// What a tool call shows under its title, as the extension draws each tool: the
// subagent's prompt for the call that started it, and why it failed if it did, but not
// what it answered, which Claude's reply passes on; a command with what it printed; a
// read alone; a search with how much it found, which opens onto what it found; a
// fetched page with where from; a write with what it did and its diff (see Diff);
// Claude's todos; and any other tool with what it was given and answered. Why a call
// failed shows in the box when nothing else says it.
interface BodyProps {
  step: ToolStep;
}

function Body({ step }: BodyProps) {
  const failed = step.status === 'failed';
  const result = typeof step.result === 'string' ? step.result : '';
  const errorBox = failed ? <ToolCallBox rows={[outputRow(step)]} /> : null;

  if (Subagents.isAgentCall(step)) {
    const prompt = step.input?.prompt;
    return (
      <ToolCallBox
        rows={[
          typeof prompt === 'string' && prompt ? { label: 'IN', text: step.input.promptCut ? `${prompt}…` : prompt } : null,
          failed ? outputRow(step) : null,
        ]}
      />
    );
  }
  if (step.kind === 'command') {
    const output = step.status === 'running' ? '' : commandOutput(step);
    return (
      <ToolCallBox
        rows={[
          { label: 'IN', text: typeof step.input?.command === 'string' ? step.input.command : '' },
          output.trim() ? { label: 'OUT', text: output, error: failed } : null,
        ]}
      />
    );
  }
  if (step.kind === 'write') {
    if (step.status === 'running') return null;
    return (
      <>
        <OutputLine>{writeSummary(step)}</OutputLine>
        {failed && step.error ? <ToolCallBox rows={[{ label: 'OUT', text: step.error, error: true }]} /> : null}
        {!failed && step.file?.patch ? (
          <div className={`my-2 ${TimelineEnd.ENDS_TIMELINE}`}>
            <Diff patch={step.file.patch} cut={step.file.patchCut} />
          </div>
        ) : null}
      </>
    );
  }
  switch (step.tool) {
    case 'Read':
    case 'Skill':
      return errorBox;
    case 'Glob':
    case 'Grep':
      if (failed) return errorBox;
      return step.status === 'done' ? <OutputLine output={result}>{searchSummary(step.tool, result)}</OutputLine> : null;
    case 'WebFetch':
      if (failed) return errorBox;
      return step.status === 'done' && typeof step.input?.url === 'string' && step.input.url ? (
        <OutputLine>Fetched from {step.input.url}</OutputLine>
      ) : null;
    case 'TodoWrite':
      return (
        <>
          <TodoList todos={step.input?.todos} />
          {errorBox}
        </>
      );
    default:
      // An MCP server's tool shows only what it answered, as in the extension.
      return <ToolCallBox rows={[step.tool?.startsWith('mcp__') ? null : inputRow(step), outputRow(step)]} />;
  }
}

// The line under a title that says what came of a step ("Found 3 files"), as the
// extension words it, 2px above and below, as a caption in the chat's grey. When
// there's more behind it (output), it's a button that's underlined while pointed at,
// and opens onto the output in a box under it, where the extension opens it in an
// editor tab.
interface OutputLineProps {
  children: ReactNode;
  output?: string;
}

function OutputLine({ children, output }: OutputLineProps) {
  const [open, setOpen] = useState(false);
  if (!output?.trim()) return <p className={`my-0.5 max-w-full text-caption break-words ${MUTED} ${TimelineEnd.ENDS_TIMELINE}`}>{children}</p>;
  return (
    <>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={[
          'my-0.5 block max-w-full cursor-pointer text-left text-caption break-words outline-none hover:underline focus-visible:underline',
          MUTED,
          TimelineEnd.ENDS_TIMELINE,
        ].join(' ')}
      >
        {children}
      </button>
      {open ? <ToolCallBox rows={[{ label: 'OUT', text: output }]} /> : null}
    </>
  );
}

// Claude's todos (todos: { content, status }), as the extension lists them: each item in
// 12px text beside a 12px box, 4px apart, with 8px above and below. A done item has a
// tick in its box, and it and its words are faded, its words struck through; the one in
// progress has a star in its box.
interface TodoListProps {
  // The list Claude gave TodoWrite, as it came from claude, so it's checked to be one.
  todos: unknown;
}

function TodoList({ todos }: TodoListProps) {
  if (!Array.isArray(todos) || todos.length === 0) return null;
  // Each item is taken to be one as TodoWrite takes it (Todo), which is how Claude
  // writes them: what it gives a tool keeps to the tool's schema.
  return (
    <ul className="flex flex-col gap-1 py-2">
      {todos.map((todo: Todo, index) => {
        const done = todo.status === 'completed';
        const underway = todo.status === 'in_progress';
        return (
          <li key={index} className={`flex items-start gap-2 text-small text-foreground ${done ? 'opacity-70' : ''}`}>
            <span
              aria-hidden="true"
              className="mt-0.5 flex size-3 shrink-0 items-center justify-center rounded-[2px] border border-todo-border bg-card text-caption"
            >
              {done ? '✓' : underway ? '✽' : null}
            </span>
            <span className={`min-w-0 flex-1 break-words ${done ? `line-through opacity-70 ${MUTED}` : ''}`}>
              {todo.content}
              {done || underway ? <span className="sr-only">{done ? ' (done)' : ' (in progress)'}</span> : null}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
