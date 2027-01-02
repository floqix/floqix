import type { CommandSystem } from '../command-system/commandSystem.ts';

// A kind of host, as the host server names it (text, one of Protocol.HOST_KINDS in
// app/host/src/protocol/protocol.ts): the app's container (ContainerKind), or an SSH host,
// where Claude runs directly, as one of its users (SshHostKind). Adding either goes the same
// way, but for what differs: on a remote host, the command starts the app's container, whose
// image has the host server; on an SSH host, it starts the host server itself, on a Node.js of
// its own. HostKinds has them all, and turns the text into its kind.
export abstract class HostKind {
  abstract readonly text: string;
  // What the command starts on a remote host, which the app waits for, after "the".
  abstract readonly noun: string;
  // What the app checks that it reached, after "it's".
  abstract readonly expected: string;
  // How much the command downloads the first time.
  abstract readonly download: string;
  // The systems the command is written for, in the order they're offered.
  abstract readonly systems: readonly CommandSystem[];
  // The lowest port that the app's SSH server there can listen on.
  abstract readonly lowestPort: number;

  // The command that sets a host up, for you to run on it: it authorizes the app's public key
  // (appKey, as AppKey gives it: "ssh-ed25519 AAAA… floqix-app") with a pairing code (code),
  // and has the app's SSH server there on port. system is the system it's to run on, one of
  // systems. For a container, mount is the host's folder to mount in it (see ContainerCommand).
  abstract command(appKey: string, code: string, port: number, system: CommandSystem, mount?: string): string;
}
