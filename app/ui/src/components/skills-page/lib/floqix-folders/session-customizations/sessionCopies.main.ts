// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the copies in a project's .floqix folder that the claude of a session there loads:
// those of what's on in the project (see ProjectSwitches), but for a plugin that you've disabled in
// Claude Code. On the local machine, they're only the skills', as Claude Code has your plugins and
// MCP servers there itself.
//
// claude starts once they're there, which they nearly always are already, or else after LOAD_MS (see
// load). What it then starts without, as when Claude Code is slow to list your plugins, it doesn't
// take while it runs, nor a copy that's written once it has started, as when you resync one. So with
// the chat's next message, another starts (see isSameAs, and TabClaudeManager.ask).
import { setTimeout as sleep } from 'node:timers/promises';
import type { CopiesToLoad } from '../../../../../../../host/src/interfaces/CopiesToLoad.ts';
import { CustomizationIds } from '../../customizationIds.ts';
import type { AddedCustomizations } from '../addedCustomizations.main.ts';
import type { KeptProject } from '../KeptProject.main.ts';
import type { LoadedCopies } from './interfaces/LoadedCopies.main.ts';

export class SessionCopies {
  // How long claude waits for its copies at most.
  private static readonly LOAD_MS = 10_000;

  private readonly project: KeptProject;
  private readonly added: AddedCustomizations;
  // Those that claude was given to load, once it has been.
  private given?: LoadedCopies;

  // In project, of what you've added (added).
  constructor(project: KeptProject, added: AddedCustomizations) {
    this.project = project;
    this.added = added;
  }

  // Which copies claude is to load, once they're in the folder, or once it has waited for them for
  // LOAD_MS. claude then leaves out those that aren't there yet. It never rejects.
  async load() {
    await Promise.race([this.filled(), sleep(SessionCopies.LOAD_MS, undefined, { ref: false })]);
    const toLoad = this.toLoad();
    this.given = { ids: CustomizationIds.of(toLoad), at: Date.now() };
    return toLoad;
  }

  // Those that claude was given to load, or undefined while it waits for them.
  loaded() {
    return this.given;
  }

  // Whether a claude that was given loaded has the same as one that starts now would: the same
  // copies, none of them written since, as far as the app has seen since it started. It counts as the
  // same while it waits for them, with nothing given yet, and while Floqix can't tell, as just after
  // the app has started, or a claude left at work on a host would be replaced for nothing.
  isSameAs(loaded?: LoadedCopies) {
    if (!loaded || !this.isKnown()) return true;
    const ids = CustomizationIds.of(this.toLoad());
    return ids.length === loaded.ids.length && ids.every((id) => loaded.ids.includes(id)) && !this.project.folder.hasWritten(ids, loaded.at);
  }

  // Resolves once the folder has the copies of all that's on. On a host, that takes your plugins,
  // which Claude Code hasn't listed yet just after the app has started.
  private async filled() {
    const { folder } = this.project;
    await folder.fill(await (folder.isLocal() ? this.added.read() : this.added.readWithPlugins()));
  }

  // Whether Floqix knows what claude is to load, so that toLoad gives all of it.
  private isKnown() {
    return this.added.isComplete() && this.project.folder.isOwn() !== undefined;
  }

  // Which copies claude is to load, by what Floqix knows now. It names none until the folder has been
  // found to be Floqix's own, as claude would load what someone else put in it as yours (see
  // FloqixFolder.argsToLoad).
  private toLoad(): CopiesToLoad {
    const { id: projectId, folder, switches } = this.project;
    const toLoad = this.added.last().filter((customization) => folder.isOwn() && customization.isEnabled() && switches.isOn(customization.id));
    const { skills, plugins, mcpServers } = CustomizationIds.named(toLoad.map(({ id }) => id));
    const named = folder.isLocal() ? { skills, plugins: [], mcpServers: [] } : { skills, plugins, mcpServers };
    return { folder: folder.project, app: folder.app, projectId, ...named };
  }
}
