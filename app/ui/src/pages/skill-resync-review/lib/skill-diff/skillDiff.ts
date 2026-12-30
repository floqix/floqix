import type { DemoSkill } from '../interfaces/DemoSkill';
import type { FileChange } from '../interfaces/FileChange';
import type { SkillCopy } from '../interfaces/SkillCopy';
import type { SkillFile } from '../interfaces/SkillFile';
import { SampleSkills } from '../sample-skills/sampleSkills';
import { LineDiff } from './lineDiff';

// What a resync would change in a project's copy of a skill (copy): each file that would differ,
// and how many lines come and go in all of them.
export class SkillDiff {
  private readonly skill: DemoSkill;
  private readonly copy: SkillCopy;

  constructor(skill: DemoSkill, copy: SkillCopy) {
    this.skill = skill;
    this.copy = copy;
  }

  files(): FileChange[] {
    const now = this.skill.versions[0].files;
    const there = this.filesThere();
    const changed = now.filter((file) => SkillDiff.textOf(there, file.name) !== file.text).map((file) => SkillDiff.change(file.name, SkillDiff.textOf(there, file.name), file.text));
    const extra = there.filter((file) => !now.some((each) => each.name === file.name)).map((file) => SkillDiff.change(file.name, file.text));
    return [...changed, ...extra];
  }

  additions() {
    return this.files().reduce((sum, { change }) => sum + change.additions, 0);
  }

  deletions() {
    return this.files().reduce((sum, { change }) => sum + change.deletions, 0);
  }

  // The lines that someone added in the project, which a resync removes.
  editedLines() {
    const copied = this.copy.version === undefined ? [] : SampleSkills.filesOf(this.skill, this.copy.version);
    return this.filesThere().reduce((sum, file) => sum + new LineDiff(SkillDiff.textOf(copied, file.name) ?? '', file.text).additions(), 0);
  }

  private filesThere() {
    if (this.copy.files) return this.copy.files;
    return this.copy.version === undefined ? [] : SampleSkills.filesOf(this.skill, this.copy.version);
  }

  private static textOf(files: SkillFile[], name: string) {
    return files.find((file) => file.name === name)?.text;
  }

  // The change to the file called name from what it says (before) to what it will (after), one of
  // them left out for a file that's new or goes.
  private static change(name: string, before?: string, after?: string): FileChange {
    if (before === undefined && after !== undefined) {
      const lines = after.split('\n');
      return SkillDiff.fileChange('New file', name, lines.map((line) => `+${line}`).join('\n'), lines.length, 0, lines.length);
    }
    const diff = new LineDiff(before ?? '', after ?? '');
    return SkillDiff.fileChange(after === undefined ? 'Removed' : 'Changed', name, diff.patch(), diff.additions(), diff.deletions(), diff.lineCount());
  }

  private static fileChange(kind: string, path: string, patch: string, additions: number, deletions: number, lineCount: number): FileChange {
    return { kind, change: { path, action: 'edit', patch, additions, deletions, lineCount, truncated: false, compared: true } };
  }
}
