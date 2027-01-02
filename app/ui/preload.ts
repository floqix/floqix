// Gives the page what it can ask of the main process: window.claude, window.sessions and
// the rest, each described in Bridges in src/lib/bridge.ts. Each function asks on a
// channel there (Requests), or listens on one (Events), which the main process answers
// or sends on in the .main.ts file of the part of the page it's for (see the top of
// main.ts). TypeScript checks each one against src/lib/bridge.ts.
//
// Electron runs this in the page's process, before the page, in a sandbox that runs only
// JavaScript and can't load files besides the electron module, so it's bundled into
// dist/preload.cjs, which is what main.ts loads (see scripts/build-preload.ts).
import { contextBridge, ipcRenderer, webUtils, type IpcRendererEvent } from 'electron';
import type { Bridges, Events, Requests } from './src/lib/bridge.ts';

// A function that asks the main process on channel, with the arguments it's called with,
// and resolves with the answer.
function invoke<C extends keyof Requests>(channel: C) {
  return (...args: Parameters<Requests[C]>): Promise<Awaited<ReturnType<Requests[C]>>> =>
    ipcRenderer.invoke(channel, ...args);
}

// A function that calls listener with what the main process sends on channel, and
// returns a function that stops the calls.
function subscribe<C extends keyof Events>(channel: C) {
  return (listener: (...args: Events[C]) => void) => {
    // The main process sends on channel only what Events says of it (see Bridge.send in
    // src/lib/bridge/bridge.main.ts).
    const handler = (_event: IpcRendererEvent, ...args: unknown[]) => listener(...(args as Events[C]));
    ipcRenderer.on(channel, handler);
    return () => {
      ipcRenderer.off(channel, handler);
    };
  };
}

// Gives the page api as window[name].
function expose<K extends keyof Bridges>(name: K, api: Bridges[K]) {
  contextBridge.exposeInMainWorld(name, api);
}

expose('claude', {
  ask: invoke('claude:ask'),
  steer: invoke('claude:steer'),
  stop: invoke('claude:stop'),
  answerPermission: invoke('claude:answer-permission'),
  answerQuestions: invoke('claude:answer-questions'),
  startNow: invoke('claude:start-now'),
  takeBack: invoke('claude:take-back'),
  stopAgent: invoke('claude:stop-agent'),
  taskOutput: invoke('claude:task-output'),
  stopTask: invoke('claude:stop-task'),
  previewRollback: invoke('claude:preview-rollback'),
  rollback: invoke('claude:rollback'),
  onRunEvent: subscribe('claude:run-event'),
  replayRuns: invoke('claude:replay-runs'),
  runningTabs: invoke('claude:running-tabs'),
  settings: invoke('claude:settings'),
  onSettings: subscribe('claude:settings'),
  slashCommands: invoke('claude:slash-commands'),
  onSlashCommands: subscribe('claude:slash-commands'),
});

expose('sessions', {
  load: invoke('sessions:load'),
  saveTabs: invoke('sessions:save-tabs'),
  saveChat: invoke('sessions:save-chat'),
  deleteChat: invoke('sessions:delete-chat'),
  onTaskChanged: subscribe('sessions:task-changed'),
  onTaskCreated: subscribe('sessions:task-created'),
  onTasksDeleted: subscribe('sessions:tasks-deleted'),
  onAccessAllowed: subscribe('sessions:access-allowed'),
  onWaits: subscribe('sessions:waits'),
});

expose('notifications', {
  show: invoke('notifications:show'),
  onOpen: subscribe('notifications:open'),
});

expose('projects', {
  chooseFolder: invoke('projects:choose-folder'),
  checkFolder: invoke('projects:check-folder'),
  checkHostFolder: invoke('projects:check-host-folder'),
});

