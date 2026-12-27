import { FittedPath } from './lib/fitted-path/fittedPath';

// The path of a file or a folder on one line, in 12px grey, such as a project's folder on the
// Projects page. One too long for its room loses the folders it starts with (see FittedPath),
// and a name too long by itself is truncated. Pointing at it shows all of it.
//
// All of the path is there too, invisible, in the same place, so the line is as wide as the
// whole path, or as its room when that's less. What it shows alone would hold it at the width
// it was last shortened to.
interface PathLineProps {
  path: string;
}

export function PathLine({ path }: PathLineProps) {
  const { ref, shown } = FittedPath.useFittedPath(path);

  return (
    <span title={path} className="grid text-small text-muted-foreground">
      <span ref={ref} className="invisible col-start-1 row-start-1 overflow-hidden whitespace-nowrap">
        {path}
      </span>
      <span className="col-start-1 row-start-1 truncate">{shown}</span>
    </span>
  );
}
