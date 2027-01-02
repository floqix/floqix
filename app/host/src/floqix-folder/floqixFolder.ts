// The .floqix folder in a project's folder, which the user asked for in every project: copies
// of the skills, plugins and MCP servers that are on in the project, which the app writes there
// (see FloqixFolders in the app). The host server writes them for a project on its host
// (floqixFolder and copyToFloqixFolder in Requests), and the app runs this same code for a
// project on the local machine, so it has to work on Windows and macOS as well.
//
// The skills are in skills/, a folder each, the plugins in plugins/, a folder each too, and the MCP
// servers in .mcp.json. Beside them, copies.json says what Floqix last wrote as each copy, when, and
// which apps have it there (see CopyRecords): what else the folder has is no copy of the app's, and
// counts for nothing here.
// CLAUDE.md says not to change any of it, and .gitignore keeps it all out of the project's repository.
// A claude that starts in the project loads the copies that the app names (see argsToLoad), the skills
// through links to them (see SkillLinks).
//
// The app tells whether a copy is the same as yours by its hash, which the folder gives for each
// copy in it (copies), and which the app works out for yours with the same code (hashesOf).
//
// An SSH host has the app's own server in ~/.floqix, which is a project's too when it works in
// the home folder. So nothing here replaces or deletes anything in it but the copies and the links
// to them.
//
// What's asked of one project's folder is done one thing at a time (see FolderLocks), as another
// app that's connected to the host can ask at the same time. Only argsToLoad doesn't wait its turn,
// as claude starts at once, so it can come in the middle of a write. The record of the copies is there
// to read all the same (see Replacement). A copy that's just being replaced may not be, and claude
// starts without it.
import { lstatSync } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { CopyHash } from '../copy-hash/copyHash.ts';
import { FolderFiles } from '../folder-files/folderFiles.ts';
import { FolderLocks } from '../folder-locks/folderLocks.ts';
import { Git } from '../git/git.ts';
import { GitError } from '../git/gitError.ts';
import { OwnCustomizations } from '../own-customizations/ownCustomizations.ts';
import { ProjectFolder } from '../project-folder/projectFolder.ts';
import type { CustomizationCopies } from '../protocol/interfaces/CustomizationCopies.ts';
import type { FloqixFolderContents } from '../protocol/interfaces/FloqixFolderContents.ts';
import type { FoundCopies } from '../protocol/interfaces/FoundCopies.ts';
import type { FoundCopy } from '../protocol/interfaces/FoundCopy.ts';
import type { HashedCopy } from '../protocol/interfaces/HashedCopy.ts';
import { Refusal } from '../refusal/refusal.ts';
import { Replacement } from '../replacement/replacement.ts';
import { CopyIds } from './copyIds.ts';
import type { CopyRecord } from './CopyRecord.ts';
import { CopyRecords } from './copyRecords.ts';
import { FolderCopies } from './folderCopies.ts';
import { McpServerCopies } from './mcpServerCopies.ts';
import { SkillLinks } from './skill-links/skillLinks.ts';
import { WriteProblem } from './writeProblem.ts';

export class FloqixFolder {
  static readonly NAME = '.floqix';

  // What its CLAUDE.md says, which Claude Code reads as Claude opens a file in the folder.
  private static readonly NOTE = `# DO NOT modify this directory

Floqix updates it automatically, and any changes made here will be overwritten.

It holds copies of your skills, plugins and MCP servers.
`;

  // What its .gitignore says, which has git ignore everything in the folder, the file itself
  // too.
  private static readonly IGNORE = `# Floqix keeps this folder out of Git, as an MCP server's settings can hold a token.
*
`;

  private readonly project: string;
  private readonly root: string;
  private readonly skills: FolderCopies;
  private readonly plugins: FolderCopies;
  private readonly mcpServers: McpServerCopies;
  private readonly links: SkillLinks;
  private readonly records: CopyRecords;

  // The .floqix folder of the project in the folder project, an absolute path, for the app whose ID
  // is app, or for one from before it gave its ID (see CopyRecords).
  constructor(project: string, app?: string) {
    this.project = project;
    this.root = path.join(project, FloqixFolder.NAME);
    this.skills = new FolderCopies(path.join(this.root, 'skills'), CopyIds.ofSkill);
    this.plugins = new FolderCopies(path.join(this.root, 'plugins'), CopyIds.ofPlugin);
    this.mcpServers = new McpServerCopies(this.root);
    this.links = new SkillLinks(this.root, app);
    this.records = new CopyRecords(this.root, app);
  }

  // The files of the skill or the plugin in folder, for a copy of it. Rejects when they can't all
  // be copied, with why.
  static filesIn(folder: string) {
    return FolderFiles.read(folder);
  }

