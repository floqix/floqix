// The links that have a claude load skills from where they are: on a host, the copies of yours (see
// CopiesFolder), and on the local machine, where the app runs this itself, your own (see its
// LocalSessionCustomizations). claude loads the skills in the .claude/skills of a folder that it's given
// with --add-dir, so there's such a folder for each set of skills that a claude has started with, as not
// every skill is on in every project, with a link in it to each:
//
//   9c1d04be77a2f358/.floqix/.claude/skills/pdf -> /home/sam/skills/pdf
//
// It's named for the folders that it has links to, so its links never change, and claudes that start
// with the same skills share it. It's there rather than with each claude's own files, as Claude goes on
// using the path that it loaded a skill from when another claude takes the conversation up.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { CacheFolder } from '../cache-folder/cacheFolder.ts';

export class LinkedSkills {
  // The name of the folder that claude is given, which claude puts before a skill's when another has
  // that name, as in .floqix:deploy, so it's one that says where the skill is from.
  private static readonly NAME = '.floqix';

  // How much of a hash names the folder of a set, in hexadecimal digits, as for a copy (see StoredCopy).
  private static readonly NAME_LENGTH = 16;

  // The folder that they're all in, with a folder in it for each set.
  private readonly sets: CacheFolder;

  // Those in the folder root, which is made once there's one. log is told what can't be deleted there.
  constructor(root: string, log?: (message: string) => void) {
    this.sets = new CacheFolder(root, log);
  }

  // The folder to give claude for it to load the skills in folders, each by its folder's name. It counts
  // as used from now on (see deleteUnused).
  folderWith(folders: string[]) {
    const hash = createHash('sha256').update(JSON.stringify(folders.toSorted())).digest('hex');
    const set = hash.slice(0, LinkedSkills.NAME_LENGTH);
    const folder = path.join(this.sets.root, set, LinkedSkills.NAME);
    const skills = path.join(folder, '.claude', 'skills');
    fs.mkdirSync(skills, { recursive: true });
    for (const each of folders) LinkedSkills.link(path.join(skills, path.basename(each)), each);
    this.sets.markUsed(set);
    return folder;
  }

  // Whether claude can load the skill in folder through a link, which a set of it alone tells. On
  // Windows, it can't when that's on another machine or in WSL, as a junction leads only to what's on
  // this one's own disks.
  canLink(folder: string) {
    try {
      return fs.existsSync(path.join(this.folderWith([folder]), '.claude', 'skills', path.basename(folder), 'SKILL.md'));
    } catch {
      // No link can be made here at all, as on a disk whose file system has none.
      return false;
    }
  }

  // Deletes the links that no claude has started with for a while.
  deleteUnused() {
    return this.sets.deleteUnused();
  }

  // Has there be a link at place to folder: on Windows a junction, which any user may make, and a
  // symbolic link elsewhere.
  private static link(place: string, folder: string) {
    if (!fs.lstatSync(place, { throwIfNoEntry: false })) fs.symlinkSync(folder, place, 'junction');
  }
}
