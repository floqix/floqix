import { useEffect, useRef, useState } from 'react';

// How long after its moment (at) a glow still plays, in ms: as long as it takes to play.
const PLAYS_FOR_MS = 1200;

// What lights up something that has just arrived in a list, such as a commit, pull request
// or preview in a chat's side panel, or a task just created on the Tasks page, and what
// Claude has just started on: a task's row there, with its session's in the sidebar. It's
// the blue a session's row lights up in once it's renamed, and a host's row once it's added
// (see HostRow), at full strength for 150ms, then fading out over a second, easing in and
// out. It fills what it's in, which is relative and gives it its corners.
//
// It plays as it's drawn, and goes once it has played, as Chromium would keep it a layer of
// its own, and draw the text over it without ClearType. In what may be drawn again long
// after, such as a row that comes back as its project unfolds, it's given its moment instead
// (at, a Date.now() time): it then plays only right after that, once for each new one. As it
// plays, it can also bring what it's in into view (intoView), as in the sidebar, whose list
// can be longer than the window. Under reduced motion it doesn't show.
interface ArrivalGlowProps {
  at?: number;
  intoView?: boolean;
}

export function ArrivalGlow({ at, intoView = false }: ArrivalGlowProps) {
  const glowRef = useRef<HTMLSpanElement>(null);
  // Once it has played, the at it played for, which is left out when it was given none.
  const [played, setPlayed] = useState<{ at?: number }>();
  // The clock may have been set back since, which puts its moment ahead of now.
  const plays = (played === undefined || at !== played.at) && (at === undefined || Math.abs(Date.now() - at) < PLAYS_FOR_MS);

  useEffect(() => {
    if (plays && intoView) glowRef.current?.scrollIntoView({ block: 'nearest' });
  }, [plays, intoView, at]);

  function handleAnimationEnd() {
    setPlayed({ at });
  }

  if (!plays) return null;

  return (
    <span
      key={at}
      ref={glowRef}
      data-arrival-glow=""
      aria-hidden="true"
      onAnimationEnd={handleAnimationEnd}
      className="pointer-events-none absolute inset-0 animate-out rounded-[inherit] bg-renamed-glow fade-out-0 delay-150 duration-1000 ease-in-out fill-mode-both motion-reduce:hidden"
    />
  );
}
