// Adapted from the reference design's run of tool calls, and how it sums one up; see
// THIRD_PARTY_NOTICES.md. Modified from the original: written for Claude Code's own
// tools and the steps this app keeps (see
// src/components/claude-input/lib/tab-claude/claude-steps/claudeSteps.main.ts), with icons from our set, and
// without the groups of similar calls inside an open run, subagents' steps, or repeated
// commands drawn as one row.

import { memo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion, type BezierDefinition } from 'motion/react';
import { ChevronRight, Spinner } from '@mynaui/icons-react';
import { StepLabels } from '@/components/claude-input/components/message-list/lib/step-labels/stepLabels';
import type { ToolStep } from '@/lib/bridge';
import { LoopAnimation } from '@/lib/loopAnimation';
import { StepRow } from './components/step-row/StepRow';

const EASE: BezierDefinition = [0.22, 1, 0.36, 1]; // ease-out-quint

// The chat's grey: 64% of near-black.
const MUTED = 'text-chat-muted';

// A tool call that only looks at things: a read, a search, a fetch. A run made only of
// these says "Explored".
const EXPLORING_TOOLS = new Set(['Read', 'Grep', 'Glob', 'LS', 'WebSearch', 'WebFetch']);

// How a run of exploring calls sums itself up, by what each did: "Read 3 files ·
// Searched for 2 patterns". Undefined when one of them is something else.
function explorationSummary(steps: ToolStep[]) {
  // What each call did, in order.
  const kinds: string[] = [];
  for (const step of steps) {
    const label = step.kind === 'tool' ? StepLabels.stepLabel(step) : undefined;
    let kind;
    switch (label?.done) {
      case 'Read':
      case 'Read file':
        kind = 'read';
        break;
      case 'Listed':
      case 'Listed files':
        kind = 'list';
        break;
      case 'Searched for':
        kind = 'search-pattern';
        break;
      case 'Searched files':
        kind = 'search';
        break;
      case 'Found files':
        kind = label.target ? 'find-pattern' : 'find';
        break;
      case 'Searched the web':
      case 'Searched the web for':
        kind = 'web-search';
        break;
      case 'Fetched':
        kind = 'fetch';
        break;
      default:
        return undefined;
    }
    kinds.push(kind);
  }
  const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;
  return [...new Set(kinds)]
    .map((kind) => {
      const count = kinds.filter((each) => each === kind).length;
      switch (kind) {
        case 'read':
          return `Read ${plural(count, 'file', 'files')}`;
        case 'list':
          return count === 1 ? 'Listed files' : `Listed files ${count} times`;
        case 'search-pattern':
          return `Searched for ${plural(count, 'pattern', 'patterns')}`;
        case 'search':
          return count === 1 ? 'Searched files' : `Searched files ${count} times`;
        case 'find-pattern':
          return `Found files matching ${plural(count, 'pattern', 'patterns')}`;
        case 'find':
          return count === 1 ? 'Found files' : `Found files ${count} times`;
        case 'web-search':
          return count === 1 ? 'Searched the web' : `Searched the web ${count} times`;
        default:
          return `Fetched ${plural(count, 'page', 'pages')}`;
      }
    })
    .join(' · ');
}

// How a run of tool calls sums itself up on its one line: by what each did when they
// all only looked at things ("Read 3 files · Searched for 2 patterns"), or else by how
// many there were ("Explored 4 tool calls", "Ran 5 tool calls"), with "updated todos"
// when Claude updated its todos among them.
function runSummary(steps: ToolStep[]) {
  const calls = steps.filter((step) => step.tool !== 'TodoWrite');
  const updatedTodos = calls.length < steps.length;
  if (calls.length === 0) return 'Updated todos';
  if (!updatedTodos) {
    const exploration = explorationSummary(calls);
    if (exploration) return exploration;
  }
  const exploring = calls.every((step) => EXPLORING_TOOLS.has(step.tool));
  const label = `${exploring ? 'Explored' : 'Ran'} ${calls.length} ${calls.length === 1 ? 'tool call' : 'tool calls'}`;
  return updatedTodos ? `${label} · updated todos` : label;
}

