// What a host server says to an app that expected the other kind of host, for each kind it runs
// on (see HostKind and WrongHostKind).
export interface HostKindMessages {
  container: string;
  'ssh-host': string;
  'local-machine': string;
}
