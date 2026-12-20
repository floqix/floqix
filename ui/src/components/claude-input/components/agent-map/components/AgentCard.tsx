// A subagent's card, over the chat's map of its subagents (see AgentMap), as the Claude
// Code extension for VS Code draws one, as the user asked. Our own code, written to work
// as the extension's card does, in the app's popup, with its colours and text styles.

import { useState, type ReactNode, type RefObject } from 'react';
import { AgentDot } from '@/components/claude-input/components/AgentDot';
import { AgentStep } from '@/components/claude-input/components/agent-step/AgentStep';
import { MapText } from '@/components/claude-input/components/agent-map/mapText';
import { Subagents } from '@/components/claude-input/subagents';
import type { Subagent } from '@/components/claude-input/lib/interfaces/Subagent';
import { ToolTitle } from '@/components/claude-input/toolTitle';
import { CollapseChevron } from '@/components/common/CollapseChevron';
import { DIALOG_BUTTONS, Dialog } from '@/components/common/dialog/Dialog';
import type { Step, TextStep, ThinkingStep, ToolStep } from '@/lib/bridge';

// The tools the extension leaves out of a subagent's calls: ToolSearch, which only loads
// the tools Claude asks for.
const HIDDEN_TOOLS = new Set(['ToolSearch']);

// The subagent's tool calls, as the card lists them.
function toolCalls(steps: Step[]) {
  return steps.filter((step): step is ToolStep => step.type === 'tool' && !HIDDEN_TOOLS.has(step.tool));
}

// A subagent (subagent, see Subagent) and what it's done, in a popup over the map, titled
// with its dot and name. Under the title, in the grey: its state, its type, its model and
// whether it works in the foreground or the background, such as "Working ·
// general-purpose · Opus 5.5 · foreground"; who started it, "Spawned by the main agent"
// or by the subagent that did (parent); and its figures (see MapText.agentFigures),
// counting up each second while it works (now).
//
// Under them, while it works, what it's doing now (see NowLine); once it failed, why; and
// once it finished, its last words, its report, drawn by renderText as the conversation
// draws text. Then its prompt, open while it works, and the tool calls it has made, each
// folding away under its heading, and at the bottom "Open transcript" and, while it
// works, "Stop agent". The back arrow, Escape or a click outside goes back to the map
// (onBack), and focus to its row there (returnFocusTo); the ✕ closes the map with it
// (onClose).
//
// "Open transcript" turns the card into the subagent's transcript, its prompt and steps
// as the conversation shows them (see AgentStep), in the wider popup, under the same
// title and lines; the back arrow, Escape or a click outside then goes back to the card.
interface AgentCardProps {
  open: boolean;
  subagent: Subagent;
  parent: Subagent | undefined;
  now: number;
  runId: string | null;
  renderText: (step: TextStep | ThinkingStep) => ReactNode;
  returnFocusTo: RefObject<HTMLElement | null>;
  onBack: () => void;
  onClose: () => void;
}

export function AgentCard({ open, subagent, parent, now, runId, renderText, returnFocusTo, onBack, onClose }: AgentCardProps) {
  const [transcript, setTranscript] = useState(false);
  const { call, state, steps, live } = subagent;
  const details = call.agent;
  const working = state === 'working';
  const prompt = typeof call.input?.prompt === 'string' && call.input.prompt ? `${call.input.prompt}${call.input.promptCut ? '…' : ''}` : '';
  const failure = state === 'failed' && typeof call.result === 'string' && call.result.trim() ? call.result.trim() : '';
  const report = state === 'finished' ? steps.findLast((step): step is TextStep => step.type === 'text') : undefined;
  const calls = toolCalls(steps);
  const facts = [
    Subagents.STATE_LABELS[state],
    details?.type,
    details?.model,
    details?.background === undefined ? undefined : details.background ? 'background' : 'foreground',
  ].filter((fact) => fact !== undefined);
  const figures = MapText.agentFigures(subagent, now);

  function handleOpenChange(next: boolean) {
    if (next) return;
    if (transcript) setTranscript(false);
    else onBack();
  }

  return (
    <Dialog
      open={open}
      onOpenChange={handleOpenChange}
      back
      onCloseBoth={onClose}
      wide={transcript}
      returnFocusTo={returnFocusTo}
      title={
        <span className="flex min-w-0 items-center gap-2">
          <AgentDot state={state} />
          <span className="truncate">{MapText.agentName(subagent)}</span>
        </span>
      }
      description={
        <>
          <span className="block">{facts.join(' · ')}</span>
          <span className="block">Spawned by {parent ? MapText.agentName(parent) : 'the main agent'}</span>
          {figures && <span className="block tabular-nums">{figures}</span>}
        </>
      }
    >
      <div className="min-h-0 overflow-y-auto px-5 pb-5 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]">
        {transcript ? (
          <AgentStep step={call} steps={steps} live={live} renderText={renderText} />
        ) : (
          <div className="flex flex-col gap-3">
            {working && <NowLine steps={steps} live={live} activity={details?.activity} />}
            {failure && <p className="text-control break-words whitespace-pre-wrap text-destructive">{failure}</p>}
            {report && <div>{renderText(report)}</div>}
            {prompt && (
              <Section title="Prompt" defaultOpen={working}>
                <pre className="mt-2 rounded-md border border-border bg-background p-2 font-mono text-caption-relaxed break-words whitespace-pre-wrap text-foreground">
                  {prompt}
                </pre>
              </Section>
            )}
            <Section title={`Tool calls (${callCount(calls.length, details?.toolUses, working)})`} defaultOpen>
              {calls.length > 0 && (
                <ul className="mt-2 flex flex-col gap-1">
                  {calls.map((each) => (
                    <li key={each.id} className="flex min-w-0 items-center gap-1.5 text-control">
                      {live && each.status === 'running' ? <AgentDot state="working" /> : <span aria-hidden="true" className="size-2 shrink-0" />}
                      <ToolName step={each} />
                    </li>
                  ))}
                </ul>
              )}
            </Section>
            <Actions taskId={working && live ? details?.taskId : undefined} runId={runId} onOpenTranscript={() => setTranscript(true)} />
          </div>
        )}
      </div>
    </Dialog>
  );
}

