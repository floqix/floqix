// The folder that keeps the pages Claude makes for the user to look at, such as a design
// review (see "Artifacts" in CLAUDE.md at the repository's root): .artifacts/ at the root of
// the repository's main checkout, which git ignores. A session works in a worktree, which
// goes once its work is merged, and what's in it with it.
import { execFileSync } from 'node:child_process';
import path from 'node:path';

export class ArtifactsFolder {
  // The .artifacts folder, as an absolute path, of the repository that folder is in, whether
  // that's its main checkout or a worktree of it.
  static of(folder: string) {
    return path.join(ArtifactsFolder.mainCheckout(folder), '.artifacts');
  }

  // The main checkout of the repository that folder is in: the folder with the .git that
  // all of the repository's worktrees share.
  private static mainCheckout(folder: string) {
    const shared = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { cwd: folder, encoding: 'utf8' });
    return path.dirname(shared.trim());
  }
}
