// Runs in the main process (see appUpdates.main.ts): what the notes of a release on GitHub say
// changed. It needs nothing from Electron, so its test runs in Node.
export class ReleaseNotes {
  // A line of a list in Markdown, such as "* Fix the sidebar", and the end that GitHub's
  // notes give each pull request, " by @someone in https://github.com/…/pull/12", where an
  // app's name has [bot] after it, such as @dependabot[bot].
  private static readonly LIST_LINE = /^\s*[*-]\s+(.+)$/;
  private static readonly PULL_REQUEST_END = /\s+by\s+@[\w-]+(\[bot\])?\s+in\s+https?:\/\/\S+$/;

  // The sections of GitHub's notes that say nothing about what changed for whoever uses the
  // app: the pull requests under the hood, such as tests and refactoring (see
  // .github/release.yml, at the repository's root), and the welcome to new contributors.
  private static readonly LEFT_OUT = /^#+\s*(under the hood|new contributors)/i;

  // What a release's notes (body, in Markdown) say changed: the lines of its lists, each
  // without the author and link GitHub's notes end it with, but for the sections left out.
  static changes(body: string): string[] {
    const changes: string[] = [];
    let leftOut = false;
    for (const line of body.split(/\r?\n/)) {
      if (line.startsWith('#')) {
        leftOut = ReleaseNotes.LEFT_OUT.test(line);
        continue;
      }
      const item = ReleaseNotes.LIST_LINE.exec(line);
      if (!item || leftOut) continue;
      const change = item[1].replace(ReleaseNotes.PULL_REQUEST_END, '').trim();
      if (change) changes.push(change);
    }
    return changes;
  }
}