// How many tool calls the card lists (shown), and how many claude says the subagent has
// made (made), when it says more: "3", or "3 of 14 shown". While the subagent works, the
// calls it's making are still on their way, so the extension says so only when more than
// ten are missing.
function callCount(shown: number, made: number | undefined, working: boolean) {
  return made !== undefined && made - shown > (working ? 10 : 0) ? `${shown} of ${made} shown` : String(shown);
}

// A tool call, as the extension names it on the card (see ToolTitle.of): its tool's name,
// medium, then what it acted on and any note, cut short with an ellipsis when too long.
interface ToolNameProps {
  step: ToolStep;
}

function ToolName({ step }: ToolNameProps) {
  const { name, detail, note } = ToolTitle.of(step);
  return (
    <span className="min-w-0 truncate text-foreground">
      <span className="font-medium">{name}</span>
      {detail ? ` ${detail}` : null}
      {note ? ` ${note}` : null}
    </span>
  );
}

// What a subagent at work is doing now, first under the lines under the title: the call
// it's waiting on, after "Now" in the grey, such as "Now PowerShell Wait 5 minutes", or
// else what claude last said it was doing (activity), or nothing. Only the calls of the
// turn under way (live) can still be running.
interface NowLineProps {
  steps: Step[];
  live: boolean;
  activity: string | undefined;
}

function NowLine({ steps, live, activity }: NowLineProps) {
  const call = live ? toolCalls(steps).findLast((step) => step.status === 'running') : undefined;
  if (call) {
    return (
      <p className="flex min-w-0 gap-1 text-control">
        <span className="shrink-0 text-muted-foreground">Now</span>
        <ToolName step={call} />
      </p>
    );
  }
  return activity ? <p className="text-control break-words text-foreground">{activity}</p> : null;
}

// A part of the card that folds away under its heading (title), a button with a chevron
// that points down while it's open and right while it's folded, open to start with when
// defaultOpen is set, as the extension's are. Keyboard focus shows a 2px grey outline 2px
// out.
interface SectionProps {
  title: string;
  defaultOpen: boolean;
  children: ReactNode;
}

function Section({ title, defaultOpen, children }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex cursor-pointer items-center gap-0.5 rounded-sm text-control text-foreground outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <CollapseChevron open={open} tone="muted" />
        {title}
      </button>
      {open && children}
    </div>
  );
}

// The card's buttons, side by side and as wide as each other, 16px under the rest, where
// the card's parts are 12px apart, as the extension spaces them: "Open transcript"
// (onOpenTranscript), in the popup's grey, and, for a subagent at work in the run working
// now (runId) that claude has named (taskId), "Stop agent", in its red, which asks claude
// to stop it, as the extension's does, and says "Stopping…" until claude answers. When
// it couldn't, a line in red under them says so.
interface ActionsProps {
  taskId: string | undefined;
  runId: string | null;
  onOpenTranscript: () => void;
}

function Actions({ taskId, runId, onOpenTranscript }: ActionsProps) {
  const [stopping, setStopping] = useState(false);
  const [failed, setFailed] = useState(false);

  function handleStop() {
    if (!taskId || !runId) return;
    setStopping(true);
    setFailed(false);
    window.claude.stopAgent({ runId, taskId }).then((result) => {
      setStopping(false);
      if (result.error) setFailed(true);
    });
  }

  return (
    <>
      <div className="mt-1 grid auto-cols-fr grid-flow-col gap-2">
        <button type="button" onClick={onOpenTranscript} className={DIALOG_BUTTONS.secondary}>
          Open transcript
        </button>
        {taskId && runId && (
          <button type="button" disabled={stopping} onClick={handleStop} className={DIALOG_BUTTONS.destructive}>
            {stopping ? 'Stopping…' : 'Stop agent'}
          </button>
        )}
      </div>
      {failed && (
        <p role="alert" className="mt-2 text-small text-destructive">
          The agent could not be stopped. It may have finished already.
        </p>
      )}
    </>
  );
}
