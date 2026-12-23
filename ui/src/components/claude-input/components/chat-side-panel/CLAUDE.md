# ChatSidePanel

A panel at the right of the chat, with two tabs: Artifacts, what Claude made in the chat (see `components/artifact-list/CLAUDE.md`), and Performance, how the chat's session is doing, empty for now. The button in the chat's top right corner, or Ctrl+Shift+B (Cmd+Shift+B on a Mac) anywhere in the chat, opens and closes it. It slides in from the right and takes its room from the chat rather than covering it, and the chat's column stays where it is unless the panel reaches into it. Drag its left edge to resize it, and double-click the edge to go back to its starting width. Each chat's panel starts closed, and opens by itself as Claude reports a new commit, pull request or preview in the chat, which lights up in it as it arrives, until you close it: from then on it stays as you leave it, until the app closes. Its width is the same for every chat, and kept between runs.

- While a preview is open in it, as the user picked from a design review, the panel widens to leave the chat a column of 440px beside it, up to 1600px wide, and slides back to its width once you go back to the list, or open the Performance tab. Its width while it shows a preview is kept apart from its width for the list, so dragging the edge sets each on its own.

- The user picked this from a design review: a button that stays in the top right corner.
- The user picked the panel opening by itself from a design review of how you'd know Claude had made something, as Claude.ai opens an artifact beside the chat as Claude makes it. It was picked over a count on the panel's button, a line in the conversation where Claude made it, a pill under the text box, a note under the button, an item that flies into the button, and the line with the count.
- The chat has no top bar yet, so the button sits in the chat's top right corner, and the conversation starts under it.

## Its tabs

As the user picked from a design review, the tabs are icons beside the panel's button, in its top right corner, and the panel keeps its title, which names the open tab, with its line under it, such as "3 commits · 1 pull request". It was picked over the app's own segmented tabs in place of the title, as on the Performance page, underlined words over a hairline, and the title with the other tabs' names beside it in grey. The review looked ahead to the views the app's planned layout gives the right sidebar (see "UI direction" in `src/CLAUDE.md`), and icons hold six at the panel's narrowest.

- Each chat's panel opens on Artifacts, and stays on the tab you last opened until the app closes. Switching tabs leaves the other as it was, a commit's own view and all.
- As the user asked, the Performance tab comes first and what's in it later: for now it says what will show there.

## SidePanelTabs

The tabs: a commit's icon for Artifacts and a pulse for Performance, each a quiet button drawn as the panel's button is, the open one filled as the button is while the panel is open, each named in a tooltip under it. The arrow keys move between them.

## ChatPerformance

The Performance tab: for now, under its title, "Nothing yet", and in the middle what will show there, as the Artifacts tab says before Claude has made anything.
