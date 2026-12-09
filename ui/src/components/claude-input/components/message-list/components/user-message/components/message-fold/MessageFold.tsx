// Adapted from the reference design's fold for a long message you sent; see
// THIRD_PARTY_NOTICES.md. Modified from the original: with its button written out here,
// and without what it remembers of each message's fold across remounts, its opening for
// text found in the chat, or the scrolling fold of its message editor.

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { flushSync } from 'react-dom';
import { useReducedMotion } from 'motion/react';
import { ChevronDown } from '@mynaui/icons-react';

// A long message folds to this many of its lines...
const FOLD_LINES = 10;
// ...when that hides at least this many more, so opening it never shows just one line.
const MIN_HIDDEN_LINES = 2;
// Ends an opening or closing that never reports its end. A little over the 220ms the
// height takes (MessageFold.css).
const ANIMATION_FALLBACK_MS = 300;

// The text of a message you sent (children), folded to its first ten lines when it's
// taller than about twelve. The fold is measured from the text as drawn, at the bubble's
// line height, so a long line that wraps counts by the room it takes. It's measured
// again whenever the text changes size, as when the window narrows, and before it's
// drawn, so a long message never flashes at full length. Short messages are drawn just
// as they were.
//
// The folded text fades out over its last 40px, so it reads as going on (MessageFold.css).
// Under it, 4px down, a button opens it: "Show more" with a 14px chevron 4px after the
// words, in 12px text in the chat's grey (64% of near-black), on a 24px pill with 8px of
// padding either side and 8px corners. The words line up with the message's, so the pill
// starts 4px in from the bubble's edge, and it ends 4px above the bubble's bottom edge.
// Pointing at it, or keyboard focus, shows a 4% fill that starts 4px inside the pill and
// grows to its edge over 150ms; pressing deepens it to 7%. Open, it says "Show less" and
// the chevron has turned over, over 150ms.
//
// Opening and closing move the bubble's height over 220ms, with the fade going or
// coming over the same time. Under reduced motion it changes at once.
interface MessageFoldProps {
  children: ReactNode;
}

export function MessageFold({ children }: MessageFoldProps) {
  const reduceMotion = useReducedMotion();
  const clipId = useId();
  const clipRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  // The folded height in px, or undefined while the whole message fits.
  const [foldHeight, setFoldHeight] = useState<number>();
  const [open, setOpen] = useState(false);
  // The height the text is heading for while an opening or closing moves, or undefined.
  const [animation, setAnimation] = useState<{ height: number | undefined }>();
  const fallbackTimer = useRef<number | undefined>(undefined);

  useLayoutEffect(() => {
    if (!clipRef.current || !contentRef.current) return;
    const clip = clipRef.current;
    const content = contentRef.current;
    function measure() {
      // Not drawn, as in a hidden tab: keep the fold it had rather than guess.
      if (content.offsetHeight === 0) return;
      const lineHeight = Number.parseFloat(getComputedStyle(clip).lineHeight) || 22;
      const fold = Math.round(lineHeight * FOLD_LINES);
      setFoldHeight(content.offsetHeight > fold + lineHeight * MIN_HIDDEN_LINES ? fold : undefined);
    }
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  useEffect(() => () => clearTimeout(fallbackTimer.current), []);

  function finishAnimation() {
    clearTimeout(fallbackTimer.current);
    setAnimation(undefined);
  }

  function handleToggle() {
    const next = !open;
    if (reduceMotion) {
      finishAnimation();
      setOpen(next);
      return;
    }
    clearTimeout(fallbackTimer.current);
    fallbackTimer.current = setTimeout(finishAnimation, ANIMATION_FALLBACK_MS);
    if (next) {
      // From the fold to the whole text.
      setAnimation({ height: contentRef.current?.offsetHeight });
      setOpen(true);
      return;
    }
    // Open, the text has no set height, and a height can't move from none: set it to
    // the height it has now, let the browser lay that out, then head for the fold.
    flushSync(() => {
      setAnimation({ height: clipRef.current?.offsetHeight });
      setOpen(false);
    });
    clipRef.current?.getBoundingClientRect();
    setAnimation({ height: foldHeight });
  }

  const folds = foldHeight !== undefined;
  const folded = folds && !open;
  const height = animation ? animation.height : folded ? foldHeight : undefined;

  return (
    <>
      <div
        ref={clipRef}
        id={clipId}
        className={folds ? 'message-fold' : undefined}
        data-folded={folded ? '' : undefined}
        data-animating={animation ? '' : undefined}
        style={height === undefined ? undefined : { height }}
        onTransitionEnd={(event) => {
          if (event.target === event.currentTarget && event.propertyName === 'height') finishAnimation();
        }}
      >
        {/* flow-root keeps the text's margins inside, so its measured height is the real one. */}
        <div ref={contentRef} className="flow-root">
          {children}
        </div>
      </div>
      {folds && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={clipId}
          onClick={handleToggle}
          className="relative isolate -mx-2 mt-1 flex h-6 w-fit shrink-0 cursor-pointer items-center justify-center gap-1 rounded-md px-2 text-small whitespace-nowrap text-chat-muted outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] last:-mb-1.5 before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!"
        >
          {open ? 'Show less' : 'Show more'}
          <ChevronDown
            size={14}
            aria-hidden="true"
            className={`shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
          />
        </button>
      )}
    </>
  );
}
