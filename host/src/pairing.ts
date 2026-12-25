// The one-time pairing codes that let an app check, the first time it reaches the
// container's SSH server, that it reached this container and not something answering in
// its place, before it trusts the server's host key (see "Setting a host up" in
// CLAUDE.md, beside src/). The app's command hands setup a random code with the app's
// key, which authorize keeps here, beside the server's keys, for that key alone (offer).
// The first time the app logs in, it asks the host server to prove it knows the code
// (prove), for a random value of the app's own (its nonce), with a proof tied to the
// server's host key, which the app checks against the one ssh showed it. Something in the
// server's place knows neither the code nor the server's host key, so it can't make the
// proof. A code is spent once it has proved, and expires 15 minutes after it was kept, so
// one read later, as from a shell's history, is of no use.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { Refusal } from './refusal.ts';
import { SshKeys } from './sshKeys.ts';

// A code kept for an app's key: the code, and when it expires, in ms since 1970.
type KeptCode = { code: string; until: number };

export class Pairing {
  // A code, and an app's nonce, as the app makes them: 16 random bytes, in hex.
  private static readonly CODE = /^[0-9a-f]{32}$/;
  private static readonly NONCE = /^[0-9a-f]{32}$/;

  // How long a code is kept for, in ms.
  private static readonly LIFETIME_MS = 15 * 60 * 1000;

  private readonly dataDir: string;
  private readonly folder: string;

  // The codes kept in the host server's data (dataDir), in a folder beside the SSH
  // server's keys.
  constructor(dataDir: string) {
    this.dataDir = dataDir;
    this.folder = path.join(dataDir, 'ssh', 'pairing');
  }

  // text as a code, or null when it isn't one.
  static codeOf(text: string | undefined) {
    const code = text?.trim();
    return code && Pairing.CODE.test(code) ? code : null;
  }

  // The proof that a host knows code, for nonce and the SSH server's host key (hostKey,
  // as "ssh-ed25519 AAAA…"): an HMAC-SHA256 of the nonce and the key, a line each, keyed
  // with the code, in hex. The app works it out too, to check it.
  static proofOf(code: string, nonce: string, hostKey: string) {
    return crypto.createHmac('sha256', code).update(`${nonce}\n${hostKey}`).digest('hex');
  }

  // Keeps code for key, an app's public key, in place of any kept for it before, for 15
  // minutes from now (in ms since 1970), where only the container's own user can read it.
  offer(key: string, code: string, now = Date.now()) {
    fs.mkdirSync(this.folder, { recursive: true, mode: 0o700 });
    fs.chmodSync(this.folder, 0o700);
    const kept: KeptCode = { code, until: now + Pairing.LIFETIME_MS };
    fs.writeFileSync(this.fileFor(key), JSON.stringify(kept), { mode: 0o600 });
  }

  // The proof (see proofOf) of the code kept for key, an app's public key, for the app's
  // nonce, as it is now (in ms since 1970), with the SSH server's host key. The code is
  // spent as it proves, or as it's found to have expired. A request with no code kept for
  // its key, or a nonce that isn't one, is rejected, saying why.
  prove(key: string, nonce: string, now = Date.now()) {
    if (!Pairing.NONCE.test(nonce)) throw new Refusal('nonce has to be 16 random bytes, in hex.');
    const kept = this.take(key);
    if (!kept) throw new Refusal('No pairing code is kept for this key: run the command that Add a container shows again.');
    if (kept.until <= now) throw new Refusal('The pairing code has expired: run the command that Add a container shows again.');
    return Pairing.proofOf(kept.code, nonce, SshKeys.publicKey(this.dataDir));
  }

  // The code kept for key, which goes from its file as it's read, or null when there's
  // none, or what's there isn't one.
  private take(key: string): KeptCode | null {
    const file = this.fileFor(key);
    let text: string;
    try {
      text = fs.readFileSync(file, 'utf8');
    } catch {
      return null;
    }
    fs.rmSync(file, { force: true });
    try {
      // What offer wrote, which nothing else writes, but which is checked as it's read.
      const kept = JSON.parse(text) as Partial<KeptCode>;
      return typeof kept.code === 'string' && Pairing.codeOf(kept.code) && typeof kept.until === 'number' ? { code: kept.code, until: kept.until } : null;
    } catch {
      return null;
    }
  }

  // The file a code is kept in for key, named after its type and base64, without its
  // comment, so the app's key matches however it's spaced or commented.
  private fileFor(key: string) {
    const [type = '', base64 = ''] = key.trim().split(/\s+/);
    return path.join(this.folder, crypto.createHash('sha256').update(`${type} ${base64}`).digest('hex'));
  }
}
