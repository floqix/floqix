# CommitRow

A commit Claude made in the chat, on a line of its own in the side panel's list: its abbreviated hash, its title, and when Claude made it.

- As the user picked from a design review, its menu opens from a ⋮ at the line's end, which shows while you point at the line, and from a right-click anywhere on it: Open on GitHub and Copy link, then Copy hash. Until the commit is pushed, the first two are disabled, with "Not pushed yet" under them, as GitHub Desktop disables its View on GitHub. A commit on another site than GitHub says Open in browser, as a pull request's card does.
- Claude doesn't say whether a commit is pushed, so the app asks git, in the commit's repository, whether a remote-tracking branch contains it, as you point at the line and as its menu opens. That needs no network, as git updates the remote-tracking branch as it pushes. The link has the commit's full hash, on the site of the remote whose branch contains it, origin's when several do.
- A commit made in a worktree that's since gone is looked for in the chat's own folder. One whose branch was deleted after its pull request was squashed, and whose remote-tracking branch git has pruned, shows as not pushed, though GitHub keeps it.
- The app can't ask git on a host yet, so in a chat on one, the menu says so.
- As the user picked from a design review, a click on the line, or Enter, opens the commit in a view of its own, with its whole message, where its changes on the local machine, pushed or not, are to come too (see `../commit-view/CLAUDE.md`). An arrow at the line's end says it opens.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `commit-menu-items-no-remote.png`: CommitMenuItems for a commit in a repository with no remote: Open on GitHub and Copy link disabled, saying why.
- `menu-open.png`: a line whose title is cut off, with its right-click menu open, saying why the commit can't be opened on the web.
- `row.png`: a commit's line: its hash, its title and the time Claude reported it.
