// Gets the host server running on an SSH host, as a systemd service of the user's. The app's
// command has put its files there (see site/host.sh and packaging/ssh-host/install.sh), and
// runs setup from them. The service's unit names the version of those files (build) and the
// port, so a service that runs with the unit it would get now is left as it is, with every
// claude that runs on it, as a container from the same image is.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PortCheck } from '../../portCheck.ts';
import { ServerSettings } from '../../server-settings/serverSettings.ts';
import { SetupProblem } from '../../setupProblem.ts';
import { SshPidFile } from '../../sshPidFile.ts';
import { HostServerSetup } from '../hostServerSetup.ts';
import { SystemdService } from './systemdService.ts';

export class SshHostSetup extends HostServerSetup {
  // The service's unit, as the files have it, without what differs from one host to the next.
  private static readonly UNIT = fileURLToPath(new URL('../../../packaging/ssh-host/floqix.service', import.meta.url));

  readonly name = 'This host';

  private readonly service = new SystemdService('floqix.service');
  private readonly command: string;
  private readonly build: string;
  private asked = 0;

  // For the host server that command runs, by its path, whose files are of the version build.
  constructor(command: string, build: string) {
    super();
    this.command = command;
    this.build = build;
  }

  // A port that something else listens on is refused before the service stops, so it goes on
  // as it was. The one it listens on itself is its own to keep, but a service that runs may not
  // have got its port, when another program took it first as the host booted.
  async start(port: number) {
    if (port < 1024) throw new SetupProblem(`The Floqix server can't listen on port ${port}, as it doesn't run as root. Enter a port from 1024 up in the app, then run the command it shows.`);
    this.asked = port;
    const unit = SshHostSetup.unitOf(fs.readFileSync(SshHostSetup.UNIT, 'utf8'), this.build, port);
    const before = this.service.isRunning() ? this.service.unit() : null;
    const isUpToDate = before === unit;
    const hasPort = isUpToDate ? SshPidFile.exists(ServerSettings.DATA) : SshHostSetup.listensOn(before, port);
    if (!hasPort && !(await PortCheck.isFree(port))) throw HostServerSetup.portInUse(port);
    if (isUpToDate) return;
    console.log(before === null ? 'Starting the Floqix server, now and each time this host boots…' : 'Restarting the Floqix server…');
    this.service.install(unit);
    this.service.restart();
  }

  // Whether a service that runs with unit, or none (null), is to have its SSH server on port.
  static listensOn(unit: string | null, port: number) {
    return unit?.split(/\s/).includes(`HOST_SERVER_SSH_PORT=${port}`) ?? false;
  }

  // When the SSH server doesn't start because another program has its port, that's what's wrong.
  // start can't tell for a service of another version, which it takes to have the port that its
  // unit says.
  async authorize(key: string, code: string | null) {
    const env = { ...process.env, HOST_SERVER_SSH_PORT: String(this.asked), ...(code && { FLOQIX_PAIRING: code }) };
    const ran = spawnSync(this.command, ['authorize', key], { env, encoding: 'utf8' });
    if (!SshPidFile.exists(ServerSettings.DATA) && !(await PortCheck.isFree(this.asked))) throw HostServerSetup.portInUse(this.asked);
    return { exitCode: ran.status ?? 1, stdout: ran.stdout ?? '', why: ran.error?.message ?? ran.stderr.trim() };
  }

  async port() {
    return this.asked;
  }

  // The service's unit, from the one in the files (template), with the version of the files
  // (build) and the port in the environment it gives the host server.
  static unitOf(template: string, build: string, port: number) {
    return template.replace('[Service]\n', `[Service]\nEnvironment=HOST_SERVER_BUILD=${build} HOST_SERVER_SSH_PORT=${port}\n`);
  }
}
