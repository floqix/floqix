// Adapted from the reference design's choice of the step its live row names; see
// THIRD_PARTY_NOTICES.md. Modified from the original: written for the steps this app
// keeps (see src/components/claude-input/claudeSteps.main.ts); a subagent never named
// there, as it shows in the conversation while it works, as the Claude Code extension
// for VS Code shows it; and without its cases for approvals and a chat reopened while a
// turn runs.

import { useEffect, useRef, useState } from 'react';
import { Subagents } from '@/components/claude-input/subagents';
import type { Step, ToolStep } from '@/lib/bridge';
import { ClaudeSteps } from './claudeSteps';

// The tool call the live row names in place of its own place in the conversation (see
// ThinkingRow).
export class LiveStep {
  // How long a step stays on the live row once it shows there. claude reports a tool call
  // when Claude makes it and again when it's done, with nothing in between, and a quick
  // one is done within a second: without a floor the row would never name it.
  private static readonly MIN_MS = 900;

  // The tool call the live row names while Claude works (live) on steps: the newest one
  // that's running. Once none is, the newest stays on the row until it has been there
  // MIN_MS, so each one shows beside the lattice before it moves up into the
  // conversation. Only one that went fine stays: one that failed goes straight to its
  // place, which says so. Undefined while there's none, when the row says "Thinking".
  //
  // A subagent's call, and the steps it takes, are never named: the subagent shows in the
  // conversation as it works (see AgentStep).
  static useLiveStep(steps: Step[], live: boolean) {
    const [, setTick] = useState(0);
    // When each step first showed on the row (Date.now() times), by its ID.
    const shownAt = useRef(new Map<string, number>());
    const calls = live ? steps.filter((step): step is ToolStep => step.type === 'tool' && !step.parent && !Subagents.isAgentCall(step)) : [];
    const now = Date.now();
    let step = calls.findLast(ClaudeSteps.stepInProgress);
    const latest = calls.at(-1);
    if (!step && latest?.status === 'done') {
      const since = shownAt.current.get(latest.id);
      if (since === undefined || now - since < LiveStep.MIN_MS) step = latest;
    }
    if (step && !shownAt.current.has(step.id)) shownAt.current.set(step.id, now);

    // A finished step on the row moves up once its time is out.
    const holding = step && !ClaudeSteps.stepInProgress(step) ? step.id : undefined;
    useEffect(() => {
      if (!holding) return;
      const since = shownAt.current.get(holding) ?? Date.now();
      const timer = setTimeout(() => setTick((tick) => tick + 1), Math.max(0, since + LiveStep.MIN_MS - Date.now()) + 20);
      return () => clearTimeout(timer);
    }, [holding]);
    return step;
  }
}
