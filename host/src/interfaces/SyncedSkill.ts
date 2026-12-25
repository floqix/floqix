// A skill in a project's sync folder (see SyncedSkills): the name of its folder there, and
// the hash of the files in it now (see SkillHash).
export interface SyncedSkill {
  name: string;
  hash: string;
}
