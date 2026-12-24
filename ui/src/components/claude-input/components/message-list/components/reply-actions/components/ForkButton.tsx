import { useState } from 'react';
import { GitFork } from 'lucide-react';
import { Tooltip } from 'radix-ui';
import { LoopAnimation } from '@/lib/loopAnimation';
import type { ForkResult } from '@/lib/interfaces/ForkResult';

// The fork's icon pulses while the fork is made, as Tailwind's animate-pulse does: down
// to half halfway through each two seconds, easing in and out. Run with element.animate
// rather than as a CSS animation, so it keeps off the page's main thread (see
// LoopAnimation.useLoopAnimation).
const PULSE_EASE = 'cubic-bezier(0.4, 0, 0.6, 1)';
const PULSE: Keyframe[] = [{ opacity: 1, easing: PULSE_EASE }, { opacity: 0.5, offset: 0.5, easing: PULSE_EASE }, { opacity: 1 }];

// What the button says, as its tooltip and to screen readers: what it does, under the
// latest answer and under an earlier reply, whose fork gets the files as they are now
// rather than as they were then, and while Claude works, when the fork gets them partway
// through its changes; that it's forking; and what to say when a fork fails without
// saying why.
const LABEL = 'Fork this session into a new one';
const LABEL_EARLIER = 'Fork this session into a new one, with the files as they are now';
const WORKING = 'Fork this session into a new one, with the files as they are now, while Claude is still changing them';
const FORKING = 'Forking…';
const FAILED = "Couldn't fork this session";

// Forks the conversation at the reply it's under (onFork): a new session with the
// conversation up to here, and the project's files as they are now, opens right under this
// one in the sidebar, in a git worktree of its own when the project's folder is in a git
// repository (see Sessions). Under a reply before the latest answer (latest), its tooltip
// says so. As the user asked, it doesn't wait for Claude: while Claude works (working), it
// forks all the same, with the files partway through Claude's changes, and its tooltip says
// so. While the fork is made, its icon pulses, and a fork that fails says why in its
// tooltip, which shows at once, until the pointer leaves.
//
// Its look is the copy button's beside it (CopyButton), a quiet 28px icon button:
// lucide's 14px git-fork icon, as Myna has none, at Myna's 1.5 stroke, in the chat's
// grey (64% of near-black), which stays as it is on hover. Hovering, or keyboard focus,
// shows a 4% fill that starts 4px inside the button's 8px corners and grows to its edge
// over 150ms, and goes at once when the pointer leaves; pressing deepens it to 7%. There
// is no focus ring. While it forks, it's at 40%, and the icon pulses.
//
// After 400ms on it, or at once with keyboard focus, a tooltip under it says what it
// does: white, 12px text, 8px corners, with a small pointed tip. It fades and grows in
// over 150ms and doesn't take the pointer. Why a fork failed can take a sentence or two,
// or have a long path in it, so it wraps at 320px, rather than run off the window's edge.
interface ForkButtonProps {
  onFork: () => Promise<ForkResult | undefined>;
  working: boolean;
  latest: boolean;
}

export function ForkButton({ onFork, working, latest }: ForkButtonProps) {
  const [forking, setForking] = useState(false);
  // What kept the last fork from opening, shown until the tooltip closes.
  const [error, setError] = useState<string | null>(null);
  // Whether the tooltip shows: as Radix shows it on hover and focus, and as soon as a
  // fork fails.
  const [open, setOpen] = useState(false);
  const pulse = LoopAnimation.useLoopAnimation<SVGSVGElement>(PULSE, { duration: 2000 }, forking);

  async function handleClick() {
    if (forking) return;
    setForking(true);
    setError(null);
    let result: ForkResult | undefined;
    try {
      result = await onFork();
    } catch {
      result = { error: FAILED };
    }
    setForking(false);
    if (result?.error) {
      setError(result.error);
      setOpen(true);
    }
  }

  // The tooltip closing, as the pointer leaves, puts the button's own words back.
  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) setError(null);
  }

  const name = error ?? (forking ? FORKING : working ? WORKING : latest ? LABEL : LABEL_EARLIER);

  return (
    <Tooltip.Provider delayDuration={400} disableHoverableContent>
      <Tooltip.Root open={open} onOpenChange={handleOpenChange}>
        <Tooltip.Trigger asChild>
          <button
            type="button"
            aria-label={name}
            aria-disabled={forking || undefined}
            onClick={handleClick}
            className={[
              'relative isolate inline-flex size-7 shrink-0 items-center justify-center rounded-md text-chat-muted outline-none select-none transition-[background-color,border-color,color,box-shadow,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-1 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 before:transition-none before:duration-150 before:ease-[cubic-bezier(0.23,1,0.32,1)] hover:before:inset-0 hover:before:opacity-100 hover:before:transition-[inset] focus-visible:before:inset-0 focus-visible:before:opacity-100 focus-visible:before:transition-[inset] active:before:inset-0 active:before:bg-interactive-active active:before:opacity-100 active:before:transition-[inset] motion-reduce:transition-none motion-reduce:before:inset-0 motion-reduce:before:transition-none!',
              forking ? 'cursor-default opacity-40' : 'cursor-pointer',
            ].join(' ')}
          >
            <GitFork ref={pulse} size={14} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side="bottom"
            sideOffset={0}
            className={[
              'pointer-events-none z-50 w-fit origin-(--radix-tooltip-content-transform-origin) animate-in rounded-md bg-popover px-3 py-1.5 text-small text-wrap text-foreground shadow-popover fade-in-0 zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95',
              error ? 'max-w-80 wrap-anywhere' : '',
            ].join(' ')}
          >
            {name}
            <Tooltip.Arrow className="z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px] bg-popover fill-popover" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}
