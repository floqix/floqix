// What lights up a row that just arrived, or just changed, in the side panel: the blue a
// session's row lights up in once it's renamed, and a host's row once it's added (see
// HostRow), at full strength for 150ms, then fading out over a second, easing in and out.
// It fills the row it's in, which is relative and has its corners, and goes as it ends.
// Under reduced motion it doesn't show. A key that changes with each step plays it again.
export function ArrivalGlow() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 animate-out rounded-[inherit] bg-renamed-glow fade-out-0 delay-150 duration-1000 ease-in-out fill-mode-both motion-reduce:hidden"
    />
  );
}
