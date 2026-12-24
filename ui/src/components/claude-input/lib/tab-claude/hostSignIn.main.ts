// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what an error from a claude on a host says, for the chat (see TabClaude). A
// host signs Claude in with a sign-in of its own, as this computer's is never copied
// there (see "Signing Claude in" in host/CLAUDE.md, at the repository's root), so until
// it's signed in, claude there says to run /login, which a chat can't, as /login needs a
// terminal. The error says how to sign it in on the host instead: in the app's container,
// or on a Linux host, where Claude runs as the user, in a terminal of theirs.
import type { Host } from '../../../../lib/bridge.ts';

export class HostSignIn {
  // What claude says when it isn't signed in, or its sign-in no longer works, such as "Not
  // logged in · Please run /login".
  private static readonly NOT_SIGNED_IN = /please run \/login/i;

  // The error claude on host gave (error), or how to sign it in there when that's what it
  // says.
  static explained(error: string, host: Pick<Host, 'name' | 'linux'>) {
    if (!HostSignIn.NOT_SIGNED_IN.test(error)) return error;
    const command = host.linux ? 'claude auth login' : 'docker exec -it floqix claude';
    return `Claude isn't signed in on ${host.name}. To sign it in, run ${command} on ${host.name} and follow its sign-in, then send your message again.`;
  }
}
