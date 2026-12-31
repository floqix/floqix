// Deletes files and folders that links can be among, such as a project's, for the host server and
// for the app, which runs this code itself. A link goes, and what it leads to stays as it was.
//
// It's here as Node's own recursive rmSync can't be trusted with one on Windows. In Electron 45, whose
// Node the app and the host server on the local machine run on, fs.rmSync(folder, { recursive: true })
// empties the folder that a junction leads to, wherever that is, whether the junction is what it's
// asked to delete or is somewhere in it, and leaves a junction that leads nowhere, without an error.
// nodejs.org's Node, which runs the tests, does neither, so a test there doesn't show it.
// fs.promises.rm is right in both, for what can wait.
import fs from 'node:fs';
import path from 'node:path';

export class Deletion {
  // Deletes what's at place, if anything: a file, a link, or a folder with all that's in it. Throws
  // when some of it can't be deleted, which leaves the rest of it there.
  static at(place: string) {
    const found = fs.lstatSync(place, { throwIfNoEntry: false });
    if (!found) return;
    // To Node, a junction is a link and no folder, and unlink deletes one as it does any link.
    if (!found.isDirectory()) {
      fs.unlinkSync(place);
      return;
    }
    for (const name of fs.readdirSync(place)) Deletion.at(path.join(place, name));
    fs.rmdirSync(place);
  }
}
