// The one-time pairing code in the command that Add a container and Add a host each give you to
// run on a host, by which the app verifies that it reached that host before it trusts its
// host key: 16 random bytes, in hex, as host/src/pairing.ts and site/host.sh take it.
export class PairingCode {
  private static readonly CODE = /^[0-9a-f]{32}$/;

  // A new code.
  static create() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('');
  }

  // Whether text is a code.
  static isCode(text: string) {
    return PairingCode.CODE.test(text);
  }
}
