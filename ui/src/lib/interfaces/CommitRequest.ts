// A commit Claude made, as the page asks git about it, such as where it is on the web (see
// CommitPage in bridge.ts): the commit's hash, as Claude reported it (sha), and the
// folders git may look for it in, the first of them that's there: the repository's folder
// Claude gave with it, when it gave one, then the chat's own. With none, for a chat in no
// project, git looks where the app started, as such a chat works there.
export interface CommitRequest {
  sha: string;
  folders: string[];
}
