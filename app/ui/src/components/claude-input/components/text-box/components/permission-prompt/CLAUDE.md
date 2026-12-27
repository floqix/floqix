# PermissionPrompt

Where Claude Code would ask you before Claude acts, the chat asks you, and Claude waits: a card takes the text box's place, asking the question, such as "Do you want to make this edit to CLAUDE.md?", with why claude asks under it, such as an ask rule in the project's `.claude/settings.json`, and what it's about: what a change does to its file (see below), or the command or path. When more wait behind it, it says how many, such as "2 more waiting". Deny, Escape or Ctrl+C says no and stops Claude, as No does in Claude Code; Allow once lets the call go ahead, or, where the project has a limit on its concurrent sessions, once it's the session's turn to run (see "While a session waits its turn" in `src/components/claude-input/CLAUDE.md`). A chevron beside Allow once opens more ways to allow, when there are any: for the rest of the session, and what claude offers to allow from now on, such as a command in this project. Once nothing waits, the text box comes back as you left it. A notification says so when the window isn't focused, as when Claude is done.

Allowing for the session, which the user asked for, as Claude Code's "don't ask again this session", covers further changes to the same file, or the same command again. Where claude itself offers something for the session, such as every edit, and no ask rule holds the call, that's offered instead, and every edit also switches the chat's permission mode picker to Accept Edits. It lasts through every message in the session, until the session is deleted or the app quits, even past the chat's claude, which closes after half an hour with nothing to do, and the app answers what it covers without asking. It isn't offered where claude says only you may answer the call.

It's what makes the `ask` rules in a project's `.claude/settings.json` ask you: claude asks for what they hold in every permission mode but Don't Ask, which denies instead, and in Manual mode for any edit or command it doesn't allow by itself. The requests come through `lib/tab-claude-manager/tab-claude/tabClaude.main.ts` and `lib/tab-claude-manager/session-permissions/permissionRequests.main.ts`, in `ClaudeInput.tsx`'s folder.

- Enter doesn't allow, since the card takes the place of the box you may be typing in. claude says why it asks, which shows under the question, and the card is the text box's white box itself. The chevron's menu holds allowing for the session first, then what claude offers to allow from now on.
- The user picked from a design review that the chevron's menu opens at the chevron, just above it and lined up with its right edge, over the end of what the card is about, rather than above the whole card, as the + menu opens above the text box, where it was too far from the chevron to feel like its menu. It's as wide as its choices but no wider than the card's text, with each choice on one line, truncated with an ellipsis when it's wider still, and an icon for how long it lasts: a clock for the session, an infinity sign for from now on.
- As the user asked, the chevron's menu is edged with the card's own hairline, as the faint edge of the app's other menus made it hard to see over the chat.
- When Claude asks to read another project's sessions (see "Reading another session" in `src/lib/app-mcp-server/CLAUDE.md`), the card asks in the app's own words, as claude sends no more than the tool's name and what it was called with. Its button says Allow rather than Allow once, as what you allow holds until you revoke it in Settings, and there are no more ways to allow it.
- When Claude wants to delete tasks (see `DeleteTasksTool` in `src/lib/app-mcp-server/`), the card asks "Do you want to delete these 3 tasks?", also in the app's own words, says that it can't be undone, and lists each task by its ID and name. Allow once covers that call alone, and there are no more ways to allow it, so that no task goes without your having seen its name.
- Questions Claude asks you with choices (AskUserQuestion) come through a permission request too, but are asked in the conversation instead, where Claude asked them (see `src/components/claude-input/components/message-list/components/question-step/CLAUDE.md`).

## What a change does to its file

For a change to a file, the card shows only what would change in it, line by line, six lines at a time, with how many lines that adds and deletes beside the question. Open diff opens all of it beside the chat, in the side panel's Changes tab, where its notes say what the user picked (see `src/components/claude-input/components/chat-side-panel/components/change-view/CLAUDE.md`). Meanwhile the card leaves its own lines out, and the button is Close diff.

- claude asks with what it would write, never with what that changes: all of a file that it writes again, or the text that an edit replaces, but not where in the file. The card once showed that as the change, so a few new lines in a long `CLAUDE.md` showed as the whole file, all green and truncated, which the user took for an error. So the app reads the file itself as claude asks, on a host through its host server, works out what Claude would make of it, and compares the two.
- Where it can't, it says why, and shows Claude's version of the file without a + on any line, or what an edit replaces and with what. So it does for a file over 5 MB or one that isn't text, for an edit whose text isn't in the file, while the host is offline, and where the host server is too old, with where to update it.
- A change that changes no line says that instead, such as one to a file that already has exactly that text, or one of only its line endings.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `another-projects-sessions.png`: reading another project's sessions (`e2e/screenshots/permissions-access-win32.png`).
- `change.png`: a file that Claude writes again, with what changes in it (`e2e/screenshots/changes-prompt-win32.png`).
- `command.png`: a command (`e2e/screenshots/permissions-command-win32.png`).
- `delete-tasks.png`: deleting tasks (`e2e/screenshots/tasks-claude-delete-asks-win32.png`).
- `diff-open.png`: the same one while its diff is open beside the chat (`e2e/screenshots/changes-beside-win32.png`).
- `menu-open.png`: the menu of more ways to allow an edit, open (`e2e/screenshots/permissions-more-win32.png`).
- `more-waiting.png`: with two more requests behind it (`e2e/screenshots/changes-several-win32.png`).
- `uncompared-edit.png`: an edit whose text isn't in the file, so what changes can't be shown (`e2e/screenshots/changes-uncompared-win32.png`).
- `uncompared-file.png`: a file that isn't text, with all that Claude would write to it (`e2e/screenshots/changes-whole-file-win32.png`).
