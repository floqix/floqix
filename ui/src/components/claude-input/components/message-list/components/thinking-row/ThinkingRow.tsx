// Adapted from the reference design's live row; see THIRD_PARTY_NOTICES.md.
// Modified from the original: without the details a step opens onto, with each dot's
// delay worked out here from its place in the trail and its light run with
// element.animate, with the time outside the status that screen readers announce, and,
// as the user asked, a file's path wrapped onto more lines rather than cut short.

import { useEffect, useState, type ReactNode } from 'react';
import { Duration } from '@/components/claude-input/components/message-list/duration';
import { LoopAnimation } from '@/lib/loopAnimation';

// The outer twelve of the lattice's sixteen dots, numbered along each row from the
// top left, in the order the light runs round them: clockwise. The inner four (5, 6,
// 9 and 10) stay dim.
const TRAIL = [0, 1, 2, 3, 7, 11, 15, 14, 13, 12, 8, 4];

// The light's lap round the trail.
const LAP_MS = 1200;

// One outer dot's beat: it rests at 20%, brightens to full and fades back once a lap,
// eased between each pair of keyframes.
const EASE = 'cubic-bezier(0.65, 0, 0.35, 1)';
const BEAT: Keyframe[] = [
  { offset: 0, opacity: 0.2, easing: EASE },
  { offset: 0.12, opacity: 1, easing: EASE },
  { offset: 0.22, opacity: 1, easing: EASE },
  { offset: 0.4, opacity: 0.2, easing: EASE },
  { offset: 1, opacity: 0.2 },
];

// An outer dot, by its place in the trail. Each starts its beat a twelfth of a lap
// (100ms) after the dot before it, so about four are lit at once and the light travels
// round the edge. The delays are negative, so the light is already moving on the first
// frame instead of starting from a dark grid. The beat runs with element.animate rather
// than as a CSS animation, so it keeps off the page's main thread (see
// LoopAnimation.useLoopAnimation).
interface TrailDotProps {
  place: number;
}

function TrailDot({ place }: TrailDotProps) {
  const beat = LoopAnimation.useLoopAnimation<HTMLSpanElement>(BEAT, { duration: LAP_MS, delay: (place * LAP_MS) / TRAIL.length - LAP_MS });
  return <span ref={beat} className="thinking-dot thinking-dot-outer" />;
}

// The band's lap, right to left across the word, easing in and out.
const SWEEP_MS = 2400;

// The band over a word on one line (children): the word again, in the text colour, over
// the muted one, seen through a pane two and a half words wide that's clear only in a
// soft band three quarters of a word wide (ThinkingRow.css). The pane slides left, from
// 0.15 words right of the word to 1.65 words left of it, so the band runs right across
// the word to its left; and the word in it slides right as far, so it stays where the
// muted one is.
//
// Both are transforms run with element.animate, which the compositor animates without the
// page's main thread (see LoopAnimation.useLoopAnimation). Sweeping the background
// instead, which only the main thread can paint, would draw a whole frame about 60 times
// a second while Claude works in the chat you're looking at.
const PANE_SWEEP: Keyframe[] = [{ transform: 'translateX(6%)', easing: 'ease-in-out' }, { transform: 'translateX(-66%)' }];
const WORD_SWEEP: Keyframe[] = [{ transform: 'translateX(-15%)', easing: 'ease-in-out' }, { transform: 'translateX(165%)' }];

interface SweepProps {
  children: ReactNode;
}

function Sweep({ children }: SweepProps) {
  const pane = LoopAnimation.useLoopAnimation<HTMLSpanElement>(PANE_SWEEP, { duration: SWEEP_MS });
  const word = LoopAnimation.useLoopAnimation<HTMLSpanElement>(WORD_SWEEP, { duration: SWEEP_MS });
  return (
    <span aria-hidden="true" className="thinking-band">
      <span ref={pane} className="thinking-band-pane">
        <span ref={word} className="thinking-band-word truncate">
          {children}
        </span>
      </span>
    </span>
  );
}

// What shows under your message while Claude works on the reply: a lattice of 4×4 dots
// with a light running clockwise round its edge, "Thinking" with a darker band sweeping
// across it, and how long Claude has been at it since startedAt (a Date.now() time),
// moving on each second: "Thinking · 12s". The light is TrailDot's, and the band
// Sweep's, or ThinkingRow.css's on a path that wraps.
//
// The row is 28px tall, with 8px between its parts. The lattice is 13px across, and
// starts at the left of a 12px slot, so it overhangs the gap before the word by a
// pixel, beside the row's first line. The lattice, the dot and the time, in tabular
// figures, are the chat's grey: 64% of near-black. Screen readers skip the lattice and
// the dot, and hear "Thinking" as a status; the time sits outside the status, so they
// don't announce it every second.
//
// While Claude runs a tool, the row names that step in place of "Thinking", as its own
// row would ("Reading a.ts", stepText), with the band sweeping across it; and for the
// moment a finished step stays on the row (settled), it says what the step did ("Read
// a.ts") in plain grey. A long name is cut short with an ellipsis, all but a file
// Claude changes (wraps), which is named by its path, as its own row names it (see
// WriteStep), as the user asked. A path too long for the line wraps at any character,
// the row growing a line at a time, and the time follows its end.
interface ThinkingRowProps {
  startedAt: number;
  stepText?: string;
  settled?: boolean;
  wraps?: boolean;
}

export function ThinkingRow({ startedAt, stepText, settled = false, wraps = false }: ThinkingRowProps) {
  const [now, setNow] = useState(() => Date.now());

  // While its tab is hidden, React stops this effect and the time stands still, so it
  // catches up as soon as the tab is shown again rather than a second later.
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex min-h-7 items-start gap-2 py-1 text-label select-none">
      <span aria-hidden="true" className="flex h-5 w-3 shrink-0 items-center justify-start text-chat-muted">
        <span className="thinking-lattice">
          {Array.from({ length: 16 }, (_, dot) => {
            const place = TRAIL.indexOf(dot);
            return place < 0 ? <span key={dot} className="thinking-dot" /> : <TrailDot key={dot} place={place} />;
          })}
        </span>
      </span>
      {/* The step and the time, side by side with the step cut short, or when it wraps,
          one run of text. The same elements either way, so the step's entrance doesn't
          play again when a path comes on the row. */}
      <span className={wraps ? 'min-w-0' : 'flex min-w-0 items-center gap-2'}>
        <span
          role="status"
          className={`thinking-label ${wraps ? 'thinking-label-wraps break-all' : 'min-w-0 truncate'} ${settled ? 'thinking-label-settled' : ''}`}
        >
          {stepText ?? 'Thinking'}
          {!wraps && !settled && <Sweep>{stepText ?? 'Thinking'}</Sweep>}
        </span>
        <span aria-hidden="true" className={`shrink-0 text-chat-muted ${wraps ? 'ml-2' : ''}`}>
          ·
        </span>
        <span className={`shrink-0 text-chat-muted tabular-nums ${wraps ? 'ml-2' : ''}`}>
          {Duration.format(now - startedAt)}
        </span>
      </span>
    </div>
  );
}
