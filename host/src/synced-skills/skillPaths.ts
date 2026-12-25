// Which paths a synced skill may have (see SyncedSkills): its folder's name in the sync
// folder, and its files' paths in that folder, so that nothing is written outside them,
// whatever the app asks for.
import { Refusal } from '../refusal.ts';

export class SkillPaths {
  // Whether name can be a skill's folder: one part of a path, that isn't hidden.
  static isName(name: string) {
    return name !== '' && !name.startsWith('.') && !/[\\/\0]/.test(name);
  }

  // Refuses a name that can't be a skill's folder.
  static checkName(name: string) {
    if (!SkillPaths.isName(name)) throw new Refusal(`A skill's folder can't be called ${JSON.stringify(name)}.`);
  }

  // Refuses the path of a file that would be written outside its skill's folder.
  static checkFile(file: string) {
    const parts = file.split('/');
    if (/[\\\0]/.test(file) || parts.some((part) => part === '' || part === '.' || part === '..')) {
      throw new Refusal(`A skill's file can't be at ${JSON.stringify(file)}.`);
    }
  }
}
