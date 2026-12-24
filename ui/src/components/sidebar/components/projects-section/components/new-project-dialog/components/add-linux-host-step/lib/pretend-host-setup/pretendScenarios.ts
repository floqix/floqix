import type { SetupStepState } from '../../../../lib/setupStepStyles.ts';
import { HostSetupSteps, type SetupStepId } from '../hostSetupSteps.ts';
import type { LinuxHost } from '../interfaces/LinuxHost.ts';
import type { SetupOutputLine } from '../interfaces/SetupOutputLine.ts';
import type { SetupStep } from '../interfaces/SetupStep.ts';

// The ways a pretend setup can go, as the design review played them: a new computer,
// which installs everything and then waits for Claude to be signed in; one already set
// up, where Claude Code is installed and signed in, and the server can run only until
// the user logs out; one where Claude Code won't install, until Try again; and one that
// doesn't answer at first, as when Connect is pressed before the line has run.
export type PretendScenario = 'fresh' | 'ready' | 'fails' | 'silent';

// What the user did, in seconds after Connect: pressed Try again, or signed Claude in,
// which a new computer's setup does by itself a few seconds after it starts to wait.
export type PretendActions = { retryAt?: number; signedInAt?: number };

// At t seconds after Connect, a step changes (set) or prints a line (line), or a
// download's progress runs from t to rampTo.
type PretendEvent = {
  t: number;
  id: SetupStepId;
  set?: Partial<Pick<SetupStep, 'state' | 'checking' | 'version' | 'found' | 'problem' | 'started' | 'attempt'>>;
  line?: SetupOutputLine;
  rampTo?: number;
};

// A step's lines as the scenarios write them: [kind, text].
type Lines = [SetupOutputLine['kind'], string][];

// What a pretend setup's steps are at each moment, in each scenario, from the events
// that play it: when each step starts and ends, what it prints on the way, and what it
// finds. PretendHostSetup asks for the steps as they are now, many times a second.
export class PretendScenarios {
  // How long the new computer's setup waits for Claude to be signed in before it signs
  // in by itself, in seconds.
  private static readonly SIGN_IN_AFTER_S = 6;

  // The steps of scenario at t seconds after Connect, for host, after actions.
  static stepsAt(scenario: PretendScenario, host: LinuxHost, t: number, actions: PretendActions): SetupStep[] {
    const events = PretendScenarios.events(scenario, host, actions).sort((a, b) => a.t - b.t);
    const steps = HostSetupSteps.ORDER.map(PretendScenarios.newStep);
    const byId = new Map(steps.map((step) => [step.id, step]));
    const ends = new Map<SetupStepId, number>();
    const ramps = new Map<SetupStepId, [number, number]>();
    for (const event of events) {
      if (event.t > t) break;
      const step = byId.get(event.id);
      if (!step) continue;
      if (event.set) Object.assign(step, event.set);
      if (event.line) step.output.push(event.line);
      if (event.rampTo !== undefined) ramps.set(event.id, [event.t, event.rampTo]);
      if (event.set?.state && event.set.state !== 'running') ends.set(event.id, event.t);
      if (event.set?.state === 'running') ends.delete(event.id);
    }
    for (const step of steps) {
      const ramp = ramps.get(step.id);
      step.progress = ramp && step.state === 'running' ? Math.max(0, Math.min(1, (t - ramp[0]) / (ramp[1] - ramp[0]))) : null;
      // A step waiting on the user counts the wait; one that ended, or failed, stops there.
      const end = step.state === 'needs' ? t : (ends.get(step.id) ?? t);
      step.elapsed = step.started === null ? 0 : Math.max(0, end - step.started);
    }
    return steps;
  }

  // A step that hasn't started.
  private static newStep(id: SetupStepId): SetupStep {
    return { id, state: 'pending', checking: false, version: null, found: null, problem: null, progress: null, started: null, elapsed: 0, output: [], attempt: 1 };
  }

