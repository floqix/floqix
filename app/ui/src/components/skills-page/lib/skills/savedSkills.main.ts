// Runs in the main process (see the top of main.ts): the Skills page's list of skills, by
// their folders, as the app keeps it.
import path from 'node:path';
import { app } from 'electron';
import { JsonFile } from '../../../../lib/jsonFile.main.ts';

export class SavedSkills {
  // The skills' folders as the list was last saved, or none when it never was or can't be
  // read.
  static folders(): string[] {
    // The file holds what skills:save wrote, which is all that writes it; it and each entry
    // are still checked.
    const saved = JsonFile.read(SavedSkills.file());
    if (typeof saved !== 'object' || saved === null || !('skills' in saved) || !Array.isArray(saved.skills)) return [];
    return saved.skills.filter(SavedSkills.isFolder);
  }

  // Keeps the folders the page sent (folders) as the list, and gives those that weren't in it.
  // It's written whole, so the app closing mid-write never leaves half of it (see JsonFile).
  static save(folders: unknown[]) {
    const before = new Set(SavedSkills.folders());
    const skills = folders.filter(SavedSkills.isFolder);
    JsonFile.write(SavedSkills.file(), { skills });
    return skills.filter((folder) => !before.has(folder));
  }

  // Whether something the page sent, or the list file holds, is a folder's absolute path.
  private static isFolder(value: unknown): value is string {
    return typeof value === 'string' && path.isAbsolute(value);
  }

  // The list, kept in the app's data folder as skills.json: { skills }, the skills'
  // folders, in the order they were added.
  private static file() {
    return path.join(app.getPath('userData'), 'skills.json');
  }
}
