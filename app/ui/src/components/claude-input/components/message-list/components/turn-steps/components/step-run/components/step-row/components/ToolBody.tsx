// Adapted from the reference design's opened tool call; see THIRD_PARTY_NOTICES.md.
// Modified from the original: written for the steps this app keeps (see
// src/components/claude-input/lib/tab-claude-manager/tab-claude/claude-steps/claudeSteps.main.ts), with what a tool was called with in
// one colour rather than coloured as code, and a tool's answer always shown as text.

import { CutPayloadNote } from '@/components/claude-input/lib/cutPayloadNote';
import { CutPayloads } from '@/components/claude-input/lib/cutPayloads';
import type { ToolStep } from '@/lib/bridge';

// The text of a cut payload's note: 11px on relaxed lines in the chat's grey, in a
// bordered box.
const NOTE = 'border border-border bg-background px-2.5 py-1.5 text-caption-relaxed text-chat-muted';

// What a tool call opens onto: when it failed, why, in red in a box with a faint red
// edge; under "Arguments", what it was called with, as JSON; and what it answered, as
// text. Each block has a 1px border and 8px corners, and scrolls once it's taller than
// 224px (the input) or 256px (the answer).
interface ToolBodyProps {
  step: ToolStep;
}

export function ToolBody({ step }: ToolBodyProps) {
  const failed = step.status === 'failed';
  const input = step.input ?? {};
  const { cut, size, ...fields } = input;
  const hasInput = Object.keys(input).length > 0;
  const result = step.result;

  return (
    <div className="flex flex-col gap-2 pb-2.5">
      {failed && typeof result === 'string' && result.trim() ? (
        <p className="border border-destructive-border bg-background px-2.5 py-1.5 text-small-relaxed whitespace-pre-wrap text-destructive">
          {result.trim()}
        </p>
      ) : null}
      {hasInput ? (
        <div className="flex flex-col gap-1">
          <span className="text-caption text-chat-muted">Arguments</span>
          {cut && typeof size === 'number' ? (
            <p className={NOTE}>{CutPayloadNote.of('input', size)}</p>
          ) : (
            <pre className="max-h-56 overflow-auto rounded-lg border border-border bg-background px-2.5 py-1.5">
              <code className="font-mono text-small-code text-foreground">{JSON.stringify(fields, null, 2)}</code>
            </pre>
          )}
        </div>
      ) : null}
      {!failed && CutPayloads.isCut(result) ? <p className={NOTE}>{CutPayloadNote.of('answer', result.size)}</p> : null}
      {!failed && typeof result === 'string' && result.trim() ? (
        <pre className="max-h-64 overflow-auto rounded-lg border border-border bg-background px-2.5 py-1.5 whitespace-pre">
          <code className="block font-mono text-small-relaxed whitespace-pre text-chat-muted">{result.replace(/\r\n?/g, '\n')}</code>
        </pre>
      ) : null}
    </div>
  );
}
