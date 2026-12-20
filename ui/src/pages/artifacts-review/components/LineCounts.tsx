// How many lines a change added (additions), in green, and took away (deletions), in red,
// as the chat shows them beside a file Claude changed: "+18 −4", each left out when it's
// none, in 10px figures.
interface LineCountsProps {
  additions: number;
  deletions: number;
}

export function LineCounts({ additions, deletions }: LineCountsProps) {
  if (additions === 0 && deletions === 0) return null;
  return (
    <span className="inline-flex shrink-0 items-center gap-1 font-mono text-micro tabular-nums">
      {additions > 0 ? <span className="text-success">+{additions}</span> : null}
      {deletions > 0 ? <span className="text-destructive">&minus;{deletions}</span> : null}
    </span>
  );
}