  // The events that play scenario for host, after actions.
  private static events(scenario: PretendScenario, host: LinuxHost, actions: PretendActions): PretendEvent[] {
    const events: PretendEvent[] = [];
    const lines = PretendScenarios.lines(host);
    const run = (id: SetupStepId, t0: number, duration: number, end: SetupStepState, options: { lines: Lines; set?: PretendEvent['set']; download?: boolean; checking?: boolean }) =>
      PretendScenarios.step(events, id, t0, duration, end, options);
    if (scenario === 'silent') {
      events.push({ t: 0, id: 'reach', set: { state: 'running', started: 0 } });
      events.push({ t: 0.4, id: 'reach', line: { kind: 'command', text: `ssh -p ${host.port} ${host.user}@${host.address}` } });
      events.push({ t: 3.4, id: 'reach', line: { kind: 'error', text: `ssh: connect to host ${host.address} port ${host.port}: Connection refused` } });
      events.push({ t: 5.5, id: 'reach', line: { kind: 'note', text: 'Trying again every 3 seconds' } });
      events.push({ t: 10.6, id: 'reach', line: { kind: 'command', text: `ssh -p ${host.port} ${host.user}@${host.address}` } });
      events.push({ t: 11, id: 'reach', line: { kind: 'output', text: lines.reach[1][1] }, set: { state: 'done' } });
    }
    let t = scenario === 'silent' ? 11.05 : run('reach', 0, scenario === 'ready' ? 0.9 : 1.2, 'done', { lines: lines.reach });
    if (scenario !== 'silent') t += 0.05;
    t = run('verify', t, 0.5, 'done', { lines: lines.verify }) + 0.05;
    t = run('system', t, 0.6, 'done', { lines: lines.system, set: { found: 'Ubuntu 24.04 · x86-64 · systemd' } }) + 0.05;
    t = run('node', t, scenario === 'fresh' ? 3.4 : 3, 'done', { lines: lines.node, download: true }) + 0.05;
    t = run('server', t, 0.8, 'done', { lines: lines.server, download: true }) + 0.05;
    if (scenario === 'fresh') {
      t = run('claude', t, 3.6, 'done', { lines: lines.claudeInstalled }) + 0.05;
      t = run('signin', t, 0.7, 'needs', { lines: lines.signInWaiting });
      const signedIn = actions.signedInAt !== undefined && actions.signedInAt >= t ? actions.signedInAt : t + PretendScenarios.SIGN_IN_AFTER_S;
      lines.signedIn.forEach(([kind, text], i) => events.push({ t: signedIn - 0.2 + i * 0.1, id: 'signin', line: { kind, text } }));
      events.push({ t: signedIn, id: 'signin', set: { state: 'done' } });
      run('service', signedIn + 0.1, 1, 'done', { lines: lines.serviceStarted });
    } else if (scenario === 'fails') {
      t = run('claude', t, 1.8, 'failed', {
        lines: lines.claudeFailed,
        set: { problem: `${host.address} couldn't reach claude.ai, where Anthropic's installer downloads it from.` },
      });
      if (actions.retryAt !== undefined && actions.retryAt >= t) {
        events.push({ t: actions.retryAt, id: 'claude', line: { kind: 'note', text: 'Trying again' }, set: { attempt: 2, problem: null } });
        t = run('claude', actions.retryAt, 3.2, 'done', { lines: lines.claudeInstalled }) + 0.05;
        t = run('signin', t, 0.6, 'found', { lines: lines.signedIn }) + 0.05;
        run('service', t, 1, 'done', { lines: lines.serviceStarted });
      }
    } else {
      t = run('claude', t, 0.6, 'found', { lines: lines.claudeFound, checking: true }) + 0.05;
      t = run('signin', t, 0.6, 'found', { lines: lines.signedIn }) + 0.05;
      run('service', t, 1, scenario === 'ready' ? 'warning' : 'done', { lines: scenario === 'ready' ? lines.serviceWarned : lines.serviceStarted });
    }
    return events;
  }

