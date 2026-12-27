// A commit Claude made, as git in its repository keeps its message (see Commits in
// artifact-list's lib/commits/): its whole message, its title on the first line, then its
// body; or why it can't be read (unavailable), and then no message: git couldn't find the
// commit ('not-found').
export interface CommitMessageResult {
  message?: string;
  unavailable?: string;
}
