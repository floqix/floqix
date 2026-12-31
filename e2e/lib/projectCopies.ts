import type { AppFolders } from './app-folders/appFolders.ts';
import { Wait } from './app/wait.ts';

// The copies of what you've added that the app keeps in a project's .floqix folder, on the local
// machine, for a test of them. A copy goes by its ID, such as skills/compost, which the folder's
// record of its copies has once the copy is written (see "The .floqix folder" in
// app/host/CLAUDE.md).
export class ProjectCopies {
  // The folder, and its record of its copies.
  private static readonly FOLDER = '.floqix';
  private static readonly RECORD = 'copies.json';

  // How the name starts of a folder that the app makes a copy or the record in, beside its place,
  // which goes once it's there (see Replacement in app/host/src/floqix-folder/).
  private static readonly PARTIAL = '.partial-';

  private readonly folders: AppFolders;
  private readonly project: string;

  // Those of the project in the folder named project, in folders.
  constructor(folders: AppFolders, project: string) {
    this.folders = folders;
    this.project = project;
  }

  // Waits until the app has made the copy with the ID id, and gives what each file in the .floqix
  // folder then holds, by its path there.
  made(id: string) {
    return Wait.until(`the copy of ${id} in ${this.project}`, async () => {
      const files = this.files();
      return id in JSON.parse(files[ProjectCopies.RECORD] ?? '{}') ? files : undefined;
    });
  }

  // What each file in the .floqix folder holds now, by its path there, but for those that the app has
  // yet to put in place, or has just put others in place of. Whether they're there is chance.
  files() {
    const files = Object.entries(this.folders.files(this.project, ProjectCopies.FOLDER));
    return Object.fromEntries(files.filter(([file]) => !ProjectCopies.isPartial(file)));
  }

  // Changes the file at its path (file) in the .floqix folder to say text, as you could, or a
  // program that works in the project.
  change(file: string, text: string) {
    this.folders.write([this.project, ProjectCopies.FOLDER, ...file.split('/')], text);
  }

  // Has the copy with the ID id, once it's made, have been last synced at the time at, a
  // Date.now() time by the app's clock.
  setSyncedAt(id: string, at: number) {
    const record = JSON.parse(this.files()[ProjectCopies.RECORD]);
    record[id].writtenAt = new Date(at).toISOString();
    this.change(ProjectCopies.RECORD, JSON.stringify(record));
  }

  private static isPartial(file: string) {
    return file.split('/').some((name) => name.startsWith(ProjectCopies.PARTIAL));
  }
}
