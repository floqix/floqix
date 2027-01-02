# SetupStepSummary

The steps of one part of setting a container or an SSH host up, or of updating one, each ticking itself off. Folded, it shows only the step under way, or that waits on you, over how many are done, and opened, every step, with the command it runs and how long it took. What the user picked of it, and that every step has a test in which it fails, is in "What setting a host up and updating it share" in `src/components/CLAUDE.md`.

## Screenshots

In `screenshots/` (see "A component's screenshots" in `app/ui/CLAUDE.md`):

- `waiting-to-start.png`: before any step has started.
- `under-way.png`: a step under way.
- `downloading.png`: a step that downloads, with how much has come.
- `still-waiting.png`: a step that has waited so long that something may be in the way, with what to check.
- `waits-on-you.png`: a step that waits for you to do something, with what.
- `asks.png`: a step that waits for you to say that it may go on, with what that takes and a button for it.
- `failed.png`: a step that failed, which opens the steps by itself, with why and Try again.
- `done.png`: every step done.
- `done-open.png`: the same, opened.
- `one-step.png`: one step alone, with nothing to open.
