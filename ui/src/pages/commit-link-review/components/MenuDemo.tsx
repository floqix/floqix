import { Copy, Github, Link } from '@mynaui/icons-react';
import { EllipsisVertical } from 'lucide-react';
import { ContextMenu, DropdownMenu } from 'radix-ui';
import { IconButton } from '@/components/common/IconButton';
import { MenuStyles } from '@/components/common/menuStyles';
import type { DemoCommit } from '../lib/interfaces/DemoCommit';
import type { Playback } from '../lib/playback';
import { SampleSession } from '../lib/sampleSession';
import { CommitLine } from './CommitLine';
import { CommitSection } from './CommitSection';
import { PanelDemo } from './panel-demo/PanelDemo';

// A row of the menu that can't be chosen yet, in light grey, icon and all, as no menu in
// the app had one before.
const ROW_UNAVAILABLE = 'text-passive [&_svg]:text-passive';

// Option F: a menu on each commit, from the ⋯ among the line's buttons or a right-click
// anywhere on the line, as desktop git tools have one: Open on GitHub and Copy link,
// greyed out under "Not pushed yet" until the commit is pushed, as GitHub Desktop greys
// its View on GitHub, then Copy hash. The line stays as it is today, and a click on it
// opens the commit on this computer. It goes with any of the others, which say at a
// glance what's pushed.
export function MenuDemo() {
  return (
    <PanelDemo
      list={MenuList}
      hint="Click a commit to see what it changed, as viewing it on this computer will. Right-click a commit, or point at it and click ⋯, for its menu."
    />
  );
}

// The commits (commits, the newest first), each with its menu; each lights up as
// playback moves to the step it arrives or is pushed at.
interface MenuListProps {
  commits: DemoCommit[];
  playback: Playback;
  onOpen: (address: string) => void;
}

function MenuList({ commits, playback, onOpen }: MenuListProps) {
  return (
    <CommitSection title="Commits" count={commits.length}>
      {commits.map((commit) => (
        <li key={commit.sha}>
          <ContextMenu.Root>
            <ContextMenu.Trigger asChild>
              <div>
                <CommitLine
                  commit={commit}
                  glow={playback.isFresh(commit.sha)}
                  step={playback.stepShown()}
                  actions={<CommitMenuButton commit={commit} onOpen={onOpen} />}
                />
              </div>
            </ContextMenu.Trigger>
            <ContextMenu.Portal>
              <ContextMenu.Content className={`${MenuStyles.PANEL_EDGED} origin-(--radix-context-menu-content-transform-origin)`}>
                <CommitMenuRows menu={ContextMenu} commit={commit} onOpen={onOpen} />
              </ContextMenu.Content>
            </ContextMenu.Portal>
          </ContextMenu.Root>
        </li>
      ))}
    </CommitSection>
  );
}

// The ⋯ at the end of a commit's line (commit) and the menu it opens, the one a
// right-click opens.
//
// Its look, as a project's ⋯ (see ProjectMenu): the quiet 24px button with lucide's
// vertical ellipsis at 14px, which stays lit while the menu is open; the menu under it,
// lined up with its right edge, with the hairline edge of a menu over the chat.
interface CommitMenuButtonProps {
  commit: DemoCommit;
  onOpen: (address: string) => void;
}

function CommitMenuButton({ commit, onOpen }: CommitMenuButtonProps) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <IconButton label={`Commit actions for ${commit.sha}`}>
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
          <CommitMenuRows menu={DropdownMenu} commit={commit} onOpen={onOpen} />
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

// The rows of a commit's menu (commit), in either kind of menu (menu): Open on GitHub,
// which in the demos only says what it would open (onOpen), and Copy link, both greyed
// out with "Not pushed yet" under them until the commit is pushed; then, below a line,
// Copy hash. The copies are real.
//
// Its look, as the app's menus (see menuStyles): Myna's 15px icons before 13px words,
// and the note in 11px light grey, lined up with the words.
interface CommitMenuRowsProps {
  menu: typeof ContextMenu | typeof DropdownMenu;
  commit: DemoCommit;
  onOpen: (address: string) => void;
}

function CommitMenuRows({ menu, commit, onOpen }: CommitMenuRowsProps) {
  const { Item, Label, Separator } = menu;
  const address = SampleSession.commitAddress(commit.sha);
  const colour = commit.pushed ? MenuStyles.ROW_GREY : ROW_UNAVAILABLE;

  function handleOpen() {
    onOpen(address);
  }

  function handleCopyLink() {
    void window.clipboard.writeText(address);
  }

  function handleCopyHash() {
    void window.clipboard.writeText(commit.sha);
  }

  return (
    <>
      <Item disabled={!commit.pushed} onSelect={handleOpen} className={`${MenuStyles.ROW} ${colour}`}>
        <Github size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
        <span className="min-w-0 truncate">Open on GitHub</span>
      </Item>
      <Item disabled={!commit.pushed} onSelect={handleCopyLink} className={`${MenuStyles.ROW} ${colour}`}>
        <Link size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
        <span className="min-w-0 truncate">Copy link</span>
      </Item>
      {commit.pushed ? null : <Label className="pb-1 pl-[33px] text-caption text-passive">Not pushed yet</Label>}
      <Separator className={MenuStyles.SEPARATOR} />
      <Item onSelect={handleCopyHash} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
        <Copy size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
        <span className="min-w-0 truncate">Copy hash</span>
      </Item>
    </>
  );
}
