# CommitView

A commit Claude made in the chat, in a view of its own in the side panel, which a click on its line opens in the list's place, as the user picked from a design review: its whole title, its hash, branch and when Claude made it, and its whole message.

- Claude reports only a message's first line, so the app reads the whole of it with git, in the commit's repository, as it asks git whether a commit is pushed (see `../commit-row/CLAUDE.md`). A commit git can't find, and one in a chat on a host, whose git the app can't ask yet, shows the title Claude gave, and says so.
- As the user picked, the message shows whole, never folded, with the lines of each paragraph and list item joined: git wraps them at 72 characters, which the panel would wrap again, leaving every other line short. Its lists, and the trailers at its end, such as Co-Authored-By, keep their lines.
- The back arrow, or Escape, goes back to the list as you left it, to the commit's line. Escape there doesn't also stop Claude. The arrows at the top step to the newer and older commits.
- What you can do with the commit is in a row under its title, rather than behind a ⋮ as on its line, as the user picked from a design review: Open on GitHub, then icons that copy its link, its hash and its message. Until it's pushed, the first two are disabled, and the row ends with "Not pushed yet". The app asks git again as you point at the view, so once Claude has pushed it, they're enabled.
- What the commit changed is to come here too, under its message.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `commit-body.png`: CommitBody: the message's paragraph, its list and its trailer.
- `no-remote.png`: a commit's long title, its hash, branch and time, what you can do with it, and its whole message, in a repository with no remote.
