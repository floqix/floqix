// What's at the folder a project on this host is to work in, which New project asks before it
// adds the project, as claude can't start in a folder that isn't there.
import fs from 'node:fs';

export class ProjectFolder {
  // What's at folder, an absolute path: a folder, a file, or nothing that the user the server
  // runs as can reach.
  static async find(folder: string) {
    try {
      return (await fs.promises.stat(folder)).isDirectory() ? 'folder' : 'file';
    } catch {
      return 'nothing';
    }
  }
}
