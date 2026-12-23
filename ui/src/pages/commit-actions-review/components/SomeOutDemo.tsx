import { Copy, Link, TextAlignLeft } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { IconButton } from '@/components/common/IconButton';
import { MenuStyles } from '@/components/common/menuStyles';
import { DemoSettings } from '@/pages/commit-actions-review/lib/demoSettings';
import type { DemoCommit } from '@/pages/commit-actions-review/lib/interfaces/DemoCommit';
import type { OptionViewProps } from '@/pages/commit-actions-review/lib/interfaces/OptionViewProps';
import { SampleCommits } from '@/pages/commit-actions-review/lib/sampleCommits';
import { ActionsDivider } from './ActionsDivider';
import { CopyIcon } from './CopyIcon';
import { DemoCommitView } from './demo-commit-view/DemoCommitView';
import { OpenIcon } from './OpenIcon';
import { OptionDemo } from './option-demo/OptionDemo';

// Option D working: two of an open commit's actions as icons beside its ⋯, which keeps the
// other two (see SomeOutView).
export function SomeOutDemo() {
  return <OptionDemo hint="Point at the two icons after the arrows, then open the ⋯ for the rest." View={SomeOutView} />;
}

// The commit with Open on GitHub and Copy hash as icons at the end of the top row, after a
// thin line that sets them apart from the arrows, then its ⋯ (see RestMenu). Until the
// commit is pushed, GitHub's mark is greyed out, and its tooltip says why.
function SomeOutView(props: OptionViewProps) {
  const { commit } = props;
  const { pushed } = DemoSettings.useDemoSettings().switches();

  return (
    <DemoCommitView
      {...props}
      topEnd={
        <>
          <ActionsDivider />
          <OpenIcon url={SampleCommits.address(commit)} unavailable={pushed ? undefined : 'Not pushed yet'} />
          <CopyIcon label="Copy hash" text={commit.sha} Icon={Copy} />
          <RestMenu commit={commit} pushed={pushed} />
        </>
      }
    />
  );
}

// The ⋯ of an open commit (commit) with what isn't out beside it: Copy message and Copy
// link, the link greyed out, with why under it, until the commit is pushed (pushed), as
// the app's own menu has it (see CommitMenuItems), whose look it has.
interface RestMenuProps {
  commit: DemoCommit;
  pushed: boolean;
}

function RestMenu({ commit, pushed }: RestMenuProps) {
  function handleCopyMessage() {
    window.clipboard.writeText(commit.message).catch(() => {});
  }

  function handleCopyLink() {
    window.clipboard.writeText(SampleCommits.address(commit)).catch(() => {});
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <IconButton label={`More actions for ${SampleCommits.short(commit)}`}>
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
          <DropdownMenu.Item onSelect={handleCopyMessage} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <TextAlignLeft size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Copy message</span>
          </DropdownMenu.Item>
          <DropdownMenu.Item
            disabled={!pushed}
            onSelect={handleCopyLink}
            className={`${MenuStyles.ROW} ${pushed ? MenuStyles.ROW_GREY : MenuStyles.ROW_UNAVAILABLE}`}
          >
            <Link size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Copy link</span>
          </DropdownMenu.Item>
          {pushed ? null : <DropdownMenu.Label className="pr-2 pb-1 pl-[33px] text-caption-snug text-passive">Not pushed yet</DropdownMenu.Label>}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
