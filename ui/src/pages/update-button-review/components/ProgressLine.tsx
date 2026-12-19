// How far a download has got (progress, from 0 to 100), as a 2px line as wide as what
// holds it: the track 6% near-black (meter-track), as the context meter's, and the fill
// the accent blue, growing from the left 60ms at a time without easing. Screen readers
// skip it, as the words beside it say the same.
interface ProgressLineProps {
  progress: number;
}

export function ProgressLine({ progress }: ProgressLineProps) {
  return (
    <span aria-hidden="true" className="block h-0.5 w-full overflow-hidden rounded-full bg-meter-track">
      <span
        className="block h-full w-full origin-left rounded-full bg-accent-blue transition-transform duration-75 ease-linear motion-reduce:transition-none"
        style={{ transform: `scaleX(${progress / 100})` }}
      />
    </span>
  );
}
