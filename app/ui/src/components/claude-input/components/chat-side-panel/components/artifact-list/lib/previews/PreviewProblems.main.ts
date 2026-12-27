// What the browser shows in place of a preview's page that can't be shown, for each reason
// it can't (see PreviewPage): there's no such file, the file isn't a page, it's too big,
// the app can't reach the host it's on, or that host's server is too old to read it.
export interface PreviewProblems {
  'not-found': string;
  'not-a-page': string;
  'too-big': string;
  offline: string;
  outdated: string;
}
