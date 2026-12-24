// The app's main process: it opens the app's window and loads the page in it.
//
// Keep this file small. What the main process does for one part of the page doesn't go
// here: it goes in that part's folder, in a file that ends in .main.ts, such as
// src/components/window-titlebar/WindowTitlebar.main.ts for the title bar's buttons.
// What it does for several parts goes in the folder of the closest part that holds them
// all, such as src/components/claude-input/lib/attachments/attachments.main.ts, for the
// text box and the chat's runs, or in src/lib when no part's folder holds them all (see
// src/lib/CLAUDE.md), beside the page's own module for it when there is one, such as
// src/lib/sessionStore.main.ts beside sessionStore.ts. Such a file runs here, in Node,
// not in the page: it answers what the page asks through preload.ts once this file
// imports it below, and the page's own code never imports it. Only what is about the
// whole app stays in this file: its window, which opens links outside it (see
// src/lib/externalLinks.main.ts).
//
// Electron runs this file and the files it imports as they are, TypeScript and all:
// Node, which Electron runs them in, removes the types as it loads each one (see
// "TypeScript" in CLAUDE.md).
import path from 'node:path';
import { app, BrowserWindow } from 'electron';
import { DataFolder } from './src/lib/dataFolder.main.ts';
import { ExternalLinks } from './src/lib/externalLinks.main.ts';

// The parts of the page that need the main process (see above). Each answers the page
// from the moment it's imported.
import './src/components/claude-input/ClaudeInput.main.ts';
import './src/components/claude-input/components/text-box/TextBox.main.ts';
import './src/components/claude-input/components/message-list/components/reply-markdown/ReplyMarkdown.main.ts';
import './src/components/claude-input/components/chat-side-panel/components/artifact-list/ArtifactList.main.ts';
import './src/components/claude-input/components/chat-side-panel/components/artifact-list/components/commit-row/CommitRow.main.ts';
import './src/components/claude-input/components/chat-side-panel/components/artifact-list/components/commit-view/CommitView.main.ts';
import './src/components/claude-input/components/chat-side-panel/components/chat-performance/ChatPerformance.main.ts';
import './src/components/common/copy-button/CopyButton.main.ts';
import './src/components/performance-monitor/PerformanceMonitor.main.ts';
import './src/components/sidebar/components/projects-section/components/new-project-dialog/NewProjectDialog.main.ts';
import './src/components/sidebar/components/projects-section/components/new-project-dialog/components/add-host-step/AddHostStep.main.ts';
import './src/components/sidebar/components/projects-section/components/new-project-dialog/components/add-linux-host-step/AddLinuxHostStep.main.ts';
import './src/components/skills-page/SkillsPage.main.ts';
import './src/components/claude-input/modelSettings.main.ts';
import './src/lib/sessionStore.main.ts';
import './src/lib/host-connections/hostConnections.main.ts';
import './src/lib/host-sign-ins/hostSignIns.main.ts';
import './src/components/sidebar/lib/forks/forks.main.ts';
import './src/components/sidebar/notifications.main.ts';
import './src/lib/app-updates/appUpdates.main.ts';
import './src/lib/early-development/earlyDevelopment.main.ts';
import * as titlebar from './src/components/window-titlebar/WindowTitlebar.main.ts';

// --hidden runs the app without ever showing its window, so Claude can check the UI
// while you work (see "Checking the app" in the run-floqix skill, in
// .claude/skills/run-floqix/SKILL.md). The page draws offscreen,
// through the same renderer, so its screenshots over the DevTools protocol come out
// as the window's would. Nothing else of the app comes up on the screen either: a
// link or a notification is only logged (see src/lib/externalLinks.main.ts and
// src/components/sidebar/notifications.main.ts), and the title bar's minimize and
// maximize do nothing (see WindowTitlebar.main.ts).
const HIDDEN = app.commandLine.hasSwitch('hidden');

