# ProjectAdvancedSection

A project's Advanced settings, collapsed under a line at the foot of its form: the limit on how many of its sessions run at the same time. New project and Project settings both show it, from this one component, so a project can be made with every setting it can later be changed to, as the user asked (see "Consistency" in `src/CLAUDE.md`). What the limit is, and how the user picked its look, is in `src/components/project-settings-dialog/CLAUDE.md`.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `at-most.png`: Advanced expanded: Concurrent sessions, At most selected with 2, and its note.
- `collapsed.png`: Advanced collapsed, with no limit set.
- `collapsed-with-limit.png`: Advanced collapsed, saying the limit set: "Max 2 concurrent sessions".
- `no-number.png`: At most with no number after Save: the field red and "Enter a number, 1 or more.".
- `unlimited.png`: Advanced expanded: Concurrent sessions, Unlimited selected, and its note.
