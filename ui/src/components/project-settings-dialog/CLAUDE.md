# ProjectSettingsDialog

A project's settings, which Project settings in its ⋮ menu opens: its name, its folder, which can't change, and under Advanced, the limit on its concurrent sessions. Nothing changes until you press Save.

- As the user asked, a project can have a limit on how many of its sessions run at the same time. It has none until you set one, and Advanced is collapsed when the dialog opens. While a limit is set, the collapsed Advanced says it, "Max 3 concurrent sessions". What the limit does to a session is in "While a session waits its turn" in `src/components/claude-input/CLAUDE.md`.
- As the user picked from a design review, two radio buttons set it: Unlimited, or At most and a number. Clicking or typing in the number selects At most. They picked it over a checkbox, Unlimited, that shows a number field once you uncheck it, a checkbox that limits the sessions, and a number field that's empty for unlimited, and had ruled out a dropdown before that. The review is in the commit that added it, `ff49cbb2`.
- Change limit, in the chat of a session that waits its turn, opens it on the number, with Advanced expanded.