  // The hash of each of copies (see CopyHash), by its ID, which is what copies() says of it once
  // it's written.
  static hashesOf({ skills, plugins, mcpServers }: CustomizationCopies) {
    const hashes = new Map<string, string>();
    for (const { name, files } of skills) hashes.set(CopyIds.ofSkill(name), CopyHash.ofFiles(files));
    for (const { name, files } of plugins) hashes.set(CopyIds.ofPlugin(name), CopyHash.ofFiles(files));
    for (const { name, config } of mcpServers) hashes.set(CopyIds.ofMcpServer(name), CopyHash.ofConfig(config));
    return hashes;
  }

  // Makes the folder, unless it's there already, and gives what it has copies of.
  prepare() {
    return FolderLocks.withLock(this.project, () => this.makeAndList());
  }

  // Each copy in the folder whose ID is in ids, as it is now, none while there's no folder, as this
  // only reads; or that the project's own folder isn't there. The app asks for those that it shows,
  // as reading every plugin's files, in every project, can take seconds.
  copies(ids: string[]) {
    return FolderLocks.withLock(this.project, () => this.find(ids));
  }

  // Writes copies in the folder, which is made first, each in place of the one there by its
  // name, and records that it has.
  write(copies: CustomizationCopies) {
    return FolderLocks.withLock(this.project, () => this.makeAndWrite(copies));
  }

  // Deletes the copies whose IDs are in ids, with their records, as they've been turned off in the
  // project, and makes nothing where there are none. One that another app has there too stays, and is
  // that one's alone from then on. It leaves the plugins that pluginsInUse names once it's this one's
  // turn, as a claude that has loaded one still runs what's in it, such as its hooks. Where one can't
  // be deleted, as while another program has it open, the others go all the same, and then it rejects
  // with why.
  remove(ids: string[], pluginsInUse: () => string[] = () => []) {
    return FolderLocks.withLock(this.project, () => this.removeUnused(ids, pluginsInUse));
  }

  // The arguments that have a claude that runs in the environment env, for the project that the app
  // knows by the ID projectId, load the copies called what contents says, leaving out those that aren't
  // there, or that Floqix has no record of writing for the app, and those of what it has there by that
  // name already (see OwnCustomizations). It would list the copy of a skill as a second one, and take the
  // copy of an MCP server in place of what it has, though that may be the one set up for this machine.
  // claude reads the MCP servers' config from a file, which this writes at mcpConfig, for that claude
  // alone, as the folder's own can have more of them.
  //
  // claude finds the skills through their links, and is given the folder of the copies too. It goes by
  // where a link leads, so a claude that works outside the project's folder, as in a fork's worktree,
  // would otherwise ask you before it reads a file that comes with a skill.
  //
  // It doesn't check that the folder is Floqix's own, as that takes Git a moment and claude starts at
  // once. So whoever names copies has to have found that out, with prepare, and to name none
  // otherwise, which leaves the folder as it is.
  argsToLoad(projectId: number, contents: FloqixFolderContents, mcpConfig: string, env: NodeJS.ProcessEnv) {
    if (contents.skills.length === 0 && contents.plugins.length === 0 && contents.mcpServers.length === 0) return [];
    const links = this.links.of(projectId);
    this.checkNoLinks(links.folders);
    const { skills, plugins, mcpServers } = FloqixFolder.recorded(contents, this.records.readNow());
    const own = new OwnCustomizations(this.project, env);
    const skillFolders = this.skills.foldersOf(skills.filter((name) => !own.hasSkill(name)));
    links.set(skillFolders);
    const ownServers = own.mcpServers();
    const servers = mcpServers.filter((name) => !ownServers.includes(name));
    return [
      ...(skillFolders.length > 0 ? ['--add-dir', links.folder, '--add-dir', this.skills.folder] : []),
      ...this.plugins.foldersOf(plugins).flatMap((folder) => ['--plugin-dir', folder]),
      ...(this.mcpServers.writeConfig(servers, mcpConfig) ? ['--mcp-config', mcpConfig] : []),
    ];
  }

  // What prepare does.
  private async makeAndList() {
    await this.make();
    const [skills, plugins, mcpServers] = await Promise.all([this.skills.names(), this.plugins.names(), this.mcpServers.names()]);
    return FloqixFolder.recorded({ skills, plugins, mcpServers }, await this.records.read());
  }

  // What copies does.
  private async find(ids: string[]): Promise<FoundCopies> {
    if (!(await this.hasProject())) return { unavailable: 'no-folder' };
    await this.checkOwn();
    const records = await this.records.read();
    const found = await Promise.all([this.skills.found(ids), this.plugins.found(ids), this.mcpServers.found(ids)]);
    return { copies: found.flat().flatMap((copy) => FloqixFolder.withRecord(copy, records.get(copy.id))) };
  }

