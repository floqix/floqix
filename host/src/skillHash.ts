// The hash of a skill's files, which tells whether a copy of a skill on a host is the same
// as the skill on the local machine. The app works it out there, and the host server here,
// each with this code (see SyncedSkills, and SkillCopy in the app's src/lib/skill-syncs/),
// so changing how it's made has each skill copied again once.
import crypto from 'node:crypto';

export class SkillHash {
  // The hash of files, each its path in the skill's folder, with slashes, and what's in it,
  // whatever order they come in.
  static of(files: { path: string; data: Buffer }[]) {
    const hash = crypto.createHash('sha256');
    for (const file of files.toSorted((a, b) => Buffer.compare(Buffer.from(a.path), Buffer.from(b.path)))) {
      hash.update(JSON.stringify([file.path, file.data.length]));
      hash.update(file.data);
    }
    return hash.digest('hex');
  }
}
