// The .floqix folder in a project's folder, which the user asked for in every project: copies
// of the skills, plugins and MCP servers that you've added, which the app writes there as you
// add each (see FloqixFolders in the app). The host server writes them for a project on its host
// (floqixFolder and copyToFloqixFolder in Requests), and the app runs this same code for a
// project on the local machine, so it has to work on Windows and macOS as well.
//
// It's laid out as Claude Code has a plugin's folder, so claude can load what's in it with
// --plugin-dir: the skills in skills/, a folder each, and the MCP servers in .mcp.json. The
// plugins are in plugins/, a folder each too. Beside them, CLAUDE.md says not to change any of
// it, and .gitignore keeps it all out of the project's repository.
//
// An SSH host has the app's own server in ~/.floqix, which is a project's too when it works in
// the home folder. So nothing here replaces or deletes anything in it but the copies.
import fs from 'node:fs/promises';
import path from 'node:path';
import type { CustomizationCopies } from '../interfaces/CustomizationCopies.ts';
import type { FloqixFolderContents } from '../interfaces/FloqixFolderContents.ts';
import { ProjectFolder } from '../projectFolder.ts';
import { Refusal } from '../refusal.ts';
import { FolderCopies } from './folderCopies.ts';
import { McpServerCopies } from './mcpServerCopies.ts';
import { Replacement } from './replacement.ts';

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

  // The .floqix folder of the project in the folder project, an absolute path.
  constructor(project: string) {
    this.project = project;
    this.root = path.join(project, FloqixFolder.NAME);
    this.skills = new FolderCopies(path.join(this.root, 'skills'));
    this.plugins = new FolderCopies(path.join(this.root, 'plugins'));
    this.mcpServers = new McpServerCopies(this.root);
  }

  // Makes the folder, unless it's there already, and gives what it has copies of.
  async prepare(): Promise<FloqixFolderContents> {
    await this.make();
    const [skills, plugins, mcpServers] = await Promise.all([this.skills.names(), this.plugins.names(), this.mcpServers.names()]);
    return { skills, plugins, mcpServers };
  }

  // Writes copies in the folder, which is made first, each in place of the one there by its
  // name.
  async write({ skills, plugins, mcpServers }: CustomizationCopies) {
    await this.make();
    for (const skill of skills) await this.skills.write(skill);
    for (const plugin of plugins) await this.plugins.write(plugin);
    if (mcpServers.length > 0) await this.mcpServers.write(mcpServers);
  }

  // Makes the folder, unless it's there already, and puts back what its .gitignore and its
  // CLAUDE.md say, should anything have changed them. Refuses to for a project whose own folder
  // isn't there.
  private async make() {
    if ((await ProjectFolder.find(this.project)) !== 'folder') throw new Refusal(`There's no folder at ${this.project}.`);
    await this.checkNoLinks();
    await fs.mkdir(this.root, { recursive: true });
    await this.keepFile('.gitignore', FloqixFolder.IGNORE);
    await this.keepFile('CLAUDE.md', FloqixFolder.NOTE);
  }

  // Refuses a folder that is a link, or has one where its copies go, as a repository from
  // elsewhere can have one, which would have the app write anywhere on the machine.
  private async checkNoLinks() {
    for (const folder of [this.root, this.skills.folder, this.plugins.folder]) {
      const found = await fs.lstat(folder).catch(() => undefined);
      if (found?.isSymbolicLink()) throw new Refusal(`${folder} is a link, so Floqix writes nothing there.`);
    }
  }

  // Writes text to the file called name in the folder, unless that's what it says.
  private async keepFile(name: string, text: string) {
    const file = path.join(this.root, name);
    const said = await fs.readFile(file, 'utf8').catch(() => undefined);
    if (said !== text) await Replacement.at(file, (to) => fs.writeFile(to, text));
  }
}
