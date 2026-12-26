// An SSH host for the check of one (check.ts, in the folder above): a container that
// runs systemd, as a Linux host does, with OpenSSH's server installed and a user, dev, who may
// use sudo. site/host.sh runs there as the app's command runs it, but for where it downloads
// the host server from, which is this checkout's own.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CheckResources } from '../../checkResources.ts';
import { DockerCli } from '../../dockerCli.ts';
import type { Distribution } from './Distribution.ts';

export class CheckSshHost {
  private static readonly PACK = fileURLToPath(new URL('../../../packaging/ssh-host/pack.sh', import.meta.url));
  private static readonly HOST_SCRIPT = fileURLToPath(new URL('../../../../../site/host.sh', import.meta.url));

  // The distributions it can run: their packages and their OpenSSH differ.
  static readonly DISTRIBUTIONS: Record<string, Distribution> = {
    ubuntu: {
      image: 'ubuntu:24.04',
      install: 'apt-get update && DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends systemd systemd-sysv libpam-systemd dbus openssh-server sudo curl ca-certificates procps',
    },
    fedora: {
      image: 'fedora:43',
      install: 'dnf install -y --setopt=install_weak_deps=False systemd dbus-broker openssh-server openssh-clients sudo curl tar gzip util-linux shadow-utils procps-ng',
    },
  };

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

  // The process ID of dev's host server.
  serverPid() {
    return this.as('dev', 'systemctl --user show -p MainPID --value floqix');
  }

  private copyFiles() {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-check-'));
    const packed = path.join(folder, 'host-server.tar.gz');
    const ran = spawnSync('sh', [CheckSshHost.PACK, packed], { encoding: 'utf8' });
    if (ran.status !== 0) throw new Error(`pack.sh failed: ${ran.error?.message ?? ran.stderr}`);
    const script = fs.readFileSync(CheckSshHost.HOST_SCRIPT, 'utf8').replaceAll('\r', '');
    this.write('/check/host-server.tar.gz', fs.readFileSync(packed));
    this.write('/check/host.sh', script.replace(/^SERVER_URL=.*$/m, 'SERVER_URL=file:///check/host-server.tar.gz'));
    fs.rmSync(folder, { recursive: true });
  }

  private write(file: string, content: string | Buffer) {
    CheckSshHost.docker(['exec', '-i', this.name, 'sh', '-c', `mkdir -p /check && cat >${file}`], content);
  }

  // Runs docker with args, giving it input.
  private static docker(args: string[], input: string | Buffer) {
    const ran = spawnSync('docker', args, { input, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
    if (ran.error) throw new Error(`Couldn't run docker: ${ran.error.message}`);
    if (ran.status !== 0) throw new Error(`docker ${args[0]} failed:\n${`${ran.stdout}${ran.stderr}`.trim().split('\n').slice(-30).join('\n')}`);
  }
}
