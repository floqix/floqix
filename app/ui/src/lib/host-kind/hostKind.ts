// A kind of host, as the host server names it (text, one of Protocol.HOST_KINDS in
// app/host/src/protocol/protocol.ts): the app's container (ContainerKind), or an SSH host,
// where Claude runs directly, as one of its users (SshHostKind). Adding either goes the same
// way, but for the words that differ: on a remote host, the command starts the app's
// container, whose image has the host server; on an SSH host, it starts the host server
// itself, on a Node.js of its own. HostKinds has them all, and turns the text into its kind.
export abstract class HostKind {
  abstract readonly text: string;
  // What the command starts on a remote host, which the app waits for, after "the".
  abstract readonly noun: string;
  // What the app checks that it reached, after "it's".
  abstract readonly expected: string;
  // How much the command downloads the first time.
  abstract readonly download: string;
}
