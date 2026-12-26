// How long something the app did took (time), such as a step of setting a host up, in 12px
// grey after what's before it, such as "12s". It's marked as a time that was measured
// (data-measured-time), so the end-to-end tests paint it over, as it differs from one run to
// the next, and it's at least five characters wide, as wide as "1m 5s", so its length doesn't
// show through either.
interface MeasuredTimeProps {
  time: string;
}

export function MeasuredTime({ time }: MeasuredTimeProps) {
  return (
    <span data-measured-time="" className="ml-1.5 inline-block min-w-[5ch] text-small text-muted-foreground tabular-nums">
      {time}
    </span>
  );
}
