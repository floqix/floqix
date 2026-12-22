// How many lines a change added, in green, and took away, in red, each only when there
// are some, as the line of a file Claude changed shows them in the chat (see WriteStep).
//
// Its look: 10px figures in the mono font, 4px apart.
interface LineCountsProps {
  additions: number;
  deletions: number;
}

export function LineCounts({ additions, deletions }: LineCountsProps) {
  return (
    <span className="flex shrink-0 items-center gap-1 font-mono text-micro tabular-nums">
      {additions > 0 ? <span className="text-success">+{additions}</span> : null}
      {deletions > 0 ? <span className="text-destructive">&minus;{deletions}</span> : null}
    </span>
  );
}
