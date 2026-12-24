// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: where a commit Claude made is on the web (see CommitPage), for its menu in
// the chat's side panel (see CommitRow.main.ts). It asks git, in the commit's repository,
// which remotes have a remote-tracking branch that contains the commit, and makes the URL
// of the commit's page on that remote's site (see CommitUrl). git updates a
// remote-tracking branch as it pushes to it, so this needs no network, and a commit shows
// as pushed from the moment git push is done.
import type { CommitPage } from '../../../../../../../../../../lib/bridge.ts';
import { RepositoryGit } from '../../../../lib/repositoryGit.main.ts';
import { CommitUrl } from './commitUrl.main.ts';

export class CommitPages {
  // The remote a commit opens on when several have it: the one git names for the
  // repository it was cloned from.
  private static readonly ORIGIN = 'origin';

  // Where the commit whose hash is sha, in full or abbreviated, is on the web, as git
  // says in the first of folders that's there (see CommitPage): on the site of a remote
  // whose remote-tracking branch contains it, origin's when several do; not found when no
  // folder is there, or when git can't find the commit, isn't installed or takes too long
  // (see RepositoryGit).
  static async find(sha: string, folders: string[]): Promise<CommitPage> {
    const folder = RepositoryGit.firstFolderThere(folders);
    if (!folder) return { unavailable: 'not-found' };
    try {
      const [hash, remotes] = await Promise.all([
        RepositoryGit.run(folder, ['rev-parse', '--verify', '--quiet', `${sha}^{commit}`]),
        CommitPages.remoteUrls(folder),
      ]);
      const pages = CommitPages.pagesOn(remotes, hash);
      if (pages.size === 0) return { unavailable: 'no-remote' };
      const containing = await CommitPages.remotesContaining(folder, hash, [...pages.keys()]);
      const remote = containing.includes(CommitPages.ORIGIN) ? CommitPages.ORIGIN : containing[0];
      return (remote === undefined ? undefined : pages.get(remote)) ?? { unavailable: 'not-pushed' };
    } catch {
      return { unavailable: 'not-found' };
    }
  }

  // The URL of each of the repository's remotes, as git fetches from it, by the
  // remote's name, from git remote -v's lines, such as
  // "origin	https://github.com/acme/webapp.git (fetch)".
  private static async remoteUrls(folder: string) {
    const urls = new Map<string, string>();
    for (const line of (await RepositoryGit.run(folder, ['remote', '-v'])).split(/\r?\n/)) {
      const fetched = /^(\S+)\t(.+) \(fetch\)$/.exec(line);
      if (fetched?.[1] && fetched[2]) urls.set(fetched[1], fetched[2]);
    }
    return urls;
  }

  // The page the commit with the full hash hash has, or will have once pushed, on the site
  // of each remote (remotes, their URLs by their names) that's on the web, by the
  // remote's name.
  private static pagesOn(remotes: Map<string, string>, hash: string) {
    const pages = new Map<string, CommitPage>();
    for (const [name, url] of remotes) {
      const page = CommitUrl.pageOf(url, hash);
      if (page) pages.set(name, page);
    }
    return pages;
  }

  // Which of the remotes named names have a remote-tracking branch that contains the
  // commit with the full hash hash.
  private static async remotesContaining(folder: string, hash: string, names: string[]) {
    const branches = (await RepositoryGit.run(folder, ['for-each-ref', '--contains', hash, '--format=%(refname)', 'refs/remotes/'])).split(/\r?\n/);
    return names.filter((name) => branches.some((branch) => branch.startsWith(`refs/remotes/${name}/`)));
  }
}
