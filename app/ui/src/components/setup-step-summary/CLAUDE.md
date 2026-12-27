# SetupStepSummary

The steps of one part of setting a container or an SSH host up, or of updating one, each ticking itself off. Folded, it shows only the step under way, or that waits on you, over how many are done, and opened, every step, with the command it runs and how long it took. What the user picked of it, and that every step has a test in which it fails, is in "What setting a host up and updating it share" in `src/components/CLAUDE.md`.

## Screenshots

- `waiting-to-start.png`: before any step has started (`e2e/screenshots/hosts-downloading-win32.png`).
- `under-way.png`: a step under way (`e2e/screenshots/hosts-installing-win32.png`).
- `downloading.png`: a step that downloads, with how much has come (`e2e/screenshots/hosts-downloading-win32.png`).
- `still-waiting.png`: a step that has waited so long that something may be in the way, with what to check (`e2e/screenshots/hosts-remote-no-answer-win32.png`).
- `waits-on-you.png`: a step that waits for you to do something, with what (`e2e/screenshots/hosts-remote-unresolved-win32.png`).
- `failed.png`: a step that failed, which opens the steps by itself, with why and Try again (`e2e/screenshots/hosts-start-failed-win32.png`).
- `done.png`: every step done (`e2e/screenshots/hosts-installing-win32.png`).
- `done-open.png`: the same, opened (`e2e/screenshots/hosts-tried-again-win32.png`).
- `one-step.png`: one step alone, with nothing to open (`e2e/screenshots/hosts-page-reconnect-win32.png`).
