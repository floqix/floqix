// Runs in the main process (see appUpdates.main.ts): what the notes of a release on GitHub say
// changed. It needs nothing from Electron, so its test runs in Node.
export class ReleaseNotes {
  // A line of a list in Markdown, such as "* Fix the sidebar", and the end that GitHub's
  // notes give each pull request, " by @someone in https://github.com/…/pull/12".
  private static readonly LIST_LINE = /^\s*[*-]\s+(.+)$/;
  private static readonly PULL_REQUEST_END = /\s+by\s+@[\w-]+\s+in\s+https?:\/\/\S+$/;

  // The section of GitHub's notes that welcomes new contributors, which says nothing about
  // what changed.
  private static readonly NEW_CONTRIBUTORS = /^#+\s*new contributors/i;

  // What a release's notes (body, in Markdown) say changed: the lines of its lists, each
  // without the author and link GitHub's notes end it with, but for the section that
  // welcomes new contributors.
  static changes(body: string): string[] {
    const changes: string[] = [];
    let welcoming = false;
    for (const line of body.split(/\r?\n/)) {
      if (line.startsWith('#')) {
        welcoming = ReleaseNotes.NEW_CONTRIBUTORS.test(line);
        continue;
      }
      const item = ReleaseNotes.LIST_LINE.exec(line);
      if (!item || welcoming) continue;
      const change = item[1].replace(ReleaseNotes.PULL_REQUEST_END, '').trim();
      if (change) changes.push(change);
    }
    return changes;
  }
}
