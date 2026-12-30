// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the settings that a session's claude has on top of Claude Code's own, for what the app
// adds to it (see SessionAdditions). They give it the folders of the skills installed in the
// session to read (see SessionSkills), and turn off what's off in the session's project (see
// SessionCustomizations). On a host, it's only the latter, as claude there has no skills installed
// in its session, which are on the local machine.
//
// claude takes them all in one --settings as it starts. While it runs, it's given them again as the
// skills installed in its session change. What it's given then goes on top of what it started with,
// key by key, but for the folders to read, which are those it started with and those it was last
// given.
import type { SessionAdditions } from './SessionAdditions.main.ts';
import { SessionSkills } from './session-skills/sessionSkills.main.ts';

export class SessionSettings {
  // claude's arguments that start it with them, on a host (onHost) or on the local machine, or none
  // when there's nothing to set.
  static args(additions: SessionAdditions, onHost: boolean) {
    const settings = onHost ? { ...additions.customizations?.settings() } : SessionSettings.atStart(additions);
    return Object.keys(settings).length > 0 ? ['--settings', JSON.stringify(settings)] : [];
  }

  // The settings for a claude that runs on the local machine, with the skills that are installed in
  // its session now. They always have the folders to read, as an empty list takes those away that
  // it was given before.
  static whileRunning({ skillsFolder, customizations }: SessionAdditions): object {
    const folders = SessionSkills.linked(skillsFolder);
    return { ...SessionSkills.settings(folders), ...customizations?.settings(SessionSkills.installed(skillsFolder)) };
  }

  // Those a claude on the local machine starts with.
  private static atStart({ skillsFolder, customizations }: SessionAdditions): object {
    const folders = SessionSkills.linked(skillsFolder);
    return { ...(folders.length > 0 && SessionSkills.settings(folders)), ...customizations?.settings(SessionSkills.installed(skillsFolder)) };
  }
}
