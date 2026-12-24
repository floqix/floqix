// What lights up something that has just arrived in a list, such as a commit, pull request
// or preview in a chat's side panel, or a task just created on the Tasks page: the blue a
// session's row lights up in once it's renamed, and a host's row once it's added (see
// HostRow), at full strength for 150ms, then fading out over a second, easing in and out.
// It fills what it's in, which is relative and gives it its corners. Once it has played,
// onEnd lets what it's in take it out; without one it stays, unseen. Under reduced motion
// it doesn't show, and never ends.
interface ArrivalGlowProps {
  onEnd?: () => void;
}

export function ArrivalGlow({ onEnd }: ArrivalGlowProps) {
  function handleAnimationEnd() {
    onEnd?.();
  }

  return (
    <span
      aria-hidden="true"
      onAnimationEnd={handleAnimationEnd}
      className="pointer-events-none absolute inset-0 animate-out rounded-[inherit] bg-renamed-glow fade-out-0 delay-150 duration-1000 ease-in-out fill-mode-both motion-reduce:hidden"
    />
  );
}
