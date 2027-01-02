// The app's main process: it opens the app's window and loads the page in it.
//
// Keep this file small. What the main process does for one part of the page doesn't go
// here: it goes in that part's folder, in a file that ends in .main.ts, such as
// src/components/window-titlebar/WindowTitlebar.main.ts for the title bar's buttons.
// What it does for several parts goes in the folder of the closest part that holds them
// all, such as src/components/claude-input/lib/attachments/attachments.main.ts, for the
// text box and the chat's runs, or in src/lib when no part's folder holds them all (see
// src/lib/CLAUDE.md), beside the page's own module for it when there is one, such as
// src/services/session-store/sessionStore.main.ts beside sessionStore.ts. Such a file
// runs here, in Node, not in the page: it answers what the page asks through preload.ts
// once this file imports it below, and the page's own code never imports it. Only what is
// about the whole app stays in this file: its window, which opens links outside it (see
// src/lib/externalLinks.main.ts).
//
// Electron runs this file and the files it imports as they are, TypeScript and all:
// Node, which Electron runs them in, removes the types as it loads each one (see
// "TypeScript" in CLAUDE.md).
import path from 'node:path';
import { app, BrowserWindow } from 'electron';
import { AppFlags } from './src/lib/app-flags/appFlags.main.ts';
import { AppInstance } from './src/lib/app-instance/appInstance.main.ts';
import { DevServerPage } from './src/lib/devServerPage.main.ts';
import { ExternalLinks } from './src/lib/externalLinks.main.ts';
import { HangLog } from './src/lib/hang-log/hangLog.main.ts';

// The parts of the page that need the main process (see above). Each answers the page
// from the moment it's imported.
import './src/components/claude-input/ClaudeInput.main.ts';
import './src/components/claude-input/components/text-box/TextBox.main.ts';
import './src/components/reply-markdown/ReplyMarkdown.main.ts';
import './src/components/claude-input/components/chat-side-panel/components/artifact-list/ArtifactList.main.ts';
import './src/components/claude-input/components/chat-side-panel/components/artifact-list/components/commit-row/CommitRow.main.ts';
import './src/components/claude-input/components/chat-side-panel/components/artifact-list/components/commit-view/CommitView.main.ts';
import './src/components/claude-input/components/chat-side-panel/components/chat-performance/ChatPerformance.main.ts';
import './src/components/common/copy-button/CopyButton.main.ts';
import './src/components/performance-monitor/PerformanceMonitor.main.ts';
import './src/components/project-folder-field/ProjectFolderField.main.ts';
import './src/components/host-setup-steps/HostSetupSteps.main.ts';
import './src/components/hosts-page/components/update-host-dialog/UpdateHostDialog.main.ts';
import './src/components/skills-page/SkillsPage.main.ts';
import './src/components/task-editor/TaskEditor.main.ts';
import './src/services/session-store/sessionStore.main.ts';
import './src/lib/host-clients/hostClients.main.ts';
import './src/lib/host-healths/hostHealths.main.ts';
import './src/lib/host-sign-ins/hostSignIns.main.ts';
import './src/lib/latest-host-version/latestHostVersion.main.ts';
import './src/components/sidebar/lib/forks.main.ts';
import './src/components/sidebar/services/sessions/notifications/notifications.main.ts';
import './src/lib/app-updates/appUpdates.main.ts';
import './src/lib/early-development/earlyDevelopment.main.ts';
import * as titlebar from './src/components/window-titlebar/WindowTitlebar.main.ts';

// --hidden runs the app without ever showing its window, so Claude can check the UI
// while you work (see "Checking the app" in the run-floqix skill, in
// .claude/skills/run-floqix/SKILL.md). The page draws offscreen,
// through the same renderer, so its screenshots over the DevTools protocol come out
// as the window's would. Nothing else of the app comes up on the screen either: a
// link, a file or a notification is only logged (see MockDesktop and
// MockSystemNotifications), and the title bar's minimize and maximize do nothing (see
// WindowTitlebar.main.ts).
const HIDDEN = AppFlags.HIDDEN.isGiven();

// Chromium lowers a renderer process's priority while its page doesn't show, as no page does
// until it has loaded, and Windows then gives it no time to load the page while other programs
// keep the CPU busy: beside another session's tests, a hidden copy's page took up to 45 seconds
// to load.
if (HIDDEN) app.commandLine.appendSwitch('disable-renderer-backgrounding');

// Before anything reads it: a copy started with --instance has a data folder of its own.
AppInstance.setDataFolder();

// --review=<Name> opens the app on the design review in src/pages/<Name>/ in place of the
// sessions, to check it as it's made: the user opens it as a preview (see "Design reviews"
// in src/pages/CLAUDE.md).
// The review keeps its own data folder, review inside the app's, so nothing it does,
// such as a demo folding a sidebar section, reaches the app's own sessions, window or
// settings.
const REVIEW = AppFlags.REVIEW.value();
if (REVIEW) app.setPath('userData', path.join(app.getPath('userData'), 'review'));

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
  AppInstance.showInTitle(win);
  // When the app is slow or hangs, it's logged, to be explained afterwards.
  HangLog.watch(win);
  const devServerPage = DevServerPage.url(REVIEW);
  if (devServerPage) win.loadURL(devServerPage);
  else win.loadFile('dist/index.html', REVIEW ? { query: { review: REVIEW } } : undefined);
});
