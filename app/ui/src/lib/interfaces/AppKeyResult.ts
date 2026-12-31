// The app's own SSH public key, for what you run on a host to authorize it there (key; see
// RealSshClient.publicKey), or what kept it from being made (error), one or the other.
export interface AppKeyResult {
  key?: string;
  error?: string;
}
