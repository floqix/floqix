import type { HostKind } from '../../../../../../../../../lib/bridge.ts';
import type { KindWords } from './KindWords.ts';

// The words that differ between adding a container and adding an SSH host, which otherwise go
// the same way: on a remote host, the command starts the app's container, whose image has the
// host server; on an SSH host, it starts the host server itself, on a Node.js of its own.
export class HostKindWords {
  private static readonly WORDS: Record<HostKind, KindWords> = {
    container: { noun: 'container', expected: 'the one you started', download: 'about 130 MB' },
    'ssh-host': { noun: 'host server', expected: 'the host you ran the command on', download: 'about 60 MB' },
  };

  static of(kind: HostKind) {
    return HostKindWords.WORDS[kind];
  }
}
