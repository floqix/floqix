// What an app that a test starts finds on the internet (see AppInternet), each in JSON, or left out when
// it isn't there: the repository's latest release, as GitHub's API gives one (latestRelease), its
// releases, as GitHub's API lists them (releases), and the latest version of the host server, as
// floqix.com says it (hostServer).
export interface AppInternetAnswers {
  latestRelease?: string;
  releases?: string;
  hostServer?: string;
}