// --instance=<name> runs a separate copy of the app, called <name>, beside the one you
// work in, such as to try out new changes while yours runs on undisturbed (`npm run
// canary` starts one called canary). It keeps everything in a data folder of its own,
// floqix-<name> beside the app's (in %APPDATA% on Windows): its sessions, settings,
// window place and the page's storage. So it starts with none of yours and saves nothing
// over them, and both can run at once. Its window's title ends with its name, such as
// "Floqix (canary)", to tell the two apart, as in the taskbar. A folder given with
// --user-data-dir, as Claude's checks give one (see "Checking the app" in the
// run-floqix skill), is kept, so a check never touches the copy's own folder.
function instanceName() {
  if (!app.commandLine.hasSwitch('instance')) return undefined;
  const name = app.commandLine.getSwitchValue('instance');
  // The name goes into a folder's name. On any other name, such as none, the app stops,
  // rather than start as the app you work in, on your sessions.
  if (!/^[a-z0-9-]+$/i.test(name)) throw new Error(`--instance takes a name of letters, digits and dashes, not "${name}".`);
  return name;
}
const INSTANCE = instanceName();

// Has win's title end with the copy's name (instance), after the title the page gives it.
function showInstanceInTitle(win: BrowserWindow, instance: string) {
  win.on('page-title-updated', (event, title) => {
    event.preventDefault();
    win.setTitle(`${title} (${instance})`);
  });
}

// The data folder, the app's or the copy's, moved over from the app's name before it was
// Floqix on the first start after the rename (see DataFolder).
if (!app.commandLine.hasSwitch('user-data-dir')) {
  app.setPath('userData', DataFolder.take(app.getPath('appData'), app.name, INSTANCE));
}

// --review=<Name> opens the app on the design review in src/pages/<Name>/ in place of the
// sessions, to check it as it's made: the user opens it as a preview (see "Design reviews"
// in src/pages/CLAUDE.md).
// The review keeps its own data folder, review inside the app's, so nothing it does,
// such as a demo folding a sidebar section, reaches the app's own sessions, window or
// settings.
const REVIEW = app.commandLine.getSwitchValue('review');
if (REVIEW) app.setPath('userData', path.join(app.getPath('userData'), 'review'));

// --dev-server=<url> loads the page from Vite's dev server at url instead of from dist/,
// as `npm run dev` does (see scripts/dev.ts), so changes to the page's code reach the
// app as they're saved. Only a server on the local machine is taken, as the page can ask
// the main process for anything preload.ts offers.
function devServerPage() {
  const value = app.commandLine.getSwitchValue('dev-server');
  if (!value) return undefined;
  const page = URL.parse(value);
  if (page?.protocol !== 'http:' || !['127.0.0.1', 'localhost'].includes(page.hostname)) {
    console.error(`Not loading the page from ${value}: only a dev server on the local machine is used.`);
    return undefined;
  }
  if (REVIEW) page.searchParams.set('review', REVIEW);
  return page.href;
}
const DEV_SERVER_PAGE = devServerPage();

app.whenReady().then(() => {
  const win = new BrowserWindow({
    // The window opens where it was when the app last closed: its place, its size and
    // whether it was maximized or full screen. Windows doesn't keep these for an app,
    // so Electron saves them under the name below, in the app's data folder (its
    // windowStatePersistence is still marked experimental), and puts them back here.
    // The 800 by 600 are for the first start. A hidden app neither reads nor saves
    // them, so it always draws at 800 by 600 and can't move your window.
    ...(!HIDDEN && { name: 'main', windowStatePersistence: true }),
    show: !HIDDEN,
    width: 800,
    height: 600,
    // The narrowest it gets: the sidebar at its narrowest, 200, and 440 for the panel
    // beside it, its margin and all, which has room for everything it shows (see "Narrow
    // windows" in src/CLAUDE.md). And the lowest, which a dialog fits in, with its title,
    // its buttons, and what's between them scrolling.
    minWidth: 640,
    minHeight: 400,
    // On Windows the page draws the title bar itself (see WindowTitlebar.main.ts).
    ...titlebar.windowOptions,
    // The sidebar's grey, which shows wherever the page hasn't drawn yet, such as while
    // it loads or as the window grows, so the title bar never flashes white.
    backgroundColor: '#f4f4f4',
    // preload.ts as it's built (see scripts/build-preload.ts).
    webPreferences: { preload: path.join(import.meta.dirname, 'dist', 'preload.cjs'), offscreen: HIDDEN },
  });
  // The window always shows the app: a clicked link opens outside it instead of
  // replacing the page or opening a second window.
  ExternalLinks.openOutside(win);
  // A separate copy of the app (--instance) puts its name after the page's title.
  if (INSTANCE) showInstanceInTitle(win, INSTANCE);
  if (DEV_SERVER_PAGE) win.loadURL(DEV_SERVER_PAGE);
  else win.loadFile('dist/index.html', REVIEW ? { query: { review: REVIEW } } : undefined);
});
