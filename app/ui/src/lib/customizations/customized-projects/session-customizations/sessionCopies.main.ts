// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the claude of a session in a project is to load of what you've added to Claude from
// copies on its host (see HostCopies), with the config of your MCP servers, which have no copy.
//
// Each time a claude starts, Floqix sends the host what it lacks, so claude has yours as they are then,
// and waits for that, for LOAD_MS at most. What it then starts without, as when Claude Code is slow to
// list your plugins, it doesn't take while it runs, nor a change that you make to a skill. So with the
// chat's next message, another starts (see isSameAs, and TabClaudeManager.ask).
import timers from 'node:timers/promises';
import { CopyHash } from '../../../../../../host/src/copy-hash/copyHash.ts';
import type { CustomizationsToLoad } from '../../../../../../host/src/protocol/interfaces/CustomizationsToLoad.ts';
import type { McpServerCopy } from '../../../../../../host/src/protocol/interfaces/McpServerCopy.ts';
import { CustomizationIds } from '../../../customizationIds.ts';
import type { AddedCustomizations } from '../added-customizations/addedCustomizations.main.ts';
import type { AddedCustomizationsSnapshot } from '../added-customizations/interfaces/AddedCustomizationsSnapshot.main.ts';
import type { CopiableFolder } from '../added-customizations/interfaces/CopiableFolder.main.ts';
import type { HostCopies } from '../host-copies/hostCopies.main.ts';
import type { CustomizationVersions } from './interfaces/CustomizationVersions.main.ts';

export class SessionCopies {
  // How long claude waits for its copies at most, on a clock that within reaches through its module, so
  // that a test can mock it.
  private static readonly LOAD_MS = 10_000;

  private readonly project: string;
  private readonly added: AddedCustomizations;
  private readonly hostCopies: () => HostCopies;
  // What claude was given to load, once it has been.
  private given?: CustomizationVersions;

  // Those of a claude that works in the project in the folder project, of what you've added (added), on
  // the host whose copies hostCopies gives, which is only asked for once something needs them, as on the
  // local machine little does.
  constructor(project: string, added: AddedCustomizations, hostCopies: () => HostCopies) {
    this.project = project;
    this.added = added;
    this.hostCopies = hostCopies;
  }

  // What claude is to load of what you've added, by whether isOn says that what has an ID is on in the
  // project, once the host has the copies of it, or once claude has waited for them for LOAD_MS. It then
  // leaves out those that aren't there yet. It never rejects, as claude would then never start.
  async load(isOn: (id: string) => boolean) {
    await this.within(async () => {
      const read = await this.added.read();
      await this.bring(read, isOn);
      // Claude Code hasn't listed your plugins yet just after the app has started. Once it has, you may
      // still have updated one there since, which claude doesn't wait for: the chat's next message finds it.
      if (read.hasPlugins) void this.added.askForPlugins();
      else await this.bring(await this.added.readWithPlugins(), isOn);
    });
    return this.toLoad(isOn);
  }

  // The same for the skills in folders alone, each of which is in your list.
  async loadSkills(folders: string[]): Promise<CustomizationsToLoad> {
    if (folders.length === 0) return { folder: this.project, skills: [], plugins: [], mcpServers: [] };
    const ids = folders.map(CustomizationIds.ofSkill);
    const isOne = (id: string) => ids.includes(id);
    await this.within(async () => this.bring(await this.added.read(), isOne));
    return this.toLoad(isOne);
  }

  // The version of each of what claude was given to load, or undefined while it waits for them.
  versions() {
    return this.given;
  }

  // Whether a claude that was given versions has the same as one that starts now would, by what isOn
  // says is on. It counts as the same while it waits for them, with nothing given yet, and while Floqix
  // can't tell, as just after the app has started, or a claude left at work on a host would be replaced
  // for nothing. So does what you've changed but the host couldn't be given, or not yet.
  isSameAs(isOn: (id: string) => boolean, versions?: CustomizationVersions) {
    const read = this.added.last();
    const hostCopies = this.hostCopies();
    if (!versions || !read || hostCopies.areKept() === undefined) return true;
    const { folders, mcpServers } = this.wanted(isOn);
    const now = SessionCopies.versionsOf(folders, mcpServers);
    const heldUp = [...Object.keys(read.problems), ...folders.filter((folder) => hostCopies.isHeldUp(folder)).map(({ id }) => id)];
    const isComparable = (id: string) => !heldUp.includes(id) && (read.hasPlugins || !CustomizationIds.isOfPlugin(id));
    return [...Object.keys(now), ...Object.keys(versions)].filter(isComparable).every((id) => now[id] === versions[id]);
  }

  // Does run, and resolves once that's done, or has failed, which is logged, or once LOAD_MS has passed.
  private async within(run: () => Promise<void>) {
    const done = run().catch((error: unknown) => {
      console.error(`Couldn't read what you've added to Claude, for ${this.project}: ${error instanceof Error ? error.message : String(error)}`);
    });
    await Promise.race([done, timers.setTimeout(SessionCopies.LOAD_MS, undefined, { ref: false })]);
  }

  // Has the host have a copy of each skill and plugin in read that's on.
  private bring({ folders }: AddedCustomizationsSnapshot, isOn: (id: string) => boolean) {
    return this.hostCopies().bring(folders.filter(({ id }) => isOn(id)));
  }

  // What claude is to load, by what Floqix knows now.
  private toLoad(isOn: (id: string) => boolean): CustomizationsToLoad {
    const { folders, mcpServers } = this.wanted(isOn);
    const there = folders.filter((folder) => this.hostCopies().has(folder));
    this.given = SessionCopies.versionsOf(there, mcpServers);
    const versions = (isOfKind: (id: string) => boolean) => there.filter(({ id }) => isOfKind(id)).map(({ name, hash }) => ({ name, hash }));
    return { folder: this.project, skills: versions((id) => !CustomizationIds.isOfPlugin(id)), plugins: versions(CustomizationIds.isOfPlugin), mcpServers };
  }

  // What's on of what you've added, as it was last read, whether or not the host has it. Nothing is where
  // the host keeps no copies, as its host server then has no way to give claude any of it.
  private wanted(isOn: (id: string) => boolean) {
    const read = this.added.last();
    if (!read || !this.hostCopies().areKept()) return { folders: [], mcpServers: [] };
    return { folders: read.folders.filter(({ id }) => isOn(id)), mcpServers: read.mcpServers.filter(({ name }) => isOn(CustomizationIds.ofMcpServer(name))) };
  }

  // The version of each of folders and mcpServers.
  private static versionsOf(folders: CopiableFolder[], mcpServers: McpServerCopy[]): CustomizationVersions {
    const ofServers = mcpServers.map(({ name, config }) => [CustomizationIds.ofMcpServer(name), CopyHash.ofConfig(config)]);
    return Object.fromEntries([...folders.map(({ id, hash }) => [id, hash]), ...ofServers]);
  }
}
