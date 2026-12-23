import { ChevronRight } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { IconButton } from '@/components/common/IconButton';
import { MenuStyles } from '@/components/common/menuStyles';
import { CommitMenuItems } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/CommitMenuItems';
import { CommitMessage } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/commit-view/lib/commitMessage';
import { ChatTime } from '@/components/claude-input/lib/chatTime';
import { DemoSettings } from '@/pages/commit-actions-review/lib/demoSettings';
import type { DemoCommit } from '@/pages/commit-actions-review/lib/interfaces/DemoCommit';
import { SampleCommits } from '@/pages/commit-actions-review/lib/sampleCommits';

// A commit (commit) on its line in the list, as the app draws it (see CommitRow), with its
// ⋯ while you point at it, which every option leaves as it is. A click on the line hands
// the commit's hash to onOpen. lineRef gets the line, to go back to.
interface DemoCommitRowProps {
  commit: DemoCommit;
  lineRef: (line: HTMLButtonElement | null) => void;
  onOpen: (sha: string) => void;
}

export function DemoCommitRow({ commit, lineRef, onOpen }: DemoCommitRowProps) {
  const { pushed } = DemoSettings.useDemoSettings().switches();
  const short = SampleCommits.short(commit);

  function handleClick() {
    onOpen(commit.sha);
  }

  return (
    <div className="group/commit relative flex h-8 items-center gap-2.5 rounded-lg pr-1 has-[:focus-visible]:bg-interactive-hover has-[[data-state=open]]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover">
      <button
        ref={lineRef}
        type="button"
        onClick={handleClick}
        className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2.5 pl-2 text-left outline-none"
      >
        <span className="shrink-0 font-mono text-caption text-muted-foreground">{short}</span>
        <span className="min-w-0 flex-1 truncate text-control text-foreground">{CommitMessage.title(commit.message)}</span>
        <span className="shrink-0 text-caption text-passive tabular-nums">{ChatTime.format(commit.madeAt)}</span>
        <ChevronRight size={12} stroke={2} aria-hidden="true" className="shrink-0 text-passive" />
      </button>
      <span className="flex shrink-0 opacity-0 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/commit:opacity-100 focus-within:opacity-100 has-[[data-state=open]]:opacity-100 motion-reduce:transition-none">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <IconButton label={`Commit actions for ${short}`}>
              <EllipsisVertical size={14} strokeWidth={1.5} aria-hidden="true" />
            </IconButton>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              side="bottom"
              align="end"
              sideOffset={4}
              collisionPadding={8}
              className={`${MenuStyles.PANEL_EDGED} origin-(--radix-dropdown-menu-content-transform-origin)`}
            >
              <CommitMenuItems menu={DropdownMenu} sha={commit.sha} page={SampleCommits.page(commit, pushed)} />
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </span>
    </div>
  );
}