  // What write does.
  private async makeAndWrite(copies: CustomizationCopies) {
    await this.make();
    try {
      for (const skill of copies.skills) await this.skills.write(skill);
      for (const plugin of copies.plugins) await this.plugins.write(plugin);
      if (copies.mcpServers.length > 0) await this.mcpServers.write(copies.mcpServers);
      await this.records.add(FloqixFolder.hashesOf(copies));
    } catch (error) {
      throw WriteProblem.of(error);
    }
  }

  // What remove does.
  private async removeUnused(ids: string[], pluginsInUse: () => string[]) {
    await this.checkOwn();
    const inUse = pluginsInUse().map(CopyIds.ofPlugin);
    const problems: unknown[] = [];
    for (const id of ids.filter((each) => !inUse.includes(each))) {
      await this.removeCopy(id).catch((error: unknown) => problems.push(error));
    }
    if (problems.length > 0) throw WriteProblem.of(problems[0]);
  }

  // Takes the copy with the ID id from the app: deletes it, unless another app has it there too, and
  // then records that the app no longer has it, as the record stays for as long as the copy does.
  private async removeCopy(id: string) {
    if (!(await this.records.isAnothers(id))) await this.deleteCopy(id);
    await this.records.remove(id);
  }

  // Deletes the copy with the ID id, if there is one, with the links to it.
  private async deleteCopy(id: string) {
    await this.mcpServers.remove(id);
    this.links.remove(id);
    await this.skills.remove(id);
    await this.plugins.remove(id);
  }

  // Those of contents that have a record in records.
  private static recorded({ skills, plugins, mcpServers }: FloqixFolderContents, records: Map<string, CopyRecord>): FloqixFolderContents {
    return {
      skills: skills.filter((name) => records.has(CopyIds.ofSkill(name))),
      plugins: plugins.filter((name) => records.has(CopyIds.ofPlugin(name))),
      mcpServers: mcpServers.filter((name) => records.has(CopyIds.ofMcpServer(name))),
    };
  }

  // The copy, with what its record says of it, or none for one without a record.
  private static withRecord(copy: HashedCopy, record?: CopyRecord): FoundCopy[] {
    return record ? [{ ...copy, writtenAt: record.writtenAt, edited: copy.hash !== record.hash }] : [];
  }

  // Makes the folder, unless it's there already, and puts back what its .gitignore and its CLAUDE.md
  // say, should anything have changed them. Refuses a project whose own folder isn't there.
  private async make() {
    if (!(await this.hasProject())) throw new Refusal(`There's no folder at ${this.project}.`);
    await this.checkOwn();
    try {
      await fs.mkdir(this.root, { recursive: true });
      await this.keepFile('.gitignore', FloqixFolder.IGNORE);
      await this.keepFile('CLAUDE.md', FloqixFolder.NOTE);
    } catch (error) {
      throw WriteProblem.of(error);
    }
  }

  // Whether the project's own folder is there.
  private async hasProject() {
    return (await ProjectFolder.find(this.project)) === 'folder';
  }

  // Refuses a folder that isn't Floqix's own: one that's a link, or that came with the project's
  // repository, or that may have, where git can't tell. Claude would load the copies in that as
  // yours, and so run an MCP server that someone else put there under the name of one of yours,
  // without asking you.
  private async checkOwn() {
    this.checkNoLinks();
    if (await this.isInRepository()) {
      throw new Refusal(`The project's repository has a ${FloqixFolder.NAME} folder of its own, so Floqix doesn't use it. Remove the folder from Git first.`);
    }
  }

  // Whether the project's repository has files in the folder. Refuses where git can't tell.
  private async isInRepository() {
    try {
      return await Git.tracks(this.project, FloqixFolder.NAME);
    } catch (error) {
      if (!(error instanceof GitError)) throw error;
      throw new Refusal(`Floqix can't tell whether the project's repository has a ${FloqixFolder.NAME} folder of its own, as Git fails there. It says: ${error.message}`);
    }
  }

  // Refuses a folder that is a link, or has one where its copies or the links to them go, or in place
  // of one of more, the folders in it that are about to be written in. A project from elsewhere can have
  // one, which would have the app write anywhere on the machine. It says which from the project's
  // folder, as the app says it beside the project's name.
  private checkNoLinks(more: string[] = []) {
    for (const folder of [this.root, this.skills.folder, this.plugins.folder, this.links.folder, ...more]) {
      const found = lstatSync(folder, { throwIfNoEntry: false });
      if (found?.isSymbolicLink()) throw new Refusal(`${path.relative(this.project, folder).replaceAll('\\', '/')} is a link, so Floqix writes nothing there.`);
    }
  }

  // Writes text to the file called name in the folder, unless that's what it says.
  private async keepFile(name: string, text: string) {
    const file = path.join(this.root, name);
    const said = await fs.readFile(file, 'utf8').catch(() => undefined);
    if (said !== text) await Replacement.at(file, (to) => fs.writeFile(to, text));
  }
}
