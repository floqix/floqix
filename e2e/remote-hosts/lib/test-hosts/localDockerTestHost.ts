import fs from 'node:fs';
import path from 'node:path';
import type { LocalPrograms } from '../localPrograms.ts';
import { PreparedFiles } from '../preparedFiles.ts';
import { ContainerTestHost } from './containerTestHost.ts';

// The local machine's own Docker, which the app runs its container in without SSH: a test
// host's, which the docker command reaches from the runner through a socket in a folder that
// the two share. So the app finds it, and Docker goes wrong there, as on any local machine,
// while the runner's own Docker, which runs the tests' hosts, goes on.
export class LocalDockerTestHost extends ContainerTestHost {
  // Where the folder is on the test host.
  private static readonly SHARED = '/shared';

  // The folder, on the runner.
  private readonly folder = fs.mkdtempSync(path.join(PreparedFiles.FOLDER, 'docker-'));

  // Its socket in the folder is root's alone, as the one that Docker's packages set up on Linux
  // is for a user who isn't in Docker's group.
  override async start() {
    await super.start();
    const socket = `[Socket]\\nListenStream=${LocalDockerTestHost.SHARED}/docker.sock\\nSocketGroup=root\\n`;
    const settings = '/etc/systemd/system/docker.socket.d';
    await this.root(`mkdir ${settings} && printf '${socket}' >${settings}/shared.conf && systemctl daemon-reload && systemctl stop docker.service docker.socket && systemctl start docker.service`);
  }

  // Installs the docker command among programs, the local machine's, that runs what it's told
  // to in this Docker.
  installCommand(programs: LocalPrograms) {
    programs.install('docker', `DOCKER_HOST='unix://${path.join(this.folder, 'docker.sock')}' exec '${programs.fileOf('docker')}' "$@"`);
  }

  // Stops Docker, with what it runs, as when it hasn't been started.
  async stopDocker() {
    await this.root(`systemctl stop docker.socket docker containerd && rm -f ${LocalDockerTestHost.SHARED}/docker.sock`);
  }

  // Starts Docker, whose socket is root's alone again.
  async startDocker() {
    await this.root('systemctl start containerd docker');
  }

  // Lets you use it, as adding you to Docker's group does.
  async allowYou() {
    await this.root(`chmod a+rw ${LocalDockerTestHost.SHARED}/docker.sock`);
  }

  override async remove() {
    await super.remove();
    fs.rmSync(this.folder, { recursive: true, force: true });
  }

  protected override volumes() {
    return [...super.volumes(), `${this.folder}:${LocalDockerTestHost.SHARED}`];
  }
}
