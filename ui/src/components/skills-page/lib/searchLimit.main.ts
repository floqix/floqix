// The limit on how many folders a search for skills looks in (see SEARCH_LIMIT in
// skillFolders.main.ts), which keeps count of those it has looked in: it hands the search
// the folders it may still look in, and says when it has had to leave some out.
export class SearchLimit {
  // How many more folders the search may look in.
  private remaining: number;
  private foldersLeftOut = false;

  // A limit of most folders.
  constructor(most: number) {
    this.remaining = most;
  }

  // Of folders, the next the search would look in, those it may: all of them, or as many
  // as the limit has left. It counts them as looked in.
  take(folders: string[]) {
    if (folders.length <= this.remaining) {
      this.remaining -= folders.length;
      return folders;
    }
    const taken = folders.slice(0, this.remaining);
    this.remaining -= taken.length;
    this.foldersLeftOut = true;
    return taken;
  }

  // Whether it has had to leave folders out, as the search came to the limit with more to
  // look in.
  leftFoldersOut() {
    return this.foldersLeftOut;
  }
}
