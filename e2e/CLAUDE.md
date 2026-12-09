# e2e

The end-to-end tests: they start the whole app, as a user does, and check it from outside. GitHub runs them on Windows, macOS and Linux (`.github/workflows/e2e.yml`), as sessions here run the app on Windows only (see "Operating systems" in `ui/CLAUDE.md`).

## What they check

`app.test.ts` starts the app as on its first start, waits until its page has drawn and stopped changing, and takes a screenshot. Then it closes the app's window from the page, as the window's close button does, and checks that the app quits, with code 0, and that the screenshot looks as the one kept for this system in `screenshots/` does: `app-win32.png`, `app-darwin.png` or `app-linux.png`, after Node's `process.platform`. Each system has its own, as each draws text in its own way, and only on Windows does the page draw the title bar (see `ui/src/components/window-titlebar/`).

- The app runs as `npm start` runs it, on what `npm run build` put in `ui/dist/`, but hidden (`--hidden`, see `ui/main.ts`), so it never shows a window, here or on GitHub. Its page draws offscreen at 800 by 600, and the screenshot has one pixel to each of the page's, whatever the screen's scaling.
- It draws without the graphics card (`--disable-gpu`), on the processor, as on GitHub's machines, which have none: a graphics card smooths the edges of icons a little differently. So on Windows, a run here matches GitHub's screenshot, and `npm test` here tells you whether a change alters the first screen before you push it.
- It starts with an empty data folder of its own (`--user-data-dir`), so it starts as on a new computer and never touches your sessions, and the test deletes the folder after.
- It finds no claude: it gets an empty home folder and a PATH without the folders that hold claude, as GitHub's machines have no claude. Otherwise it would ask claude for its model and show it in the text box once claude answers, which differs from one computer to the next and comes at no set time.
- The test reaches the page over Chromium's DevTools protocol, on Node's own `fetch` and `WebSocket`, as Claude's checks do (see "Checking the app" in `ui/.claude/skills/run-agentic-ide/SKILL.md`), and reads and writes PNGs with Node's zlib, so the tests need no packages.
- A pixel counts as the same when each of its channels is within 8 of the kept screenshot's, out of 255 (`TOLERANCE` in `lib/screenshots.ts`), for slight differences in how the edges of text and shapes are smoothed. Every other pixel must match.
- Each step that waits, such as for the page to stop changing, gives up after a minute, and each call to the page after 30 seconds, with a message that names it, and the test prints what the app printed.

Its files:

- `app.test.ts`: the test.
- `lib/app.ts`: starts the app, takes the screenshot and closes the app.
- `lib/devTools.ts`: the connection to the page.
- `lib/screenshots.ts`: compares a screenshot with the kept one.
- `lib/png.ts`: reads and writes PNG files.

## Running them

The tests start the app that's built in `ui/`, so first, in `ui/`, run `npm install` and `npm run build`. Then, here, `npm test`, which needs no `npm install` here. `npm run typecheck` checks the types, after `npm install` here.

## When the first screen changes

A change to what the app shows as it starts, such as in the sidebar, the title bar or the text box, fails the test until the kept screenshots show it too.

When the test fails, it puts the new screenshot in `results/`, which git ignores, and when it differs from the kept one, a picture of the difference beside it (`-diff.png`), with the pixels that differ in red. If the app looks as it should in the new screenshot, copy it into `screenshots/` in place of the old one, and commit it with the change.

GitHub keeps each system's `results/` from a failed run, as `e2e-Windows`, `e2e-macOS` and `e2e-Linux`, and only GitHub can make the macOS and Linux screenshots. So before you merge a change to the first screen, take all three from the same run on GitHub, with the GitHub CLI signed in (`gh auth login`):

1. Push your branch, and run the tests on it: `gh workflow run e2e.yml --ref <branch>`.
2. Wait for the run to end: `gh run watch <run>`, with the run's number from `gh run list --workflow e2e.yml`.
3. Download what the failed systems kept: `gh run download <run> --dir <a folder outside the repository>`.
4. Look at each new screenshot, and if the app looks as it should, copy it into `screenshots/`, commit and push.
5. Run the tests on the branch again, to see them pass.

## On GitHub

- The workflow runs on each push to `main`, and on any branch when started by hand, from the Actions page or with `gh workflow run`. It doesn't run on every push to every branch, as the repository is private and GitHub counts each minute on macOS as ten of the free ones.
- It runs on set versions of each system (`windows-2025`, `macos-15` and `ubuntu-24.04`), not on `-latest`, so the screenshots change only when we change those. Moving to a newer version takes new screenshots.
- On Linux, it lets Electron's sandbox start, which Ubuntu's AppArmor otherwise stops, and runs the tests under `xvfb-run`, as Electron needs a display there even with its window hidden.
