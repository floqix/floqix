import { Copy, ExternalLink, Github, Link, TextAlignLeft } from '@mynaui/icons-react';
import type { ContextMenu, DropdownMenu } from 'radix-ui';
import { MenuStyles } from '@/components/common/menuStyles';
import type { CommitPage } from '@/lib/bridge';

// Why a commit's page can't be opened, by why the main process found none (see
// CommitPage), as the note under the rows that would open it says it.
const UNAVAILABLE = {
  'not-pushed': 'Not pushed yet',
  'no-remote': 'No remote to open it on',
  'not-found': "Couldn't find this commit",
};

// The rows of a commit's menu in the chat's side panel, in either kind of menu it opens
// in (menu), the ⋯'s or a right-click's: Open on GitHub, which opens the commit's page
// (page) in your browser, or Open in browser, for a page on another site than GitHub's,
// and Copy link, which copies the page's address; then, below a line, Copy hash, which
// copies the commit's hash (sha), as Claude gave it. Until the page is found, the first
// two are greyed out, as the user picked from a design review, with why under them: that
// the app is still checking, before its first answer, that the commit isn't pushed yet,
// and the rest. A chat on a host (host, its name) says the app can't check there yet. In
// the commit's own view (see CommitView), Copy message comes first, above a line, which
// copies its message (message).
//
// Its look, as the app's other menus (see menuStyles): Myna's 15px icons 10px before
// 13px words, the greyed-out rows in light grey, and the note in 11px light grey on snug
// lines, as it may wrap, lined up with the words.
interface CommitMenuItemsProps {
  menu: typeof ContextMenu | typeof DropdownMenu;
  sha: string;
  message?: string;
  page: CommitPage | undefined;
  host?: string;
}

export function CommitMenuItems({ menu, sha, message, page, host }: CommitMenuItemsProps) {
  const { Item, Label, Separator } = menu;
  const url = host ? undefined : page?.url;
  const elsewhere = url !== undefined && !page?.onGitHub;
  const colour = url === undefined ? MenuStyles.ROW_UNAVAILABLE : MenuStyles.ROW_GREY;
  const note = host ? `Can't check commits on ${host} yet` : !page ? 'Checking…' : page.unavailable ? UNAVAILABLE[page.unavailable] : undefined;

  function handleCopyMessage() {
    if (message !== undefined) window.clipboard.writeText(message).catch(() => {});
  }

  function handleOpen() {
    if (url) window.open(url);
  }

  function handleCopyLink() {
    if (url) window.clipboard.writeText(url).catch(() => {});
  }

  function handleCopyHash() {
    window.clipboard.writeText(sha).catch(() => {});
  }

  return (
    <>
      {message !== undefined ? (
        <>
          <Item onSelect={handleCopyMessage} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
            <TextAlignLeft size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
            <span className="min-w-0 truncate">Copy message</span>
          </Item>
          <Separator className={MenuStyles.SEPARATOR} />
        </>
      ) : null}
      <Item disabled={url === undefined} onSelect={handleOpen} className={`${MenuStyles.ROW} ${colour}`}>
        {elsewhere ? (
          <ExternalLink size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
        ) : (
          <Github size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
        )}
        <span className="min-w-0 truncate">{elsewhere ? 'Open in browser' : 'Open on GitHub'}</span>
      </Item>
      <Item disabled={url === undefined} onSelect={handleCopyLink} className={`${MenuStyles.ROW} ${colour}`}>
        <Link size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
        <span className="min-w-0 truncate">Copy link</span>
      </Item>
      {note ? <Label className="pr-2 pb-1 pl-[33px] text-caption-snug text-passive">{note}</Label> : null}
      <Separator className={MenuStyles.SEPARATOR} />
      <Item onSelect={handleCopyHash} className={`${MenuStyles.ROW} ${MenuStyles.ROW_GREY}`}>
        <Copy size={15} viewBox="1.2 1.2 21.6 21.6" stroke={1.35} aria-hidden="true" />
        <span className="min-w-0 truncate">Copy hash</span>
      </Item>
    </>
  );
}
