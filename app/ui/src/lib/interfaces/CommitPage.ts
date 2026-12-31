// Where a commit Claude made is on the web, as git in its repository says (see Commits in
// artifact-list's lib/commits/): once a remote-tracking branch contains it, the URL of the
// commit's page on that remote's site (url), and whether the site is GitHub (onGitHub); or
// why there's none (unavailable), and then neither of those: no remote-tracking branch
// contains it yet ('not-pushed'), the repository has no remote on the web ('no-remote'), or
// git couldn't find the commit ('not-found') (see CommitPageProblems in artifact-list's
// lib/commit-page-note/commit-page-problems/).
export interface CommitPage {
  url?: string;
  onGitHub?: boolean;
  unavailable?: string;
}
