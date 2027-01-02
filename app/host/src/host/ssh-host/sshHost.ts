// An SSH host, on which the host server runs directly, as one of its users, as a systemd service
// of theirs, with the environment that a terminal of theirs has. The app's command has put the
// server's files there (see site/host.sh and packaging/ssh-host/install.sh), and runs
// host-server setup from them, which sets the host up (see Host). The service's unit names the
// version of those files (ServerSettings.BUILD) and the port, so a service that runs with the
// unit it would get now is left as it is, with every claude that runs on it, as a container from
// the same image is. A server that updates itself has its service given the unit of its new
// files (installService).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { ServerSettings } from '../../server-settings/serverSettings.ts';
import { SshServer } from '../../ssh-server/sshServer.ts';
import { Host } from '../host.ts';
import type { SetupOptions } from '../interfaces/SetupOptions.ts';
import { SetupProblem } from '../setupProblem.ts';
import { LoginEnvironment } from './loginEnvironment.ts';
import { SystemdService } from './systemdService.ts';

export class SshHost extends Host {
  // The service's unit, as the files have it, without what differs from one host to the next.
  private static readonly UNIT = fileURLToPath(new URL('../../../packaging/ssh-host/floqix.service', import.meta.url));

  readonly name = 'This host';

  private readonly service = new SystemdService('floqix.service');
  private readonly sshServer = new SshServer(ServerSettings.DATA);

  // Has this program, and all it runs from now on, take on the environment that a terminal of
  // the user's has (see LoginEnvironment).
  static enterLoginEnvironment() {
    return LoginEnvironment.enter();
  }

  // A port that something else listens on is refused before the service stops, so it goes on
  // as it was. The one it listens on itself is its own to keep, but a service that runs may not
  // have got its port, when another program took it first as the host booted.
  protected async startServer({ port }: SetupOptions) {
    if (port < 1024) throw new SetupProblem(`The Floqix server can't listen on port ${port}, as it doesn't run as root. Enter a port from 1024 up in the app, then run the command it shows.`);
    const unit = SshHost.unitOn(port);
    const before = this.service.isRunning() ? this.service.unit() : undefined;
    const isUpToDate = before === unit;
    const hasPort = isUpToDate ? this.sshServer.isListening() : SshHost.portOf(before) === port;
    if (!hasPort && !(await SshServer.canListenOn(port))) throw SetupProblem.portInUse(port);
    if (isUpToDate) return;
    console.log(before === undefined ? 'Starting the Floqix server, now and each time this host boots…' : 'Restarting the Floqix server…');
    this.service.install(unit);
    this.service.restart();
  }

  // When the SSH server doesn't start because another program has its port, that's what's wrong.
  // startServer can't tell for a service of another version, which it takes to have the port
  // that its unit says.
  protected async authorize({ key, port, code }: SetupOptions) {
    const env = { ...process.env, HOST_SERVER_SSH_PORT: String(port), ...(code && { FLOQIX_PAIRING: code }) };
    const ran = spawnSync(ServerSettings.COMMAND, ['authorize', key], { env, encoding: 'utf8' });
    if (!this.sshServer.isListening() && !(await SshServer.canListenOn(port))) throw SetupProblem.portInUse(port);
    return { exitCode: ran.status ?? 1, stdout: ran.stdout ?? '', why: ran.error?.message ?? ran.stderr.trim() };
  }

  protected async sshPort(port: number) {
    return port;
  }

  // Gives the service the unit that goes with these files, on the port it has, without
  // restarting it: the server that runs, which has just updated itself to them, does that once
  // it has told the app.
  installService() {
    const port = SshHost.portOf(this.service.unit());
    if (port === undefined) throw new SetupProblem("The Floqix server hasn't been set up on this host. Run the command that the app shows, which sets it up.");
    this.service.install(SshHost.unitOn(port));
  }

  // The port that a service whose unit is unit has its SSH server on, or undefined when it has
  // no unit.
  static portOf(unit?: string) {
    const port = unit && /\sHOST_SERVER_SSH_PORT=(\d+)\s/.exec(unit)?.[1];
    return port ? Number(port) : undefined;
  }

  // The unit that goes with these files, for the service to have its SSH server on port.
  private static unitOn(port: number) {
    return SshHost.unitOf(fs.readFileSync(SshHost.UNIT, 'utf8'), ServerSettings.BUILD, port);
  }

  // The service's unit, from the one in the files (template), with the version of the files
  // (build) and the port in the environment it gives the host server.
  static unitOf(template: string, build: string, port: number) {
    return template.replace('[Service]\n', `[Service]\nEnvironment=HOST_SERVER_BUILD=${build} HOST_SERVER_SSH_PORT=${port}\n`);
  }
}
