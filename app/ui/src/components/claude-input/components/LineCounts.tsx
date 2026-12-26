// How many lines a change that Claude asks to make adds, in green, and deletes, in red, beside what
// names it, such as the permission prompt's question: in 11px mono, as the conversation says it of a
// file Claude changed (see WriteStep). A screen reader gets it in words. Nothing for a change that
// has neither, such as one that couldn't be compared with its file.
interface LineCountsProps {
  additions: number;
  deletions: number;
}

export function LineCounts({ additions, deletions }: LineCountsProps) {
  if (additions === 0 && deletions === 0) return null;
  return (
    <span className="shrink-0 whitespace-nowrap">
      <span className="sr-only">
        {additions} {additions === 1 ? 'line' : 'lines'} added, {deletions} deleted
      </span>
      <span aria-hidden="true" className="inline-flex gap-1.5 font-mono text-caption tabular-nums">
        {additions > 0 && <span className="text-success">+{additions}</span>}
        {deletions > 0 && <span className="text-destructive">&minus;{deletions}</span>}
      </span>
    </span>
  );
}
