---
name: run-agentic-ide
description: How to set up, run, build, type-check, test and check Agentic IDE, this repo's Electron app, in ui/. Covers npm install in a new worktree; npm start and npm run dev, which hot-loads the page as you save it; npm run canary, a separate copy of the app with its own data; npm run build, npm run typecheck and npm test; how the TypeScript runs with no build step but the preload's; what comes through a reload, and when the user's running app needs a restart; and checking the app hidden, over Chromium's DevTools protocol, without putting anything on the user's screen. Use this skill whenever you are about to install, start, build, type-check, test or check the app, or to merge a change to main.ts, preload.ts or a .main.ts file, even when the user only says "run it" or "check that it works", and use it instead of the generic run skill's Playwright recipe.
---

# Running Agentic IDE

## Setting up a worktree

- The app's `package.json` is in the repository's `ui` folder, so every command here runs in that folder.
- A new worktree has no `node_modules`, so run `npm install` in its `ui` folder before you build or run anything.
- npm 11.20 and later skip dependencies' install scripts unless `allowScripts` in `package.json` approves them (`npm install-scripts approve|deny <pkg>`). If one gets skipped, tell the user instead of approving it yourself.
- Electron downloads its binary the first time `electron` runs ("Downloading Electron binary..."). That is normal, not a broken install.

## Commands

- `npm start` builds the page and the preload into `dist/` and runs the app on them, as it runs for others.
- `npm run dev` runs it with the page served by Vite's dev server instead (`scripts/dev.ts`), so a change to the page's code reaches the open app as it's saved, without a reload: Vite swaps in the module that changed, and React Fast Refresh redraws it, keeping each component's state unless the change altered the component's hooks. Several copies can run at once, as each server takes Vite's port, 5173, or the next free one. With either command, anything after `--` goes to Electron.
- `npm run canary` runs a separate copy of the app, called canary, as `npm run dev` does, for the user to try out changes in while the copy they work in runs on undisturbed. It keeps its sessions, settings and window in a data folder of its own (`%APPDATA%\agentic-ide-canary`), and its window's title ends with "(canary)". `--instance=<name>` makes such a copy under any name (see `main.ts`).
- `npm run build` checks the text styles, the colours and the types, then builds the page and the preload into `dist/`, as `npm start` does. A type error fails it.
- `npm run typecheck` checks the types alone (`tsc -b`, over `tsconfig.app.json` and `tsconfig.node.json`).
- `npm test` runs every `.test.ts` file under `src/` and `scripts/` on Node's own test runner (`node:test`), so the tests need no packages.

## How the TypeScript runs

None of our files is compiled into another: TypeScript only checks them. Vite removes the types from the page as it builds or serves it. Node removes them from `main.ts`, the `.main.ts` files, the tests and the scripts as it loads each one, in Electron's main process as in `node`, so they run as they are. That needs Node 22.18 or later (`engines` in `package.json`); Electron 45 runs Node 24. The preload is the exception: Electron's sandbox runs it only as JavaScript and lets it load no file but the electron module, so `scripts/build-preload.ts` bundles it into `dist/preload.cjs`, which `npm run build` and `npm run dev` do.

## While the app runs

- A component whose hooks changed starts over, as does the page when it reloads. The app is built to come through either as it was: the tabs, each chat's conversation, queued messages and what's in its text box are kept as they change (`src/lib/sessionStore.ts`), and the main process keeps each claude run, with its steps and every answer until the conversation is saved with it, for a chat that starts over to take up (`ClaudeInput.main.ts`). Keep it that way when you add state that matters to the user.
- The main process reads its code, `main.ts`, `preload.ts` and the `.main.ts` files (see the top of `main.ts`), only as the app starts. Once any of it changes, the open app takes in no more changes until it restarts, as the page's new code may need what the running main process doesn't have yet, and the dev script says so. Restarting ends any claude run going on.
- The user may be working in a copy run with `npm run dev` from the main checkout, or trying changes in one run with `npm run canary` there, which takes in what you merge as soon as it's pulled there (step 4 of the merge in the root `CLAUDE.md`). When your merge changes `main.ts`, `preload.ts` or a `.main.ts` file, tell the user that their app needs a restart to take it in, and takes in nothing more until then.

## Checking the app

Several sessions often work on the UI at once while the user works beside them, so your checks must never put anything on the user's screen: no window, no dialog, no browser tab.

