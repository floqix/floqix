// The pull request Claude opens in the sample session, as its card in the side panel
// shows it: its number, title, address on GitHub (url), the branch it merges from and
// into (base), how many of the chat's commits are on its branch, and when Claude opened
// it (time).
export interface DemoPullRequest {
  number: number;
  title: string;
  url: string;
  branch: string;
  base: string;
  commits: number;
  time: string;
}