  // The events of a step that starts at t0 and lasts duration, printing its lines along
  // the way, and ends in state end. Returns when it ends.
  private static step(
    events: PretendEvent[],
    id: SetupStepId,
    t0: number,
    duration: number,
    end: SetupStepState,
    options: { lines: Lines; set?: PretendEvent['set']; download?: boolean; checking?: boolean },
  ) {
    const version = PretendScenarios.VERSIONS[id] ?? null;
    events.push({ t: t0, id, set: { state: 'running', started: t0, checking: options.checking ?? false, version: id === 'claude' ? null : version }, ...(options.download ? { rampTo: t0 + duration } : {}) });
    options.lines.forEach(([kind, text], i) => events.push({ t: t0 + (duration * (i + 0.5)) / options.lines.length, id, line: { kind, text } }));
    events.push({ t: t0 + duration, id, set: { state: end, checking: false, ...(end === 'done' || end === 'found' ? { version } : {}), ...options.set } });
    return t0 + duration;
  }

  // The versions the pretend installs or finds.
  private static readonly VERSIONS: Partial<Record<SetupStepId, string>> = { node: '24.13.0', server: '1.4.7', claude: '2.1.353' };

  // What each step runs on host, and what it prints, as the real setup would.
  private static lines(host: LinuxHost): Record<string, Lines> {
    const at = `${host.user}@${host.address}`;
    const service = [
      ['note', 'Wrote ~/.config/systemd/user/floqix.service'],
      ['command', 'systemctl --user enable --now floqix'],
      ['output', 'Created symlink ~/.config/systemd/user/default.target.wants/floqix.service'],
      ['command', `loginctl enable-linger ${host.user}`],
    ] satisfies Lines;
    return {
      reach: [
        ['command', `ssh -p ${host.port} ${at}`],
        ['output', 'Connected. Host key ED25519 SHA256:pV0cJx3kQm9TzR1bWn7sYd4HfL2aE8uG6oNi5Kw3Zc0'],
      ],
      verify: [
        ['command', 'cat ~/.floqix/pairing'],
        ['output', '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5'],
        ['note', `Matches the code this app made. The app trusts ${host.address}'s key from now on.`],
      ],
      system: [
        ['command', 'uname -sm'],
        ['output', 'Linux x86_64'],
        ['command', '. /etc/os-release && echo "$PRETTY_NAME"'],
        ['output', 'Ubuntu 24.04.1 LTS'],
        ['command', 'systemctl --user is-system-running'],
        ['output', 'running'],
      ],
      node: [
        ['note', 'Downloading node-v24.13.0-linux-x64.tar.xz from nodejs.org, on this computer'],
        ['note', "Checked its SHA-256 against nodejs.org's SHASUMS256.txt"],
        ['command', 'tar -xJf - -C ~/.floqix/node --strip-components=1'],
        ['command', '~/.floqix/node/bin/node --version'],
        ['output', 'v24.13.0'],
      ],
      server: [
        ['note', 'Sending floqix-host-1.4.7.tar.gz, 96 KB'],
        ['command', 'tar -xzf - -C ~/.floqix/server/1.4.7'],
        ['command', '~/.floqix/bin/floqix --version'],
        ['output', '1.4.7'],
      ],
      claudeInstalled: [
        ['command', 'curl -fsSL https://claude.ai/install.sh | bash'],
        ['output', 'Setting up Claude Code...'],
        ['output', 'Claude Code successfully installed!'],
        ['output', '  Version: 2.1.353'],
        ['output', '  Location: ~/.local/bin/claude'],
      ],
      claudeFound: [
        ['command', 'claude --version'],
        ['output', '2.1.353 (Claude Code)'],
      ],
      claudeFailed: [
        ['command', 'curl -fsSL https://claude.ai/install.sh | bash'],
        ['error', 'curl: (6) Could not resolve host: claude.ai'],
        ['note', 'The installer stopped with exit code 6.'],
      ],
      signInWaiting: [
        ['command', 'claude auth status'],
        ['output', '{ "loggedIn": false }'],
        ['note', 'Checking again every 5 seconds'],
      ],
      signedIn: [
        ['command', 'claude auth status'],
        ['output', '{ "loggedIn": true, "authMethod": "claude.ai" }'],
      ],
      serviceStarted: service,
      serviceWarned: [...service, ['error', 'Could not enable linger: Access denied']],
    };
  }
}
