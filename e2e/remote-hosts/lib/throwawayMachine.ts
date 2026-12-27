import { execFileSync } from 'node:child_process';

// The machine these tests run on, which has to be one that's thrown away after: they take
// ports, change its /etc/hosts, have its Linux run out of memory, and create and destroy
// containers, networks and images in its Docker, which would break whatever else uses them.
// So they run on GitHub's own runners alone, each a new virtual machine, and refuse to start
// anywhere else, such as on the machine you develop Floqix on, whose containers and hosts are
// in use (see "Testing beside the user" in the repository's CLAUDE.md).
export class ThrowawayMachine {
  // What the name of each container, network and image the tests create starts with.
  static readonly PREFIX = 'test-';

  private static checked = false;

  // Throws unless this is such a machine. Whatever changes the machine asks this first.
  static check() {
    if (ThrowawayMachine.checked) return;
    const problem = ThrowawayMachine.problem(process.env, ThrowawayMachine.containers);
    if (problem !== undefined) throw new Error(`The tests of remote hosts change the machine they run on, so they run on GitHub's own runners alone. ${problem}`);
    ThrowawayMachine.checked = true;
  }

  // Why the machine whose environment is env isn't one that's thrown away after, or
  // undefined when it is. containers gives the names of those in its Docker, which it's
  // asked for only on one of GitHub's runners: any but the tests' own is in use, whatever
  // the environment says.
  static problem(env: NodeJS.ProcessEnv, containers: () => string[]) {
    if (env.GITHUB_ACTIONS !== 'true' || env.RUNNER_ENVIRONMENT !== 'github-hosted') return "This isn't one: start them with gh workflow run e2e.yml.";
    const inUse = containers().filter((name) => !name.startsWith(ThrowawayMachine.PREFIX));
    return inUse.length === 0 ? undefined : `Its Docker has a container that isn't theirs, ${inUse[0]}.`;
  }

  private static containers() {
    const printed = execFileSync('docker', ['ps', '--all', '--format', '{{.Names}}'], { encoding: 'utf8' });
    return printed.split('\n').filter(Boolean);
  }
}
