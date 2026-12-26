// How many lines a change adds, in green, and deletes, in red, as the conversation says it
// beside a file Claude changed (see WriteStep), in the 11px that suits a line of 14px text. A
// screen reader gets it in words. Nothing for a change that wasn't compared, which has neither.
interface LineCountsProps {
  additions: number;
  deletions: number;
}

export function LineCounts({ additions, deletions }: LineCountsProps) {
  if (additions === 0 && deletions === 0) return null;
  return (
    <span className="shrink-0 whitespace-nowrap">
      <span className="sr-only">
        {additions} lines added, {deletions} deleted
      </span>
      <span aria-hidden="true" className="inline-flex gap-1.5 font-mono text-caption tabular-nums">
        {additions > 0 && <span className="text-success">+{additions}</span>}
        {deletions > 0 && <span className="text-destructive">&minus;{deletions}</span>}
      </span>
    </span>
  );
}
