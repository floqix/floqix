// What the lines of option A's graphs are, under them: this session's, near-black, and the
// local machine's, orange; and while a row of the list is pointed at, the row's (row, its
// name), near-black, with this session's turned grey (see UsageTile). At the end of the line,
// how far back they go, which gives way to a row's name.
//
// Its look: 11px grey words, each after a 10px dash of its line's colour, on one line, the
// row's name cut short to fit, and the time in light grey at the right.
interface GraphLegendProps {
  row: string | undefined;
}

export function GraphLegend({ row }: GraphLegendProps) {
  return (
    <p aria-hidden="true" className="flex min-w-0 items-center gap-3 px-3 text-caption text-muted-foreground">
      {row === undefined ? null : (
        <span className="flex min-w-0 items-center gap-1.5">
          <span className="h-0.5 w-2.5 shrink-0 rounded-full bg-primary" />
          <span className="truncate text-foreground">{row}</span>
        </span>
      )}
      <span className="flex shrink-0 items-center gap-1.5">
        <span className={`h-0.5 w-2.5 rounded-full ${row === undefined ? 'bg-primary' : 'bg-passive'}`} />
        This session
      </span>
      <span className="flex shrink-0 items-center gap-1.5">
        <span className="h-0.5 w-2.5 rounded-full bg-graph-computer" />
        Local machine
      </span>
      {row === undefined ? <span className="ml-auto shrink-0 text-passive">Last 5 min</span> : null}
    </p>
  );
}