expose('hosts', {
  appKey: invoke('hosts:app-key'),
  startLocalSetup: invoke('hosts:start-local-setup'),
  startLocalUpdate: invoke('hosts:start-local-update'),
  startRemoteSetup: invoke('hosts:start-remote-setup'),
  stopSetup: invoke('hosts:stop-setup'),
  onLocalSetup: subscribe('hosts:local-setup'),
  onRemoteSetup: subscribe('hosts:remote-setup'),
  statuses: invoke('hosts:statuses'),
  connect: invoke('hosts:connect'),
  onStatus: subscribe('hosts:status'),
  healths: invoke('hosts:healths'),
  checkHealth: invoke('hosts:check-health'),
  onHealth: subscribe('hosts:health'),
  versions: invoke('hosts:versions'),
  onVersion: subscribe('hosts:version'),
  latestVersion: invoke('hosts:latest-version'),
  onLatestVersion: subscribe('hosts:latest-version'),
  update: invoke('hosts:update'),
  signIns: invoke('hosts:sign-ins'),
  checkSignIn: invoke('hosts:check-sign-in'),
  installClaude: invoke('hosts:install-claude'),
  stopSignIn: invoke('hosts:stop-sign-in'),
  signIn: invoke('hosts:sign-in'),
  giveSignInCode: invoke('hosts:give-sign-in-code'),
  onSignIn: subscribe('hosts:sign-in'),
});

expose('skills', {
  load: invoke('skills:load'),
  loadSystemSkills: invoke('skills:load-system-skills'),
  save: invoke('skills:save'),
  chooseFolder: invoke('skills:choose-folder'),
  search: invoke('skills:search'),
  showInFolder: invoke('skills:show-in-folder'),
  forSession: invoke('skills:for-session'),
  forTask: invoke('skills:for-task'),
  checkMcpServers: invoke('skills:check-mcp-servers'),
  loadSystemMcpServers: invoke('skills:load-system-mcp-servers'),
  loadRemovedMcpServers: invoke('skills:load-removed-mcp-servers'),
  removeMcpServer: invoke('skills:remove-mcp-server'),
  putBackMcpServer: invoke('skills:put-back-mcp-server'),
  checkPlugins: invoke('skills:check-plugins'),
  setPluginEnabled: invoke('skills:set-plugin-enabled'),
  uninstallPlugin: invoke('skills:uninstall-plugin'),
  checkCopies: invoke('skills:check-copies'),
  resyncCopy: invoke('skills:resync-copy'),
  onCopied: subscribe('skills:copied'),
});
expose('forks', {
  makeWorktree: invoke('forks:make-worktree'),
  removeWorktree: invoke('forks:remove-worktree'),
});

expose('artifacts', {
  commitPage: invoke('artifacts:commit-page'),
  commitMessage: invoke('artifacts:commit-message'),
  previewPage: invoke('artifacts:preview-page'),
  openPreview: invoke('artifacts:open-preview'),
});

expose('clipboard', {
  writeText: invoke('clipboard:write-text'),
});

// pathOf is answered here rather than by the main process: a File can't be sent to it,
// and Electron tells where one is on disk only here, in the page's process. For the
// same reason, savePasted and saveTaskImage send the main process an image's bytes.
expose('files', {
  pathOf: (file) => webUtils.getPathForFile(file),
  savePasted: async (file) => invoke('files:save-pasted')(file.type, new Uint8Array(await file.arrayBuffer())),
  saveTaskImage: async (file) => invoke('files:save-task-image')(new Uint8Array(await file.arrayBuffer())),
  readTaskImage: invoke('files:read-task-image'),
  open: invoke('files:open'),
});

expose('speech', {
  modelStatus: invoke('speech:model-status'),
  downloadModel: invoke('speech:download-model'),
  cancelDownload: invoke('speech:cancel-download'),
  onModelStatus: subscribe('speech:model-status'),
  prepare: invoke('speech:prepare'),
  transcribe: invoke('speech:transcribe'),
});

expose('appWindow', {
  platform: process.platform,
  minimize: invoke('window:minimize'),
  toggleMaximize: invoke('window:toggle-maximize'),
  close: invoke('window:close'),
  isMaximized: invoke('window:is-maximized'),
  onMaximizedChange: subscribe('window:maximized'),
});

expose('performanceMonitor', {
  read: invoke('performance:read'),
  traffic: invoke('performance:traffic'),
  readBusEvents: invoke('performance:read-bus-events'),
  readSession: invoke('performance:read-session'),
  logPageHang: invoke('performance:log-page-hang'),
});

expose('updates', {
  status: invoke('updates:status'),
  check: invoke('updates:check'),
  install: invoke('updates:install'),
  restart: invoke('updates:restart'),
  cancel: invoke('updates:cancel'),
  onStatus: subscribe('updates:status'),
});

expose('earlyDevelopment', {
  showsBanner: invoke('early-development:shows-banner'),
  newIssueLink: invoke('early-development:new-issue-link'),
});
