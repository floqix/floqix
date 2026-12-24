import { ChevronRight } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { ContextMenu, DropdownMenu } from 'radix-ui';
import { IconButton } from '@/components/common/IconButton';
import { MenuStyles } from '@/components/common/menuStyles';
import { ChatTime } from '@/components/claude-input/lib/chatTime';
import { CommitMenuItems } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/CommitMenuItems';
import { CommitPageFinder } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/lib/commitPageFinder';
import type { CommitArtifact } from '@/lib/bridge';
import { ArrivalGlow } from '../ArrivalGlow';

// How many characters of a hash the line shows, as git prints one cut short.
const SHORT_SHA = 7;

// A commit Claude made in the chat (commit, as it reported it, with when), on a line of
// its own, as git log lists one: its hash cut short, the first line of its message, cut
// short to the line, and when Claude made it, as the chat writes a time (see ChatTime),
// then an arrow that says the line opens. It lights up as it arrives (arrived; see
// ArrivalGlow). The line is a button, which lineRef gets, and a click on it, or Enter,
// opens the commit's own view (onOpen), as the user picked from a design review.
//
// Its menu, as the user picked from a design review, opens from the ⋯ at the line's end,
// which shows while you point at the line or reach it with the keyboard, and from a
// right-click anywhere on the line: Open on GitHub and Copy link, once the commit is
// pushed, and Copy hash (see CommitMenuItems). Whether it's pushed, git says, in the
// first of folders that's there, through finder (see CommitPageFinder). It's asked as you
// point at the line or reach it with the keyboard, so the menu knows by the time it opens,
// and again as the menu opens. In a chat on a host (host, its name), whose folders the app
// can't look in yet, it isn't asked, and the menu says so.
//
// Its look: a 32px line with 8px corners and the 4% tint while pointed at, or while its
// right-click menu is open, as a sidebar row has; the hash in the 11px mono font in grey,
// the title in 13px, the time in 11px light grey, and the arrow 12px in light grey; the ⋯
// the quiet 24px icon button of a project's row, fading in over 150ms and staying while
// its menu is open; and the menus with the hairline edge of a menu over the chat, the
// ⋯'s under it, lined up with its right edge, and the right-click's where the pointer is.
interface CommitRowProps {
  commit: CommitArtifact & { reportedAt: number };
  folders: string[];
  host?: string;
  finder: CommitPageFinder;
  arrived: boolean;
  lineRef: (line: HTMLButtonElement | null) => void;
  onOpen: () => void;
}

export function CommitRow({ commit, folders, host, finder, arrived, lineRef, onOpen }: CommitRowProps) {
  const page = CommitPageFinder.useCommitPage(finder, commit.sha);
  const short = commit.sha.slice(0, SHORT_SHA);

  // Asks where the commit is on the web, unless the chat is on a host.
  function lookUp() {
    if (!host) finder.refresh({ sha: commit.sha, folders });
  }

  function handlePointerEnter() {
    lookUp();
  }

  function handleFocus() {
    lookUp();
  }

  function handleMenuOpenChange(open: boolean) {
    if (open) lookUp();
  }

  function handleClick() {
    onOpen();
  }

  return (
    <ContextMenu.Root onOpenChange={handleMenuOpenChange}>
      <ContextMenu.Trigger asChild>
        <div
          onPointerEnter={handlePointerEnter}
          onFocus={handleFocus}
          className="group/commit relative flex h-8 items-center gap-2.5 rounded-lg pr-1 data-[state=open]:bg-interactive-hover has-[:focus-visible]:bg-interactive-hover [@media(hover:hover)_and_(pointer:fine)]:hover:bg-interactive-hover"
        >
          {arrived ? <ArrivalGlow /> : null}
          <button
            ref={lineRef}
            type="button"
            onClick={handleClick}
            className="flex h-full min-w-0 flex-1 cursor-pointer items-center gap-2.5 pl-2 text-left outline-none"
          >
            <span className="shrink-0 font-mono text-caption text-muted-foreground">{short}</span>
            <span className="min-w-0 flex-1 truncate text-control text-foreground">{commit.title}</span>
            <span className="shrink-0 text-caption text-passive tabular-nums">{ChatTime.format(commit.reportedAt)}</span>
            <ChevronRight size={12} stroke={2} aria-hidden="true" className="shrink-0 text-passive" />
          </button>
          <span className="flex shrink-0 opacity-0 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/commit:opacity-100 focus-within:opacity-100 has-[[data-state=open]]:opacity-100 motion-reduce:transition-none">
            <DropdownMenu.Root onOpenChange={handleMenuOpenChange}>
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
                  <CommitMenuItems menu={DropdownMenu} sha={commit.sha} page={page} host={host} />
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          </span>
        </div>
      </ContextMenu.Trigger>
      <ContextMenu.Portal>
        <ContextMenu.Content collisionPadding={8} className={`${MenuStyles.PANEL_EDGED} origin-(--radix-context-menu-content-transform-origin)`}>
          <CommitMenuItems menu={ContextMenu} sha={commit.sha} page={page} host={host} />
        </ContextMenu.Content>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  );
}
