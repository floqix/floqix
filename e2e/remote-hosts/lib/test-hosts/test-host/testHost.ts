import { Wait } from '../../../../lib/wait.ts';
import { Docker } from '../../docker.ts';
import { PreparedFiles } from '../../preparedFiles.ts';
import { Programs } from '../../programs.ts';
import type { TestNetwork } from '../../testNetwork.ts';
import type { InstalledHostServer } from '../host-servers/installedHostServer.ts';
import type { HostDisk } from '../hostDisk.ts';
import { HostFirewall } from './hostFirewall.ts';
import type { CommandRun } from '../interfaces/CommandRun.ts';
import type { ProgramResult } from '../../interfaces/ProgramResult.ts';
import { TerminalText } from './terminalText.ts';

// A Linux host of a test's own, on the test's network, that the app sets up and runs Claude
// on for real: a container in the runner's Docker that runs systemd, as a host does (see
// prepare/host-images/Dockerfile), with a user, dev, who may use sudo. What a test has go
// wrong there goes wrong for real, such as another program listening on the port. What
// differs between the app's two kinds of host is in SshTestHost and ContainerTestHost.
export abstract class TestHost {
  // What the app calls this kind of host: SSH host or container.
  abstract readonly kind: string;
  // The app's host server there, once its command has installed it.
  abstract readonly server: InstalledHostServer;
  readonly firewall = new HostFirewall(this);
  // Its image, one of the Dockerfile's targets, and what its first process runs, or systemd.
  protected abstract readonly image: string;
  protected readonly program: string[] = [];

  // Where the app reaches it, which only changeAddress changes.
  address: string;
  // Its name in the runner's Docker.
  protected readonly name: string;
  private readonly network: TestNetwork;

  constructor(network: TestNetwork) {
    this.network = network;
    this.address = network.newAddress();
    this.name = `${network.name}-${this.address.split('.').at(-1)}`;
  }

  // Creates it, and resolves once it has booted.
  async start() {
    const place = ['--network', this.network.name, '--ip', this.address, '--hostname', this.name];
    const systemd = ['--privileged', '--cgroupns=private', ...['/run', '/run/lock', '/tmp'].flatMap((folder) => ['--tmpfs', folder])];
    const volumes = this.volumes().flatMap((volume) => ['--volume', volume]);
    await Docker.check('run', '--detach', '--name', this.name, ...place, ...systemd, ...volumes, this.image, ...this.program);
    await this.untilBooted();
  }

  // ---- What you do there ------------------------------------------------------------------

  // Runs command there, such as the app's, as you do: logged in over SSH as user, in a
  // terminal, with password typed when sudo asks for it.
  async run(command: string, { user = 'dev', password }: { user?: string; password?: string } = {}) {
    const options = ['StrictHostKeyChecking=no', 'UserKnownHostsFile=/dev/null', 'LogLevel=ERROR'].flatMap((option) => ['-o', option]);
    return TestHost.commandRun(await Programs.run('ssh', ['-tt', '-i', PreparedFiles.USER_KEY, ...options, `${user}@${this.address}`, command], password));
  }

  // The same, for a host with no SSH server: at its own console, as dev.
  async runAtConsole(command: string) {
    return TestHost.commandRun(await Docker.run('exec', '--tty', '--user', 'dev', '--workdir', '/home/dev', this.name, 'bash', '-c', command));
  }

  // Runs script there as root, and resolves with what it printed.
  root(script: string) {
    return Docker.check('exec', this.name, 'bash', '-c', script);
  }

  // Runs script there as dev, with dev's own systemd in reach, and resolves with what it
  // printed.
  user(script: string) {
    return Docker.check('exec', '--user', 'dev', this.name, 'bash', '-c', `cd; export XDG_RUNTIME_DIR=/run/user/$(id -u); ${script}`);
  }

  // Shuts it down, as its power button does.
  async shutDown() {
    await Docker.check('stop', this.name);
  }

  // Boots it again.
  async bootAgain() {
    await Docker.check('start', this.name);
    await this.untilBooted();
  }

  // Gives it another address while it's shut down, as a cloud may give a host that was stopped.
  async changeAddress() {
    await Docker.check('network', 'disconnect', this.network.name, this.name);
    this.address = this.network.newAddress();
    await Docker.check('network', 'connect', '--ip', this.address, this.network.name, this.name);
  }

