# ui

Floqix's desktop app: an Electron app written in TypeScript, with its page in React. Its `package.json` is in this folder, so its commands, such as `npm install` and `npm start`, run here.

## What goes in CLAUDE.md

- Notes about one component or one section of the app go in a `CLAUDE.md` in that component's folder: what the piece is, and the choices the user made about it.
- A component that's a single file, without a folder of its own, has its notes in the `CLAUDE.md` of its parent's folder (see `src/components/CLAUDE.md`), under a heading of its own.
- When a piece's files are spread over several folders, its notes go with its main component, and a line in the others' `CLAUDE.md` points there.

## Where files go

As the user asked, at every level of this folder, the TypeScript that isn't a component's own file, an entry point such as `main.ts` or `renderer.tsx`, or a test goes in one of two folders, each file a class (see "Classes" in the `coding-style` skill, `.claude/skills/coding-style/SKILL.md` at the repository's root):

- `lib/` holds helpers: functions and constants, with the hooks and types that go with them, for the page or for the main process (`.main.ts`), such as `followEnd.ts` or `claudeCommand.main.ts`.
- `services/` holds services: an object that keeps state several components share, made once and handed to them through React context rather than imported, as `PagePerformance` is (see the top of `src/services/page-performance/pagePerformance.ts`).

Each goes in the `lib/` or `services/` of what uses it: a component's own in the component's folder, such as `src/components/claude-input/lib/`; what several components use in the folder of the closest component that holds them all; and what no one component's folder holds in `src/lib/` or `src/services/` (see `src/lib/CLAUDE.md`). Classes that only one class uses go in a folder named after it, with it, in the `lib/` or `services/` it would be in, such as `src/components/claude-input/lib/tab-claude-manager/tab-claude/` (see "A class's folder" in the `coding-style` skill). Only the files named after a component stay beside it: its `.tsx`, `.css` and `.main.ts` (see `src/components/CLAUDE.md`), with its `screenshots/` folder (see "A component's screenshots"). A test sits beside the file it tests, so a helper's test goes in `lib/` with it. In `scripts/`, the scripts that npm runs stay at the top, and the files they import go in `scripts/lib/`.

## Dependencies

- The top-level `"//"` key in `package.json` lists every package in `devDependencies` and `dependencies`, grouped by purpose, with why we added it. Whenever a dependency is added, removed or replaced, update that list in the same commit, including packages a tool installs for you, such as `shadcn add`.
- Everything else in `node_modules` should be a transitive dependency. Don't add a package to `package.json` just because one of ours needs it.
- `dependencies` holds only what the main process and the processes it starts load as the app runs, now `electron-updater` and `onnxruntime-web`, as electron-builder packs those into the installed app, with what they pull in (see "Installers"). Everything else goes in `devDependencies`: the tools, and the page's packages, which Vite bundles into `dist/`, so the installers would otherwise carry them twice.
- JSON has no comments, so notes about dependencies go in that `"//"` key. Don't put a `"//"` key inside `dependencies`: npm reads it as a package name and `npm install` fails.

## Operating systems

The app is meant to run on Windows, macOS and Linux, and making its code as independent of the operating system as possible is a priority. That covers the app, its scripts and its build, not the root `CLAUDE.md`'s notes on working on this machine.

- Write each piece once for every system, on Node's and Electron's cross-platform APIs: `path.join` and `path.resolve` for paths; `os.homedir()`, `os.tmpdir()` and `app.getPath()` for folders; `spawn` with a list of arguments rather than a shell command; `CommandOrControl` in Electron, or either `ctrlKey` or `metaKey` in the page, for shortcuts; and Node rather than bash, PowerShell or cmd in `scripts/` and in `package.json`'s scripts. Don't rely on how one system treats file names, such as whether case matters, or on its line endings.
- Before you add anything that depends on the operating system, stop and tell the user what it is, why it's needed and what you could do instead, and wait for their answer. That includes a `process.platform` check; a path, command, program, package or API that only some systems have; and an API that behaves differently from one system to another in a way the code relies on. It holds for a one-line branch too, and in the middle of a task.
- When the user agrees to one, keep the difference in one small function or module, with a comment that says what each system does and why, so nothing else branches, and add it to the list below.
- Sessions here run the app on Windows only. GitHub runs the e2e tests on macOS and Linux too, which use the app there as on Windows and check each screen they reach (see `e2e/CLAUDE.md`, at the repository's root), but what they don't reach goes unchecked there: one more reason to avoid differences.

Where the code depends on the operating system now:

- The title bar: on Windows the page draws the window's title bar and its buttons in place of Windows' own (`src/components/window-titlebar/`). Other systems keep theirs.
- Finding claude: `src/lib/claude-command/claudeCommand.main.ts` looks in `~/.local/bin` for `claude.exe` on Windows and `claude` elsewhere.
- The example folder in a project's Folder field, in New project and Project settings (`src/components/project-folder-field/ProjectFolderField.tsx`): a Windows path on Windows, a macOS one elsewhere.
- The installers: `electron-builder.ts` makes a different kind for each system, as each installs apps its own way, and each system checks a different signature, so only Windows' is signed for now (see "Installers").
- Linking a skill installed in a chat's session into the chat's skills folder (`src/components/claude-input/lib/tab-claude-manager/session-skills/sessionSkills.main.ts`): a junction on Windows, which any user may make, where a symbolic link needs Developer Mode or an administrator, and a symbolic link elsewhere, which needs nothing.
- Reaching a host over SSH (`src/lib/ssh/ssh.main.ts`): Add a container's and Add a host's pairing with the host server on a remote host, and the connection the app keeps to each container and host (`src/lib/host-reach/realHostReach.main.ts`), run the system's ssh, and its ssh-keygen to generate the app's own key, as the user agreed, which Windows 10 and later, macOS and most Linux systems come with. Where there's none, Add a container and Add a host say so, and the host stays offline.
- Starting the app's container on the local machine, and reaching it (`src/lib/docker/docker.main.ts`): Add a container and the connection run the system's docker, as the user agreed, which Docker Desktop and Docker Engine put on the PATH, with the same commands on every system. Only how it says that Docker isn't running differs, which `SetupProblems` reads in each system's words. Where there's none, Add a container says so, and the host stays offline.
- Measuring the claude processes the app started, with their child processes, for the Performance page and the side panel's Performance tab (`src/lib/busy-measures/system-processes/systemProcesses.main.ts`): Node can't read another process's CPU or memory, so, as the user agreed, on Windows a PowerShell process, kept running while either reads, asks Windows for every process through WMI, on macOS the system's ps lists them, and on Linux the app reads them from `/proc`, as Linux's ps gives CPU time only to the second. The e2e test of that tab has GitHub run all three for real, on the app's own processes.
- Asking for the microphone, for dictation: macOS asks you the first time, with the words that `extendInfo` gives it in `electron-builder.ts`, and names the app you started it from, such as Terminal, in a copy run from source. The code is the same for every system, and nothing has tried it on a Mac.
- Installing a version of the app in place of the one running (`src/lib/app-updates/update-installer/updaterKind.main.ts`), through electron-updater, as the user agreed, which installs it the way each system's installer does: on Windows it runs the new NSIS installer silently as the app restarts; on Linux an AppImage puts the new AppImage in its place, under the new version's name when its own name has a version in it, and a copy installed from the `.deb` installs the new `.deb` with dpkg, through the system's password prompt. macOS doesn't yet, as the user chose, since Squirrel.Mac, which electron-updater installs through there, takes only a version signed with the same Developer ID as the one running, and the app is signed only ad hoc, so Update opens the release on GitHub there, as it does in a copy run from source.

## TypeScript

The app is written in TypeScript, with strict checking, which catches a wrong argument, a missing field or a misspelled channel before the app runs. Everything is TypeScript: `main.ts`, `preload.ts`, the `.main.ts` files, the tests, the scripts and the page. How to write it, from the TypeScript we avoid to where each interface goes, is in the `coding-style` skill.

- Two projects check the types: `tsconfig.app.json` for the page (`src/`, with the DOM's types), and `tsconfig.node.json` for what Node runs (with Node's). A type error fails the build.
- TypeScript only checks: Vite and Node remove the types as they load each file, and nothing of ours is compiled into another file but the preload (the `run-floqix` skill says how).
- What the page and the main process send each other is typed in one place, `src/lib/bridge.ts`: the data, such as sessions, messages, Claude's steps and its answers; each channel, with its arguments and answer (`Requests`) or what it carries (`Events`); and what the page gets as `window.claude` and the rest (`Bridges`). Its interfaces are each in their own file in `src/lib/interfaces/`, and `bridge.ts` exports them all with its type aliases, so the rest of the app imports them from `bridge.ts`. `preload.ts` makes each of those functions, the main process answers through `Bridge.handle()`, and tells the page something through `Bridge.send()`, or every window through `Bridge.sendToAll()`, in `src/lib/bridge/bridge.main.ts`, and TypeScript checks all three against `bridge.ts`. For the page to ask something new, add its channel to `Requests`, its function to the bridge it belongs in, such as `ClaudeBridge`, its line to `preload.ts`, and its `Bridge.handle()` beside the part of the app it's for.

## What the app tells Claude

As the user asked, what the app tells Claude is light, and never overrides what the user prefers. It says that Claude runs in Floqix, and the standard way to do things there: a default, which holds until the user asks for another way, in the chat or in instructions such as a `CLAUDE.md`. Keep to that wherever the app tells Claude something:

- The app's MCP server (see `src/lib/app-mcp-server/CLAUDE.md`): its tools' descriptions, and its instructions, on how to reach you while something runs in the background, on how to see and read your other sessions, in a session on a host, on your having no terminal there, and in a session on a task, on the task. Claude has these from the start, and a skill's text only once it reads it, so what Claude has to know in every session goes here, even where `harness` says more of it.
- The app's own skills (see `plugin/CLAUDE.md`): `harness`, for what doesn't fit in a tool's description, and `task`, which Claude reads only when you type /task.
- What the app adds to Claude Code's system prompt (`FileLinks.PROMPT`).

Every session carries all of this but the skills' text, whatever it works on, so say each thing in one place, and only what Claude couldn't tell without it.

## Running the app

Everything about running the app is in the `run-floqix` skill (`.claude/skills/run-floqix/SKILL.md` in this folder): setting up a worktree with `npm install`, `npm start` and `npm run dev`, building, type-checking and testing, how the TypeScript runs, checking the app without putting anything on the user's screen, the state that must come through a reload or a hot reload, and telling the user when a merge means their running app needs a restart. Use it before you install, start, build, test or check the app, and before you merge a change to `main.ts`, `preload.ts` or a `.main.ts` file.

## Tests

- How a test is written, in given, when and then with one assertion, is in "Tests" in the `coding-style` skill.
- A test file sits beside the file it tests, with the same name ending in `.test.ts` instead of `.ts`, such as `src/lib/claude-command/claudeCommand.main.test.ts`. The tests run on Node's own test runner (`node:test`), so they need no packages (see "Running the app").
- The tests run in Node, not Electron, so a test can load a `.main.ts` file only when that file doesn't need Electron. Keep what a test needs in such a file, as `claudeCommand.main.ts` keeps how the app starts claude.
- A test may start the real claude, if nothing it asks goes to the model, such as claude's settings. It skips itself where claude isn't installed.
- The e2e tests, in `e2e/` at the repository's root, start the built app on Windows, macOS and Linux, use it as a user would, and compare each screen they reach with a reference screenshot for each system. A change to what one of those screens shows, such as the sidebar, a chat or a dialog, needs new screenshots from GitHub in the same merge: see "When what the app shows changes" in `e2e/CLAUDE.md`.
- Those of remote hosts, in `e2e/remote-hosts/`, set containers and SSH hosts up for real and have what can go wrong there go wrong, on GitHub alone. They compare what the app says of it word for word, so change them with it (see the notes there).
- The app runs in the environment of wherever it was started, and passes it on to claude. Your checks run in your shell's environment, which isn't the user's, so when something depends on a variable that a terminal or tool may set, write a test that sets it.

## A component's screenshots

As the user asked, every component's folder has a `screenshots/` folder: a cropped screenshot of each way the component can look, so that opening the folder shows what the component looks like, and what it's for, without running the app.

- "Each way it can look" means each visual state that a user can reach, by common sense, not each value it can hold: a picker closed and with its menu open, a row hovered, selected and with its error, a dialog empty, filled in and with its error, a list empty and full. A text box takes one with a short message and one with a long one, not a hundred different texts. A higher-level component, such as `ClaudeInput` or the sidebar, has many; a lower-level one, such as a button or a status icon, has few.
- What a component opens goes in its crops: the crop of the model picker with its menu open takes in the menu, wherever it shows.
- Each crop is cut from an e2e test's reference screenshot (see "A component's crops" in `e2e/CLAUDE.md`, at the repository's root), never taken anew from the app or from a run made for it: from the Windows one (`-win32.png`), as Windows is the system sessions run the app on, and its reference screenshots are the ones a run on your machine makes too (see "Operating systems"). The test that takes the screenshot asks for the crop, with what it shows, and the tests check that the crop in the folder is cut as the reference screenshot is now, so the test is the record of where each crop comes from. What the test masked shows in magenta in the crop too.
- When no reference screenshot shows a state, an e2e test is missing: write it (see "Writing a test" in `e2e/CLAUDE.md`), and have it ask for the crop.
- Name each crop for what it shows, in lower case with hyphens and without the system, such as `effort-levels-open.png`. The component's `CLAUDE.md` lists them under a "Screenshots" heading, one line each, with what it shows, such as `effort-levels-open.png`: the effort picker's menu, open on Max.
- A component that's a single file, without a folder of its own, has its crops in its parent folder's `screenshots/`, each name starting with the component's own in lower case with hyphens, such as `centre-panel-tasks.png`, listed under its heading in that folder's `CLAUDE.md` (see "What goes in CLAUDE.md").
- The crops change with the reference screenshots: a change that gives a Windows reference screenshot a new look fails the tests on Windows until each crop cut from it is cut again, in the same commit (see "When what the app shows changes" in `e2e/CLAUDE.md`). A new component, or a new state of one, comes with its crops, and the e2e test that shows them if none does.

## Screenshots of what changes on screen

As the user asked, the pull request a change merges through (see "Worktrees" in the repository's `CLAUDE.md`) shows screenshots of it when it changes what the app shows, such as how a component looks, a dialog's layout or a new piece of UI. It shows each screen before and after the change, side by side or one under the other, under "Before" and "After", so whoever reads it sees what changed without opening the app. Only a piece of UI that's entirely new, with nothing in its place before, takes an after alone. GitHub keeps the screenshots, as it keeps an image dragged into a pull request, never this repository.

1. Take the before screenshots first, before you change anything: a new worktree is on `main`, so run the app from it as it is. If you've already changed it, take them from a second worktree at `origin/main` (`git worktree add --detach <path> origin/main`, then `npm install` there), and remove it after. Take each before and its after at the same size, in the same state, with the same data, so the change is all that differs, and name them to match, such as `remote-host-before.png` and `remote-host-after.png`.
2. Take each screenshot from the app run hidden, with a data folder of its own (see "Checking the app" in the `run-floqix` skill), cropped to what changed with a little around it, at one pixel to each of the page's. Keep it in your scratchpad, named for what it shows. The repository is public, and so is what its pull requests show, so nothing from this machine goes in a screenshot: none of the user's sessions, paths or names.
3. Write the pull request's description in a file beside the screenshots, with each screenshot where it belongs, as `![Add a container, waiting for one on a remote host, before](./remote-host-before.png)`, and attach each as you open it, which uploads it to GitHub and puts it where the description names it:

   ```sh
   gh pr create --repo floqix/floqix --base main --head <branch> --title "<title>" \
     --body-file <scratchpad>/pr.md --attach <scratchpad>/remote-host-before.png \
     --attach <scratchpad>/remote-host-after.png
   ```

- To add screenshots to a pull request that's open already, `gh pr edit <number> --repo floqix/floqix --body-file <scratchpad>/pr.md --attach <file> ...` rewrites its description and uploads them the same way.
- An e2e test's screenshot can serve, as its reference screenshot before the change and the one it makes after, but a test masks what changes from one run to the next in magenta (see "Screenshots that hold still" in `e2e/CLAUDE.md`, at the repository's root). When the mask covers what changed, take both from the app instead, or from the test with its mask left out on your machine alone.
- A change that shows nothing new, such as a refactor or a change to the main process alone, takes no screenshot. Nor does a design review, which goes before the merge: the change that builds the pick does.
- As the user asked, when a change is built from a design made for it, such as a mockup, a diagram or a design review, its pull request shows the design too, whatever it changes, the website included. Show it under a "Design" heading ("Design options" for a design review, as below), above the screenshots of what was built, so the two can be compared. Attach it as you do a screenshot, with nothing from this machine in it either: an image as it is, and an HTML page, which `gh` can't attach, as a screenshot of it. The design has to hold: say in a line where what was built differs from it, and leave it out if what was built went another way.
- As the user asked, when the change builds an option the user picked from a design review (see "Design reviews" in `src/pages/CLAUDE.md`), its pull request shows every option the review offered, not just the pick, so whoever reads it sees what was weighed. Under a "Design options" heading, give each option its letter, name and a screenshot of its demo, in the review's order, and mark the one built as "(chosen)", with a line on why the user picked it. Then show the built change as usual, so the chosen option's demo and what shipped can be compared. Take the options' screenshots the same way as the rest, from the review run hidden (`npm run dev -- --review=<Name>`), each demo in the same state, before you delete the review's folder, or from its built file in `.artifacts/`, which outlasts the folder.
- The first screen's screenshots for the e2e tests are another matter (see above): a change to the first screen takes both.
- `--attach` is new to the GitHub CLI: 2.106.0 has it. If `gh pr create --help` doesn't list it, tell the user that `gh` needs updating, rather than keep the screenshots anywhere else.

## Installers

`npm run installers` builds the app and packs it, with electron-builder, into installers for the system it runs on, in `release/`: on Windows an installer (`.exe`), on macOS a disk image (`.dmg`) for Macs with Apple silicon and one for Intel Macs, and on Linux a `.deb` and an AppImage. `electron-builder.ts` says what goes in them and what each system gets. When a version's tag is pushed, GitHub makes all three systems' and attaches them to the version's release (see "Versions" in the repository's `CLAUDE.md`). `gh workflow run release.yml --ref <branch>` makes them from a branch, to try them without making a version, and uploads them as the run's artifacts.

- They hold `main.ts`, the TypeScript in `src/`, and `dist/`, and from `node_modules` only the packages in `package.json`'s `dependencies`, with what they pull in: `electron-updater`, and `onnxruntime-web`, which transcribes what you dictate, as Vite bundles the page's into `dist/` (see "Dependencies"). Of `onnxruntime-web` they hold only the files Node runs it from, 15 MB of its 145, which `files` in `electron-builder.ts` names, so when a new version of it names them otherwise, that has to change too. The speech model itself isn't in them: the app downloads it once you ask for it (see `src/components/claude-input/components/text-box/CLAUDE.md`). A main-process file that reads a file of ours as the app runs needs `files` in `electron-builder.ts` to change with it. They leave out the page's source map, which `npm run build` puts beside its bundle in `dist/` for the e2e tests' coverage (see `vite.config.ts`).
- Beside each system's installers, electron-builder writes the update files that an installed copy reads to install a version in place of the one it runs (see `src/lib/app-updates/update-installer/updateInstaller.main.ts`): `latest.yml` for Windows and `latest-linux.yml` for Linux, which name the version's installers with their SHA-512, and the installers' block maps, with which a later update downloads only what changed. It writes macOS's too, `latest-mac.yml`, which nothing reads yet, as a Mac doesn't install a version itself (see "Operating systems"). The release workflow uploads them with the installers. Inside the app it writes `app-update.yml`, which names who the Windows installer must be signed by, from `azureSignOptions`, for the app to run it. It writes all this only because `publish` in `electron-builder.ts` says where the versions are published, though `npm run installers` publishes nothing.
- They also carry the app's own plugin, `plugin/`, beside the app rather than in it, as claude reads it (see `plugin/CLAUDE.md`); the host server, from `app/host/`, beside this folder, which the app runs on the local machine as a child process (see "On the local machine" in `app/host/CLAUDE.md`), and whose code for forks' worktrees, `app/host/src/worktrees/`, for reading a project's skills, `app/host/src/project-skills/`, for the event bus, `app/host/src/event-bus/`, and for its store, the protocol, pairing and reading a file that Claude asks to write, `busEventStore.ts`, `protocol.ts`, `pairing.ts` and `textFiles.ts` in `app/host/src/`, the main process runs itself, so `host/` has to be beside `app.asar`, where its import finds it; and `LICENSE` and `THIRD_PARTY_NOTICES.md` from the repository's root, as the licenses of what the app takes from other projects ask.
- The app's icons are in `build/`, made from the logo in `docs/logo/` at the repository's root: `icon.ico` for Windows, `icon.icns` for macOS and `icons/` for Linux, each named in `electron-builder.ts`. When the logo changes, make them again as `docs/logo/CLAUDE.md` says.
- The Windows installer that the release workflow makes is signed, and so is every program and library in it (see "Signing on Windows"), as where Smart App Control is on, Windows runs nothing unsigned, and offers no way around it. One made anywhere else, such as with `npm run installers` here, comes out unsigned, so this machine won't run it. macOS opens the app, signed only ad hoc, once you allow it under System Settings → Privacy & Security; signing it takes an Apple Developer ID, which is still to do (see "Signing on macOS: still to do"). Linux checks no signature.
- An installed app keeps its data in the same folder as a copy run from source (see "Checking the app" in the `run-floqix` skill), as both take the folder's name from `package.json`'s `name`.

### Signing on Windows

The release workflow signs with Microsoft's Artifact Signing, in the user's own Azure subscription, as an individual: the certificate names the user, with their city, state and country, and nothing more.

- In Azure, the Artifact Signing account `floqix-signing`, in East US on the Basic tier, costs about $10 a month, and its certificate profile `floqix-public` (Public Trust) is what signs. The profile rests on the user's identity validation, which expires: it has to be renewed under the account's Identity validations before then, or signing stops.
- GitHub signs in as the app registration `floqix-github-signing`, which has no password or secret. A federated credential trusts GitHub's token for a job in this repository's `release` environment, by GitHub's IDs for the organization and the repository, which a rename doesn't change: `repo:floqix@366806998/floqix@1489376056:environment:release`. The Artifact Signing Certificate Profile Signer role on the account lets it sign.
- The `release` environment's variables name all of it: the app's client ID, the tenant and subscription it's in, and the account's endpoint, name and profile, with the name the certificate is issued to, which electron-builder requires. That name also goes into the app's `app-update.yml`, and an installed copy installs a version in place only from an installer whose certificate is issued to it (see "Installers"). So were the certificate ever issued to another name, updates in place would stop until a version signed under the new name is installed by hand. The installers job runs in that environment, signs in with `azure/login`, and hands the signing variables to `electron-builder.ts`, which signs only when they're set.
- A Windows build signs the installer, its uninstaller, and every `.exe` and DLL in the app, about ten files, and the job's last step fails it if any `.exe` or `.dll` in `release/` isn't validly signed. Each file signed is one of the Basic tier's 5,000 signatures a month.
- A version's release now needs Azure: if the sign-in or the signing fails, the version gets no release, as when any other step fails.

### Signing on macOS: still to do

As the user asked on 22 December 2026, the release workflow signs the Mac apps only ad hoc again, as it did before, until the user has an Apple Developer ID for it, which they're sorting out. It had been signing them with one and having Apple notarize them, and without the certificate and the key, it failed, so no version could be released. This still has to be done: until then, macOS opens the app only once it's allowed under System Settings → Privacy & Security, and a Mac can't install a version in place, as Squirrel.Mac, which electron-updater installs through there, takes only a version signed with the same Developer ID as the one running, so Update opens the release on GitHub there (see "Operating systems").

To do it:

1. In the user's Apple Developer account, which takes membership of the Apple Developer Program, make a Developer ID Application certificate under Certificates, Identifiers & Profiles, and export it from Keychain Access with its private key as a `.p12` file with a password. Then make an App Store Connect API key for notarizing, a team key with the Developer role, under Users and Access → Integrations → App Store Connect API: a `.p8` file, which can be downloaded only once, with its key ID and the issuer ID shown beside it.
2. Give them to the repository's `release` environment: as secrets, `MAC_CERTIFICATE`, the `.p12` in base64 (`base64 -i <file>.p12` on a Mac), `MAC_CERTIFICATE_PASSWORD`, its password, and `APPLE_API_KEY`, the `.p8`'s text; and as variables, `APPLE_API_KEY_ID` and `APPLE_API_ISSUER`.
3. Revert the commit that paused it, "Pause signing the Mac apps until the Developer ID is ready", which brings back what signs and notarizes them, the check that fails the release without it, and updating a Mac in place, with their notes, and takes this one out.
4. That signing turns on the hardened runtime, which keeps an app from the microphone unless its entitlements ask for it, and electron-builder's own, which it signs with, don't. So sign with a copy of those in `build/` (`entitlements` and `entitlementsInherit` under `mac` in `electron-builder.ts`) that has `com.apple.security.device.audio-input` too, or dictation will hear nothing on a Mac.
5. Try it with `gh workflow run release.yml --ref <branch>` before it merges.

## Going back

As the user asked, the back button of every page goes back to the exact page you came from, with everything on it as you left it: what you typed and picked, what it had found, and where it was scrolled. That holds for anything that takes another's place, such as a page, a step of a dialog, a card over a list or a view in a panel, and for each state of one that looks like a page of its own.

- Every way back from a page does the same: its back arrow, its Back button, Escape, and a click outside a dialog. So a page has one function that goes back, and each of them calls it.
- Keep the steps you came through, as New project does (`stepsBefore` in `NewProjectDialog.tsx`), rather than work out the step before from the one you're on, which goes wrong once two steps lead to the same one.
- Keep the page you go back to, or what's on it, while the next one shows: in `<Activity>` or `hidden`, as `CentrePanel` keeps the Tasks page and New project keeps Add a host, or in state that the component over both holds. `<Activity>` stops a page's effects while it's hidden, so use `hidden` for one with something under way.
- Where a page can't be gone back from, such as Add a container once it has added one, show no way back, rather than one that goes somewhere else.
- When you add a page or a step, or change one, go through it forwards and back, with its fields filled in, by each way back.

## Code from other projects

When the `shadcn` package's version changes, re-run the shadcn commands in `src/CLAUDE.md` and `src/components/ui/CLAUDE.md`. shadcn/ui's entry in `THIRD_PARTY_NOTICES.md`, at the repository's root, changes only if its license or copyright line has changed.

## UI direction

The UI takes its text from the styles in `src/styles/typography.css`, and its colours from `src/styles/colors.css`. `src/CLAUDE.md` says how.

As the user asked, what a chat and every page show is the same width, so going from one to another, such as from a session to Tasks, never makes it narrower or wider. This holds for a new page too. "CentrePanel" in `src/components/CLAUDE.md` says how.
