// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the host keys the app trusts, in a known_hosts file of its own, in the app's ssh
// folder beside its key (see AppKey), so the app never reads or changes the user's own
// ~/.ssh.
import fs from 'node:fs';
import path from 'node:path';
import { AppKey } from './appKey.main.ts';
import { HostLine, type HostTarget } from './hostLine.ts';

export class KnownHosts {
  // The app's known_hosts file, with the keys of the hosts it trusts.
  static file(folder: string) {
    return path.join(AppKey.folderIn(folder), 'known_hosts');
  }

  // Trusts target's key at each of its addresses, and no other key there: its line goes
  // into the app's known_hosts, in place of any that named one of its addresses.
  static async pin(folder: string, target: Extract<HostTarget, { kind: 'ssh' }>) {
    const hosts = KnownHosts.namesOf(HostLine.knownHostsLine(target));
    const kept = (await KnownHosts.trustedLines(folder)).filter((line) => !KnownHosts.namesOf(line).some((host) => hosts.includes(host)));
    await fs.promises.mkdir(AppKey.folderIn(folder), { recursive: true });
    await fs.promises.writeFile(KnownHosts.file(folder), `${[...kept, HostLine.knownHostsLine(target)].join('\n')}\n`, { mode: 0o600 });
  }

  // Whether the app trusts target's key at its addresses already, as it does once pin has
  // had it.
  static async trusts(folder: string, target: Extract<HostTarget, { kind: 'ssh' }>) {
    return (await KnownHosts.trustedLines(folder)).includes(HostLine.knownHostsLine(target));
  }

  // Whether the app trusts a key at one of target's addresses, whichever key that is.
  static async knows(folder: string, target: Extract<HostTarget, { kind: 'ssh' }>) {
    const hosts = KnownHosts.namesOf(HostLine.knownHostsLine(target));
    return (await KnownHosts.trustedLines(folder)).some((line) => KnownHosts.namesOf(line).some((host) => hosts.includes(host)));
  }

  // The addresses that a line of known_hosts is for, as it names them.
  private static namesOf(line: string) {
    return line.split(' ')[0]?.split(',') ?? [];
  }

  // The lines of the app's known_hosts file, a host's key each, or none before it has one.
  private static async trustedLines(folder: string) {
    try {
      return (await fs.promises.readFile(KnownHosts.file(folder), 'utf8')).split(/\r?\n/).filter((line) => line.trim());
    } catch {
      return [];
    }
  }
}
