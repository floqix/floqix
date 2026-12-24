import { useEffect } from 'react';
import { EllipsisVertical } from 'lucide-react';
import { DropdownMenu } from 'radix-ui';
import { IconButton } from '@/components/common/IconButton';
import { MenuStyles } from '@/components/common/menuStyles';
import { CommitMenuItems } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/CommitMenuItems';
import { CommitPageFinder } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/lib/commitPageFinder';

// How many characters of a hash the ⋯'s name says, as git prints one cut short.
const SHORT_SHA = 7;

// The ⋯ of a commit's own view, and the menu it opens: the rows of the commit's line's
// menu (see CommitMenuItems), with Copy message first, which copies message. sha is the
// commit's hash. Whether the commit is pushed, git says, in the first of folders that's
// there, through finder (see CommitPageFinder), asked as the view shows the commit, so the
// menu knows by the time it opens, and again as it opens. In a chat on a host (host, its
// name), whose folders the app can't look in yet, it isn't asked, and the menu says so.
// Give it the commit's hash as its key, so it asks about each commit the view shows.
//
// Its look: the quiet 24px icon button of a project's row, and the line's menu, with the
// hairline edge of a menu over the chat, under the ⋯, lined up with its right edge.
interface CommitViewMenuProps {
  sha: string;
  message: string;
  folders: string[];
  host?: string;
  finder: CommitPageFinder;
}

export function CommitViewMenu({ sha, message, folders, host, finder }: CommitViewMenuProps) {
  const page = CommitPageFinder.useCommitPage(finder, sha);

  // Asks where the commit is on the web, unless the chat is on a host.
  function lookUp() {
    if (!host) finder.refresh({ sha, folders });
  }

  useEffect(() => {
    lookUp();
  }, []);

  function handleOpenChange(open: boolean) {
    if (open) lookUp();
  }

  return (
    <DropdownMenu.Root onOpenChange={handleOpenChange}>
      <DropdownMenu.Trigger asChild>
        <IconButton label={`Commit actions for ${sha.slice(0, SHORT_SHA)}`}>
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
          <CommitMenuItems menu={DropdownMenu} sha={sha} message={message} page={page} host={host} />
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
