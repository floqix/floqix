# e2e

The end-to-end tests: they start the whole app, as a user does, use it as a user would, with the mouse and the keyboard, and check it from outside. GitHub runs them on Windows, macOS and Linux (`.github/workflows/e2e.yml`), as sessions here run the app on Windows only (see "Operating systems" in `ui/CLAUDE.md`).

## What they check

Each `.test.ts` file checks a part of the app, as its notes in `ui/` describe it: `app.test.ts` the first screen, a chat and a sidebar that crash, and quitting; `chat.test.ts` a chat's turns, its folds, its scrollbar and the bar that keeps your last message in view, and stopping Claude; `queue.test.ts` the messages queued while Claude works; `text-box.test.ts` attaching files, dictating a message, the permission modes and the effort levels; `steps.test.ts` what a chat shows of Claude's work, its replies, its errors and the usage limits, with the banner at a limit and Settings' Usage tab; `permissions.test.ts` what Claude asks you to allow; `questions.test.ts` the questions Claude asks you with choices; `agents.test.ts` and `commands.test.ts` subagents and commands in the background; `sessions.test.ts`, `projects.test.ts`, `forks.test.ts`, `hosts.test.ts` and `tasks.test.ts` the sidebar's sessions, projects, with a project's settings, forks and rollbacks, containers, and tasks, with the Tasks page, a task's page and Claude picking a task up; `concurrency-limit.test.ts` the sessions that wait their turn once their project runs as many as it may; `side-panel.test.ts` the chat's side panel; `skills.test.ts` the Skills page and installing a skill; `updates.test.ts` Settings' Updates tab, the update banner, and installing a version in place of the one running; `early-development.test.ts` the banner that says Floqix is in early development, and Report a problem, there and in Settings; `performance.test.ts` the Performance page; and `layout.test.ts` that the check of the page's layout finds what's wrong with it (see "Narrow windows").

Each test ends with what the user sees: a screenshot of the window, which it compares with the reference screenshot for this system in `screenshots/`, named for what it shows and the system, after Node's `process.platform`, such as `chat-reply-win32.png`, `chat-reply-darwin.png` or `chat-reply-linux.png`. Each system has its own, as each draws text in its own way, and only on Windows does the page draw the title bar (see `ui/src/components/window-titlebar/`). The page's layout is checked with it, there and in the narrowest window (see "Narrow windows"). A test whose result doesn't show in the window checks it another way, in one assertion (see "Tests" in the `coding-style` skill): the app's exit code, what a hidden app prints in place of opening a link, or the parts of the Performance page and of the side panel's Performance tab, and how they're laid out, as what they show is what they measure as the test runs.

- The app runs as `npm start` runs it, on what `npm run build` put in `ui/dist/`, but hidden (`--hidden`, see `ui/main.ts`), so it never shows a window, here or on GitHub. Its page draws offscreen at 800 by 600, and a screenshot has one pixel to each of the page's, whatever the screen's scaling.
- It renders without the GPU (`--disable-gpu`), on the CPU, as GitHub's runners have no GPU, and a GPU antialiases the edges of icons a little differently. So on Windows, a run here matches GitHub's screenshots, and `npm test` here tells you whether a change alters what the app shows before you push it.
- Each test starts it in folders of its own (`lib/app-folders/appFolders.ts`), made empty in the system's temporary folder and deleted after: its data folder (`--user-data-dir`), so it starts as on a new machine and never touches your sessions, its home folder, its temporary folder, and the folder it starts in, beside what the test puts there first, such as a project's folder, the sessions it opens with or skill folders.
- It finds no claude: it gets an empty home folder and a PATH without the folders that hold claude, as GitHub's runners have no claude. A test that sends a message starts it with the mock claude (`--mock-claude`, see `ui/src/components/claude-input/CLAUDE.md`), with the turns that test scripts (`lib/turn.ts`), each printed as claude prints it, at set times. The mock also has MCP servers of its own, which the Skills page's MCP servers tab lists in place of claude's.
- Its microphone is Chromium's fake one (`--use-fake-device-for-media-stream`), which beeps twice a second, in every test, so none records the room it runs in, and as GitHub's runners have none.
- What differs from one machine and one run to the next is mocked in the app's main process (`lib/mocks.cts`): its clock starts at 1 December 2026, 09:41 UTC (`App.NOW`), in the time zone UTC and in US English, the internet has no answer but GitHub's latest release and its list of releases, which a test may give (`AppOptions.release` and `AppOptions.releases`), and the clipboard is the app's own.
- The app's own flags for a hidden copy mock the rest: `--mock-hosts` mocks what Add a container, Add a host and a chat in a container or on a host reach outside the app, which is Docker, the remote host, the host server and the browser, and given a folder, holds back what happens there, such as Docker starting or you signing in, until the test has it happen (`HeldEvents` in `lib/heldEvents.ts`), `--pick-folder` answers the Skills page's folder picker, `--check-updates` has a copy run from source look for the latest release, `--app-version` has it take itself to run a release's version, to go back from it, `--mock-updater` has it install a version through a mock of electron-updater that downloads and installs nothing, `--mock-speech` mocks the speech model, which hears the words given in any sound, and `--early-development-banner` has it show the banner an installed copy shows (see `ui/.claude/skills/run-floqix/SKILL.md`).
- A feature in development is off in each test until the test turns it on in Settings' In development tab, as a user does: the hosts tests turn Containers and hosts on before they add either, and the tasks tests turn Tasks on.
- The tests reach the page over Chromium's DevTools protocol, on Node's own `fetch` and `WebSocket`, as Claude's checks do (see "Checking the app" in `ui/.claude/skills/run-floqix/SKILL.md`), and read and write PNGs with Node's zlib, so they need no packages.
- A test points at what it uses as a user finds it, by its text or its accessible name, and clicks it once it has stopped moving and nothing covers it (`lib/app/pageElements.ts`).

