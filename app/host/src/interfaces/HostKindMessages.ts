// What a host server says to an app that expected another kind of host, for each kind it can
// run on (see WrongHostKind, and HostKind in protocol.ts).
export interface HostKindMessages {
  container: string;
  'ssh-host': string;
  'local-machine': string;
}
