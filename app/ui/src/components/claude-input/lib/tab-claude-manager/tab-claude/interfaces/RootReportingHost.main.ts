// A host's client that says whether claude runs as root there (see HostClient), as on an
// SSH host that was set up as root: what a chat's SettingsSwitcher needs of it, as claude
// doesn't allow Bypass Permissions as root.
export interface RootReportingHost {
  runsAsRoot(): boolean;
}
