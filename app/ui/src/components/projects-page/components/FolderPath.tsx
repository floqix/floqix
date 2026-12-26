import { FittedPath } from '../lib/fitted-path/fittedPath';

// A project's folder (path) in its row on the Projects page, in 12px grey, on one line. One too
// long for its column loses the folders it starts with (see FittedPath), and a last folder too
// long by itself is truncated. Pointing at it shows all of it.
interface FolderPathProps {
  path: string;
}

export function FolderPath({ path }: FolderPathProps) {
  const { ref, shown } = FittedPath.useFittedPath(path);

  return (
    <span ref={ref} title={path} className="block truncate text-small text-muted-foreground">
      {shown}
    </span>
  );
}
