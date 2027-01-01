import { Copy, ExternalLink, Github, Link, TextAlignLeft } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { CommitPageFinder } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/lib/commitPageFinder';
import { CommitPageNote } from '@/components/claude-input/components/chat-side-panel/components/artifact-list/lib/commit-page-note/commitPageNote';
import { CopyAction } from './components/CopyAction';

// What you can do with the commit a commit's own view shows (see CommitView), in a row
// under its title rather than behind a ⋮, as the user picked from a design review: Open on
// GitHub, which opens the commit's page in your browser, or Open in browser, for a page on
// another site than GitHub's; then, as icons, Copy link, which copies the page's URL,
// Copy hash, which copies the commit's hash (sha), as Claude gave it, and Copy message,
// which copies its whole message, once git has given it (message).
//
// Until the commit is pushed, the first two are disabled, as in the menu of its line,
// and the row ends with why (see CommitPageNote), unless the view says it already in place
// of the message: in a chat on a host (host, its name), and of a commit git can't find.
// Where the page is, finder knows (see CommitPageFinder). Until git has answered for this
// commit, the row looks as it did for the last one it answered for, so it doesn't blink as
// you step from one commit to the next, and a click waits for this commit's own answer.
//
// Its look: the app's small grey button, as on a pull request's card, with GitHub's 14px
// mark before its words, then the quiet 24px icon buttons, all 4px apart, and the note in
// 11px light grey, which goes under them where the panel is too narrow for it.
interface CommitActionsProps {
  sha: string;
  message: () => Promise<string>;
  host?: string;
  finder: CommitPageFinder;
}

export function CommitActions({ sha, message, host, finder }: CommitActionsProps) {
  const page = CommitPageFinder.useLikelyCommitPage(finder, sha);
  const elsewhere = page?.url !== undefined && !page.onGitHub;
  const unavailable = CommitPageNote.of(page, host);
  const viewSaysWhy = host !== undefined || page?.unavailable === 'not-found';

  // The URL of the commit's page, once git has answered, or '' when it has none.
  async function pageUrl() {
    return (await finder.onceFound(sha))?.url ?? '';
  }

  // The commit's hash, to copy.
  async function hash() {
    return sha;
  }

  async function handleOpen() {
    const url = await pageUrl();
    if (url) window.open(url);
  }

  return (
    <div role="group" aria-label="Commit actions" className="flex flex-wrap items-center gap-1 pt-1.5">
      <button type="button" disabled={unavailable !== undefined} onClick={handleOpen} className={DIALOG_BUTTONS_SMALL.secondary}>
        {elsewhere ? <ExternalLink size={14} aria-hidden="true" /> : <Github size={14} aria-hidden="true" />}
        {elsewhere ? 'Open in browser' : 'Open on GitHub'}
      </button>
      <CopyAction label="Copy link" text={pageUrl} unavailable={unavailable} Icon={Link} />
      <CopyAction label="Copy hash" text={hash} Icon={Copy} />
      <CopyAction label="Copy message" text={message} Icon={TextAlignLeft} />
      {unavailable && !viewSaysWhy ? <p className="text-caption whitespace-nowrap text-passive">{unavailable}</p> : null}
    </div>
  );
}
