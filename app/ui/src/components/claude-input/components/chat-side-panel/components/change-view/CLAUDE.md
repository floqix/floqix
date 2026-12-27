# ChangeView

The side panel's Changes tab: all of the change to a file that Claude last asked you to allow, under the file's path and how many lines it adds and deletes. Open diff on the permission prompt, which has room for six lines of it, opens it beside the chat, and Close diff, in the same place, goes back to what the panel showed before (see `src/components/claude-input/components/text-box/components/permission-prompt/CLAUDE.md`). A line too long for it wraps, and the words that changed in a line that Claude rewrites are on a darker band.

- The tab comes once Claude first asks to change a file in the chat, left of the others, so they stay where they were, and stays until the app closes.
- Once you've answered, the change stays, to read again, with Allowed or Denied beside the title, or Stopped, when Claude stopped before it had your answer. The next change Claude asks about takes its place, so one click on Open diff shows you each of them in turn.
- Escape or Ctrl+C in it denies the change, as on the prompt.
- What Claude reports while a change waits there for your answer, such as a commit that a subagent made in the background, doesn't take its place, as it does the rest of the time (see `src/components/claude-input/components/chat-side-panel/CLAUDE.md`). Artifacts' icon has a blue dot until you've seen it, and Close diff goes to Artifacts.
- In a window too narrow for the chat and the panel, it covers the permission prompt too, so it asks the question itself, at its foot, with the same buttons. Your answer gives the chat back. Escape gives it back without an answer, as on the other tabs, so there only Ctrl+C denies.
- It shows at most the first 5,000 lines of a change, or 500,000 characters, saying that it's truncated and that nothing is written until you allow it.

The user picked it from two design reviews, which are in the commits that added them, `e0cf159e` and `50f78968`. The first was of what you see before you let Claude change a file: they picked opening the change beside the chat over showing what really changes on the prompt alone, a prompt that grows with the change, and the change in the conversation. The second was of how that fits with the side panel: they picked a tab in it over a panel of its own for one change, the change over whatever the side panel shows, and a second panel side by side with it. A list of every change Claude made is left for the planned Reviews view (see "UI direction" in `src/CLAUDE.md`).

## AnswerNote

What came of the change, beside the tab's title.

- `answer-note-waiting.png`: it waits for your answer (`e2e/screenshots/changes-beside-win32.png`).
- `answer-note-allowed.png`: you allowed it (`e2e/screenshots/changes-allowed-win32.png`).
- `answer-note-denied.png`: you denied it (`e2e/screenshots/changes-denied-win32.png`).
- `answer-note-stopped.png`: Claude stopped before it had your answer (`e2e/screenshots/changes-stopped-win32.png`).

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `allowed.png`: the same one once you've allowed it (`e2e/screenshots/changes-allowed-win32.png`).
- `answer-note-allowed.png`: AnswerNote: you allowed it.
- `answer-note-denied.png`: AnswerNote: you denied it.
- `answer-note-stopped.png`: AnswerNote: Claude stopped before it had your answer.
- `answer-note-waiting.png`: AnswerNote: it waits for your answer.
- `denied.png`: once you've denied it (`e2e/screenshots/changes-denied-win32.png`).
- `over-the-chat.png`: in the narrowest window, over the chat, asking the question itself, with a long path and more lines than the app shows (`e2e/screenshots/changes-narrow-win32.png`).
- `stopped.png`: once Claude has stopped without your answer, with a file that isn't text, so all of Claude's version of it, and why (`e2e/screenshots/changes-stopped-win32.png`).
- `waiting.png`: a change that waits for your answer (`e2e/screenshots/changes-beside-win32.png`).
