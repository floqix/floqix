# pages

The app has two pages, and a page only lays out components. `MainPage.tsx` is the app's own: the sidebar (`src/components/sidebar/`) and beside it the centre panel (`CentrePanel`, in `src/components/`). `ReviewPage.tsx` lays out a design review.

What a page shows and does belongs to its components, and their notes say how: the sessions, with forks and the notifications when Claude is done, are the sidebar's (see `src/components/sidebar/CLAUDE.md`), and the chat and the pages that take its place are the centre panel's (see `CentrePanel` in `src/components/CLAUDE.md`).

## Design reviews

When you have different UI or UX options to present to the user, you can create a review page here that shows them working in the app, and start the app on it with its own start command, so the user can try each option before choosing.

- A review is a folder here named after its question, in lower case like every folder (see "Naming files and folders" in the `coding-style` skill, `.claude/skills/coding-style/SKILL.md` at the repository's root), ending in `-review`, such as `unread-indicator-review/`. Its main file has the review's name in PascalCase (`unread-indicator-review/UnreadIndicatorReview.tsx`) and exports `review`, a `Review`, which `ReviewPage.tsx` lays out: the question, what other products do, the options, each with a demo to try and its for and against, and a recommendation. `Review` and the comment above `ReviewPage` say what `review` holds. The demos go in the review's own `components/`, and their helpers in its `lib/`.
- Start from what other products do, with a link for each, so the options aren't only your own ideas.
- Start the app on it with `npm start -- --review=<Name>`, `<Name>` being its main file's name, such as `npm start -- --review=UnreadMarkReview`. The app then opens on the review in place of the sessions, in a data folder of its own (`review`, inside the app's), so it reads and saves none of the sessions, and nothing a demo does reaches the app's window or settings. Without `--review`, `npm start` opens the app as usual, so a review never gets in the way of other checks.
- To check the review, start it hidden, with the other flags in "Checking the app" in the `run-floqix` skill. To show it to the user, start it the same way without `--hidden`, in one window that you keep open for them, and give them the command so they can open it again themselves.
- A demo may import any of the app's components by its full path, so the options are drawn with the app's own parts. That doesn't count as a second component using it (see `components/CLAUDE.md`).
- The review stays in its worktree, unmerged, until the user picks. Then build the pick in the app, and delete the review's folder before merging.
