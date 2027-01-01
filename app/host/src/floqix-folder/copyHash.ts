// The hash of what a copy holds, a SHA-256 in hexadecimal, by which the app tells whether a
// project's copy of a skill, a plugin or an MCP server is the same as yours (see
// FloqixFolder.copies): two that hold the same have the same hash, whatever machine they're on.
import crypto from 'node:crypto';
import type { CopiedFile } from '../protocol/interfaces/CopiedFile.ts';

export class CopyHash {
  // The hash of a skill's or a plugin's files: of each one's path and what it holds, in whatever
  // order they come. Which of them are programs isn't in it, as not every file system keeps
  // that: on a Windows drive in WSL, every file is one.
  static ofFiles(files: CopiedFile[]) {
    const hash = crypto.createHash('sha256');
    for (const { path, data } of files.toSorted((a, b) => (a.path < b.path ? -1 : 1))) hash.update(JSON.stringify([path, data.length])).update(data);
    return hash.digest('hex');
  }

  // The hash of an MCP server's config, as it is in JSON, in whatever order its settings come.
  static ofConfig(config: unknown) {
    return crypto.createHash('sha256').update(JSON.stringify(config, CopyHash.inOrder)).digest('hex');
  }

  // The value that JSON.stringify writes for value, with an object's fields A to Z.
  private static inOrder(_name: string, value: unknown) {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return value;
    return Object.fromEntries(Object.entries(value).toSorted(([a], [b]) => (a < b ? -1 : 1)));
  }
}
