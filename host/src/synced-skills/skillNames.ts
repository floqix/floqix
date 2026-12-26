// Which names a synced skill's folder may have in the sync folder (see SyncedSkills), so that
// nothing is written or removed outside it, whatever the app asks for.
import { Refusal } from '../refusal.ts';

export class SkillNames {
  // Whether name can be a skill's folder: one part of a path, that isn't hidden.
  static isName(name: string) {
    return name !== '' && !name.startsWith('.') && !/[\\/\0]/.test(name);
  }

  // Refuses a name that can't be a skill's folder.
  static checkName(name: string) {
    if (!SkillNames.isName(name)) throw new Refusal(`A skill's folder can't be called ${JSON.stringify(name)}.`);
  }
}
