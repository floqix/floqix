// The links that have a claude load copies of skills (see CopiesFolder). claude loads the skills in the
// .claude/skills of a folder that it's given with --add-dir, so there's such a folder for each set of
// skills that a claude has started with, as not every skill is on in every project, with a link in it to
// each one's copy:
//
//   links/9c1d04be77a2f358/.floqix/.claude/skills/pdf -> versions/3f9a2b5c7d1e4f60/pdf
//
// It's named for the copies it has links to, so what's in it never changes, and claudes that start with
// the same skills share it. It's there rather than with each claude's own files, as Claude goes on using
// the path that it loaded a skill from when another claude takes the conversation up.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export class LinkedSkills {
  // The name of the folder that claude is given, which claude puts before a skill's when another has
  // that name, as in .floqix:deploy, so it's one that says where the skill is from.
  private static readonly NAME = '.floqix';

  // How much of a hash names the folder of a set, in hexadecimal digits, as for a copy (see StoredCopy).
  private static readonly NAME_LENGTH = 16;

  // The folder that they're all in, with a folder in it for each set.
  readonly root: string;

  constructor(root: string) {
    this.root = root;
  }

  // The folder to give claude for it to load the skills whose folders are copies, each by its folder's
  // name, which counts as used from now on (see CopiesFolder.deleteUnused).
  folderWith(copies: string[]) {
    const hash = createHash('sha256').update(JSON.stringify(copies.toSorted())).digest('hex');
    const set = path.join(this.root, hash.slice(0, LinkedSkills.NAME_LENGTH));
    const folder = path.join(set, LinkedSkills.NAME);
    const skills = path.join(folder, '.claude', 'skills');
    fs.mkdirSync(skills, { recursive: true });
    for (const copy of copies) LinkedSkills.link(path.join(skills, path.basename(copy)), copy);
    const now = new Date();
    fs.utimesSync(set, now, now);
    return folder;
  }

  // Has there be a link at place to copy. Hosts run Linux, where it's a symbolic link, and the tests run
  // on Windows too, where any user may make a junction.
  private static link(place: string, copy: string) {
    if (!fs.lstatSync(place, { throwIfNoEntry: false })) fs.symlinkSync(copy, place, 'junction');
  }
}
