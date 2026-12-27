// What you've allowed for the rest of a chat's session (see SessionPermissions), as it's kept
// while the app is closed: the calls the app allows itself, by their keys, the rules and the
// folders.
export interface KeptGrants {
  calls: string[];
  rules: string[];
  folders: string[];
}
