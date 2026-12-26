// The names to try for a fork's worktree, one after another: fork-1, fork-2 and so on.
// Worktrees, beside this file, takes the first that's free.
export class ForkNames {
  private last = 0;

  // The next name to try.
  next() {
    this.last += 1;
    return `fork-${this.last}`;
  }
}
