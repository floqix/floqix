import { ContainerKind } from './container-kind/containerKind.ts';
import type { HostKind } from './hostKind.ts';
import { SshHostKind } from './ssh-host-kind/sshHostKind.ts';

// Every kind of host (see HostKind), and the kind that a host server's name for it (text) is.
export class HostKinds {
  static readonly CONTAINER = new ContainerKind();
  static readonly SSH_HOST = new SshHostKind();
  static readonly ALL: readonly HostKind[] = [HostKinds.CONTAINER, HostKinds.SSH_HOST];

  // The kind whose text is text, or a container for one this app doesn't know.
  static of(text: string) {
    return HostKinds.ALL.find((kind) => kind.text === text) ?? HostKinds.CONTAINER;
  }
}
