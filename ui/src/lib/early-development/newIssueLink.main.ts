// Runs in the main process (see earlyDevelopment.main.ts): the link that opens a new issue
// on GitHub to report a problem, in the issue form .github/ISSUE_TEMPLATE/problem.yml at
// the repository's root, with the app's version and the operating system it runs on
// filled in. GitHub fills in a form's field from the query parameter named after the
// field's id, so the names here are the IDs of the form's fields. It needs nothing from
// Electron, so its test runs in Node.
export class NewIssueLink {
  // The repository's page for a new issue, and the form it opens there.
  private static readonly NEW_ISSUE = 'https://github.com/floqix/floqix/issues/new';
  private static readonly FORM = 'problem.yml';

  // The link to report a problem in version, such as 1.3.0, on system, such as
  // win32 10.0.26300 x64.
  static forProblem(version: string, system: string): string {
    const fields = new URLSearchParams({ template: NewIssueLink.FORM, version, system });
    return `${NewIssueLink.NEW_ISSUE}?${fields}`;
  }
}
