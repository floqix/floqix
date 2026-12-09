import { useLayoutEffect, useRef, useState } from 'react';
import { CheckCircle, DangerCircle, QuestionCircle, Spinner } from '@mynaui/icons-react';
import { LoopAnimation } from '@/lib/loopAnimation';

// How the marks draw Myna's icons: 12px, cropped to the 18-unit frame Myna draws in,
// with the stroke thinned to match.
const ICON = { size: 12, viewBox: '1.2 1.2 21.6 21.6', stroke: 1.35 };
// The pop a mark comes in with.
const POP = 'animate-in fade-in-0 zoom-in-60 duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:animate-none';

// Which mark a tab shows: the question mark while its agent waits on you, the spinner
// while it works, then, while there's an answer you haven't opened, the alert if it was
// an error or the check if it wasn't, and otherwise the dot.
type Mark = 'asking' | 'working' | 'quiet' | 'alert' | 'answer';

function markOf({ working, asking, failed, unread }: StatusMarkProps): Mark {
  if (asking) return 'asking';
  if (working) return 'working';
  if (!unread) return 'quiet';
  return failed ? 'alert' : 'answer';
}

// What a tab's agent is doing, at the start of its row. While the agent works (working),
// Myna's spinner in the light theme's working blue (working), turning once a second (see
// LoopAnimation.useSpin), and holding still under reduced motion. While it waits on you
// to allow or deny something before it goes on (asking), Myna's question mark in a circle
// takes the spinner's place, in a darker amber than the light theme's (needs-input); a
// question isn't an error, so it never takes the red. Once it's done, while an answer you
// haven't opened waits in the tab (unread), Myna's check in a circle in the light theme's
// success green (success); or, when that answer was an error (failed), Myna's alert
// circle in the light theme's red (destructive). Otherwise there's nothing new in the
// tab, its answer seen or none yet, and the mark is a 6px dot in the sidebar's grey at
// 60% (status-quiet); once you've opened a tab, its error shows no more.
//
// The check and the dot are the user's pick in a design review, so that a finished tab
// isn't taken for a working one: at this size the spinner's eight spokes read as a ring,
// so a ring there would look like it. The check is drawn as the alert is, in the success
// green, as GitLab and Warp mark what's done with a green check; and the dot is solid, as
// VS Code marks a session you've read. The question mark in a circle, in the darker
// amber, is the user's pick in another design review: a ring like the check's and the
// alert's, as a bare question mark in the lighter amber was the faintest mark in the
// sidebar at this size.
//
// A question mark that comes as the agent asks, or a check or an alert that comes as a
// run ends, pops in once, from 60% of its size and clear to whole over 200ms on an
// ease-out curve. It doesn't when the row appears with it, nor when you mark the tab
// unseen, as the button that does showed it already (MarkUnseenButton), nor under
// reduced motion.
//
// Every mark is 12px, the dot's slot too, with 2px taken back on each side, so any mark
// takes 8px of the row and every title starts at the same place. Screen readers skip
// the mark.
interface StatusMarkProps {
  working?: boolean;
  asking?: boolean;
  failed?: boolean;
  unread?: boolean;
}

export function StatusMark(props: StatusMarkProps) {
  const mark = markOf(props);
  // The mark shown last time, so that only one that comes now pops in.
  const shown = useRef(mark);
  const [popping, setPopping] = useState(false);
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  useLayoutEffect(() => {
    const came =
      mark !== shown.current &&
      (mark === 'asking' || ((mark === 'alert' || mark === 'answer') && shown.current !== 'quiet'));
    setPopping(came);
    shown.current = mark;
  }, [mark]);

  function handleAnimationEnd() {
    setPopping(false);
  }

  return (
    <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center px-1.5">
      {mark === 'working' ? (
        <Spinner {...ICON} ref={spin} className="-mx-0.5 shrink-0 text-working" />
      ) : mark === 'asking' ? (
        <QuestionCircle
          {...ICON}
          onAnimationEnd={handleAnimationEnd}
          className={`-mx-0.5 shrink-0 text-needs-input ${popping ? POP : ''}`}
        />
      ) : mark === 'alert' ? (
        <DangerCircle
          {...ICON}
          onAnimationEnd={handleAnimationEnd}
          className={`-mx-0.5 shrink-0 text-destructive ${popping ? POP : ''}`}
        />
      ) : mark === 'answer' ? (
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
