// The skills synced to a mock host, in memory, as its projects' folders would hold them (see
// SyncedSkills in host/src/synced-skills/).
import type { SkillFile } from '../../../../host/src/interfaces/SkillFile.ts';
import { SkillHash } from '../../../../host/src/skillHash.ts';

export class MockSyncedSkills {
  // The hash of each skill, by the project's folder and then by the skill's name.
  private readonly projects = new Map<string, Map<string, string>>();

  list(folder: string) {
    return [...(this.projects.get(folder) ?? [])].map(([name, hash]) => ({ name, hash }));
  }

  write(folder: string, name: string, files: SkillFile[]) {
    const hash = SkillHash.of(files.map((file) => ({ path: file.path, data: Buffer.from(file.data, 'base64') })));
    this.projects.set(folder, new Map(this.projects.get(folder)).set(name, hash));
  }

  remove(folder: string, name: string) {
    this.projects.get(folder)?.delete(name);
  }
}