- Run the app hidden, in the background, and keep it running for your checks: `npm run dev -- --hidden --user-data-dir=<a folder in your scratchpad> --remote-debugging-port=<port> --enable-logging`, using a port no other session uses: pick one at random from 9300 to 9999 and check nothing listens on it first (in PowerShell, `Get-NetTCPConnection -LocalPort <port> -State Listen`), because on a port another app already has, yours gets none and your checks drive that app instead. `--hidden` never shows the window: the page draws offscreen, through the same renderer, at 800 by 600, and its screenshots match the window's pixel for pixel, apart from the blinking caret. One hidden app per session is enough.
- The app keeps the user's sessions and its window's place and size in its data folder (`%APPDATA%\agentic-ide`), which every copy of the app shares, whichever worktree it runs from, except one started with `--instance`, such as the user's canary (see Commands). `--user-data-dir` gives yours its own folder, with `--instance` too. Without it, your app opens with the user's sessions and saves its own over them.
- Your edits to the page reach your hidden app as you save them (see `npm run dev` above). After a change to `main.ts`, `preload.ts` or a `.main.ts` file, close the app (`appWindow.close()`, below) and start it again. Before you merge, also run `npm test` and `npm run build` (see Commands), then `npm test` in the repository's `e2e/` folder, which starts the app you just built and tells you whether its first screen changed (see `e2e/CLAUDE.md`).
- Inspect the app over Chromium's DevTools protocol from Node, which has global `fetch` and `WebSocket` from version 22, rather than adding test dependencies. From a script in your scratchpad, find the `page` target in `http://127.0.0.1:<port>/json/list` and connect to its `webSocketDebuggerUrl`. Once React has mounted, the root element has a `__reactContainer$…` key. `--enable-logging` copies the renderer's console to stdout, and `Log.enable` replays earlier log entries.
  - To see the page, `Page.captureScreenshot` returns a PNG you can look at. A `clip` with a `scale` zooms in, and `Emulation.setDeviceMetricsOverride` tries other window sizes and pixel ratios.
  - To measure it, `Runtime.evaluate` (with `awaitPromise` and `returnByValue`) reads the DOM and `getComputedStyle`, and `CSS.getPlatformFontsForNode` names the font a piece of text was actually drawn in.
  - To use it, `Input.dispatchMouseEvent` hovers and clicks, and `Input.dispatchKeyEvent` and `Input.insertText` type. Call `Emulation.setFocusEmulationEnabled` first, so focus styles and the caret show as they do in a focused window.
  - Before anything opens the file picker, call `Page.setInterceptFileChooserDialog`, and answer `Page.fileChooserOpened` with `DOM.setFileInputFiles`. Otherwise Windows' file dialog comes up on the user's screen.
  - The system's own dialogs, such as a folder picker, aren't the page's, so `Page.setInterceptFileChooserDialog` doesn't catch them. The Skills page's Add skills opens one, so a hidden app doesn't show it: it answers with the folder given as `--pick-folder=<folder>`, or with none. Its Show in folder only logs the folder.
  - A hidden app logs a link instead of opening it in the browser, and its title bar's minimize and maximize do nothing, because Windows would show the window to carry them out. It also logs a notification instead of showing it, which on Windows keeps it from pointing the Start Menu shortcut that Electron makes for the app's notifications at its own copy of the app (see `src/components/sidebar/notifications.main.ts`).
  - Close the app by evaluating `appWindow.close()` in the page.
- Sending a message from the app's text box starts the real claude, which calls the model and works in the session's folder: its project's, or the one the app started in. To check the way from the text box to claude without calling the model, send it in a project whose folder doesn't exist, which the main process answers with an error before claude starts. The New project popup won't take such a folder, so before the app starts, write the sessions it opens with into your `--user-data-dir`, as `sessions/tabs.json`: `{"tabs":[{"id":1,"title":"Tab 1","projectId":1}],"selectedId":1,"nextId":2,"projects":[{"id":1,"name":"Gone","path":"/no-such-folder","open":true}],"nextProjectId":2}`.
- To show the user what you saw, save the screenshots in your scratchpad and give their full paths. Open a visible window (the same command without `--hidden`) only when the user asks to see the app: at most one per session, kept open and reused, with the worktree's name in its title so the user can tell the windows apart.
- Electron's "Insecure Content-Security-Policy" warning means the page has no CSP. It isn't a failure.
- Use this instead of the run skill's Playwright recipe, which is meant for headless Linux.
