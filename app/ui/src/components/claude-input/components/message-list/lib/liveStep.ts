// Adapted from the reference design's choice of the step its live row names; see
// THIRD_PARTY_NOTICES.md. Modified from the original: written for the steps this app
// keeps (see src/components/claude-input/lib/tab-claude-manager/tab-claude/claude-steps/claudeSteps.main.ts); a subagent never named
// there, as it shows in the conversation while it works, as the Claude Code extension
// for VS Code shows it; and without its cases for approvals and a chat reopened while a
// turn runs.

import { useEffect, useRef, useState } from 'react';
import { Subagents } from '@/components/claude-input/lib/subagents';
import type { Step, ToolStep } from '@/lib/bridge';
import { StepKinds } from '@/lib/stepKinds';
import { StepLabels } from './step-labels/stepLabels';

// The tool call the live row names in place of its own place in the conversation (see
// ThinkingRow).
export class LiveStep {
  // How long a step stays on the live row once it shows there. claude reports a tool call
  // when Claude makes it and again when it's done, with nothing in between, and a quick
  // one is done within a second: without a floor the row would never name it.
  private static readonly MIN_MS = 900;
  // The row is drawn again this long after a finished step's time on it is out, so the
  // step has surely had its time by then.
  private static readonly REDRAW_AFTER_MS = 20;

  // When each step first showed on the row (Date.now() times), by its ID.
  private readonly shownAt = new Map<string, number>();

  // The tool call the live row names while Claude works (live) on steps: the newest one
  // that's running. Once none is, the newest stays on the row until it has been there
  // MIN_MS, so each one shows beside the lattice before it moves up into the
  // conversation. Only one that went fine stays: one that failed goes straight to its
  // place, which says so. Undefined while there's none, when the row says "Thinking".
  //
  // A subagent's call, and the steps it takes, are never named: the subagent shows in the
  // conversation as it works (see AgentStep). Nor is a call that asks you questions.
  static useLiveStep(steps: Step[], live: boolean) {
    const [, setNow] = useState(0);
    const row = useRef<LiveStep | null>(null);
    row.current ??= new LiveStep();
    const step = row.current.named(live ? steps : [], Date.now());

    // A finished step on the row moves up once its time is out.
    const holding = step && !StepLabels.stepInProgress(step) ? step.id : undefined;
    useEffect(() => {
      if (!holding) return;
      const timer = setTimeout(() => setNow(Date.now()), row.current?.timeLeft(holding) ?? 0);
      return () => clearTimeout(timer);
    }, [holding]);
    return step;
  }

  // The tool call the row names among steps, now (a Date.now() time): the newest that's
  // running, or else the newest, if it went fine and hasn't had its time on the row.
  private named(steps: Step[], now: number) {
    const calls = steps.filter(LiveStep.isNamed);
    const latest = calls.at(-1);
    const step = calls.findLast(StepLabels.stepInProgress) ?? (latest && this.stillShows(latest, now) ? latest : undefined);
    if (step && !this.shownAt.has(step.id)) this.shownAt.set(step.id, now);
    return step;
  }

  // Whether a step (latest) that's no longer running stays on the row, now: it went fine,
  // and hasn't been there MIN_MS, or hasn't shown there yet.
  private stillShows(latest: ToolStep, now: number) {
    if (latest.status !== 'done') return false;
    const since = this.shownAt.get(latest.id);
    return since === undefined || now - since < LiveStep.MIN_MS;
  }

  // How long until the step on the row (id) has had its time there, in ms, and a little
  // more.
  private timeLeft(id: string) {
    const since = this.shownAt.get(id) ?? Date.now();
    return Math.max(0, since + LiveStep.MIN_MS - Date.now()) + LiveStep.REDRAW_AFTER_MS;
  }

  // A tool call the row can name: Claude's own, not a subagent's call or a step one takes,
  // nor a call that asks you questions, which the conversation asks where it is (see
  // QuestionStep).
  private static isNamed(step: Step): step is ToolStep {
    return StepKinds.isTool(step) && !step.parent && !Subagents.isAgentCall(step) && step.kind !== 'question';
  }
}
