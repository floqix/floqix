# ui

Floqix's desktop app: an Electron app written in TypeScript, with its page in React. Its `package.json` is in this folder, so its commands, such as `npm install` and `npm start`, run here.

## What goes in CLAUDE.md

- Notes about one component or one section of the app go in a `CLAUDE.md` in that component's folder: what the piece is, and the choices the user made about it.
- A component that's a single file, without a folder of its own, has its notes in the `CLAUDE.md` of its parent's folder (see `src/components/CLAUDE.md`), under a heading of its own.
- When a piece's files are spread over several folders, its notes go with its main component, and a line in the others' `CLAUDE.md` points there.

## Where files go

As the user asked, at every level of this folder, the TypeScript that isn't a component's own file, an entry point such as `main.ts` or `renderer.tsx`, or a test goes in one of two folders, each file a class (see "Classes"):

- `lib/` holds helpers: functions and constants, with the hooks and types that go with them, for the page or for the main process (`.main.ts`), such as `followEnd.ts` or `claudeCommand.main.ts`.
- `services/` holds services: an object that keeps state several components share, made once and handed to them through React context rather than imported, as `PagePerformance` is (see the top of `src/lib/pagePerformance.ts`).

Each goes in the `lib/` or `services/` of what uses it: a component's own in the component's folder, such as `src/components/claude-input/lib/`; what several components use in the folder of the closest component that holds them all; and what no one component's folder holds in `src/lib/` or `src/services/` (see `src/lib/CLAUDE.md`). Only the files named after a component stay beside it: its `.tsx`, `.css` and `.main.ts` (see `src/components/CLAUDE.md`). A test sits beside the file it tests, so a helper's test goes in `lib/` with it. In `scripts/`, the scripts that npm runs stay at the top, and the files they import go in `scripts/lib/`.

Some files from before this rule haven't moved yet, such as the helpers beside `ClaudeInput.tsx`, `src/lib/pagePerformance.ts` and `scripts/dev-server.ts`. Put new files where this section says, not beside those.

## Classes

As the user asked, each file in `lib/` and `services/` is a class with public and private members, rather than functions and constants loose in the file. So is each file that belongs there but hasn't moved yet (see "Where files go").

- A file holds one exported class, named after the file in PascalCase, without `.main`: `menuStyles.ts` holds `MenuStyles`, and `worktrees.main.ts` holds `Worktrees`. A new file is named after its class. A class that only the file uses, such as an error it throws, can sit beside it.
- Everything the file defines goes in its class: its constants as `static readonly` fields, its functions as methods, and its hooks as static methods, which keep a hook's name, `use` and a capital letter, as React's tools tell a hook by it: `FollowEnd.useFollowEnd()`. Only its types stay outside the class, as TypeScript takes no types in a class: each interface in a file of its own (see "TypeScript"), and a type alias above the class.
- What other files use is public, TypeScript's default, so it's written without `public`; everything else is `private`. That's TypeScript's `private`, not JavaScript's `#`, as Google's TypeScript style guide says.
- A helper that keeps nothing between calls has only static members and is never made: `Attachments.isImageFile(name)`. Its methods reach the class's other static members through its name, not `this`, so each still works when it's handed on, such as to `map`.
- What keeps state keeps it in an instance's private fields, and what others do with it is its public methods:
  - A service in the page is made once, in `renderer.tsx`, and handed down through React context: its class's static `Context`, which `renderer.tsx` provides, and its static `use<Class>()` hook, which a component calls to get it, such as `PagePerformance.usePagePerformance()`.
  - What each component needs one of, such as what keeps one list at its end, is made by its hook, once for each component that calls it: `FollowEnd.useFollowEnd()`.
  - The main process has one of each part for the app's whole run, so its classes keep their state in private static fields, and one that answers the page registers its handlers in a static block, so it answers from the moment `main.ts` imports it.
- A method handed on to be called later, such as to an observer, to `useSyncExternalStore` or as a prop, is an arrow function in a `readonly` field, so `this` is still the instance when it's called, as `PagePerformance.recordRender` is.
- No constructor parameter properties (see "TypeScript"): declare the field, then set it in the constructor.
- In `lib/`, the interface files aren't classes (see "TypeScript"), and nor are `src/lib/bridge.ts`, which holds only types, and `src/lib/utils.ts`, which shadcn/ui's CLI wrote, and whose `cn` its components import (see `src/CLAUDE.md`).

