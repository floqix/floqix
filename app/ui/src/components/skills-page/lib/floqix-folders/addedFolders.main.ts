// Runs in the main process (see the top of main.ts), and in the tests, as it needs no Electron:
// which folders you've just added a project in, going by the projects that the page saves.
//
// Such a folder can have a .floqix folder already, with the copies from when it was last a project
// of yours, which can be long ago. So FloqixFolders copies everything there anew (see
// ProjectFloqixFolder.refill).
export class AddedFolders {
  // The folders that the page's projects were in the last time, or undefined before the first.
  private last?: Set<string>;

  // Those of folders, which the page's projects are in now, that none was in the last time. The
  // first time, there are none, as those are the projects that the app starts with.
  among(folders: string[]) {
    const { last } = this;
    this.last = new Set(folders);
    return new Set(last ? folders.filter((folder) => !last.has(folder)) : []);
  }
}