## Narrow windows

As the user asked, every UI component is tested at smaller widths. So each time a test takes a screenshot, `App.screenshot` also draws the page in the narrowest window the app has (`App.NARROWEST`, which is `minWidth` in `ui/main.ts`), as high as the test's, and `Screenshots.check` fails when anything is laid out wrong at either size (`PageLayout` in `lib/app/page-layout/`): drawn over something else, cut off, truncated to next to nothing, past the edges of its button, or squeezed into many short lines. It says what is, and what the narrowest window showed is in `results/`, as `<name>-narrowest-<system>.png`.

- The reference screenshots can't tell this, as they show only that the app looks as it did. The text box had its buttons drawn over one another in the window's default size, and the screenshots of it passed.
- A component is checked once a test's screenshot shows it, so have one show it with all that it can hold at once, such as a long name and every button of a row.
- What has to be scrolled to is checked too, so a page that scrolls needs no taller window. Out of sight, there's no asking which of two things that overlap is on top, so whichever it is, the check says that the lower one is drawn over the other.
- What floats over the page on purpose isn't wrong: something opaque that's placed `absolute`, `fixed` or `sticky`, such as a menu, a dialog or a header that stays as what's under it scrolls. Nor is text that ends in an ellipsis, or what scrolls sideways.
- Where a component changes in a narrow window, such as a side panel that covers the chat there, a test draws the page that narrow itself (`app.resize(App.NARROWEST, 600)`), for a reference screenshot of how it should look.

## Screenshots that hold still

A screenshot is taken once the page has stopped changing: three in a row, half a second apart, look the same. As Playwright's do, it leaves out the caret, which blinks, and stills what moves: an animation that ends, such as a dialog opening, is taken at its end, and an infinite one, such as a spinner, is stopped.

- A pixel counts as the same when each of its channels is within 8 of the other's, out of 255 (`TOLERANCE` in `lib/screenshots/screenshots.ts`), and up to 16 pixels may differ by more (`STRAY`), for the few on the edge of a round or shadowed shape that Chromium antialiases a little differently from one run to the next. Anything the app draws differently, even a letter, changes many more.
- What changes from one run to the next is painted over in magenta, which the app never draws, through the screenshot's `mask`: a timer, such as "Worked for 4s" while Claude works or the row that thinks, a figure that's measured, and anything that shows an absolute path, as it holds the test's temporary folder, with what spills past its box, as a long path can.
- A mask hides a path, but not how long it is: a line it wraps onto, or a box it makes taller, still shows. The tests' folders are in the system's temporary folder, whose path has your user name in it on Windows, so a test that shows a path can fail here, with a name much longer than GitHub's, and pass there. Where a path only scrolls, as below a skill's details, `withoutScrollbars` draws the scrollbars see-through, in their room, so how long they are doesn't show.
- The repository is public, so, as with the screenshots in its pull requests (see "Screenshots of what changes on screen" in `ui/CLAUDE.md`), nothing from this machine goes in one: no session, path or name of yours. That's one more reason to mask a path.

## Running them

The tests start the app that's built in `ui/`, so first, in `ui/`, run `npm install` and `npm run build`. Then, here, `npm test`, which needs no `npm install` here, or `node --test <file>` for one file. `npm run coverage` runs them and reports their coverage (see "Coverage"), and `npm run typecheck` checks the types, both after `npm install` here. `node --test "lib/**/*.test.ts"` runs only the tests in `lib/`, which need no app built.

- The files run side by side, each in a process of its own, and each file's tests one after another.
- Each step that waits, such as for the page to stop changing, times out after a minute, and each call to the page after 30 seconds, with a message that names what it waited for, where what the page showed then is (`results/<test>-<system>-failed.png`), and the end of what the app printed.
- `E2E_TRACE=1` prints how long each wait took, to find what makes a test slow.

