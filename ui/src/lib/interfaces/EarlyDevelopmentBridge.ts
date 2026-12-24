// What the page needs to say that Floqix is in early development (see
// earlyDevelopment.main.ts).
export interface EarlyDevelopmentBridge {
  // Whether this copy shows the banner that says so: an installed copy does.
  showsBanner(): Promise<boolean>;
  // The link that opens a new issue on GitHub to report a problem, with this copy's
  // version and operating system filled in.
  newIssueLink(): Promise<string>;
}
