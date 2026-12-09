// Runs in the main process (see the top of main.ts): what the New project popup beside it
// (NewProjectDialog.tsx) asks for through window.projects (see preload.ts): the system's
// folder picker, and whether a folder typed in is there.
import fs from 'node:fs';
import path from 'node:path';
import { BrowserWindow, dialog, type OpenDialogOptions } from 'electron';
import { Bridge } from '../../../../../../lib/bridge.main.ts';

// Opens the system's folder picker over the window that asked, in the folder typed so far
// (start) when there is one, and resolves with the folder picked, or null.
Bridge.handle('projects:choose-folder', async (event, start) => {
  const options: OpenDialogOptions = {
    title: "Choose the project's folder",
    properties: ['openDirectory'],
    ...(typeof start === 'string' && path.isAbsolute(start.trim()) && { defaultPath: start.trim() }),
  };
  const window = BrowserWindow.fromWebContents(event.sender);
  const result = window ? await dialog.showOpenDialog(window, options) : await dialog.showOpenDialog(options);
  return result.canceled ? null : (result.filePaths[0] ?? null);
});

// Whether text names a folder that's there: { path }, its full path, or { error }, what
// to say in the popup.
Bridge.handle('projects:check-folder', async (_event, text) => {
  const typed = typeof text === 'string' ? text.trim() : '';
  if (!typed) return { error: 'Give the folder the project is in.' };
  if (!path.isAbsolute(typed)) return { error: 'Give the full path to the folder, starting from its drive.' };
  try {
    if ((await fs.promises.stat(typed)).isDirectory()) return { path: path.resolve(typed) };
    return { error: "That's a file, not a folder." };
  } catch {
    return { error: "There's no folder at that path." };
  }
});
