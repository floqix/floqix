// What a project has of its own for Claude, which Claude Code finds by itself as it starts in the
// project's folder: its skills and its MCP servers, those of its project scope. They come before the
// user's own of the same name, which Floqix then doesn't have claude load (see OwnCustomizations). The
// app goes by this too, for a session on the local machine (see LocalSessionCustomizations), so it has
// to work on Windows and macOS as well.
//
// A project can be in a folder of its repository, such as packages/web, so Claude Code looks in the
// folders above it too. claude 2.1.357 looks for skills up to the repository's root, or without a
// repository, up to the home folder, whose own are the user's personal ones, and for MCP servers in
// every folder above. A worktree with no skills at its root has those of the repository's main
// checkout, which this leaves out.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { McpConfig } from '../mcp-config/mcpConfig.ts';

export class ProjectScope {
  // The project's folder, then each folder above it.
  private readonly folders: string[];

  // The root of the repository that the project is in, where it's in one.
  private readonly repository?: string;

  // The user's home folder.
  private readonly home: string;

  // That of the project in the folder project, given the user's home folder (home). Claude Code goes
  // by a folder's real path, so this does too.
  constructor(project: string, home = os.homedir()) {
    this.folders = ProjectScope.upFrom(ProjectScope.realPath(project));
    this.repository = this.folders.find((folder) => fs.existsSync(path.join(folder, '.git')));
    this.home = ProjectScope.realPath(home);
  }

  // The folder that Claude Code keeps what the user has set up for the project alone by: the
  // repository's root, or without a repository, the project's folder.
  root() {
    return this.repository ?? this.folders[0];
  }

  // Whether the project has a skill whose folder is called name.
  hasSkill(name: string) {
    return this.skillsFolders().some((folder) => fs.existsSync(path.join(folder, name, 'SKILL.md')));
  }

  // Whether the skill in folder is one of the project's, itself or through a link to it.
  includesSkill(folder: string) {
    const real = ProjectScope.realPath(folder);
    return this.skillsFolders().some((each) => ProjectScope.realPath(path.join(each, path.basename(folder))) === real);
  }

  // The names of the project's MCP servers.
  mcpServers() {
    return this.folders.flatMap((folder) => Object.keys(McpConfig.read(path.join(folder, '.mcp.json')).servers()));
  }

  // The folders that the project's skills are in, those that aren't there too.
  private skillsFolders() {
    const folders: string[] = [];
    for (const folder of this.folders) {
      if (folder === this.home) break;
      folders.push(path.join(folder, '.claude', 'skills'));
      if (folder === this.repository) break;
    }
    return folders;
  }

  // folder, then each folder above it.
  private static upFrom(folder: string): string[] {
    const parent = path.dirname(folder);
    return parent === folder ? [folder] : [folder, ...ProjectScope.upFrom(parent)];
  }

  // Where folder is once every link on the way is followed, or folder itself when it isn't there.
  private static realPath(folder: string) {
    try {
      return fs.realpathSync.native(folder);
    } catch {
      return path.resolve(folder);
    }
  }
}
