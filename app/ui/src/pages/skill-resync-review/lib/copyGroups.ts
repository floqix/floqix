import { AgeWords } from '@/lib/ageWords';
import { CopyStates } from './copy-state/copyStates';
import type { CopyGroup } from './interfaces/CopyGroup';
import type { DemoSkill } from './interfaces/DemoSkill';
import type { SkillCopy } from './interfaces/SkillCopy';
import type { SkillVersion } from './interfaces/SkillVersion';
import { SkillDiff } from './skill-diff/skillDiff';

// A skill's copies by the version each one is, the newest first, then those that are none of its
// versions: changed in the project, missing, or on a host the app can't reach. A copy stays in its
// group while it's being resynced, and moves to the current version's once it is.
export class CopyGroups {
  static of(skill: DemoSkill, copies: SkillCopy[]): CopyGroup[] {
    const reached = copies.filter((copy) => copy.state !== CopyStates.OFFLINE);
    const changed = reached.filter((copy) => copy.files);
    const missing = reached.filter((copy) => copy.version === undefined);
    const offline = copies.filter((copy) => copy.state === CopyStates.OFFLINE);
    const versions = skill.versions.map((version, behind) => CopyGroups.versionGroup(skill, version, behind, reached.filter((copy) => copy.version === version.number && !copy.files)));
    return [
      ...versions.filter((group) => group.current || group.copies.length > 0),
      ...CopyGroups.group('changed', 'Changed in the project', 'Resync overwrites what was changed there', changed),
      ...CopyGroups.group('missing', 'No copy', 'Nothing has been copied there', missing),
      ...CopyGroups.group('offline', 'Offline', "Floqix can't tell which version is there", offline),
    ];
  }

  private static versionGroup(skill: DemoSkill, version: SkillVersion, behind: number, copies: SkillCopy[]): CopyGroup {
    const age = AgeWords.inWords(Date.now() - version.changedAt);
    if (behind === 0) return { id: `version-${version.number}`, title: 'Your version', line: `You changed it ${age}`, copies, current: true };
    const [copy] = copies;
    const lines = copy ? new SkillDiff(skill, copy).additions() + new SkillDiff(skill, copy).deletions() : 0;
    return {
      id: `version-${version.number}`,
      title: behind === 1 ? '1 version behind' : `${behind} versions behind`,
      line: `From ${age}, ${lines === 1 ? '1 line' : `${lines} lines`} changed since`,
      copies,
      current: false,
    };
  }

  // The group, or none where there's nothing in it.
  private static group(id: string, title: string, line: string, copies: SkillCopy[]): CopyGroup[] {
    return copies.length > 0 ? [{ id, title, line, copies, current: false }] : [];
  }
}
