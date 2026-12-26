import { FittedPath } from '../lib/fittedPath';

// A project's folder (path) in grey, on one line, in the text style of what it's in. One too long
// loses the folders it starts with (see FittedPath), and a last folder that's too long by itself is
// truncated. Pointing at it shows all of it.
interface FolderPathProps {
  path: string;
}

export function FolderPath({ path }: FolderPathProps) {
  const { ref, shown } = FittedPath.useFittedPath(path);

  return (
    <span ref={ref} title={path} className="block truncate text-muted-foreground">
      {shown}
    </span>
  );
}
