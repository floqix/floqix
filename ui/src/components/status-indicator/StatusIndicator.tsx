import { CheckCircle, DangerCircle, QuestionCircle, Spinner } from '@mynaui/icons-react';
import { Hourglass } from 'lucide-react';
import type { PositionInLine } from '@/lib/interfaces/PositionInLine';
import { LoopAnimation } from '@/lib/loopAnimation';
import { WaitingTooltip } from './components/WaitingTooltip';
import { IndicatorPopIn, type Indicator } from './lib/indicatorPopIn';

// How the indicators draw Myna's icons: 12px, cropped to the 18-unit frame Myna draws in,
// with the stroke thinned to match.
const ICON = { size: 12, viewBox: '1.2 1.2 21.6 21.6', stroke: 1.35 };
// The pop an indicator comes in with.
const POP = 'animate-in fade-in-0 zoom-in-60 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none';

// Which indicator a tab shows, from what Claude is doing in it (see Indicator).
function indicatorOf({ working, asking, waiting, failed, unread }: StatusIndicatorProps): Indicator {
  if (asking) return 'asking';
  if (waiting) return 'waiting';
  if (working) return 'working';
  if (failed) return 'alert';
  return unread ? 'answer' : 'quiet';
}

// What Claude is doing in a tab, at the start of its row. While Claude works (working),
// Myna's spinner in the light theme's working blue (working), turning once a second (see
// LoopAnimation.useSpin), and holding still under reduced motion. While it waits on you
// to allow or deny something before it goes on (asking), Myna's question mark in a circle
// takes the spinner's place, in a darker amber than the light theme's (needs-input); a
// question isn't an error, so it never takes the red. While its session waits its turn to
// run, as its project runs as many as it may (waiting, where it is in line; see
// ConcurrencyLimit), lucide's hourglass, as Myna has none, at the same weight, in the
// sidebar's grey (muted-foreground), as nothing in it needs you; pointing at it says where
// it is in line (WaitingTooltip). Once it's done, while its latest answer is an error
// (failed), Myna's alert circle in the light theme's red (destructive), whether you've
// opened the tab or not: as the user asked, the alert doesn't say that something is unread
// but that the session stopped on an error, so it stays until Claude works again.
// Otherwise, while an answer you haven't opened waits in the tab (unread), Myna's check in
// a circle in the light theme's success green (success); and when there's nothing new in
// the tab, its answer read or none yet, a 6px dot in the sidebar's grey at 60%
// (status-quiet).
//
// The check and the dot are the user's pick in a design review, so that a finished tab
// isn't taken for a working one: at this size the spinner's eight spokes read as a ring,
// so a ring there would look like it. The check is drawn as the alert is, in the success
// green, as GitLab and Warp mark what's done with a green check; and the dot is solid, as
// VS Code marks a session you've read. The question mark in a circle, in the darker
// amber, is the user's pick in another design review: a ring like the check's and the
// alert's, as a bare question mark in the lighter amber was the faintest indicator in the
// sidebar at this size. So is the hourglass, over a clock in a circle, drawn as the check
// and the alert are, and over the session's position in line in digits.
//
// A question mark that comes as Claude asks, an hourglass that comes as the session begins
// to wait, or a check or an alert that comes as a run ends, pops in once, from 60% of its
// size and clear to whole over 200ms on an ease-out curve. It doesn't when the row appears
// with it, nor when you mark the tab unread, as the button that does showed it already
// (MarkUnreadButton), nor under reduced motion (see IndicatorPopIn).
//
// Every indicator is 12px, the dot's slot too, with 2px taken back on each side, so any
// indicator takes 8px of the row and every title starts at the same place. Screen readers
// skip the indicator.
interface StatusIndicatorProps {
  working?: boolean;
  asking?: boolean;
  waiting?: PositionInLine;
  failed?: boolean;
  unread?: boolean;
}

export function StatusIndicator(props: StatusIndicatorProps) {
  const indicator = indicatorOf(props);
  const spin = LoopAnimation.useSpin<SVGSVGElement>();
  const popIn = IndicatorPopIn.useIndicatorPopIn(indicator);
  const popping = popIn.isPopping();

  function handleAnimationEnd() {
    popIn.ended();
  }

  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center px-1.5">
      {indicator === 'working' ? (
        <Spinner {...ICON} ref={spin} className="-mx-0.5 shrink-0 text-working" />
      ) : indicator === 'asking' ? (
        <QuestionCircle
          {...ICON}
          onAnimationEnd={handleAnimationEnd}
          className={`-mx-0.5 shrink-0 text-needs-input ${popping ? POP : ''}`}
        />
      ) : indicator === 'waiting' && props.waiting ? (
        <WaitingTooltip waiting={props.waiting}>
          <Hourglass
            size={ICON.size}
            strokeWidth={1.5}
            onAnimationEnd={handleAnimationEnd}
            className={`-mx-0.5 shrink-0 text-muted-foreground ${popping ? POP : ''}`}
          />
        </WaitingTooltip>
      ) : indicator === 'alert' ? (
        <DangerCircle
          {...ICON}
          onAnimationEnd={handleAnimationEnd}
          className={`-mx-0.5 shrink-0 text-destructive ${popping ? POP : ''}`}
        />
      ) : indicator === 'answer' ? (
        <CheckCircle
          {...ICON}
          onAnimationEnd={handleAnimationEnd}
          className={`-mx-0.5 shrink-0 text-success ${popping ? POP : ''}`}
        />
      ) : (
        <span className="-mx-0.5 inline-flex size-3 items-center justify-center">
          <span className="size-1.5 rounded-full bg-status-quiet" />
        </span>
      )}
    </span>
  );
}
