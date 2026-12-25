// What you've allowed for the rest of a chat's session (see ClaudePermissions), as it's kept
// while the app is closed: the calls the app allows itself, by their keys, the rules and the
// folders.
export interface SessionGrants {
  calls: string[];
  rules: string[];
  folders: string[];
}
