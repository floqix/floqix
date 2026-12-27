// A service that the user's own systemd runs, from boot, as lingering is on for them (see
// site/host.sh): its unit, and starting it.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { SetupProblem } from '../../setupProblem.ts';

export class SystemdService {
  private static readonly FOLDER = path.join(os.homedir(), '.config', 'systemd', 'user');

  private readonly name: string;

  // The service whose unit is called name, such as floqix.service.
  constructor(name: string) {
    this.name = name;
  }

  isRunning() {
    return SystemdService.systemctl('is-active', '--quiet', this.name).status === 0;
  }

  // The text of its unit, or undefined when it has none yet.
  unit() {
    return fs.existsSync(this.file()) ? fs.readFileSync(this.file(), 'utf8') : undefined;
  }

  // Gives it unit, the text of its unit, and has it start each time the host boots.
  install(unit: string) {
    fs.mkdirSync(SystemdService.FOLDER, { recursive: true });
    fs.writeFileSync(this.file(), unit);
    this.run('daemon-reload');
    this.run('enable', '--quiet', this.name);
  }

  // Starts it, stopping it first when it runs.
  restart() {
    this.run('restart', this.name);
  }

  private file() {
    return path.join(SystemdService.FOLDER, this.name);
  }

  private run(...args: string[]) {
    const ran = SystemdService.systemctl(...args);
    if (ran.status !== 0) throw new SetupProblem(`systemctl --user ${args.join(' ')} failed: ${ran.error?.message ?? ran.stderr.trim()}`);
  }

  private static systemctl(...args: string[]) {
    return spawnSync('systemctl', ['--user', ...args], { encoding: 'utf8' });
  }
}
