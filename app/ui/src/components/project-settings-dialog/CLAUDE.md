# ProjectSettingsDialog

A project's settings, which Project settings in its ⋮ menu opens: its name, its folder, and under Advanced, the limit on its concurrent sessions. Nothing changes until you press Save. It's laid out as New project is, field for field, and its Advanced is New project's (see `src/components/project-advanced-section/CLAUDE.md`), so what a project can be made with and changed to stay the same.

- As the user asked, a project can have a limit on how many of its sessions run at the same time. It has none until you set one, here or in New project, and Advanced is collapsed when the dialog opens. While a limit is set, the collapsed Advanced says it, "Max 3 concurrent sessions". What the limit does to a session is in "While a session waits its turn" in `src/components/claude-input/CLAUDE.md`.
- As the user picked from a design review, two radio buttons set it: Unlimited, or At most and a number. Clicking or typing in the number selects At most. They picked it over a checkbox, Unlimited, that shows a number field once you uncheck it, a checkbox that limits the sessions, and a number field that's empty for unlimited, and had ruled out a dropdown before that. The review is in the commit that added it, `ff49cbb2`.
- Change limit, in the chat of a session that waits its turn, opens it on the number, with Advanced expanded.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `advanced-collapsed.png`: the dialog as it opens: the name selected, the folder (masked) with Browse… and its hint, Advanced collapsed, Cancel and Save.
- `folder-not-there.png`: Save with a new folder that isn't there: "There's no folder at that path." under the field.
- `limit-saved.png`: opened again on a project with a limit, the collapsed Advanced saying "Max 2 concurrent sessions".
- `limit-typed.png`: Advanced expanded, with At most selected and 2 typed in.
- `no-number.png`: Save with At most and no number: the number field red, "Enter a number, 1 or more.".
