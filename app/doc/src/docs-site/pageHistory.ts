import { execFileSync } from 'node:child_process';

// When a page was last changed, from the repository's history, so that nobody has to keep a date in
// the page up to date.
export class PageHistory {
  // The day of the last change, such as 2027-01-01. For a page that isn't committed yet, today.
  readonly changedOn: string;
  // The first version of Floqix that came with that change, such as v1.12.0, once one has.
  readonly version?: string;
  // The documentation's folder, which git runs in.
  private readonly folder: string;

  // files are the page's, its Markdown and its pictures, relative to folder. Fails without the whole
  // history, as in a checkout on GitHub unless it's asked for, where every page would seem to have
  // changed on the same day.
  constructor(folder: string, files: string[]) {
    this.folder = folder;
    if (this.git('rev-parse', '--is-shallow-repository') === 'true') {
      throw new Error("The repository's whole history isn't here, which says when each page last changed. Get it with git fetch --unshallow.");
    }
    const [commit, day] = this.git('log', '-1', '--format=%H %cs', '--', ...files).split(' ');
    this.changedOn = day ?? new Date().toISOString().slice(0, 10);
    if (!day) return;
    const [version] = this.git('tag', '--list', 'v*', '--contains', commit, '--sort=v:refname').split('\n');
    if (version) this.version = version;
  }

  private git(...args: string[]) {
    return execFileSync('git', args, { cwd: this.folder, encoding: 'utf8' }).trim();
  }
}
