import { Copy, Github, Link, TextAlignLeft } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { IconButton } from '@/components/common/IconButton';
import { MenuStyles } from '@/components/common/menuStyles';
import type { DemoCommit } from '../lib/interfaces/DemoCommit';

// A commit's ⋯ and the menu it opens, as the panel's commit line has them (see
// CommitRow's CommitMenuItems): Open on GitHub and Copy link, which do nothing in the
// demos, then Copy hash, which copies the commit's hash. On a commit's own page
// (withMessage), Copy message comes first, which copies its whole message. The ⋯ says
// which commit it's for (commit) to screen readers.
//
// Its look: the quiet 24px icon button of a project's row, and the app's menu with the
// hairline edge of a menu over the chat, under the ⋯, lined up with its right edge.
interface DemoCommitMenuProps {
  commit: DemoCommit;
  withMessage?: boolean;
}

export function DemoCommitMenu({ commit, withMessage = false }: DemoCommitMenuProps) {
  const short = commit.sha.slice(0, 7);

  function handleCopyMessage() {
    window.clipboard.writeText(commit.message).catch(() => {});
  }

  function handleCopyHash() {
    window.clipboard.writeText(commit.sha).catch(() => {});
  }

  function handleNothing() {}

  return (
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
          {withMessage ? (
            <>
              <DropdownMenu.Item onSelect={handleCopyMessage} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
                <TextAlignLeft size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
                <span className="min-w-0 truncate">Copy message</span>
              </DropdownMenu.Item>
              <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
            </>
          ) : null}
          <DropdownMenu.Item onSelect={handleNothing} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <Github size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Open on GitHub</span>
          </DropdownMenu.Item>
          <DropdownMenu.Item onSelect={handleNothing} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <Link size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Copy link</span>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className={MenuStyles.SEPARATOR} />
          <DropdownMenu.Item onSelect={handleCopyHash} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <Copy size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Copy hash</span>
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
