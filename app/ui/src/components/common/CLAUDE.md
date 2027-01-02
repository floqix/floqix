# common

The general-purpose pieces (see `src/components/CLAUDE.md`). A piece with a folder of its own has its notes there.

- `ResizablePanel`, in `resizable-panel/`, a panel whose edge you drag to resize it, and `ResizeHandle`, the resize handle on that edge, which the columns of the Tasks page's table have too.
- `SidePanel`, a panel at the right of a page, beside what it's about, such as an event's details on the Performance page: its title with a grey line under it, its ✕, and what it says in captioned sections (`SidePanelSection`), scrolling on its own. Drag its left edge to resize it, from 340 to 640px, leaving what's beside it 480px where the page has them; each use remembers its own width. Where the page has under 780px, too few for both, it covers what it's about until it's closed, by its ✕ or Escape.
- `CardSection`, a section of a page: its heading, with what you can do at the end of its line and a grey line under it, over a card of rows parted by hairlines, such as the Performance page's sections and the health of a host on its page.
- `Banner`, across the top of the centre panel, such as the update banner: an icon, a message, what you can do about it and a ✕, on one line, or in a narrow window with the actions under the message, which wraps rather than being cut off.
- `ReorderList`, in `reorder-list/`, a list whose items you drag into another order, and `ReorderableItem`, in `lib/`, one of its items, for a component that draws one that can't go in a box, such as a row of the Tasks page's table.
- `CollapseChevron`, the arrow on something that folds away, such as the queued messages and the sidebar's headings.
- `AdvancedToggle`, the row that expands a form's Advanced settings, such as a project's, and says what you've set there while it's collapsed.
- `RenameField`, a name edited in place, such as a session's in the sidebar or a project's there and on the Projects page. From a design review, the user picked a light selection blue for the selected name, its letters staying dark, rather than the system's solid blue, and a long name that stays at its start rather than jumping to its end.
- `menuStyles`, how the app's menus look, and in `lib/`, `menuFocus`, where focus goes as one closes, `previousFocus`, what had it before a dialog or a page opened, which gets it back once that has gone, `tabStyles`, how the app's tabs across the top look, such as the Performance page's and the Skills page's, and `pageButtons`, the buttons of a page in the chat's place, such as the Skills page's and the Tasks page's. `formStyles`, in `lib/`, how a dialog's form looks, its fields, their labels, hints and what's wrong, the same wherever something is made or changed, such as in New project and on the Settings tab of a project's page.
- `ToolbarSearch`, the search over a page's list, a quiet icon that opens a field, such as the Skills page's and the Tasks page's.
- `SortButton`, a column's name in a table's column header, such as the Tasks page's and the Projects page's, which sorts the table by the column, with an arrow that says which way.
- `AgeInWords`, how long ago something was, in a cell of a table, such as when you last sent a message in a project, on the Projects page, or a dash.
- `AddButton`, a round + such as the one under the text box.
- `PathLine`, in `path-line/`, the path of a file or a folder on one line, such as a project's folder on the Projects page and on its own, and the file of a change in the side panel's Changes tab.
- `EditButton`, `DeleteButton` and `ReorderButton`, such as the buttons on a queued message.
- `ImageTile`, an image you've added to the message you're writing or to a task, as a square thumbnail that a click opens large, in `ImageDialog`.
- `RemoveButton`, the ✕ over the corner of an image or a file you've attached, and in `lib/`, `fileDrop`, the files a drag carries, such as over the text box and a task's page.
- `CopyButton`, in `copy-button/`, which copies a message's text, and `copiedCheck`, in `lib/`, the green check that any button that copies something shows for a moment once it has.
- `IconButton`, a quiet button with an icon, such as a project's + and ⋮.
- `ArrivalGlow`, the blue that lights up something that has just arrived in a list, such as a commit in a chat's side panel, a task just created on the Tasks page or an event on the Performance page, and a task on the Tasks page that Claude has just started on, together with its session in the sidebar.
- `MeterBar`, a round-ended bar in three heights, filled by its parts' shares, such as the Performance page's, Settings' Usage tab's and the side panel's Performance tab's.
- `Checkbox`, such as each skill's in the Skills page's Add skills dialog, which shows a dash when it's indeterminate, as the Tasks page's box that selects every row is while only some are selected; and `RadioItem`, a radio button drawn as the checkbox, round, such as each copy of a skill there.
- `Switch`, which turns something on or off at once, such as a feature in Settings' In development tab. The user picked its look in a design review: drawn as the checkbox is, a grey pill that turns near-black when on, with a white thumb that slides across.
- In `dialog/`, `Dialog`, which every dialog is built on, `ConfirmDialog`, the one that asks before something can't be undone, and `ImageDialog`, which shows an image large.
- `ErrorBoundary`, in `error-boundary/`, what takes the place of a part of the app that crashed.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `add-button.png`: AddButton, the round + under the text box.
- `advanced-toggle-collapsed.png`: AdvancedToggle, collapsed over a project's settings, with none set.
- `advanced-toggle-collapsed-with-setting.png`: the same with a limit set, which it says at its end.
- `advanced-toggle-expanded.png`: AdvancedToggle, expanded.
- `age-in-words-never.png`: AgeInWords without a time, for a project with no message yet: a grey dash.
- `banner.png`: Banner on one line: its icon, its message, its action and its ✕.
- `banner-narrow.png`: Banner in the narrowest window, its action under its message.
- `card-section.png`: CardSection: the Health heading with what you can do at its end, over a card of rows parted by hairlines.
- `checkbox-checked.png`: Checkbox, checked.
- `checkbox-indeterminate.png`: Checkbox, indeterminate: a dash, as only some rows are selected.
- `checkbox-unchecked.png`: Checkbox, unchecked.
- `delete-button.png`: DeleteButton, on a queued message.
- `edit-button.png`: EditButton, on a queued message.
- `image-tile.png`: ImageTile, an image pasted into the text box, with its ✕.
- `meter-bar-small.png`: MeterBar, small, a part of it filled in grey, as a host's disk.
- `radio-item.png`: RadioItem, checked (At most) and not (Unlimited), in a project's limit.
- `remove-button.png`: RemoveButton, the ✕ over the corner of a file attached.
- `rename-field.png`: RenameField in a table's row, the name selected in light blue.
- `reorder-button.png`: ReorderButton, the grip on a queued message.
- `side-panel-beside.png`: SidePanel beside the table it's about, with a hairline at its left: its title, ✕ and captioned sections.
- `side-panel-covering.png`: SidePanel in the narrowest window, covering what it's about.
- `sort-button-ascending.png`: SortButton in a table's header: Name sorted A to Z with its arrow up, the others unsorted.
- `sort-button-descending.png`: SortButton in a table's header: Last active sorted latest first with its arrow down.
- `switch-off.png`: Switch off: light grey, its thumb at the left.
- `switch-on.png`: Switch on: near-black, its thumb at the right.
- `toolbar-search-closed.png`: ToolbarSearch closed: its quiet search icon.
- `toolbar-search-open.png`: ToolbarSearch open, with words typed in.
