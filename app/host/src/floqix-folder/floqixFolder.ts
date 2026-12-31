// The .floqix folder in a project's folder, which the user asked for in every project: copies
// of the skills, plugins and MCP servers that you've added, which the app writes there as you
// add each (see FloqixFolders in the app). The host server writes them for a project on its host
// (floqixFolder and copyToFloqixFolder in Requests), and the app runs this same code for a
// project on the local machine, so it has to work on Windows and macOS as well.
//
// It's laid out as Claude Code has a plugin's folder, so claude can load what's in it with
// --plugin-dir: the skills in skills/, a folder each, and the MCP servers in .mcp.json. The
// plugins are in plugins/, a folder each too. Beside them, copies.json says what Floqix last wrote
// as each copy, and when (see CopyRecords), CLAUDE.md says not to change any of it, and
// .gitignore keeps it all out of the project's repository.
//
// The app tells whether a copy is the same as yours by its hash, which the folder gives for each
// copy in it (copies), and which the app works out for yours with the same code (hashesOf).
//
// An SSH host has the app's own server in ~/.floqix, which is a project's too when it works in
// the home folder. So nothing here replaces or deletes anything in it but the copies.
//
// What's asked of one project's folder is done one thing at a time (see FolderLocks), as another
// app that's connected to the host can ask at the same time.
import fs from 'node:fs/promises';
import path from 'node:path';
import type { CustomizationCopies } from '../protocol/interfaces/CustomizationCopies.ts';
import type { FloqixFolderContents } from '../protocol/interfaces/FloqixFolderContents.ts';
import type { FoundCopies } from '../protocol/interfaces/FoundCopies.ts';
import type { FoundCopy } from '../protocol/interfaces/FoundCopy.ts';
import { ProjectFolder } from '../project-folder/projectFolder.ts';
import { Refusal } from '../protocol/refusal.ts';
import { CopyHash } from './copyHash.ts';
import { CopyIds } from './copyIds.ts';
import type { CopyRecord } from './CopyRecord.ts';
import { CopyRecords } from './copyRecords.ts';
import { FolderCopies } from './folderCopies.ts';
import { FolderFiles } from './folderFiles.ts';
import { FolderLocks } from './folderLocks.ts';
import { McpServerCopies } from './mcpServerCopies.ts';
import { Replacement } from './replacement.ts';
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
  private readonly records: CopyRecords;

  // The .floqix folder of the project in the folder project, an absolute path.
  constructor(project: string) {
    this.project = project;
    this.root = path.join(project, FloqixFolder.NAME);
    this.skills = new FolderCopies(path.join(this.root, 'skills'), CopyIds.ofSkill);
    this.plugins = new FolderCopies(path.join(this.root, 'plugins'), CopyIds.ofPlugin);
    this.mcpServers = new McpServerCopies(this.root);
    this.records = new CopyRecords(this.root);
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

  // What prepare does.
  private async makeAndList(): Promise<FloqixFolderContents> {
    await this.make();
    const [skills, plugins, mcpServers] = await Promise.all([this.skills.names(), this.plugins.names(), this.mcpServers.names()]);
    return { skills, plugins, mcpServers };
  }

  // What copies does.
  private async find(ids: string[]): Promise<FoundCopies> {
    if (!(await this.hasProject())) return { unavailable: 'no-folder' };
    await this.checkNoLinks();
    const records = await this.records.read();
    const found = await Promise.all([this.skills.found(ids), this.plugins.found(ids), this.mcpServers.found(ids)]);
    return { copies: found.flat().map((copy) => FloqixFolder.withRecord(copy, records.get(copy.id))) };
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

  // A copy found in the folder, with what its record says of it, where it has one.
  private static withRecord(copy: FoundCopy, record?: CopyRecord): FoundCopy {
    return record ? { ...copy, writtenAt: record.writtenAt, edited: copy.hash !== record.hash } : copy;
  }

  // Makes the folder, unless it's there already, and puts back what its .gitignore and its
  // CLAUDE.md say, should anything have changed them. Refuses a project whose own folder isn't
  // there.
  private async make() {
    if (!(await this.hasProject())) throw new Refusal(`There's no folder at ${this.project}.`);
    await this.checkNoLinks();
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

  // Refuses a folder that is a link, or has one where its copies go, as a repository from
  // elsewhere can have one, which would have the app write anywhere on the machine. It says which
  // from the project's folder, as the app says it beside the project's name.
  private async checkNoLinks() {
    for (const folder of [this.root, this.skills.folder, this.plugins.folder]) {
      const found = await fs.lstat(folder).catch(() => undefined);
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
