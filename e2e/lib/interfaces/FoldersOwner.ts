// What the folders of an app are made for (see AppFolders.make), which a test is, as its
// TestContext: its name, and after, which has done run once it ends. A picture of the
// documentation is made in such folders too (see Scene in app/doc/src/scenes/).
export interface FoldersOwner {
  readonly name: string;
  after(done: () => unknown): void;
}
