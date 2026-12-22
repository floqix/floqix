// How the demos' links look and where they go. Tailwind only finds class names written
// out in full, so keep them whole.
export class DemoStyles {
  // A link in a line of text, as the Updates tab draws its own: the link blue, underlined
  // at 45%, both darkening as you point at it, and the app's grey outline 2px out with
  // keyboard focus.
  static readonly LINK =
    'cursor-pointer rounded-sm text-link underline decoration-link-underline underline-offset-2 outline-none hover:text-link-hover hover:decoration-link-hover-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring';

  // GitHub's form for a new issue about a problem, which Report a problem opens in the
  // app (see EarlyDevelopment).
  static readonly NEW_ISSUE = 'https://github.com/floqix/floqix/issues/new?template=problem.yml';

  // The same form, titled for the experiment named name, as option B's Send feedback
  // opens it.
  static newIssueAbout(name: string) {
    return `${DemoStyles.NEW_ISSUE}&title=${encodeURIComponent(`${name} experiment: `)}`;
  }
}
