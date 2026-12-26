import { FolderPath } from './FolderPath';

// A project's folder (path) as the second line of its row, under its name, in 11px grey. Where the
// name has less than 8rem, and may take both lines, it's left out.
interface FolderLineProps {
  path: string;
}

export function FolderLine({ path }: FolderLineProps) {
  return (
    <div className="text-caption @max-[8rem]:hidden">
      <FolderPath path={path} />
    </div>
  );
}
