// The app's container on the local machine as a HostTarget, which the app reaches through
// docker itself (see HostLine).
export interface LocalHostTarget {
  kind: 'local';
}