  // Puts what the app's host server is installed on, on a disk of its own of the size given,
  // before the app sets the host up.
  abstract serverDisk(size: string): Promise<HostDisk>;

  // Installs it anew, at the same address, with nothing of what was on it.
  async reinstall() {
    await this.remove();
    await this.start();
  }

  // Has the host run out of memory as soon as a program runs there whose name and arguments
  // pattern finds, and Linux then kills that, as it kills what uses the most. It's Linux that
  // does, by its out-of-memory killer: rather than use up the memory, which is the runner's,
  // this has it act as if that were used up, and take that program first.
  async runOutOfMemory(pattern: string) {
    const program = `^([^ ]*/)?${pattern}`;
    await this.root(`until pid=$(pgrep --newest --full '${program}'); do sleep 0.1; done; echo 1000 >/proc/$pid/oom_score_adj && echo f >/proc/sysrq-trigger`);
  }

  // Has program, a command line, run there as root, and resolves once it listens on port.
  async listen(port: number, program: string) {
    await Docker.check('exec', '--detach', this.name, 'bash', '-c', program);
    await this.untilListening(port);
  }

  // Has another program there wait until port is free, and then listen on it at once, before
  // what had it can again, until stopListening ends it: as a service does that's given the
  // same port, and that systemd starts again and again until it gets it.
  async listenOnceFree(port: number) {
    const program = `import socket, time
while True:
    try:
        listener = socket.create_server(("", ${port}))
        break
    except OSError:
        time.sleep(0.01)
time.sleep(3600)`;
    await Docker.check('exec', '--detach', this.name, 'python3', '-c', program);
  }

  // Ends what listenOnceFree has run there.
  async stopListening() {
    await this.root('pkill --exact python3');
  }

  // Has program, a command line, run there as root each time it boots, and listen on port
  // before anything of Docker's or of dev's starts.
  async listenFromBoot(port: number, program: string) {
    const dev = (await this.root('id --user dev')).trim();
    const unit = `[Unit]
Before=docker.service user@${dev}.service
[Service]
ExecStart=${program}
ExecStartPost=/bin/sh -c 'until ss --listening --tcp --numeric | grep -q :${port}; do sleep 0.1; done'
[Install]
WantedBy=multi-user.target`;
    await this.root(`cat >/etc/systemd/system/from-boot.service <<'END' && systemctl enable from-boot.service\n${unit}\nEND`);
  }

  // ---- For a failed test, and once it's done ----------------------------------------------

  // The end of its logs, without the kernel's, which is the runner's own.
  async log() {
    const { printed } = await Docker.run('exec', this.name, 'journalctl', '--no-pager', '--lines=150', '_TRANSPORT=syslog', '+', '_TRANSPORT=stdout', '+', '_TRANSPORT=journal');
    return printed;
  }

  // Removes it, with its disk. On a busy runner, what runs there can take longer to end than
  // Docker waits for, which then leaves it there and says so, so this asks until it's gone.
  async remove() {
    await Wait.until(`Docker to remove ${this.name}`, () => Docker.check('rm', '--force', '--volumes', this.name));
  }

  // ---- How it's done ----------------------------------------------------------------------

  // The volumes and files it's created with: Docker keeps its images and its containers on
  // volumes, as it can't on a container's own disk.
  protected volumes() {
    return [`${this.network.resolvConf}:/etc/resolv.conf`, '/var/lib/docker', '/var/lib/containerd'];
  }

  // docker says where its help is after whatever it says.
  private static commandRun({ exitCode, printed }: ProgramResult): CommandRun {
    return { exitCode, said: TerminalText.lastLine(printed.replace(/^Run 'docker run --help'.*/m, '')) };
  }

  // Resolves once it has booted: once its systemd has started everything.
  protected async untilBooted() {
    await this.root('until systemctl is-system-running | grep -qE "running|degraded"; do sleep 0.1; done');
  }

  // Resolves once something listens on port there.
  protected async untilListening(port: number) {
    await Wait.until(`something to listen on port ${port}`, async () => (await this.root(`ss --listening --tcp --numeric --no-header 'sport = :${port}'`)) !== '', { interval: 200 });
  }
}
