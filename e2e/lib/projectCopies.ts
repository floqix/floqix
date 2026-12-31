import type { AppFolders } from './app-folders/appFolders.ts';
import { Wait } from './app/wait.ts';
import type { FilesByPath } from './interfaces/FilesByPath.ts';

// The copies of what you've added that the app keeps in a project's .floqix folder, on the local
// machine, for a test of them. A copy goes by its ID, such as skills/compost, which the folder's
// record of its copies has once the copy is written (see "The .floqix folder" in
// app/host/CLAUDE.md).
export class ProjectCopies {
  // The folder, and its record of its copies.
  private static readonly FOLDER = '.floqix';
  private static readonly RECORD = 'copies.json';

  // Where the folder has the links that claude loads its copies of skills through, in a folder for
  // each project there, and where those of a test go, by a name that's no project's.
  private static readonly LINKS = 'links/';
  private static readonly TEST_LINKS = ['links', 'test', '.floqix', '.claude', 'skills'];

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
  // folder then holds (see files).
  made(id: string) {
    return Wait.until(`the copy of ${id} in ${this.project}`, async () => {
      const files = this.files();
      return ProjectCopies.idsIn(files).includes(id) ? files : undefined;
    });
  }

  // Waits until the app has deleted the copy with the ID id, once it was made, and gives what each
  // file in the .floqix folder then holds (see files). It's gone once the record no longer has it, not
  // while there's no record, as there can be none for a moment while the app replaces it.
  gone(id: string) {
    return Wait.until(`the copy of ${id} in ${this.project} to go`, async () => {
      const files = this.files();
      return ProjectCopies.RECORD in files && !ProjectCopies.idsIn(files).includes(id) ? files : undefined;
    });
  }

  // The IDs of the copies that the record among files (see files) has, or none while there's no record.
  static idsIn(files: FilesByPath) {
    const record = files[ProjectCopies.RECORD];
    return record === undefined ? [] : Object.keys(JSON.parse(record));
  }

  // What each file in the .floqix folder holds now, by its path there, but for two kinds that are there
  // or not by chance. One is those that the app has yet to put in place, or has just put others in place
  // of. The other is those that a link to a copy has again: the links come only as a claude starts in
  // the project, which the app has one do by itself too, such as while the project's page is open.
  files() {
    const files = Object.entries(this.folders.files(this.project, ProjectCopies.FOLDER));
    return Object.fromEntries(files.filter(([file]) => !file.startsWith(ProjectCopies.LINKS) && !ProjectCopies.isPartial(file)));
  }

  // Changes the file at its path (file) in the .floqix folder to say text, as you could, or a
  // program that works in the project.
  change(file: string, text: string) {
    this.folders.write([this.project, ProjectCopies.FOLDER, ...file.split('/')], text);
  }

  // Makes a link called name among those that claude loads the copies of skills through, to the folder
  // to, an absolute path. The app makes those to the copies only as a claude starts (see files).
  link(name: string, to: string) {
    this.folders.link([this.project, ProjectCopies.FOLDER, ...ProjectCopies.TEST_LINKS, name], to);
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
