// The worktree made for a fork (see Worktrees.make): the folder the fork works in (folder), and
// its copy of the one its session works in (from); or neither, for a session whose folder isn't
// in a git repository, whose fork works in that folder too.
export interface MadeWorktree {
  folder?: string;
  from?: string;
}