## Writing a test

A test makes its folders and starts the app in them (`AppFolders.make(t).startApp(options)`, with `AppOptions` in `lib/interfaces/`), uses it through `App` (`lib/app/app.ts`), as a user would, and ends with `Screenshots.check`, in given, when and then (see "Tests" in the `coding-style` skill): what it does in When, with a wait for what comes of it, such as `app.find('Worked for 2s')`, and the screenshot in Then.

- Script claude's turns with `Turn` (`lib/turn.ts`), such as `new Turn().call('read-1', 'Read', { file_path: 'notes.txt' }).result('read-1', '…').reply('…').lines`: each step comes a set time after the one before, so the chat's times, such as "Worked for 2s", are the same in every run.
- Wait for what the test does before its screenshot, rather than for a time: a screenshot waits only for the page to stop changing, which it also does between two steps of a turn.
- Don't count on a click coming in the moment between Claude's reply and the end of its turn, which is less than a second: a click waits for the page to draw, which can take a few tenths of a second on GitHub's macOS runners. What a test does while Claude works, such as leaving the session, goes right after the message is sent, or into a turn with a `wait()`.
- Mask what changes from one run to the next (see "Screenshots that hold still"), and run the test a few times to see that its screenshot doesn't.

The classes in `lib/` that the tests use have tests of their own beside them, such as `lib/png/pngRows.test.ts`, for what the app's tests can't show: the screenshot's test decodes the reference screenshot and the new one with the same code, so it can't tell a PNG read wrongly in both. They don't start the app, and `npm test` runs them too.

Its files, where a class's folder holds the classes only it uses (see "A class's folder" in the `coding-style` skill):

- `*.test.ts`: the tests.
- `lib/app/`: the app, as a test uses it (`app.ts`), which hands how each thing is done to the classes beside it:
  - `app-process/`: starts it and keeps what it prints (`appProcess.ts`), with the environment it runs in (`appEnvironment.ts`), and how it finds Electron, downloading it one test file at a time (`electronExecutable.ts`).
  - `dev-tools/`: the connection to the page (`devTools.ts`), with the IDs of its calls (`idSource.ts`).
  - `page-layout/`: says what's wrong with the page's layout (`pageLayout.ts`), with the classes only it uses, which run in the page: `pageParts.ts`, which finds the page's lines of text, icons, fields and buttons, and `layoutProblems.ts`, which finds what's wrong with them.
  - `pageElements.ts` finds what a test points at, `mouse.ts`, `keyboard.ts` and `filePicker.ts` use the page, `pageScreenshots.ts` takes its screenshots, `stillness.ts` says when the page has stopped changing, `wait.ts` waits, `timeLimit.ts` times out what should come soon, and `appCoverage.ts` saves the page's coverage.
- `lib/app-folders/`: the folders a test starts the app in (`appFolders.ts`), with the class only it uses, `gitRepository.ts`, which makes a project's folder a git repository, so a session in it can be forked, or a commit in it opened on the web.
- `lib/heldEvents.ts`: what happens outside an app started with `--mock-hosts`, which a test can hold back.
- `lib/mocks.cts`: the mocks in the app's main process.
- `lib/turn.ts`: a turn for the mock claude.
- `lib/screenshots/`: compares a screenshot with its reference screenshot (`screenshots.ts`), with the class only it uses, `diffImage.ts`, which draws where they differ, and counts the pixels that do.
- `lib/png/`: reads and writes PNG files (`png.ts`), with the classes only it uses: `pngChunks.ts` reads a file's chunks, and `pngRows.ts` undoes its rows' filters.
- `lib/pieces.ts`: a buffer's pieces of one size, one after another, such as an image's rows or a row's pixels.
- `lib/**/*.test.ts`: the tests of the classes in `lib/`, for what the app's tests can't show, such as each of a PNG's filters.
- `coverage.ts` and `lib/pageCoverage.cts`: measure how much of the app's code the tests run (see "Coverage").

## Coverage

`npm run coverage` (`coverage.ts`) runs the tests as `npm test` does, with V8's coverage on, and reports how much of the app's own code they ran: `main.ts`, `preload.ts` and `src/` in `ui/`, not its packages. The report is made by MCR (monocart-coverage-reports), the one package here.

