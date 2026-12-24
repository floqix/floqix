// The one line Add a host has you run on the Linux computer, which lets the app in over
// SSH and nothing else: it adds the app's own key to the user's authorized_keys, with
// restrict, so the key opens no terminal and forwards nothing, and leaves a one-time
// pairing code where the app reads it as it first signs in, to check it reached that
// computer and not something in its place, before it trusts the computer's key.
// umask 077 has what it makes readable by the user alone, as sshd requires of ~/.ssh.
export class AccessLine {
  // The line, for the app's public key (appKey, as AppKey gives it: "ssh-ed25519 AAAA…
  // floqix-app") and a pairing code (see newCode).
  static of(appKey: string, code: string) {
    return `umask 077; mkdir -p ~/.ssh ~/.floqix; echo 'restrict ${appKey}' >> ~/.ssh/authorized_keys; echo ${code} > ~/.floqix/pairing`;
  }

  // A new pairing code for a line: 16 random bytes, in hex.
  static newCode() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
  }
}
