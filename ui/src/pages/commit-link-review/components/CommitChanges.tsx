import type { DemoFile } from '../lib/interfaces/DemoFile';
import { LineCounts } from './LineCounts';

// What a commit changed (files), standing in for viewing a commit on this computer,
// which comes later: each file on a line, its path, then how many lines it added and
// took away (see LineCounts).
//
// Its look: 16px lines, the path in the 11px mono font in grey.
interface CommitChangesProps {
  files: DemoFile[];
}

export function CommitChanges({ files }: CommitChangesProps) {
  return (
    <ul aria-label="Files changed" className="flex flex-col">
      {files.map((file) => (
        <li key={file.path} className="flex min-w-0 items-center gap-1.5">
          <span className="min-w-0 truncate font-mono text-caption text-muted-foreground">{file.path}</span>
          <LineCounts additions={file.additions} deletions={file.deletions} />
        </li>
      ))}
    </ul>
  );
}
