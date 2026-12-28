# ResizablePanel

A panel whose edge you drag to resize it: its right edge, such as the sidebar's, or its left edge, for a panel at the right of a page, which can keep room for what's beside it. One that opens and closes, such as the chat's side panel, slides in and out past its other edge while what's beside it narrows and widens.

- Where there isn't room for a side panel and what's beside it, it covers that instead, with no edge to drag.
- A panel can be sized differently at times, as the chat's side panel is while it shows a preview: it remembers a width for each sizing, and slides from one to the other as it does when it opens.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `default-width.png`: the chat's side panel as wide as it opens.
- `dragged-wider.png`: the same panel, its left edge dragged to make it wider.
