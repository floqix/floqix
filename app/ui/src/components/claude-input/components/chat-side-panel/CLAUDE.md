# ChatSidePanel

A panel at the right of the chat, with a tab for each thing it shows: Artifacts, what Claude made in the chat (see `components/artifact-list/CLAUDE.md`); Performance, the session's CPU and memory usage (see `components/chat-performance/CLAUDE.md`); and, once Claude has asked to change a file, Changes, all of the change it asks about (see `components/change-view/CLAUDE.md`). The button in the chat's top right corner, or Ctrl+Shift+B (Cmd+Shift+B on a Mac) anywhere in the chat, opens and closes it. It slides in from the right and takes its room from the chat rather than covering it, where the window has room for both (see "In a narrow window" below), and the chat's column stays where it is unless the panel reaches into it. Drag its left edge to resize it, and double-click the edge to go back to its default width. Each chat's panel starts closed, and opens by itself, on Artifacts, as Claude reports a new commit, pull request or preview in the chat, which lights up in it as it arrives. As the user asked, it does so for every new one, and for a preview Claude reports again once it has changed it, such as a design review it built again, even after you've closed it: closing it only puts it away until Claude has something new to show. Only a change that waits for your answer in the Changes tab stays in view. Its width is the same for every chat, and kept between runs, and going to another session and back leaves the panel as it was.

- While a preview is open in it, as the user picked from a design review, the panel widens to leave the chat a column of 440px beside it, up to 1600px wide, and slides back to its width once you go back to the list, or open the Performance tab. Its width while it shows a preview is kept apart from its width for the list, so dragging the edge sets each on its own. So is its width on the Changes tab, which starts at 760px, room for lines of about 100 characters, and leaves the chat the same column.

- The user picked this from a design review: a button that stays in the top right corner.
- The user picked the panel opening by itself from a design review of how you'd know Claude had made something, as Claude.ai opens an artifact beside the chat as Claude makes it. It was picked over a count on the panel's button, a line in the conversation where Claude made it, a pill under the text box, a note under the button, an item that flies into the button, and the line with the count.
- The chat has no top bar yet, so the button sits in the chat's top right corner, and the conversation starts under it.

## In a narrow window

In a window without room for both, where the chat and the panel would have under 780px together, such as one 800px wide, the panel opens in the chat's place instead, over all of it, with no edge to drag. Beside it, the chat would get 212px there, too narrow for its text box.

- It covers the chat only when you open it, never by itself, as you may be writing there. A new commit, pull request or preview is in it once you do.
- Its button, Ctrl+Shift+B or Escape gives the chat back as you left it, with the focus where it was in it, or in the text box, unless you clicked the button, which keeps it. Escape there doesn't also stop Claude, which you can't see at work.
- While it covers the chat, the session's row in the sidebar says when Claude waits on you, as it does while a page such as Settings is open.
- Once the window has room for both, the panel is beside the chat again, open or closed as you left it there.

## Its tabs

As the user picked from a design review, the tabs are icons beside the panel's button, in its top right corner, and the panel keeps its title, which names the open tab, with its line under it, such as "3 commits · 1 pull request". It was picked over the app's own segmented tabs in place of the title, as on the Performance page, underlined words over a hairline, and the title with the other tabs' names beside it in grey. The review looked ahead to the views the app's planned layout gives the right sidebar (see "UI direction" in `src/CLAUDE.md`), and icons hold six at the panel's narrowest.

- Each chat's panel opens on Artifacts, and stays on the tab you last opened until the app closes. Switching tabs leaves the others as they were, a commit's own view and all.

## SidePanelTabs

The tabs: a diff's icon for Changes, a commit's for Artifacts and a pulse for Performance, each a quiet button drawn as the panel's button is, the open one filled as the button is while the panel is open, each named in a tooltip under it. The arrow keys move between them. A blue dot on Artifacts says that it has something new that you haven't seen, which the panel didn't open on by itself.

- `side-panel-tabs-without-changes.png`: before Claude has asked to change a file, with Artifacts open (`e2e/screenshots/side-panel-open-win32.png`).
- `side-panel-tabs-changes.png`: once it has, with Changes open (`e2e/screenshots/changes-beside-win32.png`).
- `side-panel-tabs-something-new.png`: with something new on Artifacts (`e2e/screenshots/changes-next-win32.png`).

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `changes-open.png`: on the Changes tab, with something new on Artifacts, which it doesn't open on while the change waits for your answer (`e2e/screenshots/changes-next-win32.png`).
- `commit-open.png`: a commit opened in a view of its own, with its whole message.
- `commits.png`: open beside the chat on Artifacts, with two commits Claude reported today.
- `over-the-chat.png`: in the narrowest window, opened in the chat's place.
- `preview-open.png`: widened for a preview's page, opened from its card.
- `side-panel-tabs-changes.png`: SidePanelTabs once Claude has asked to change a file, with Changes open.
- `side-panel-tabs-something-new.png`: SidePanelTabs with something new on Artifacts, its blue dot.
- `side-panel-tabs-without-changes.png`: SidePanelTabs before Claude has asked to change a file, with Artifacts open.
- `side-panel-toggle-closed.png`: SidePanelToggle while the panel is closed.
- `side-panel-toggle-open.png`: SidePanelToggle while the panel is open, filled.
