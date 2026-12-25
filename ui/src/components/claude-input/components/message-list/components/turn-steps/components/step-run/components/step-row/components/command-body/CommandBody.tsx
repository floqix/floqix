// Adapted from the reference design's opened command step; see THIRD_PARTY_NOTICES.md.
// Modified from the original: written for the steps this app keeps (see
// src/components/claude-input/lib/tab-claude/claude-steps/claudeSteps.main.ts), without the line above the command
// that says why it ran, which the row's own label already says here, what Claude typed
// into the command, or fetching the whole of a long output.

import { useMemo } from 'react';
import type { ToolStep } from '@/lib/bridge';

// Escape sequences a terminal reads as colours and cursor moves, which would show
// here as clutter such as [0m.
const ANSI = /\x1b\[[0-?]*[ -/]*[@-~]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)/g;

// What a command step opens onto: one soft card (CommandBody.css) with the command on a
// slightly darker band, and under a hairline what it printed, in the chat's grey, up to
// 256px tall before it scrolls. Both are 11px mono, and neither shows a scrollbar. Only
// the last 400 lines show, which is where a build or a test run says how it went, with a
// note under them when that's not all of it.
interface CommandBodyProps {
  step: ToolStep;
}

export function CommandBody({ step }: CommandBodyProps) {
  const output = useMemo(() => (step.output ?? '').replace(ANSI, '').replace(/\r\n?/g, '\n'), [step.output]);
  const lines = output.split('\n');
  const shown = lines.length > 400 ? lines.slice(-400).join('\n') : output;
  const cut = step.outputCut || shown.length < output.length;

  return (
    <div className="step-command mt-1 flex min-w-0 flex-col overflow-hidden rounded-lg border">
      <pre
        className={[
          'step-command-line overflow-x-auto px-3 py-2 font-mono text-caption-relaxed',
          output.trim() ? 'border-b border-divider' : '',
        ].join(' ')}
      >
        {typeof step.input?.command === 'string' ? step.input.command : null}
      </pre>
      {output.trim() ? (
        <>
          <pre className="step-command-output max-h-64 overflow-auto px-3 py-2 font-mono text-caption-relaxed text-chat-muted">
            {shown}
          </pre>
          {cut ? <p className="px-2.5 py-1 text-small text-chat-muted">Showing the end of this large output.</p> : null}
        </>
      ) : null}
    </div>
  );
}
