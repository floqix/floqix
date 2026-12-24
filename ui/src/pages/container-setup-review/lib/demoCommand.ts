// The systems the command is written for: Linux, which installs Docker first where it
// isn't there, and macOS and Windows, which take one command between them, with Docker
// Desktop running.
export type CommandSystem = 'linux' | 'desktop';

// The command that starts the container on another computer, as Add a container's snippet
// has it (see HostSetup), for the demos to show. Its key is cut short, so it lets no app
// in, and what the demos copy isn't the command but a line that says so (COPIED), as
// running the real thing would make the container on that computer again.
export class DemoCommand {
  // What a demo puts on the clipboard: a line that only prints itself, in any shell.
  static readonly COPIED = 'echo "This is a demo of Floqix. Nothing was started."';

  static readonly SYSTEMS: readonly { value: CommandSystem; label: string; note: string }[] = [
    { value: 'linux', label: 'Linux', note: "Installs Docker first if it isn't there. The first time, it downloads about 300 MB." },
    { value: 'desktop', label: 'macOS or Windows', note: 'Needs Docker Desktop running there. The first time, it downloads about 300 MB.' },
  ];

  // The command for a system, publishing the container's port on port.
  static of(system: CommandSystem, port: string) {
    const linux = system === 'linux';
    const install = linux ? 'command -v docker >/dev/null || curl -fsSL https://get.docker.com | sudo sh; ' : '';
    const publish = port === '2222' || !port ? '' : `-e FLOQIX_PORT=${port} `;
    return `${install}echo 3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5 | ${linux ? 'sudo ' : ''}docker run -i --rm --pull always -u root -v /var/run/docker.sock:/var/run/docker.sock ${publish}ghcr.io/floqix/floqix setup "ssh-ed25519 AAAA… floqix-app"`;
  }
}
