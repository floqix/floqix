// Adapted from the reference design's summary at the head of a finished turn; see
// THIRD_PARTY_NOTICES.md. Modified from the original: with an icon from our set, and
// its fold drawn with motion rather than an accordion.

import { useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronRight } from '@mynaui/icons-react';
import { Duration } from '@/components/claude-input/components/message-list/lib/duration';

// "Worked for 12s" above one of Claude's replies: how long Claude took, from sending the
// prompt to the reply. A row as tall as the thinking row it takes over from, in the
// chat's grey (64% of near-black), with the time in tabular figures 4px after the
// words. The space before the time is for screen readers and copying; the gap draws it.
// The time is marked as one that was measured (data-measured-time), so the end-to-end
// tests paint it over, as it takes in how long the app and the machine took (see
// MeasuredTime).
//
// When Claude took steps on the way that fold away (children), the row is the fold: a
// 14px chevron after the time says so, and pressing it opens the steps under it, 8px
// apart, over 200ms, the chevron turning down. Its words stay where they'd be without
// the fold.
interface WorkedForProps {
  durationMs: number;
  children?: ReactNode;
}

export function WorkedFor({ durationMs, children }: WorkedForProps) {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();
  const label = (
    <>
      Worked for <span data-measured-time="" className="shrink-0 tabular-nums">{Duration.format(durationMs)}</span>
    </>
  );
  if (!children) {
    return <div className="flex h-7 items-center gap-1 text-label text-chat-muted select-none">{label}</div>;
  }

  return (
    <div className="-mx-1">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex h-7 w-full cursor-pointer items-center px-1 text-left text-label text-chat-muted outline-none select-none"
      >
        <span className="inline-flex w-fit items-center gap-1">
          {label}
          <ChevronRight
            size={14}
            stroke={2}
            aria-hidden="true"
            className={`shrink-0 transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-90' : ''}`}
          />
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="flex flex-col gap-2 px-1 pt-1 pb-2">{children}</div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
