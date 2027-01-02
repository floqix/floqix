// The public key of an app, which the app's command gives setup, and which the host server's SSH
// server then authorizes (see SshServer.authorize).
export class AppKey {
  // A key's type, the key, and a word for a comment, or none. Nothing else, so it can't bring
  // options of its own into authorized_keys, nor a second line.
  private static readonly KEY = /^(ssh-ed25519|ecdsa-sha2-nistp(256|384|521)|ssh-rsa) [A-Za-z0-9+/]+={0,3}( [A-Za-z0-9._@-]+)?$/;

  // text as an app's public key, its spaces made single, or undefined when it isn't one.
  static of(text?: string) {
    const key = text?.trim().replace(/\s+/g, ' ');
    return key && AppKey.KEY.test(key) ? key : undefined;
  }
}