- It sets `NODE_V8_COVERAGE`, which has Node, and Electron's main process with it, write the coverage of what each process ran into that folder as it quits. The page runs in a process of its own, without Node, so when the variable is set, `lib/app/app-process/appEnvironment.ts` puts `lib/pageCoverage.cts` into the app's main process, with `--require` in `NODE_OPTIONS`. It starts V8's coverage in the window's page before the page runs a line, and saves it into the same folder when `App` asks, just before the window closes, as each test's app closes at its end. So the run measures what the tests did, and checks the same things as `npm test`.
- MCR reads the main process's TypeScript with its types stripped, as Node runs it (`stripTypeScriptTypes`), which leaves blanks in their place, so each line stays where it was, and the report shows those files that way. It maps the page's bundle back to the files it was built from through the source map that `npm run build` puts beside it in `dist/` (see `ui/vite.config.ts`), which the installers leave out.
- A line counts when it holds code: blank lines and comments don't. A file the app never loads doesn't show in the report at all, rather than at 0%. Today that's only files that hold nothing but types, and two programs of dictation, as the main process imports all of its files as it starts, and the page is a single bundle: a page that loaded a part of itself only when it's needed, with `import()`, would change that. Of those two, the one that transcribes speech (`speechProgram.main.ts` in the text box's `lib/speech-process/`, with its `transcriber/`) doesn't start in the tests, as `--mock-speech` mocks it, and the one that takes in the microphone's sound (`sampleSender.worklet.ts`) runs in the page's audio thread, which the page's coverage leaves out.
- The report goes in `coverage/`, which git ignores: `index.html` shows each file line by line, with what ran and what didn't; `coverage-summary.md` and `coverage-details.md` are its tables of the whole and of each file; and `badge.json` is the README's badge for this system. The console shows the table of the whole.
- When the tests fail, it makes no report, and fails as they did.

## When what the app shows changes

A change to what the app shows, such as in the sidebar, a chat or a dialog, fails each test whose screenshot shows it, until the reference screenshots show it too.

When a screenshot's check fails, it puts the new screenshot in `results/`, which git ignores, and when it differs from the reference screenshot, a diff image beside it (`-diff.png`), with the pixels that differ in red. If the app looks as it should in the new screenshot, copy it into `screenshots/` in place of the old one, and commit it with the change. A test that checks several screenshots checks them all before it fails, so one run puts every new one in `results/`.

The workflow uploads each system's `results/` from a failed run as an artifact, `e2e-Windows`, `e2e-macOS` or `e2e-Linux`, and only GitHub can make the macOS and Linux screenshots. So before you merge a change to what the app shows, take all three from the same run on GitHub, with the GitHub CLI signed in (`gh auth login`):

1. Push your branch, and run the tests on it: `gh workflow run e2e.yml --ref <branch>`.
2. Wait for the run to end: `gh run watch <run>`, with the run's ID from `gh run list --workflow e2e.yml`. If it ended because GitHub had no macOS runner for it, it re-runs by itself within a minute or so (see "On GitHub"), so watch it again.
3. Download the failed systems' artifacts: `gh run download <run> --pattern 'e2e-*' --dir <a folder outside the repository>`.
4. Look at each new screenshot, and if the app looks as it should, copy it into `screenshots/`, commit and push.
5. Run the tests on the branch again, to see them pass.

## On GitHub

- The workflow runs on each push to `main`, and on any branch when started by hand, from the Actions page or with `gh workflow run`. It doesn't run on every push to every branch, as the repository is private and GitHub counts each minute on macOS as ten of the free ones.
- It runs on pinned versions of each system (`windows-2025`, `macos-15` and `ubuntu-24.04`), not on `-latest`, so the screenshots change only when we change those. Moving to a newer version takes new screenshots.
- GitHub is often short of macOS runners, and cancels a job that no runner has picked up after about 15 minutes, which fails the run: `gh run view <run>` then says that the macOS job "was not acquired by Runner". As the user asked, `.github/workflows/mac-shortage-retry.yml` then asks for a macOS runner again, up to ten attempts in all, which take about two and a half hours. So wait rather than re-run the job yourself, unless the tenth found none either: `gh run rerun --job <job>`. Only the macOS job is re-run, with `badge` after it, so what the other systems found stands. It never re-runs failed tests, nor a run that was cancelled or whose branch has a newer one. GitHub takes that file from `main` whatever the branch, so a change to it does nothing until it's merged.
- On Linux, it lets Electron's sandbox start, which Ubuntu's AppArmor otherwise stops, and runs the tests under `xvfb-run`, as Electron needs a display there even with its window hidden.
- Each system runs the tests with `npm run coverage`, shows the coverage's tables in the job's summary, on the run's page, and uploads the whole report as an artifact, `coverage-Windows`, `coverage-macOS` or `coverage-Linux`.
- After a run on `main` whose tests pass on all three systems, the `badge` job puts each system's `badge.json` in the `badges` branch, as `e2e-coverage-windows.json`, `e2e-coverage-macos.json` and `e2e-coverage-linux.json`, which the README's three badges read through shields.io. The branch holds only those files, in one commit made afresh each time, so nothing else goes in it. shields.io and GitHub each keep a copy of a badge for a few minutes, so a new figure can take that long to show.
