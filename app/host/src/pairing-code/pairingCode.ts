// The one-time pairing code that the app's command hands setup with the app's key, and the proof
// that a host knows it. The host server keeps the codes it's given (see PairingCodes), and the
// app checks the proof, so what's here is for both.
import crypto from 'node:crypto';

export class PairingCode {
  // A code as the app makes it: 16 random bytes, in hex.
  private static readonly CODE = /^[0-9a-f]{32}$/;

  // text as a code, or null when it isn't one.
  static of(text?: string) {
    const code = text?.trim();
    return code && PairingCode.CODE.test(code) ? code : null;
  }

  // The proof that a host knows code, for nonce and the SSH server's host key (hostKey,
  // as "ssh-ed25519 AAAA…"): an HMAC-SHA256 of the nonce and the key, a line each, keyed
  // with the code, in hex. The app works it out too, to check it.
  static proofOf(code: string, nonce: string, hostKey: string) {
    return crypto.createHmac('sha256', code).update(`${nonce}\n${hostKey}`).digest('hex');
  }
}
