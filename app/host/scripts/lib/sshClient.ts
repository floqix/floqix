// OpenSSH's client in a check's container (check.ts, in container/ and in ssh-host/), which
// logs in to a host server's SSH server, as the app does from another machine, with keys it
// generates.
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { Protocol } from '../../src/protocol/protocol.ts';
import { DockerCli } from './dockerCli.ts';

export class SshClient {
  // The hello that the app starts with, as a line for the host server.
  private static readonly HELLO = `${JSON.stringify({ id: 1, method: 'hello', params: { protocol: Protocol.VERSION } })}\n`;

  // The container it runs in, by its name.
  private readonly from: string;

  constructor(from: string) {
    this.from = from;
  }

  // Generates an app's key, at file in its container, and gives its public key, as the app
  // generates its own (see AppKey in the app).
  generateAppKey(file: string) {
    DockerCli.run(['exec', this.from, 'ssh-keygen', '-q', '-t', 'ed25519', '-N', '', '-C', 'floqix-app', '-f', file]);
    return DockerCli.run(['exec', this.from, 'cat', `${file}.pub`]).trim();
  }

  // Logs in to container's SSH server, as user, with the key at file, trusting only
  // hostKey, as the app does, with extra options, and runs command, or none, with input.
  // Gives how ssh ended and what it printed.
  logIn(
    container: string,
    hostKey: string,
    file: string,
    { user = 'floqix', extra = [], command = [], input = SshClient.HELLO }: { user?: string; extra?: string[]; command?: string[]; input?: string } = {},
  ) {
    const ip = SshClient.addressOf(container);
    DockerCli.run(['exec', this.from, 'sh', '-c', `echo "[${ip}]:2222 ${hostKey}" > /tmp/known_hosts`]);
    const trust = ['-o', 'StrictHostKeyChecking=yes', '-o', 'UserKnownHostsFile=/tmp/known_hosts'];
    const ran = this.ssh(file, trust, [...extra, `${user}@${ip}`, ...command], input);
    return { status: ran.status, stdout: ran.stdout, stderr: ran.stderr };
  }

  // Pairs with container's SSH server as the app does the first time it reaches a host: it
  // logs in with the key at file, trusting the host key the server shows, which ssh keeps in
  // a known_hosts file of its own, says hello and asks the host server to prove the code it
  // was given for key, for a nonce of its own. Gives what the host server answered to pair,
  // the host key ssh was shown, and the nonce.
  pair(container: string, file: string, key: string) {
    const ip = SshClient.addressOf(container);
    DockerCli.run(['exec', this.from, 'rm', '-f', '/tmp/known_hosts_pairing']);
    const nonce = randomBytes(16).toString('hex');
    const pair = `${JSON.stringify({ id: 2, method: 'pair', params: { key, nonce } })}\n`;
    const trust = ['-o', 'StrictHostKeyChecking=accept-new', '-o', 'UserKnownHostsFile=/tmp/known_hosts_pairing'];
    const ran = this.ssh(file, trust, [`floqix@${ip}`], `${SshClient.HELLO}${pair}`);
    const answer: unknown = JSON.parse(ran.stdout.split('\n')[1] ?? 'null');
    const shown = DockerCli.run(['exec', this.from, 'cat', '/tmp/known_hosts_pairing']).trim().split(/\s+/).slice(1, 3).join(' ');
    return { answer, shown, nonce };
  }

  // The IP address of container on Docker's network.
  private static addressOf(container: string) {
    return DockerCli.run(['inspect', '-f', '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}', container]).trim();
  }

  // Runs ssh with the key at file, the options that say which host key it trusts (trust), and
  // where to log in, with what comes before and after it (rest), and gives it input.
  private ssh(file: string, trust: string[], rest: string[], input: string) {
    const options = ['-F', 'none', '-T', '-i', file, '-o', 'IdentitiesOnly=yes', '-o', 'BatchMode=yes', ...trust];
    return spawnSync('docker', ['exec', '-i', this.from, 'ssh', ...options, '-o', 'ConnectTimeout=10', '-p', '2222', ...rest], {
      encoding: 'utf8',
      input,
      timeout: 30000,
    });
  }
}
