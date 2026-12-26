import type { SetupPhase } from './interfaces/SetupPhase';

// Which host the demos set up: a container on a remote host, an SSH host, or a container on
// the local machine.
export type DemoKind = 'remote-container' | 'ssh-host' | 'local-container';

// The numbered steps of Add a container and Add a host in the setup steps review, for each kind
// of host, with every step they run or wait for, as the app would report them: what the app
// sees for itself (the address, the port, pairing and the connection), and what the host server
// reports as it runs Claude Code's installer and claude there. What the command you run on a
// remote host does in your terminal, such as downloading the image, the app can't see until the
// container answers, so those steps are what the app can tell from outside.
export class SetupScript {
  static readonly KINDS: { kind: DemoKind; label: string }[] = [
    { kind: 'remote-container', label: 'Container on a remote host' },
    { kind: 'ssh-host', label: 'SSH host' },
    { kind: 'local-container', label: 'Container on your local machine' },
  ];

  // The name each kind's host goes by in the demos.
  static nameOf(kind: DemoKind) {
    return kind === 'local-container' ? 'localhost' : kind === 'ssh-host' ? 'gpu-01' : 'build-box';
  }

  static phasesOf(kind: DemoKind): SetupPhase[] {
    const name = SetupScript.nameOf(kind);
    const reach = kind === 'local-container' ? SetupScript.localSteps() : SetupScript.remoteSteps(kind, name);
    return [...reach, SetupScript.install(), SetupScript.signIn()];
  }

  private static remoteSteps(kind: DemoKind, name: string): SetupPhase[] {
    const server = kind === 'ssh-host' ? "the host server's SSH server" : "the container's SSH server";
    return [
      {
        title: "Enter the host's address",
        commands: [
          { label: `Resolve the hostname ${name}`, result: '203.0.113.24', problem: `Couldn't resolve the hostname ${name}. Check the address.`, seconds: 1 },
          { label: `Reach ${name}`, result: 'Reachable', problem: `No answer from ${name}. Check the address, and the host's firewall.`, seconds: 1 },
        ],
      },
      {
        title: `Run this on ${name}`,
        hostCommand:
          kind === 'ssh-host'
            ? 'curl -fsSL https://floqix.com/ssh-host.sh | sudo bash -s -- --key ssh-ed25519 AAAAC3Nz… --port 2222'
            : 'docker run --rm -i -v /var/run/docker.sock:/var/run/docker.sock ghcr.io/floqix/floqix host-server setup --key ssh-ed25519 AAAAC3Nz…',
        commands: [
          {
            label: `Wait for ${server} on port 2222`,
            running: 'Waiting for you to run the command. The app goes on by itself.',
            result: 'Listening',
            problem: `Nothing is listening on port 2222 yet. If the command has finished, check that it ended without an error.`,
            seconds: 24,
          },
          { label: 'Check the one-time pairing code', result: 'Host key trusted', problem: 'The command ran more than 15 minutes ago, so its one-time pairing code has expired. Run it again.', seconds: 1 },
          { label: 'Connect to the host server', command: 'host-server connect', result: 'Version 1.9.0', problem: "Couldn't connect to the host server: ssh exited with code 255.", seconds: 1 },
        ],
      },
    ];
  }

  private static localSteps(): SetupPhase[] {
    return [
      {
        title: 'Start the container on your local machine',
        commands: [
          { label: 'Find Docker', command: 'docker version', result: 'Docker 29.1.3', problem: "Docker isn't running. Start Docker Desktop, and the app goes on by itself.", seconds: 1 },
          {
            label: "Download the container's image",
            command: 'docker pull ghcr.io/floqix/floqix',
            running: '48 of 130 MB',
            result: '130 MB',
            problem: "Couldn't download the image: the connection to ghcr.io was reset.",
            seconds: 18,
          },
          { label: "Extract the image's layers", result: 'Done', problem: 'Docker ran out of disk space as it extracted the image.', seconds: 4 },
          { label: 'Create and start the container', command: 'docker run -d --name floqix …', result: 'Running', problem: 'The container exited as it started, with code 1.', seconds: 2 },
          { label: 'Connect to the host server', command: 'docker exec -i floqix host-server connect', result: 'Version 1.9.0', problem: "Couldn't connect to the host server in the container.", seconds: 1 },
        ],
      },
    ];
  }

  private static install(): SetupPhase {
    return {
      title: 'Install Claude Code',
      commands: [
        { label: 'Look for Claude Code', command: 'claude --version', result: 'Not installed yet', problem: "Couldn't run claude there.", seconds: 1 },
        {
          label: "Download Anthropic's installer",
          command: 'curl -fsSL https://claude.ai/install.sh',
          result: '9 KB',
          problem: "Couldn't download the installer: curl couldn't resolve claude.ai.",
          seconds: 2,
          output: 'curl: (6) Could not resolve host: claude.ai',
        },
        {
          label: 'Download Claude Code and verify its checksum',
          command: 'bash install.sh',
          running: '31 of 74 MB',
          result: 'Version 2.1.4, checksum verified',
          problem: "Couldn't install Claude Code there: Checksum verification failed.",
          seconds: 14,
          output: 'Checksum verification failed',
        },
        {
          label: 'Set up the claude command',
          command: 'claude install',
          result: 'In ~/.local/bin',
          problem: 'The installer was killed before it could finish. Claude Code needs about 512 MB of free memory to install.',
          seconds: 4,
          output: 'Setting up Claude Code...\nInstallation was killed before it could finish (exit code 137).',
        },
        { label: 'Check that Claude Code runs', command: 'claude --version', result: '2.1.4 (Claude Code)', problem: "claude didn't start: it exited with code 127.", seconds: 1 },
      ],
    };
  }

  private static signIn(): SetupPhase {
    return {
      title: 'Sign Claude in',
      signIn: true,
      commands: [{ label: 'Check whether Claude is signed in', command: 'claude auth status', result: 'Not signed in yet', problem: "Couldn't ask claude whether it's signed in.", seconds: 1 }],
    };
  }
}
