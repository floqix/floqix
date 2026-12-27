// Adapted from the reference design's diff of a file an agent changed; see
// THIRD_PARTY_NOTICES.md. Modified from the original: written for the diffs this app
// keeps (see writeResult in src/components/claude-input/lib/tab-claude-manager/tab-claude/claude-steps/claudeSteps.main.ts); an
// unchanged line's leading space dropped, so it lines up with the changed lines; and,
// as the user asked, every line's band as wide as the longest line, and a thin
// scrollbar in place of the system's.

import { memo } from 'react';

// The diff's green and red, and the orange of a note that it was truncated.
const GREEN = 'text-success';
const RED = 'text-destructive';
const ORANGE = 'text-warning';

// A change as a unified diff (patch, see writeResult in
// src/components/claude-input/lib/tab-claude-manager/tab-claude/claude-steps/claudeSteps.main.ts): each line in 12px mono after a 16px
// column for its + or −, an added line on a faint green band with a green +, and a
// removed one on a faint red band with a red −, in a box with a 1px border and 10px
// corners that scrolls once it's taller than 256px or wider than the chat. When the diff
// was truncated (cut), an orange note under it says so. It draws the change under each
// file Claude changes (WriteStep, in message-list/) and under each edit a subagent makes
// (TimelineStep, in agent-step/), and the change Claude asks to make (PermissionPrompt,
// in text-box/). There it's compact: it scrolls once it's taller than 128px, to leave room
// for the conversation. Its corners are rounded, so the canvas it's drawn on doesn't
// show around them on a white card.
//
// The lines sit in one column as wide as the longest of them, or the box if that's
// wider, and every band fills it, as the user asked, so that scrolled sideways no line's
// band stops short of a longer one's. Its scrollbar is the text box's (see
// TextBox.tsx): thin, in near-black at 26%, with no track, in place of the system's,
// which macOS hides until you scroll but Windows draws wide, with arrows.
//
// Drawn again only when what it's given changes, as a diff can be hundreds of lines.
interface DiffProps {
  patch: string;
  cut?: boolean;
  compact?: boolean;
}

export const Diff = memo(function Diff({ patch, cut = false, compact = false }: DiffProps) {
  return (
    <div className="mt-0.5 mb-1 overflow-hidden rounded-lg bg-background">
      <div
        className={[
          'overflow-auto rounded-lg border border-border bg-background py-1 font-mono text-small-code [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]',
          compact ? 'max-h-32' : 'max-h-64',
        ].join(' ')}
      >
        <div className="w-max min-w-full">
          {patch.split('\n').map((line, index) => {
            const kind = line.startsWith('+') ? 'add' : line.startsWith('-') ? 'remove' : 'context';
            return (
              <div
                key={index}
                className={[
                  'flex px-2.5 whitespace-pre',
                  kind === 'add' ? 'bg-diff-added' : '',
                  kind === 'remove' ? 'bg-diff-removed' : '',
                ].join(' ')}
              >
                <span aria-hidden="true" className={`w-4 shrink-0 text-center select-none ${kind === 'add' ? GREEN : ''} ${kind === 'remove' ? RED : ''}`}>
                  {kind === 'add' ? '+' : kind === 'remove' ? '-' : ' '}
                </span>
                <span className="whitespace-pre text-diff-text">
                  {kind === 'context' && !line.startsWith(' ') ? line : line.slice(1)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
      {cut ? (
        <p className={`border-t border-border px-2.5 py-1.5 text-small-relaxed ${ORANGE}`}>
          This diff is truncated, as it's longer than the app keeps. The file has the whole change.
        </p>
      ) : null}
    </div>
  );
});
