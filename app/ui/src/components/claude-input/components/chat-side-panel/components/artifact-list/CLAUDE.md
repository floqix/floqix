# ArtifactList

What Claude made in the chat, its artifacts, in the side panel's Artifacts tab, under the title Artifacts: the previews it made for you to look at, the commits it made and the pull requests it opened, as Claude reports them (see "What Claude made: artifacts" in `src/components/claude-input/CLAUDE.md`). The chat keeps them with its conversation, so they're there when it opens again. Before there are any, the panel says what will show there.

- As the user asked, they're listed by when Claude made each, the newest first, whatever their kind, and as the user picked from a design review, under a heading for each day, Today, Yesterday, then the date, which stays at the top while its day scrolls by. It was picked over one plain list, a compact timeline, and the same days with a filter by kind.
- A preview that Claude changes keeps its position, as it goes by when it was made, and says when it was edited. One saved before the app kept both times goes by when it last changed.
- A preview is on a card (see "PreviewCard" below); a pull request is on a card with its number, whether it's open or a draft, its branches, how many of the chat's commits are on its branch, Open on GitHub and a button that copies its link; and a commit is on a line, as git log lists them, with a menu that opens it on GitHub once it's pushed (see `components/commit-row/CLAUDE.md`). A click on a commit's line opens it in a view of its own, in the list's place, with its whole message (see `components/commit-view/CLAUDE.md`), and Open on a preview's card opens it the same way (see "PreviewView" below).
- A second report of the same commit, pull request or preview updates it rather than adding another.
- What arrives while the chat is open lights up in the blue a renamed session lights up in.
- The review also showed each pull request's checks, whether it's merged or closed, and each commit's line counts and files. Claude doesn't report those: the app is to look them up with git and GitHub's `gh`, as it already asks git whether a commit is pushed, and for its whole message.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `by-day.png`: a preview, two commits and a pull request, under the day each was made, the newest first.
- `empty.png`: nothing made yet, saying what will show here.
- `preview.png`: a page Claude reported as a preview, on its card.
- `preview-card.png`: PreviewCard with the page's thumbnail, its file and Open.
- `preview-card-edited.png`: PreviewCard of a page Claude edited after it reported it, saying when.
- `preview-frame.png`: PreviewFrame: the page as it shows, open.
- `preview-frame-thumbnail.png`: PreviewFrame: the page as a thumbnail on its card.
- `preview-view.png`: PreviewView: the page open, under its title and file, with the back arrow, Reload and Open in browser.
- `pull-request-and-commits.png`: a pull request on its card over the two commits on its branch.
- `pull-request-card.png`: PullRequestCard with its branch and the branch it merges into.
- `pull-request-card-long.png`: PullRequestCard with a title on two lines and a branch too long for its line, and how many of its commits are on it.

## PreviewCard

A preview Claude made in the chat, a page it wrote as an HTML file for you to look at, such as a mockup, on a card: a live thumbnail of the page, its title, the time Claude made it and when it last edited it, its file, from the chat's folder when it's in it, and Open. A click on the thumbnail opens it too.

- As the user asked, Claude reports a page it wants you to see as a preview, unless you ask for it another way, rather than opening a window or a browser itself, so a preview can't open in the wrong session's window, and you open it when you're ready.
- When Claude reports the same file again, once it has changed the page, the card and the open preview show the page as it now is.

## PreviewView

A preview's page, in the side panel, in the list's place, as the user picked from a design review: the panel widens for it, leaving the chat a column beside it, and goes back to its width with the back arrow or Escape. Reload reads the file again, and Open in browser opens it in the app your system opens pages with.

- The page shows in a frame of its own that's sandboxed: its scripts and forms work, but it can't reach the app or your files. It loads what it takes from the web, such as a script or a font from a CDN, but not the files beside it, so Claude keeps a preview's styles, scripts and images in its file.
- A link you click in the page opens in your browser, as every link in the app does, rather than in the page's place (see `ExternalLinks` in `src/lib/externalLinks.main.ts`). The page's own script can't open the browser by itself.
- Each chat's panel keeps its preview open while you're in another chat, and draws the page again when you come back, as it draws pages only for the chat you're in, with its panel open.
- In a chat on a host, the page comes from the host, over the connection the app keeps to it, so it opens as one on the local machine does, with no copy of it saved here. As the user asked, Open in browser works without one too: the app hands the browser the page itself, at a link that only this machine can open and that works while Floqix runs, and reloading the tab fetches the page from the host again. The page can do no more there than in the panel.
- The app holds a page only while it shows it: going back to the list, closing the panel or going to another chat lets go of it, and coming back reads it again, as the user was told when they asked when its memory is released.
- While the host is offline, a page that's showing stays, and one that isn't shows by itself once the host connects. On a host whose host server is from before it could read pages, the view says that it needs updating, and where.
