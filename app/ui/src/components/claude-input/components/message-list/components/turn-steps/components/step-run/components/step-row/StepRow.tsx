// Adapted from the reference design's row for one of an agent's steps; see
// THIRD_PARTY_NOTICES.md. Modified from the original: written for the steps this app
// keeps (see src/components/claude-input/lib/tab-claude-manager/tab-claude/claude-steps/claudeSteps.main.ts), with icons from our set.

import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  ChevronRight,
  Edit,
  FilePlus,
  FileText,
  Folder,
  Globe,
  ListCheck,
  Search,
  Spinner,
  Terminal,
  Wrench,
  type Icon as MynaIcon,
} from '@mynaui/icons-react';
import type { StepIcon } from '@/components/claude-input/components/message-list/lib/step-labels/step-label-handlers/stepLabel';
import { StepLabels } from '@/components/claude-input/components/message-list/lib/step-labels/stepLabels';
import type { ToolStep } from '@/lib/bridge';
import { LoopAnimation } from '@/lib/loopAnimation';
import { CommandBody } from './components/command-body/CommandBody';
import { ToolBody } from './components/ToolBody';

// The icon beside each kind of step, from our icon set.
const STEP_ICONS: Record<StepIcon, MynaIcon> = {
  read: FileText,
  search: Search,
  find: Search,
  list: Folder,
  web: Globe,
  'file-new': FilePlus,
  write: Edit,
  tool: Wrench,
  todos: ListCheck,
  run: Terminal,
};

// The chat's grey, 64% of near-black; what a step acted on, at 65%; and the theme's red.
const MUTED = 'text-chat-muted';
const TARGET = 'text-step-target';
const RED = 'text-destructive';

// Whether a step has anything to open onto: a command always has its command, and
// another tool what it was called with or answered.
function hasBody(step: ToolStep) {
  if (step.kind === 'command') return Boolean(step.input?.command);
  return Object.keys(step.input ?? {}).length > 0 || step.result !== undefined;
}

// One step Claude took, a tool call (step, see
// src/components/claude-input/lib/tab-claude-manager/tab-claude/claude-steps/claudeSteps.main.ts), on one line: a 12px icon for what
// it did, what it did in the chat's grey ("Read"), and what it did it to after 4px
// ("a.ts", a little darker), then how it went: a spinner while it runs, and once it's
// over, "exit 1" for a command that exited non-zero, "failed" in red for a call that
// failed, or "stopped" in the grey for one you stopped Claude in the middle of. A tool
// this app doesn't know is named by its name, with the MCP server it comes from after
// it. The row is 20px tall, in 12px text, its parts 8px apart.
//
// A chevron at its end says it opens: pressing the row opens it onto the command and
// what it printed (CommandBody), or what the tool was called with and answered
// (ToolBody), over 180ms, and the chevron turns down. It stays as you left it.
interface StepRowProps {
  step: ToolStep;
}

export function StepRow({ step }: StepRowProps) {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const label = StepLabels.stepLabel(step);
  const Icon = label ? STEP_ICONS[label.icon] : undefined;
  const name = label ? undefined : StepLabels.toolName(step);
  const verb = label ? StepLabels.stepVerb(step, label) : name?.tool;
  const failed = StepLabels.isFailedCall(step);
  const opens = hasBody(step);
  // A command's label stays grey when it fails, as its state says so; any other tool's
  // turns red.
  const labelColour = failed && step.kind !== 'command' ? RED : MUTED;

  return (
    <div className="min-w-0 max-w-full">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        disabled={!opens}
        aria-expanded={opens ? open : undefined}
        className="flex w-full min-w-0 cursor-pointer items-center gap-2 py-0.5 pr-1 text-left outline-none select-none disabled:cursor-default"
      >
        {Icon ? <Icon size={12} stroke={2} aria-hidden="true" className={`shrink-0 ${MUTED}`} /> : null}
        {label?.target ? (
          // The space isn't drawn in the flex row, but it keeps the accessible name
          // "Read a.ts" rather than "Reada.ts".
          <span className="flex min-w-0 items-center gap-1">
            <span className={`shrink-0 text-small ${labelColour}`}>{verb}</span>{' '}
            <span className={`min-w-0 truncate text-small ${TARGET}`}>{label.target}</span>
          </span>
        ) : (
          <span className={`min-w-0 truncate text-small ${labelColour}`}>{verb}</span>
        )}
        {name?.server ? <span className={`min-w-0 flex-1 truncate text-small ${MUTED}`}>· {name.server}</span> : null}
        <StepState step={step} />
        {opens && (step.kind === 'command' || (step.status === 'done' && !failed)) ? (
          <ChevronRight
            size={12}
            stroke={2}
            aria-hidden="true"
            className={`shrink-0 transition-transform duration-150 motion-reduce:transition-none ${MUTED} ${open ? 'rotate-90' : ''}`}
          />
        ) : null}
      </button>
      <AnimatePresence initial={false}>
        {open && opens ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden rounded-lg"
          >
            {step.kind === 'command' ? <CommandBody step={step} /> : <ToolBody step={step} />}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

// How a step went, after its label: a spinner while it runs; once it's over, nothing
// when it went fine, which is most of the time, "exit 1" for a command that exited
// non-zero, in the grey, "failed" in red, or "stopped" in the grey, set as "failed" is.
interface StepStateProps {
  step: ToolStep;
}

function StepState({ step }: StepStateProps) {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();
  if (step.status === 'running') {
    return <Spinner ref={spin} size={12} stroke={2} aria-label="running" className={`shrink-0 self-center ${MUTED}`} />;
  }
  if (step.status === 'stopped') {
    return step.kind === 'command' ? (
      <span className={`shrink-0 font-mono text-micro ${MUTED}`}>stopped</span>
    ) : (
      <span className={`shrink-0 text-small ${MUTED}`}>stopped</span>
    );
  }
  if (StepLabels.exitedNonZero(step)) {
    return <span className={`shrink-0 font-mono text-micro tabular-nums ${MUTED}`}>exit {step.exitCode}</span>;
  }
  if (!StepLabels.isFailedCall(step)) return null;
  return step.kind === 'command' ? (
    <span className={`shrink-0 font-mono text-micro tabular-nums ${RED}`}>failed</span>
  ) : (
    <span className={`shrink-0 text-small ${RED}`}>failed</span>
  );
}