## Dependencies

- The top-level `"//"` key in `package.json` lists every package in `devDependencies` and `dependencies`, grouped by purpose, with why we added it. Whenever a dependency is added, removed or replaced, update that list in the same commit, including packages a tool installs for you, such as `shadcn add`.
- Everything else in `node_modules` should be a transitive dependency. Don't add a package to `package.json` just because one of ours needs it.
- JSON has no comments, so notes about dependencies go in that `"//"` key. Don't put a `"//"` key inside `dependencies`: npm reads it as a package name and `npm install` fails.

## Operating systems

The app is meant to run on Windows, macOS and Linux, and making its code as independent of the operating system as possible is a priority. That covers the app, its scripts and its build, not the root `CLAUDE.md`'s notes on working on this computer.

- Write each piece once for every system, on Node's and Electron's cross-platform APIs: `path.join` and `path.resolve` for paths; `os.homedir()`, `os.tmpdir()` and `app.getPath()` for folders; `spawn` with a list of arguments rather than a shell command; `CommandOrControl` in Electron, or either `ctrlKey` or `metaKey` in the page, for shortcuts; and Node rather than bash, PowerShell or cmd in `scripts/` and in `package.json`'s scripts. Don't rely on how one system treats file names, such as whether case matters, or on its line endings.
- Before you add anything that depends on the operating system, stop and tell the user what it is, why it's needed and what you could do instead, and wait for their answer. That includes a `process.platform` check; a path, command, program, package or API that only some systems have; and an API that behaves differently from one system to another in a way the code relies on. It holds for a one-line branch too, and in the middle of a task.
- When the user agrees to one, keep the difference in one small function or module, with a comment that says what each system does and why, so nothing else branches, and add it to the list below.
- Sessions here run the app on Windows only. GitHub starts it on macOS and Linux too, but checks only its first screen (see `e2e/CLAUDE.md`, at the repository's root), so the rest of what it does there goes unchecked: one more reason to avoid differences.

Where the code depends on the operating system now:

- The title bar: on Windows the page draws the window's title bar and its buttons in place of Windows' own (`src/components/window-titlebar/`). Other systems keep theirs.
- Finding claude: `src/components/claude-input/claudeCommand.main.ts` looks in `~/.local/bin` for `claude.exe` on Windows and `claude` elsewhere.
- The example folder in the New project popup (`NewProjectDialog.tsx`): a Windows path on Windows, a macOS one elsewhere.
- The installers: `electron-builder.ts` makes a different kind for each system, as each installs apps its own way, and each system checks a different signature, so only Windows' is signed for now (see "Installers").
- Linking a skill installed in a chat's session into the chat's skills folder (`src/components/claude-input/lib/sessionSkills.main.ts`): a junction on Windows, which any user may make, where a symbolic link needs Developer Mode or an administrator, and a symbolic link elsewhere, which needs nothing.
- Reaching a host over SSH (`src/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-dialog/lib/ssh.main.ts`): Add a host's check runs the system's ssh, and its ssh-keygen to make the app's own key, as the user agreed, which Windows 10 and later, macOS and most Linux systems come with. Where there's none, the check says so.
- Reaching the app's container on this computer (`docker.main.ts`, beside `ssh.main.ts`): the check runs the system's docker, as the user agreed, which Docker Desktop and Docker Engine put on the PATH. Where there's none, the check says so.

## TypeScript

The app is written in TypeScript, with strict checking, which catches a wrong argument, a missing field or a misspelled channel before the app runs. Everything is TypeScript: `main.ts`, `preload.ts`, the `.main.ts` files, the tests, the scripts and the page. The page's type check takes no JavaScript (`allowJs` is off), so write a new file in TypeScript, `.ts` or `.tsx`.

- Two projects check the types: `tsconfig.app.json` for the page (`src/`, with the DOM's types), and `tsconfig.node.json` for what Node runs (with Node's). A type error fails the build.
- TypeScript only checks: Vite and Node remove the types as they load each file, and nothing of ours is compiled into another file but the preload (the `run-floqix` skill says how). So use only TypeScript that can simply be removed: no `enum`, no `namespace` and no constructor parameter properties (`erasableSyntaxOnly` reports them). Import a type with `import type`, which `verbatimModuleSyntax` requires. In the files Node runs, import our own files with their `.ts` extension, as Node needs it; the page's files import without it, and through `@/`, as Vite finds both.
- As the user asked, each interface has a file of its own, named after it, such as `PermissionRequest.ts`: the interface with its comment, and the imports it needs. An interface is a type, so its file goes in the `lib/` of what uses it (see "Where files go"), and when a `lib/` holds more than one interface, they go in an `interfaces/` folder inside it, such as `src/lib/interfaces/`. An interface file imports our own files by relative path with their `.ts` extension, as both the page and the files Node runs may import it. An interface that only the main process uses ends in `.main.ts`, as the files it serves do, such as `TabClaude.main.ts`, so that only `tsconfig.node.json` checks it: otherwise the page's check takes in what it imports, such as Electron's types, and with them Node's. This is for interfaces only: a component's props stay just above it (see "Props" in `src/components/CLAUDE.md`), and a type alias (`type X = …`) stays in the file it's written in.
- What the page and the main process send each other is typed in one place, `src/lib/bridge.ts`: the data, such as tabs, messages, Claude's steps and its answers; each channel, with its arguments and answer (`Requests`) or what it carries (`Events`); and what the page gets as `window.claude` and the rest (`Bridges`). Its interfaces are each in their own file in `src/lib/interfaces/`, and `bridge.ts` exports them all with its type aliases, so the rest of the app imports them from `bridge.ts`. `preload.ts` makes each of those functions, the main process answers through `Bridge.handle()` and `Bridge.send()` in `src/lib/bridge.main.ts`, and TypeScript checks all three against `bridge.ts`. For the page to ask something new, add its channel to `Requests`, its function to the bridge it belongs in, such as `ClaudeBridge`, its line to `preload.ts`, and its `Bridge.handle()` beside the part of the app it's for.
- No `any`, `@ts-ignore` or `@ts-expect-error`. Narrow a value (`if (!element) return;`) rather than assert its type with `as` or `!`. Where nothing else will do, such as where data comes into the app (JSON from claude or from disk, or what the page sends the main process), an assertion is fine, with a comment that says why it holds.

## Running the app

Everything about running the app is in the `run-floqix` skill (`.claude/skills/run-floqix/SKILL.md` in this folder): setting up a worktree with `npm install`, `npm start` and `npm run dev`, building, type-checking and testing, how the TypeScript runs, checking the app without putting anything on the user's screen, the state that must come through a reload or a hot reload, and telling the user when a merge means their running app needs a restart. Use it before you install, start, build, test or check the app, and before you merge a change to `main.ts`, `preload.ts` or a `.main.ts` file.

## Tests

- A test file sits beside the file it tests, with the same name ending in `.test.ts` instead of `.ts`, such as `src/components/claude-input/claudeCommand.main.test.ts`. The tests run on Node's own test runner (`node:test`), so they need no packages (see "Running the app").
- The tests run in Node, not Electron, so a test can load a `.main.ts` file only when that file doesn't need Electron. Keep what a test needs in such a file, as `claudeCommand.main.ts` keeps how the app starts claude.
- A test may start the real claude, if nothing it asks goes to the model, such as claude's settings. It skips itself where claude isn't installed.
- The e2e tests, in `e2e/` at the repository's root, start the built app on Windows, macOS and Linux, and compare its first screen with a screenshot kept for each system. A change to what that screen shows, such as the sidebar, the title bar or the text box, needs new screenshots from GitHub in the same merge: see "When the first screen changes" in `e2e/CLAUDE.md`.
- The app runs in the environment of wherever it was started, and passes it on to claude. Your checks run in your shell's environment, which isn't the user's, so when something depends on a variable that a terminal or tool may set, write a test that sets it.

## Screenshots of what changes on screen

As the user asked, the pull request a change merges through (see "Worktrees" in the repository's `CLAUDE.md`) shows a screenshot of it when it changes what the app shows, such as how a component looks, a popup's layout or a new piece of UI. GitHub keeps the screenshots, as it keeps an image dragged into a pull request, never this repository.

1. Take each screenshot from the app run hidden, with a data folder of its own (see "Checking the app" in the `run-floqix` skill), cropped to what changed with a little around it, at one pixel to each of the page's. Keep it in your scratchpad, named for what it shows, such as `new-host.png`. The repository is public, and so is what its pull requests show, so nothing from this computer goes in a screenshot: none of the user's sessions, paths or names.
2. Write the pull request's description in a file beside the screenshots, with each screenshot where it belongs, as `![Add a host's New host tab](./new-host.png)`, and attach each as you open it, which uploads it to GitHub and puts it where the description names it:

   ```sh
   gh pr create --repo floqix/floqix --base main --head <branch> --title "<title>" \
     --body-file <scratchpad>/pr.md --attach <scratchpad>/new-host.png
   ```

- A change that shows nothing new, such as a refactor or a change to the main process alone, takes no screenshot. Nor does a design review, which goes before the merge: the change that builds the pick does.
- The first screen's screenshots for the e2e tests are another matter (see above): a change to the first screen takes both.
- `--attach` is new to the GitHub CLI: 2.106.0 has it. If `gh pr create --help` doesn't list it, tell the user that `gh` needs updating, rather than keep the screenshots anywhere else.

## Installers

`npm run installers` builds the app and packs it, with electron-builder, into installers for the system it runs on, in `release/`: on Windows an installer (`.exe`), on macOS a disk image (`.dmg`) for Macs with Apple's processors and one for Intel's, and on Linux a `.deb` and an AppImage. `electron-builder.ts` says what goes in them and what each system gets. When a version's tag is pushed, GitHub makes all three systems' and attaches them to the version's release (see "Versions" in the repository's `CLAUDE.md`). `gh workflow run release.yml --ref <branch>` makes them from a branch, to try them without making a version, and keeps them with the run.

- They hold `main.ts`, the TypeScript in `src/`, and `dist/`, but nothing from `node_modules`: the main process imports no package but Electron, and Vite bundles the page's into `dist/`. A main-process file that imports a package, or reads a file of ours as the app runs, needs `files` in `electron-builder.ts` to change with it. They leave out the page's source map, which `npm run build` puts beside its bundle in `dist/` for the e2e tests' coverage (see `vite.config.ts`).
- They also carry the app's own plugin, `plugin/`, beside the app rather than in it, as claude reads it (see `plugin/CLAUDE.md`).
- The Windows installer that the release workflow makes is signed, and so is every program and library in it (see "Signing on Windows"), as where Smart App Control is on, Windows runs nothing unsigned, and offers no way around it. One made anywhere else, such as with `npm run installers` here, comes out unsigned, so this computer won't run it. macOS opens the app, signed only ad hoc, once you allow it under System Settings → Privacy & Security; signing it takes an Apple Developer ID. Linux checks no signature.
- An installed app keeps its data in the same folder as a copy run from source (see "Checking the app" in the `run-floqix` skill), as both take the folder's name from `package.json`'s `name`.

### Signing on Windows

The release workflow signs with Microsoft's Artifact Signing, in the user's own Azure subscription, as an individual: the certificate names the user, with their city, state and country, and nothing more.

- In Azure, the Artifact Signing account `floqix-signing`, in East US on the Basic tier, costs about $10 a month, and its certificate profile `floqix-public` (Public Trust) is what signs. The profile rests on the user's identity validation, which expires: it has to be renewed under the account's Identity validations before then, or signing stops.
- GitHub signs in as the app registration `floqix-github-signing`, which has no password or secret. A federated credential lets in GitHub's token for a job in this repository's `release` environment, by GitHub's IDs for the organization and the repository, which a rename doesn't change: `repo:floqix@366806998/floqix@1489376056:environment:release`. The Artifact Signing Certificate Profile Signer role on the account lets it sign.
- The `release` environment's variables name all of it: the app's client ID, the tenant and subscription it's in, and the account's endpoint, name and profile, with the name the certificate is issued to, which electron-builder requires. The installers job runs in that environment, signs in with `azure/login`, and hands the signing variables to `electron-builder.ts`, which signs only when they're set.
- A Windows build signs the installer, its uninstaller, and every `.exe` and DLL in the app, about ten files, and the job's last step fails it if any `.exe` or `.dll` in `release/` isn't validly signed. Each file signed is one of the Basic tier's 5,000 signatures a month.
- A version's release now needs Azure: if the sign-in or the signing fails, the version gets no release, as when any other step fails.

## Code from other projects

When the `shadcn` package's version changes, re-run the shadcn commands in `src/CLAUDE.md` and `src/components/ui/CLAUDE.md`. shadcn/ui's entry in `THIRD_PARTY_NOTICES.md`, at the repository's root, changes only if its license or copyright line has changed.

## UI direction

The UI takes its text from the styles in `src/styles/typography.css`, and its colours from `src/styles/colors.css`. `src/CLAUDE.md` says how.
