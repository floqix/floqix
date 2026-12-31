# ProjectAdvancedSection

A project's Advanced settings, collapsed under a line at the foot of its form: the limit on how many of its sessions run at the same time. New project and the Settings tab of the project's page both show it, from this one component, so a project can be made with every setting it can later be changed to, as the user asked (see "Consistency" in `src/CLAUDE.md`).

- As the user asked, a project can have a limit on how many of its sessions run at the same time. It has none until you set one, and Advanced is collapsed until you open it. While a limit is set, the collapsed Advanced says it, "Max 3 concurrent sessions". What the limit does to a session is in "While a session waits its turn" in `src/components/claude-input/CLAUDE.md`.
- As the user picked from a design review, two radio buttons set it: Unlimited, or At most and a number. Clicking or typing in the number selects At most. They picked it over a checkbox, Unlimited, that shows a number field once you uncheck it, a checkbox that limits the sessions, and a number field that's empty for unlimited, and had ruled out a dropdown before that. The review is in the commit that added it, `ff49cbb2`.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `at-most.png`: Advanced expanded: Concurrent sessions, At most selected with 2, and its note.
- `collapsed.png`: Advanced collapsed, with no limit set.
- `collapsed-with-limit.png`: Advanced collapsed, saying the limit set: "Max 2 concurrent sessions".
- `no-number.png`: At most with no number after Save: the field red and "Enter a number, 1 or more.".
- `unlimited.png`: Advanced expanded: Concurrent sessions, Unlimited selected, and its note.
