// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the claude of a session in a project in a container or on an SSH host has of what
// you've added to Claude (see SessionCustomizations): what Floqix gives it of yours, skills and plugins
// as copies there, and nothing else, as what's on the local machine isn't there. What you've installed
// on the host itself, Claude has there whatever the project's switches say.
import { CustomizationIds } from '../../../customizationIds.ts';
import type { KeptCustomizations } from './interfaces/KeptCustomizations.main.ts';
import { SessionCustomizations } from './sessionCustomizations.main.ts';

export class HostSessionCustomizations extends SessionCustomizations {
  toLoad() {
    return this.copies.load(this.isIdOn);
  }

  override kept(): KeptCustomizations {
    const versions = this.copies.versions();
    return { ...super.kept(), ...(versions && { versions }) };
  }

  // Those that claude was given to load.
  protected givenSkills() {
    const versions = this.copies.versions() ?? {};
    return this.skillsOn().filter((folder) => CustomizationIds.ofSkill(folder) in versions);
  }

  protected givesSameAs({ versions }: KeptCustomizations) {
    return this.copies.isSameAs(this.isIdOn, versions);
  }

  // What Claude Code finds there, the app doesn't know.
  protected hasSkill() {
    return false;
  }

  protected hasMcpServer() {
    return false;
  }
}
