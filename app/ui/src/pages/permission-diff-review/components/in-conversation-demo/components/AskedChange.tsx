import type { Ref } from 'react';
import { Edit, FilePlus } from '@mynaui/icons-react';
import { FilePaths } from '@/components/claude-input/components/message-list/lib/filePaths';
import { DemoDiff } from '@/pages/permission-diff-review/components/DemoDiff';
import { LineCounts } from '@/pages/permission-diff-review/components/LineCounts';
import type { SampleChange } from '@/pages/permission-diff-review/lib/interfaces/SampleChange';
import { PromptWords } from '@/pages/permission-diff-review/lib/promptWords';

// The change Claude asks to make, in the conversation, where the file it changed is once it's
// made, and drawn as that is (see WriteStep): on the line, "Wants to edit" with the file by its
// path and the lines it adds and deletes, and under it, all of the change.
interface AskedChangeProps {
  ref: Ref<HTMLDivElement>;
  sample: SampleChange;
}

export function AskedChange({ ref, sample }: AskedChangeProps) {
  const { folders, name } = FilePaths.splitPath(sample.path);
  const Icon = sample.action === 'create' ? FilePlus : Edit;

  return (
    <div ref={ref} className="flex min-w-0 flex-col">
      <div className="flex min-w-0 items-start gap-2 py-0.5">
        <Icon size={12} stroke={2} aria-hidden="true" className="mt-0.5 shrink-0 text-chat-muted" />
        <span className="min-w-0 text-small">
          <span className="mr-px text-chat-muted">{PromptWords.wish(sample)}</span>{' '}
          <span className="mr-1.5 break-all">
            <span className="text-chat-passive">{folders}</span>
            <span className="text-path-name">{name}</span>
          </span>
          <LineCounts additions={sample.additions} deletions={sample.deletions} />
        </span>
      </div>
      <div className="px-1 pt-0.5 pb-1">
        <DemoDiff sample={sample} size="whole" wraps />
      </div>
    </div>
  );
}
