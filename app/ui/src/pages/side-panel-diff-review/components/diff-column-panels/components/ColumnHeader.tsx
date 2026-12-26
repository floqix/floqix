import { X } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';
import { LineCounts } from '@/pages/permission-diff-review/components/LineCounts';
import { AnswerNote } from '@/pages/side-panel-diff-review/components/AnswerNote';
import type { DemoRun } from '@/pages/side-panel-diff-review/lib/demo-session/demoRun';

// The top of the diff in a column of its own, 44px tall: the file the latest change is to (run),
// with how many lines it adds and deletes, and your answer once you've given it, and an ✕ that
// closes the diff. While the side panel's button is in the column's corner (underToggle), the ✕
// stays clear of it.
interface ColumnHeaderProps {
  run: DemoRun;
  underToggle: boolean;
  onClose: () => void;
}

export function ColumnHeader({ run, underToggle, onClose }: ColumnHeaderProps) {
  const { path, additions, deletions } = run.latestChange();

  function handleClose() {
    onClose();
  }

  return (
    <header className={`flex h-11 shrink-0 items-center gap-2 pl-4 ${underToggle ? 'pr-12' : 'pr-2'}`}>
      <p title={path} className="min-w-0 truncate text-control font-medium">
        {path}
      </p>
      <LineCounts additions={additions} deletions={deletions} />
      {run.latestAnswer() && <AnswerNote run={run} />}
      <div className="ml-auto flex">
        <IconButton label="Close the diff" tooltip="Close the diff" onClick={handleClose}>
          <X size={14} aria-hidden="true" />
        </IconButton>
      </div>
    </header>
  );
}
