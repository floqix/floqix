// An SSH host for the check of one (check.ts, in the folder above): a container that
// runs systemd, as a Linux host does, with OpenSSH's server installed and a user, dev, who may
// use sudo. site/host.sh runs there as the app's command runs it, but for where it downloads
// the host server from, which is this checkout's own.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { CheckArchive } from '../../checkArchive.ts';
import { CheckResources } from '../../checkResources.ts';
import { DockerCli } from '../../dockerCli.ts';
import type { Distribution } from './Distribution.ts';

export class CheckSshHost {
  // Where host.sh downloads the host server from there.
  private static readonly ARCHIVE = '/check/host-server.tar.gz';
  private static readonly HOST_SCRIPT = fileURLToPath(new URL('../../../../../site/host.sh', import.meta.url));

  // The distributions it can run: their packages and their OpenSSH differ.
  static readonly DISTRIBUTIONS = new Map<string, Distribution>([
    [
      'ubuntu',
      {
        image: 'ubuntu:24.04',
        install: 'apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends systemd systemd-sysv libpam-systemd dbus openssh-server sudo curl ca-certificates procps',
      },
    ],
    [
      'fedora',
      {
        image: 'fedora:43',
        install: 'dnf install -y --setopt=install_weak_deps=False systemd dbus-broker openssh-server openssh-clients sudo curl tar gzip util-linux shadow-utils procps-ng',
      },
    ],
  ]);

  // The distribution called name, of those it can run. Throws when it can't run that one.
  static distributionOf(name: string) {
    const distribution = CheckSshHost.DISTRIBUTIONS.get(name);
    if (!distribution) throw new Error(`There's no distribution called ${name} to check, only ${[...CheckSshHost.DISTRIBUTIONS.keys()].join(', ')}.`);
    return distribution;
  }

  // Where dev's host server finds a newer version of itself (see offerUpdate), and what adds that
  // to its environment: a drop-in of its systemd service, as setup writes the service's unit.
  private static readonly NEWER_ARCHIVE = '/check/newer.tar.gz';
  private static readonly DROP_IN = '~/.config/systemd/user/floqix.service.d';

  private readonly name: string;

  // The host whose container and image are both called name.
  constructor(name: string) {
    this.name = name;
  }

  // Builds distribution's image, and starts the host from it, with the host server's files and
  // site/host.sh in /check, once its systemd runs.
  start({ image, install }: Distribution) {
    const dockerfile = `FROM ${image}\nRUN ${install}\nRUN useradd --create-home --shell /bin/bash dev && echo 'dev ALL=(ALL) NOPASSWD: ALL' >/etc/sudoers.d/dev\nSTOPSIGNAL SIGRTMIN+3\nCMD ["/sbin/init"]\n`;
    CheckSshHost.docker(['build', '--label', CheckResources.labelOf(this.name), '-t', this.name, '-'], dockerfile);
    const tmpfs = ['/run', '/run/lock', '/tmp'].flatMap((folder) => ['--tmpfs', folder]);
    DockerCli.run(['run', '-d', '--name', this.name, '--label', CheckResources.labelOf(this.name), '--privileged', '--cgroupns=private', ...tmpfs, this.name]);
    this.root('until systemctl is-system-running | grep -qE "running|degraded"; do sleep 0.2; done');
    this.copyFiles();
  }

  // Runs the app's command as user, for the app whose public key is key, with the pairing
  // code (code), and on port, when it isn't the usual one. Gives how it ended and what it
  // printed.
  setUp(user: string, key: string, code: string, port = '') {
    const script = 'sudo sh -c "$(cat /check/host.sh)" floqix "$1" $2';
    const ran = spawnSync('docker', ['exec', '-i', '-u', user, this.name, 'sh', '-c', script, 'sh', key, port], { encoding: 'utf8', input: `${code}\n` });
    if (ran.error) throw new Error(`Couldn't run docker: ${ran.error.message}`);
    return { status: ran.status, printed: `${ran.stdout}${ran.stderr}` };
  }

  // Runs script there as root, and gives what it printed.
  root(script: string) {
    return DockerCli.run(['exec', this.name, 'sh', '-c', script]).trim();
  }

  // Runs script there as user, who can reach their own systemd, and gives what it printed.
  as(user: string, script: string) {
    return DockerCli.run(['exec', '-u', user, this.name, 'sh', '-c', `cd; export XDG_RUNTIME_DIR=/run/user/$(id -u); ${script}`]).trim();
  }

  // What dev's host server answers each of requests, lines of JSON, over a connection as the
  // app's, which stays open for seconds after them, for the answers to come. When there's no
  // server to reach, as while it restarts, it answers none.
  ask(requests: string[], seconds: number): unknown[] {
    const lines = requests.map((request) => `'${request}'`).join(' ');
    const printed = this.as('dev', `(printf '%s\\n' ${lines}; sleep ${seconds}) | ~/.floqix/bin/floqix connect 2>/dev/null || true`);
    return printed.split('\n').filter(Boolean).map((line) => JSON.parse(line));
  }

  // Has dev's host server find archive as its latest version, from when it next starts, which
  // is now.
  offerUpdate(archive: Buffer) {
    DockerCli.writeFile(this.name, CheckSshHost.NEWER_ARCHIVE, archive);
    const environment = `[Service]\\nEnvironment=HOST_SERVER_ARCHIVE=file://${CheckSshHost.NEWER_ARCHIVE}\\n`;
    this.as('dev', `mkdir -p ${CheckSshHost.DROP_IN} && printf '${environment}' >${CheckSshHost.DROP_IN}/check.conf && systemctl --user daemon-reload && systemctl --user restart floqix`);
  }

  // Has the app's command set a host up with what offerUpdate offered, from now on.
  publishUpdate() {
    this.root(`cp ${CheckSshHost.NEWER_ARCHIVE} ${CheckSshHost.ARCHIVE}`);
  }

  // The process ID of dev's host server.
  serverPid() {
    return this.as('dev', 'systemctl --user show -p MainPID --value floqix');
  }

  private copyFiles() {
    const script = fs.readFileSync(CheckSshHost.HOST_SCRIPT, 'utf8').replaceAll('\r', '');
    DockerCli.writeFile(this.name, CheckSshHost.ARCHIVE, CheckArchive.pack());
    DockerCli.writeFile(this.name, '/check/host.sh', script.replace(/^SERVER_URL=.*$/m, `SERVER_URL=file://${CheckSshHost.ARCHIVE}`));
  }

  // Runs docker with args, giving it input.
  private static docker(args: string[], input: string | Buffer) {
    const ran = spawnSync('docker', args, { input, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
    if (ran.error) throw new Error(`Couldn't run docker: ${ran.error.message}`);
    if (ran.status !== 0) throw new Error(`docker ${args[0]} failed:\n${`${ran.stdout}${ran.stderr}`.trim().split('\n').slice(-30).join('\n')}`);
  }
}
