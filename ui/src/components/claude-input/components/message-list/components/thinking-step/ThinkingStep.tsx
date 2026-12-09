// Adapted from the reference design's block for an agent's reasoning; see
// THIRD_PARTY_NOTICES.md. Modified from the original: a frame for the summary, which
// the conversation draws with its replies' Markdown (children), with an icon from our
// set, and without the state of a summary still coming in, as claude sends each one
// whole.

import type { ReactNode } from 'react';
import { MessageDots } from '@mynaui/icons-react';

// The summary of Claude's thinking that claude sometimes sends between its steps: on a
// 2px rail at its left, 12px in, a 14px mark and "Thought" in 11px grey over the summary
// (children), whose text is grey too (drawn with ReplyMarkdown's tone="thinking"). The
// chat's grey is 64% of near-black.
interface ThinkingStepProps {
  children: ReactNode;
}

export function ThinkingStep({ children }: ThinkingStepProps) {
  return (
    <div className="flex gap-2.5 border-l-2 border-border-strong py-0.5 pl-3">
      <MessageDots size={14} stroke={2} aria-hidden="true" className="mt-[3px] shrink-0 text-chat-muted" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="text-caption text-chat-muted">Thought</span>
        </div>
        {children}
      </div>
    </div>
  );
}
