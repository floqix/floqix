import { Copy, ExternalLink, Github, Link } from '@mynaui/icons-react';
import { MenuStyles } from '@/components/common/lib/menuStyles';
import { CommitPageNote } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/lib/commit-page-note/commitPageNote';
import type { CommitPage } from '@/lib/bridge';
import type { CommitMenuParts } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/components/commit-row/lib/CommitMenuParts';

// The rows of the menu of a commit's line in the chat's side panel (see CommitRow), in
// either kind of menu it opens in (menu), the ⋮'s or a right-click's: Open on GitHub, which
// opens the commit's page (page) in your browser, or Open in browser, for a page on another
// site than GitHub's, and Copy link, which copies the page's URL; then, below a line,
// Copy hash, which copies the commit's hash (sha), as Claude gave it. Until the page is
// found, the first two are disabled, as the user picked from a design review, with why
// under them, such as that the commit isn't pushed yet, or that the app can't check in a
// chat on a host (host, its name; see CommitPageNote).
//
// Its look, as the app's other menus (see menuStyles): Myna's 15px icons 10px before
// 13px words, the disabled rows in light grey, and the note in 11px light grey on snug
// lines, as it may wrap, lined up with the words.
interface CommitMenuItemsProps {
  menu: CommitMenuParts;
  sha: string;
  page?: CommitPage;
  host?: string;
}

export function CommitMenuItems({ menu, sha, page, host }: CommitMenuItemsProps) {
  const { Item, Label, Separator } = menu;
  const url = host ? undefined : page?.url;
  const elsewhere = url !== undefined && !page?.onGitHub;
  const colour = url === undefined ? MenuStyles.ROW_UNAVAILABLE : MenuStyles.ROW_GREY;
  const note = CommitPageNote.of(page, host);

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
