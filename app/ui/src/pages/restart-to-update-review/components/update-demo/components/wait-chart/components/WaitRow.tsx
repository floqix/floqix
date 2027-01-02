// A bar of a WaitChart, named label: total seconds long on a scale that ends at longest, of which the
// first shown seconds are in blue, with a line at at seconds, once the demo plays. In words, for a screen
// reader, it's how long the wait is and for how much of it something says what's going on.
interface WaitRowProps {
  label: string;
  shown: number;
  total: number;
  longest: number;
  at?: number;
}

export function WaitRow({ label, shown, total, longest, at = 0 }: WaitRowProps) {
  const percent = (seconds: number) => `${Math.min(100, (100 * seconds) / longest)}%`;

  return (
    <div
      role="img"
      aria-label={`${label}: ${Math.round(total)} seconds, of which something on screen says for ${Math.round(shown)} that Floqix is updating`}
      className="flex items-center gap-3 text-small"
    >
      <span className="w-11 shrink-0 text-foreground">{label}</span>
      <span className="relative flex h-2 min-w-0 flex-1">
        <span className="flex h-full overflow-hidden rounded-full bg-tile-remove" style={{ width: percent(total) }}>
          <span className="h-full bg-accent-blue" style={{ width: `${(100 * shown) / total}%` }} />
        </span>
        {at > 0 && <span className="absolute -inset-y-1 w-0.5 rounded-full bg-foreground" style={{ left: percent(at) }} />}
      </span>
      <span className="w-9 shrink-0 text-right text-muted-foreground tabular-nums">{Math.round(total)} s</span>
    </div>
  );
}
