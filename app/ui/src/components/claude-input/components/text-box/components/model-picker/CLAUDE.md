# ModelPicker

The button after the context meter that picks the model Claude works with, with the effort picker beside it (see `../effort-picker/CLAUDE.md`). As the user picked from a design review, model and effort are two buttons, each with its own menu, rather than one menu for both.

- As the user asked, the two show the model and effort level the chat's claude really works with, on the local machine, in a container and on an SSH host, with Claude Code's settings and environment there: the chat's claude says them as it gets each message and once it has answered. While the chat has no claude, as before its first message, and once you've picked another, they show what the next message goes with: your pick, and for what you've left to Claude Code, what its settings give there, which a claude started where the chat's would run, in the chat's folder, says. It's asked each time you open the chat, so a change made to the settings meanwhile shows too, and until it has said, a fork in a worktree of its own shows what was said in the folder it was forked from.
- While another model writes the answer, the model button shows that one until the turn ends: the one Claude Code falls back to when the chat's is overloaded, where its settings name one, the one that a skill or command names for itself, or the one Claude Code plans with once Claude has entered Plan mode, such as Sonnet in a chat on Haiku. The effort button stays on the chat's level then, and while a skill with an effort level of its own answers, as claude doesn't say when an answer runs at another level.
- When a model refuses a message, Claude Code moves the session to an older one, and the button shows that one, for the messages after it too, until the chat's claude has closed, while the menu's check stays on your pick. To go back sooner, type /model with the model's name.
- The menu lists the models claude itself offers there, as the Claude Code extension for VS Code does, so a new model shows up as soon as Claude Code offers it: Default, which leaves the model to Claude Code's settings and names the model they give, then the current models, each with what it's for, and the older ones folded under More models.
- A pick holds for its chat, from the next message on, as the permission mode does, and a new chat starts with the last model picked, at the default effort level (see `../effort-picker/CLAUDE.md`). A fork starts with the model and effort level of the chat it's forked from, as at others Claude would read the whole conversation again. Claude Code's own settings stay as they are, so claude in a terminal keeps its default.
- A model picked mid-chat switches the chat's claude before its next message, without starting it again. That message reads the whole conversation again, as the cache of the model before can't be used.
- A chat left at Default goes on with the model Claude Code's settings give now each time its claude starts, as after half an hour with nothing to do. By itself, claude would go on with the model the conversation was saved on.
- /model and /effort typed in the chat switch its claude as in a terminal, and the pickers take what they switched to as the chat's pick, so the messages after keep it. So do those queued behind the command while Claude works, but for a model or level that you've picked in the menu since you sent it. A new chat doesn't start with it, as /effort says it holds for that session only. One that switches nothing, such as /model with a model claude doesn't know, leaves the pick as it was.
- Until claude has said what it offers, as where it isn't installed, the picker shows nothing.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `closed.png`: the model picker, closed on Opus 5.5.
- `models-open.png`: the menu of models, open on Default, each with what it's for, and More models folded.
- `older-models-open.png`: the menu with More models unfolded, the older models by their names alone.
