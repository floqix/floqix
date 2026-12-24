// The line under the limit's setting, 12px and grey: what the limit does (children), or
// while its number can't be saved, how to fix it (fix), in red. The field points to it by
// its id.
interface LimitNoteProps {
  id: string;
  fix?: string;
  children: string;
}

export function LimitNote({ id, fix, children }: LimitNoteProps) {
  return (
    <p id={id} className={`text-small-relaxed ${fix ? 'text-destructive' : 'text-muted-foreground'}`}>
      {fix ?? children}
    </p>
  );
}
