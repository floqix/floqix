// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the settings that a session's claude has on top of Claude Code's own, for what the app
// adds to it (see SessionAdditions). They give it the folders of the skills that it loads through
// links to read, those installed in the session (see SessionSkillsFolder) and those on in its
// project, and turn off what's off there (see SessionCustomizations). On a host, it's only the latter,
// as claude there can't reach your skills, which are on the local machine.
//
// claude takes them as it starts, in one --settings with whatever else the app sets for it (see
// SettingsFlag). While it runs, it's given them again as the skills installed in its session change.
// What it's given then goes on top of what it started with, key by key, but for the folders to read,
// which are those it started with and those it was last given.
import type { SessionAdditions } from './interfaces/SessionAdditions.main.ts';

export class SessionSettings {
  // Those that claude starts with, on a host (onHost) or on the local machine, with nothing in them
  // when there's nothing to set.
  static atStart({ skillsFolder, customizations }: SessionAdditions, onHost: boolean): object {
    if (onHost) return { ...customizations?.settings() };
    const folders = SessionSettings.linkedFolders({ skillsFolder, customizations });
    return { ...(folders.length > 0 && SessionSettings.toRead(folders)), ...customizations?.settings(skillsFolder.installed()) };
  }

  // The settings for a claude that runs on the local machine, with the skills that are installed in
  // its session now. They always have the folders to read, as an empty list takes those away that
  // it was given before.
  static whileRunning({ skillsFolder, customizations }: SessionAdditions): object {
    return { ...SessionSettings.toRead(SessionSettings.linkedFolders({ skillsFolder, customizations })), ...customizations?.settings(skillsFolder.installed()) };
  }

  // The folders of the skills that claude loads through links, each once, as a skill that's on in the
  // project can be installed in the session too.
  private static linkedFolders({ skillsFolder, customizations }: SessionAdditions) {
    return [...new Set([...skillsFolder.linked(), ...(customizations?.foldersToRead() ?? [])])];
  }

  // The settings that give claude folders to read.
  private static toRead(folders: string[]) {
    return { permissions: { additionalDirectories: folders } };
  }
}
