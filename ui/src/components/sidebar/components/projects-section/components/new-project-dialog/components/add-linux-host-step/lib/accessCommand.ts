// The command Add a host has you run on the Linux host, which lets the app connect to it. It
// runs a script from floqix.com (site/host.sh, at the repository's root) as root, passing it
// the app's public key and a one-time pairing code. The script creates a user for the app,
// which runs the app's commands as the user who ran this, so the app needs neither their
// username nor their password, and writes the code where the app reads it as it first
// connects, to verify that it reached that host, and nothing in its place, before it trusts
// its host key. The code goes in through a pipe, as other users on the host could read it
// from a command's arguments.
export class AccessCommand {
  // Where the script is.
  private static readonly SCRIPT = 'https://floqix.com/host.sh';

  // The command, for the app's public key (appKey, as AppKey gives it: "ssh-ed25519 AAAA…
  // floqix-app") and a pairing code (see PairingCode).
  static of(appKey: string, code: string) {
    return `echo ${code} | sudo sh -c "$(curl -fsSL ${AccessCommand.SCRIPT})" floqix '${appKey}'`;
  }
}
