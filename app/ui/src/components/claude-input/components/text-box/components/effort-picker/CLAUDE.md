# EffortPicker

The button beside the model picker that picks how hard Claude works, noted with it in `../model-picker/CLAUDE.md`. It offers only the levels the picked model has, and a model with none has no effort picker. A level the next model doesn't have falls back to the highest it has below it, as Claude Code does.

- As the user asked, new sessions start at a default effort level that you can configure, and the picker and /effort override it in a session, going by how Claude Code does it. So a level picked holds for its session alone, as /effort does in the claude that the app runs, and leaves the default as it was. Before, each new session started at the level last picked, as it does on the model last picked.
- The default is Claude Code's own, from its settings or the `CLAUDE_CODE_EFFORT_LEVEL` environment variable where the session runs, until you set one in the app, at the foot of the menu. One set there is for every new session, whatever its model, on the local machine, in a container or on an SSH host, and it can be Max, which Claude Code's settings give only through the variable. A session takes it with its first message: until then it goes by the default as you change it, there or in another session, unless you've picked a level in it, and from then on it keeps its level.
- In a terminal, `CLAUDE_CODE_EFFORT_LEVEL` outranks /effort and every other way to pick a level, so the picker was locked while it was set, until the user asked for this. Once a level is picked in a session, the app has claude work with the variable emptied, which claude takes for not set (see `PickedEffort`). A session that overrides nothing keeps the variable, so it works as in a terminal, where the variable outranks a skill's or a subagent's own level too.
- While an organization's managed settings lock the level (`lockedEffortLevel`), nothing changes it, and claude offers that one alone, so the button shows it, and the menu says that your organization sets it and has no default to set. claude doesn't say so when it's asked for its settings, so the app has one that it starts only to ask switch to another level, and sees whether that takes (see `ModelSettings`).
- As the user asked of the model label it took the place of, Max has an amber warning triangle, as Claude Code's own UI draws it.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `closed-max-warning.png`: the effort picker, closed on Max, with Max's warning.
- `default-effort-picker-folded.png`: DefaultEffortPicker, the default for new sessions at the foot of the menu, on High.
- `default-effort-picker-unfolded.png`: DefaultEffortPicker with the levels to pick it from, on Claude Code's default.
- `levels-default-overridden.png`: the menu in a session at Medium, while the default for new sessions is High.
- `levels-locked.png`: the menu while an organization locks the level at High, which it says over that level alone.
- `levels-open.png`: the menu of effort levels, each with what it's for, open on Max.
