// Runs in the main process (see the top of main.ts): what the task editor beside it
// (TaskEditor.tsx) asks for that the page can't do itself, through window.files and
// window.skills (see preload.ts): keeping the images you add to a task, and reading them
// back to show them, which the chat that starts on the task does too (see ImagePreview in
// src/lib/), and what Claude would have in a session on the task.
import path from 'node:path';
import { app } from 'electron';
import { Bridge } from '../../lib/bridge/bridge.main.ts';
import { HostClients } from '../../lib/host-clients/hostClients.main.ts';
import { SessionStore } from '../../services/session-store/sessionStore.main.ts';
import { TabClaudeManager } from '../claude-input/lib/tab-claude-manager/tabClaudeManager.main.ts';
import { TaskImageFiles } from './lib/taskImageFiles.main.ts';

// The app's data folder is set before the page asks for anything (see main.ts).
const images = () => new TaskImageFiles(path.join(app.getPath('userData'), 'task-images'));

// Saves an image from its bytes, and resolves with { path, name }, where it was saved and
// its file's name there, or { error }.
Bridge.handle('files:save-task-image', async (_event, bytes) => {
  try {
    const saved = await images().save(bytes);
    return { path: saved, name: path.basename(saved) };
  } catch (error) {
    // What save rejects with is always an Error.
    return { error: (error as Error).message };
  }
});

// The bytes of a task's image, by its path, or none (see TaskImageBytes).
Bridge.handle('files:read-task-image', async (_event, file) => {
  const bytes = await images().read(file);
  return bytes ? { bytes } : {};
});

// What Claude would have in a session on the task, working at the place the page names (see
// TabClaudeManager.customizationsForTask), or none when it can't be read: while the host there
// isn't connected, or when claude can't say.
Bridge.handle('skills:for-task', async (_event, { projectId, folder, hostId }) => {
  const host = hostId === undefined ? undefined : HostClients.of(hostId);
  if (hostId !== undefined && host?.status() !== 'connected') return {};
  const customizations = await TabClaudeManager.customizationsForTask({ cwd: folder, host }, projectId);
  return customizations ? { customizations } : {};
});

// The images of tasks deleted since are deleted as the page opens, rather than with their
// tasks, as a session that worked on one may still show them.
SessionStore.onLoad((saved) => {
  images()
    .deleteUnused(saved)
    .catch((error: unknown) => console.error("Couldn't delete the images of deleted tasks:", error));
});
