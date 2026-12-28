# EffortPicker

The button beside the model picker that picks how hard Claude works, noted with it in `../model-picker/CLAUDE.md`. It offers only the levels the picked model has, and a model with none has no effort picker. A level the next model doesn't have falls back to the highest it has below it, as Claude Code does.

- While the `CLAUDE_CODE_EFFORT_LEVEL` environment variable sets the level, in Claude Code's settings where the chat's claude runs or in the environment it runs in there, such as an SSH host's, it outranks any pick, so the button shows that level and the menu says why its levels can't be picked.
- As the user asked of the model label it took the place of, Max has an amber warning triangle, as Claude Code's own UI draws it.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `closed-max-warning.png`: the effort picker, closed on Max, with Max's warning.
- `levels-open.png`: the menu of effort levels, each with what it's for, open on Max.
- `levels-pinned.png`: the menu while `CLAUDE_CODE_EFFORT_LEVEL` sets the level, High, which it says over levels that can't be picked.
