import type { DemoFile } from '../lib/interfaces/DemoFile';
import { LineCounts } from './LineCounts';

// The files a commit changed (files), each on a line: its path, cut short to the line,
// then how many lines the commit added to it and took away.
//
// Its look: 11px paths in the mono font, in grey, 2px apart.
interface CommitFilesProps {
  files: DemoFile[];
}

export function CommitFiles({ files }: CommitFilesProps) {
  return (
    <ul className="flex flex-col gap-0.5">
      {files.map((file) => (
        <li key={file.path} className="flex min-w-0 items-center gap-2">
          <span className="min-w-0 truncate font-mono text-caption text-muted-foreground">{file.path}</span>
          <LineCounts additions={file.additions} deletions={file.deletions} />
        </li>
      ))}
    </ul>
  );
}
