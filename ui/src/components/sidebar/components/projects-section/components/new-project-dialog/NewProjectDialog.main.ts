// Runs in the main process (see the top of main.ts): what the New project dialog beside it
// (NewProjectDialog.tsx) asks for through window.projects (see preload.ts): the system's
// folder picker, and whether a folder typed in is there.
import fs from 'node:fs';
import path from 'node:path';
import { Bridge } from '../../../../../../lib/bridge/bridge.main.ts';
import { FolderPicker } from '../../../../../../lib/folderPicker.main.ts';

// Opens the system's folder picker over the window that asked, in the folder typed so far
// (start) when there is one, and resolves with the folder picked, or null.
Bridge.handle('projects:choose-folder', (event, start) => {
  const typed = typeof start === 'string' ? start.trim() : '';
  return FolderPicker.pick(event.sender, "Choose the project's folder", path.isAbsolute(typed) ? typed : undefined);
});

// Whether text names a folder that's there: { path }, its absolute path, or { error }, what
// to say in the dialog.
Bridge.handle('projects:check-folder', async (_event, text) => {
  const typed = typeof text === 'string' ? text.trim() : '';
  if (!typed) return { error: 'Give the folder the project is in.' };
  if (!path.isAbsolute(typed)) return { error: 'Give the absolute path to the folder, starting from its drive.' };
  try {
    if ((await fs.promises.stat(typed)).isDirectory()) return { path: path.resolve(typed) };
    return { error: "That's a file, not a folder." };
  } catch {
    return { error: "There's no folder at that path." };
  }
});
