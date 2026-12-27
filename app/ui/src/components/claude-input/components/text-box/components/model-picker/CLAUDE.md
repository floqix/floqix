# ModelPicker

The button after the context meter that picks the model Claude works with, with the effort picker beside it (see `../effort-picker/CLAUDE.md`). As the user picked from a design review, model and effort are two buttons, each with its own menu, rather than one menu for both.

- The menu lists the models claude itself offers, as the Claude Code extension for VS Code does, so a new model shows up as soon as Claude Code offers it: Default, which leaves the model to Claude Code's settings, then the current models, each with what it's for, and the older ones folded under More models.
- A pick holds for its chat, from the next message on, as the permission mode does, and a new chat starts with the last one picked. Claude Code's own settings stay as they are, so claude in a terminal keeps its default.
- A model picked mid-chat switches the chat's claude before its next message, without starting it again. That message reads the whole conversation again, as the cache of the model before can't be used.
- Until claude has said what it offers, as where it isn't installed, the picker shows nothing.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `closed.png`: the model picker, closed on Opus 5.5.
