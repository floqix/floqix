# ProposedDiff

What Claude would change in a file, on the permission prompt, six lines at a time, and all of it in the side panel's Changes tab, its lines drawn as Diff's are. What they don't say themselves is in words over or under them, such as that the diff is truncated. On the prompt, a long line scrolls sideways, as in the conversation. In the tab it wraps, and the words that changed are marked. The conversation's diffs do neither: the user was asked whether they should, with the design review, and hasn't said.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `in-panel.png`: all of that in the Changes tab, with its long lines wrapped and the words that changed marked (`e2e/screenshots/changes-beside-win32.png`).
- `in-prompt.png`: on the permission prompt, the start of what changes in a file that Claude writes again (`e2e/screenshots/changes-prompt-win32.png`).
- `truncated.png`: a change with more lines than the app shows (`e2e/screenshots/changes-narrow-win32.png`).
- `uncompared-edit.png`: on the prompt, an edit whose text isn't in the file, so only what it replaces and with what, and why (`e2e/screenshots/changes-uncompared-win32.png`).
- `uncompared-file.png`: on the prompt, a file that isn't text, so all of Claude's version of it, with no line marked, and why (`e2e/screenshots/changes-whole-file-win32.png`).
- `uncompared-file-in-panel.png`: the same in the Changes tab, with its long lines wrapped (`e2e/screenshots/changes-stopped-win32.png`).
