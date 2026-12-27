// A host as SettingsSwitcher asks it whether claude runs as root there, which HostClient
// says.
export interface RootCheckedHost {
  runsAsRoot(): boolean;
}
