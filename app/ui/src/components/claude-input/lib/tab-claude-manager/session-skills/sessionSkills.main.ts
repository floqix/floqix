// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the skills installed in each session, as a folder for each in the app's data folder,
// which its claude loads them from (see SessionSkillsFolder). TabClaudeManager has the app's.
import path from 'node:path';
import { SessionSkillsFolder } from './session-skills-folder/sessionSkillsFolder.main.ts';

export class SessionSkills {
  // The folder that holds each session's.
  private readonly root: string;
  // Each session's folder, by its tab's ID, from the first time it's asked for.
  private readonly folders = new Map<number, SessionSkillsFolder>();

  constructor(root: string) {
    this.root = root;
  }

  // The folder of the session of the tab with the ID tabId.
  of(tabId: number) {
    const folder = this.folders.get(tabId) ?? this.folderNamed(String(tabId));
    this.folders.set(tabId, folder);
    return folder;
  }

  // One with no skills linked into it, as a new session has none installed, for a task's page to
  // read its skills with (see TabClaudeManager.customizationsForTask).
  ofTask() {
    return this.folderNamed('task');
  }

  // Deletes the folder of the session of the tab with the ID tabId, as the tab has been deleted,
  // though not the skills linked into it.
  forget(tabId: number) {
    this.of(tabId).delete();
    this.folders.delete(tabId);
  }

  private folderNamed(name: string) {
    return new SessionSkillsFolder(path.join(this.root, name));
  }
}
