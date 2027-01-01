import type { DemoFolder } from '../interfaces/DemoFolder';

// The machine that a demo's container runs on, whose folders the container can have mounted: your
// local machine (LocalDemoMachine) or a remote host (RemoteDemoMachine). It's made up, with a few
// folders, so that no demo reads or changes one of yours.
export abstract class DemoMachine {
  // Its address, as you'd enter it, which names its container too.
  abstract readonly address: string;
  // What a sentence calls it, after "on".
  abstract readonly name: string;
  // Whether it's the machine that the app runs on, where the app creates the container itself, can
  // tell which folders are there, and can open the system's folder picker.
  abstract readonly isLocal: boolean;
  // A folder's absolute path there, to show in an empty field.
  abstract readonly example: string;
  // The folders that are there.
  abstract readonly folders: readonly DemoFolder[];

  // What a path that isn't absolute is told, as a project's Folder field says it.
  abstract readonly absoluteAdvice: string;

  // Whether path is absolute there, and whether it's that of a whole disk.
  protected abstract isAbsolute(path: string): boolean;
  protected abstract isDisk(path: string): boolean;

  // path as it's compared with another, which can be written another way.
  protected abstract comparable(path: string): string;

  // The folder at path, if there's one.
  folderAt(path: string) {
    const wanted = this.comparable(path.trim());
    return this.folders.find((folder) => this.comparable(folder.path) === wanted);
  }

  // What's wrong with path as a folder to mount, or nothing. Of a remote host, the app can't tell
  // whether a folder is there before its command has run.
  problemWith(path: string) {
    const typed = path.trim();
    if (!typed) return undefined;
    if (!this.isAbsolute(typed)) return this.absoluteAdvice;
    if (this.isDisk(typed)) return 'Pick a folder, rather than the whole disk.';
    return this.isLocal && !this.folderAt(typed) ? "There's no folder at that path." : undefined;
  }
}
