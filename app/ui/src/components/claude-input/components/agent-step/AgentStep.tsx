// A subagent, drawn as the Claude Code extension for VS Code draws one, as the user
// asked. Our own code, written to look as the extension does, with the chat's colours
// and text styles.

import { memo, type ReactNode } from 'react';
import { AgentDot } from '@/components/claude-input/components/AgentDot';
import { Subagents } from '@/components/claude-input/lib/subagents';
import type { Step, ToolStep, WrittenStep } from '@/lib/bridge';
import { StepKinds } from '@/lib/stepKinds';
import { TimelineStep } from './components/timeline-step/TimelineStep';
import { TimelineEnd } from './lib/timelineEnd';

// The tools the extension leaves out of the conversation: ToolSearch, which only loads
// the tools Claude asks for.
const HIDDEN_TOOLS = new Set(['ToolSearch']);

// A subagent: the call that started it (step) and the steps it took (steps, see
// src/components/claude-input/lib/tab-claude-manager/tab-claude/claude-steps/claudeSteps.main.ts), on a timeline, each entry with a dot
// that blinks while it runs and turns green once it went fine, or red when it failed,
// which each entry draws itself (see TimelineStep), told whether it's first and last. The call comes first, as "Agent:" and the description Claude gave the
// subagent, with the prompt it was given in a box under it, cut to about three lines
// until you click it, and under that, for a subagent in the background, how it's doing
// (see BackgroundLine). Under it come the steps the subagent takes, as it takes them,
// each drawn as the extension draws it (see TimelineStep), its text and thinking by
// renderText, as the conversation draws Claude's own. What the subagent answered isn't
// shown, as there: Claude's reply passes it on. Only when the call failed does the box
// say why.
//
// live says the turn is under way: its entries fade in as they come, and a call still
// running then blinks, where once the turn is over it shows as failed.
//
// The subagent is drawn again only when its call or steps change: the conversation
// hands it a new list of steps each time it's drawn, which is many times a second while
// chats work, with each step the same unless claude changed it (see sameAgent).
interface AgentStepProps {
  step: ToolStep;
  steps: Step[];
  live?: boolean;
  renderText: (step: WrittenStep) => ReactNode;
}

// Whether a subagent is given what it was before: the same call and steps, each
// unchanged.
function sameAgent(before: AgentStepProps, after: AgentStepProps) {
  return (
    before.step === after.step &&
    before.live === after.live &&
    before.renderText === after.renderText &&
    before.steps.length === after.steps.length &&
    before.steps.every((step, index) => step === after.steps[index])
  );
}

export const AgentStep = memo(function AgentStep({ step, steps, live = false, renderText }: AgentStepProps) {
  const shown = steps.filter((each) => !(StepKinds.isTool(each) && HIDDEN_TOOLS.has(each.tool)));
  return (
    <div className="flex min-w-0 max-w-full flex-col">
      <TimelineStep
        step={step}
        live={live}
        first
        last={shown.length === 0}
        renderText={renderText}
        footer={<BackgroundLine step={step} live={live} />}
      />
      {shown.map((each, index) => (
        <TimelineStep key={each.id} step={each} live={live} last={index === shown.length - 1} renderText={renderText} />
      ))}
    </div>
  );
}, sameAgent);

// What the extension shows under the box of an agent call whose subagent works in the
// background: how it's doing, beside its dot, as a caption in the chat's grey, 2px above
// and below, or none below when it ends the timeline (TimelineEnd.ENDS_TIMELINE):
// "Working in the background", with what it's doing as claude says it, or how it ended.
interface BackgroundLineProps {
  step: ToolStep;
  live: boolean;
}

function BackgroundLine({ step, live }: BackgroundLineProps) {
  if (!step.agent?.background) return null;
  const state = Subagents.agentState(step, live);
  const activity = step.agent.activity;
  const label = state === 'working' ? `Working in the background${activity ? `: ${activity}` : ''}` : Subagents.STATE_LABELS[state];
  return (
    <p className={`my-0.5 flex max-w-full items-center gap-1.5 text-caption text-chat-muted ${TimelineEnd.ENDS_TIMELINE}`}>
      <AgentDot state={state} />
      <span className="min-w-0 truncate">{label}</span>
    </p>
  );
}