// Back-to-back tool calls Claude made (steps), folded to one line that sums them up:
// "Read 3 files · Searched for 2 patterns", or "Ran 5 tool calls", then how many exited
// non-zero, failed or were stopped, a spinner while one runs, and a chevron that turns
// down while the run is open. Opening it lists each call (see StepRow) on a tree's
// lines, over 200ms. It stays folded while Claude works too: the live row names the step
// under way. Only a call that failed shows without being asked for, under the line while
// it's folded. A run of one call is just its row.
//
// enter fades the run in over 200ms as it forms, for one that comes while you watch,
// not one drawn as the chat opens.
//
// The run is drawn again only when its steps change: the conversation hands it a new
// list of them each time it's drawn, which is many times a second while chats work,
// with each step the same unless claude changed it (see sameRun).
interface StepRunProps {
  steps: ToolStep[];
  enter?: boolean;
}

// Whether a run is given what it was before: the same steps, each unchanged.
function sameRun(before: StepRunProps, after: StepRunProps) {
  return (
    before.enter === after.enter &&
    before.steps.length === after.steps.length &&
    before.steps.every((step, index) => step === after.steps[index])
  );
}

export const StepRun = memo(function StepRun({ steps, enter = false }: StepRunProps) {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const spin = LoopAnimation.useSpin<SVGSVGElement>();
  const fold = { duration: reduceMotion ? 0 : 0.2, ease: EASE };
  const entrance = { initial: reduceMotion || !enter ? false : { opacity: 0 }, animate: { opacity: 1 }, transition: fold };
  if (steps.length === 1) {
    return (
      <motion.div {...entrance}>
        <StepRow step={steps[0]} />
      </motion.div>
    );
  }

  const running = steps.some((step) => step.status === 'running');
  const exited = steps.filter(StepLabels.exitedNonZero).length;
  const failed = steps.filter(StepLabels.isFailedCall).length;
  const stopped = steps.filter((step) => step.status === 'stopped').length;

  return (
    <motion.div {...entrance} className="flex flex-col">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center gap-2 py-0.5 pr-1 text-left outline-none select-none"
      >
        <span className={`text-small ${MUTED}`}>{runSummary(steps)}</span>
        {exited > 0 ? <span className={`text-caption ${MUTED}`}>{exited} exited</span> : null}
        {failed > 0 ? <span className={`text-small ${MUTED}`}>{failed} failed</span> : null}
        {stopped > 0 ? <span className={`text-caption ${MUTED}`}>{stopped} stopped</span> : null}
        {running ? <Spinner ref={spin} size={12} stroke={2} aria-hidden="true" className={`shrink-0 ${MUTED}`} /> : null}
        {/* Always there: the line has to read as something that opens. */}
        <ChevronRight
          size={12}
          stroke={2}
          aria-hidden="true"
          className={`shrink-0 transition-transform duration-150 motion-reduce:transition-none ${MUTED} ${open ? 'rotate-90' : ''}`}
        />
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={fold}
            className="overflow-hidden"
          >
            {/* Each row in a box of the run's own, which draws its piece of the tree
                (StepRun.css), so the tree's lines aren't drawn on StepRow's elements. */}
            <div className="step-tree flex flex-col gap-1 pt-1">
              {steps.map((step) => (
                <div key={step.id}>
                  <StepRow step={step} />
                </div>
              ))}
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
      <FailedCalls steps={steps} folded={!open} />
    </motion.div>
  );
}, sameRun);

// The calls in a run that failed, kept in view under its line while it's folded. They
// open and close with the run over 160ms.
interface FailedCallsProps {
  steps: ToolStep[];
  folded: boolean;
}

function FailedCalls({ steps, folded }: FailedCallsProps) {
  const reduceMotion = useReducedMotion();
  const failed = steps.filter(StepLabels.isFailedCall);
  return (
    <AnimatePresence initial={false}>
      {folded && failed.length > 0 ? (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.16, ease: EASE }}
          className="overflow-hidden"
        >
          <div className="flex flex-col gap-1 pt-1">
            {failed.map((step) => (
              <StepRow key={step.id} step={step} />
            ))}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
