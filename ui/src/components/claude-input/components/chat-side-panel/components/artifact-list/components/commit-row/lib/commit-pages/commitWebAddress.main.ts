// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the address of a commit's page on the site a git remote is on, such as GitHub,
// made from the remote's address as git has it, for CommitPages beside this file.
import type { CommitPage } from '../../../../../../../../../../lib/bridge.ts';

export class CommitWebAddress {
  // The site a remote's host serves its pages from, where that isn't the host itself:
  // GitHub takes SSH on port 443 at ssh.github.com, and serves www.github.com from
  // github.com.
  private static readonly SITES: Record<string, string> = { 'ssh.github.com': 'github.com', 'www.github.com': 'github.com' };

  // The path of a commit's page after the repository's, on the sites whose path isn't
  // GitHub's /commit/<hash>. The others a repository is likely to be on take GitHub's,
  // such as GitHub Enterprise, Gitea, Forgejo and Codeberg.
  private static readonly COMMIT_PATHS: Record<string, string> = { 'gitlab.com': '/-/commit/', 'bitbucket.org': '/commits/' };

  // A remote's address in git's short form for SSH, such as git@github.com:owner/repo.git:
  // a user, the host, a colon and the repository's path. A host of one letter is a
  // Windows drive, as in C:\repos\repo, which git takes for a folder, as it does an
  // address with a slash before its colon.
  private static readonly SCP_LIKE = /^(?:[^@/\\\s]+@)?([^@:/\\\s]{2,}):(?!\/\/)(.+)$/;

  // An address with a scheme, such as https://, and the schemes of those that reach a site:
  // file:// is a folder.
  private static readonly WITH_SCHEME = /^[a-z][a-z0-9+.-]*:\/\//i;
  private static readonly SITE_SCHEMES = ['https:', 'http:', 'ssh:', 'git:', 'git+ssh:', 'ssh+git:'];

  // The page of the commit whose full hash is hash, on the site of the remote whose
  // address, as git has it, is remote (see CommitPage); or undefined for a remote that's
  // no site, such as a folder. Only the site and the repository's path are kept: a user,
  // a password or a token, and an SSH port, in the remote's address, are left out.
  static pageOf(remote: string, hash: string): CommitPage | undefined {
    const repository = CommitWebAddress.repositoryOf(remote.trim());
    if (!repository) return undefined;
    const site = CommitWebAddress.SITES[repository.host] ?? repository.host;
    const commitPath = CommitWebAddress.COMMIT_PATHS[site] ?? '/commit/';
    return { url: `${repository.scheme}://${site}/${repository.path}${commitPath}${hash}`, onGitHub: site === 'github.com' };
  }

  // Where the repository at remote is on its site (see repository), from an address with a
  // scheme or in git's short form for SSH; undefined for anything else, which is a folder.
  private static repositoryOf(remote: string) {
    if (CommitWebAddress.WITH_SCHEME.test(remote)) return CommitWebAddress.repositoryAt(remote);
    const short = CommitWebAddress.SCP_LIKE.exec(remote);
    return short ? CommitWebAddress.repository('https', short[1] ?? '', short[2] ?? '') : undefined;
  }

  // Where the repository at the address remote, with a scheme, is on its site: a site on
  // the web keeps its own scheme and port, and one reached over SSH or git's own protocol
  // serves its pages over HTTPS, on HTTPS's port.
  private static repositoryAt(remote: string) {
    let address: URL;
    try {
      address = new URL(remote);
    } catch {
      return undefined;
    }
    if (!CommitWebAddress.SITE_SCHEMES.includes(address.protocol)) return undefined;
    const web = address.protocol === 'https:' || address.protocol === 'http:';
    return CommitWebAddress.repository(web ? address.protocol.slice(0, -1) : 'https', web ? address.host : address.hostname, address.pathname);
  }

  // A repository on its site: the scheme its pages are on, the site's host, and the
  // repository's path there, without the slashes around it or .git at its end; or
  // undefined when there's no host or no path.
  private static repository(scheme: string, host: string, repositoryPath: string) {
    const trimmed = repositoryPath.replace(/^\/+|\/+$/g, '').replace(/\.git$/i, '');
    if (!host || !trimmed) return undefined;
    return { scheme, host: host.toLowerCase(), path: trimmed };
  }
}
