import { HostLine } from '../../../../../../../../../lib/hostLine.ts';

// The command that sets an SSH host up, which Add a host gives you to run there. It runs a
// script from floqix.com (site/host.sh, at the repository's root), which installs the app's
// host server for you, the user who runs it, with an SSH server of its own on the port given,
// and authorizes the app's key on that server, to run the app's connect command alone, as the
// container's command does (see ContainerCommand). Its sudo is for giving you a second name,
// floqix, which the app logs in as, so the app needs neither your username nor your password.
//
// The one-time pairing code (PairingCode) goes in through a pipe, so it never shows in the
// host's list of processes. It's one line, as the container's is.
export class SshHostCommand {
  private static readonly SCRIPT = 'https://floqix.com/host.sh';

  // The lowest port it takes, as only root can listen on a lower one, and the SSH server runs
  // as you.
  static readonly LOWEST_PORT = 1024;

  // The command, for the app's public key (appKey, as AppKey gives it: "ssh-ed25519 AAAA…
  // floqix-app"), a pairing code (code), and the port for the SSH server, which goes in only
  // when it isn't 2222.
  static of(appKey: string, code: string, port: number) {
    const listen = port === HostLine.DEFAULT_PORT ? '' : ` ${port}`;
    return `echo ${code} | sudo sh -c "$(curl -fsSL ${SshHostCommand.SCRIPT})" floqix '${appKey}'${listen}`;
  }
}
