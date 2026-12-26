// The path of a file in a folder that the app gives the files of, such as a synced skill's (see
// SyncedSkills) or its plugin's (see ProcessFiles), with a slash between its parts whatever
// the system.
import { Refusal } from './refusal.ts';

export class PathInFolder {
  // Refuses a path that leads out of the folder, so that nothing is written outside it,
  // whatever the app asks for.
  static check(file: string) {
    const parts = file.split('/');
    if (/[\\\0]/.test(file) || parts.some((part) => part === '' || part === '.' || part === '..')) {
      throw new Refusal(`A file can't be at ${JSON.stringify(file)}.`);
    }
  }
}
