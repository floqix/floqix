// The systems a new host may run, as the Add a host popup names them.
export type HostSystem = 'linux' | 'macos' | 'windows';

// What setting up a new host on one system takes (see HostSetup).
type SystemGuide = {
  // The system's name, on its tile, and a word on what it needs, under the name.
  name: string;
  needs: string;
  // What the computer is called on that system, such as the Mac, where the snippet is
  // pasted, such as a terminal, and the name of the shell it's written for, which heads
  // it.
  machine: string;
  pasteInto: string;
  shell: string;
  // Whether Docker Desktop must be running first, as Docker on a Mac or a PC is.
  desktop: boolean;
  // The snippet, and what it does, in a sentence.
  snippet: string;
  does: string;
};

// How the Add a host popup (AddHostDialog) sets up a new host: the systems a host may
// run, and for each the snippet to paste on it, which starts the app's container there
// from the image GitHub publishes, as host/CLAUDE.md starts it, so change the two
// together, and then prints the computer's IP address for the popup's last step. Each
// line is short enough for the popup to show whole. Also the check on the IP address a
// host is added with.
export class HostSetup {
  // The container's image, as GitHub publishes it (see "Versions" in host/CLAUDE.md):
  // the newest version, which a host keeps until its container is made again.
  static readonly IMAGE = 'ghcr.io/floqix/floqix:latest';

  // The systems, in the order their tiles show.
  static readonly SYSTEMS: readonly HostSystem[] = ['linux', 'macos', 'windows'];

  // docker run, as host/CLAUDE.md starts the container, an argument or two a line, each
  // line but the last ending in the shell's mark that the command goes on: \, or
  // PowerShell's backtick.
  private static run(sudo: string, goesOn: string) {
    return [
      `${sudo}docker run -d --name agentic-ide ${goesOn}`,
      `  --restart unless-stopped ${goesOn}`,
      `  -v agentic-ide-claude:/home/claude/.claude ${goesOn}`,
      `  -v agentic-ide-workspace:/workspace ${goesOn}`,
      `  -v agentic-ide-server:/var/lib/host-server ${goesOn}`,
      `  ${HostSetup.IMAGE}`,
    ].join('\n');
  }

  static readonly GUIDES: Record<HostSystem, SystemGuide> = {
    linux: {
      name: 'Linux',
      needs: 'Installs Docker for you',
      machine: 'computer',
      pasteInto: 'a terminal',
      shell: 'Terminal',
      desktop: false,
      snippet: [
        'command -v docker >/dev/null ||',
        '  curl -fsSL https://get.docker.com | sudo sh',
        HostSetup.run('sudo ', '\\'),
        "hostname -I | cut -d' ' -f1",
      ].join('\n'),
      does: "It installs Docker if it isn't there, starts the container, and prints the computer's IP address.",
    },
    macos: {
      name: 'macOS',
      needs: 'With Docker Desktop',
      machine: 'Mac',
      pasteInto: 'Terminal',
      shell: 'Terminal',
      desktop: true,
      snippet: [HostSetup.run('', '\\'), 'ipconfig getifaddr en0 || ipconfig getifaddr en1'].join('\n'),
      does: "It starts the container and prints the Mac's IP address.",
    },
    windows: {
      name: 'Windows',
      needs: 'With Docker Desktop',
      machine: 'PC',
      pasteInto: 'PowerShell',
      shell: 'PowerShell',
      desktop: true,
      snippet: [HostSetup.run('', '`'), '(Get-NetIPConfiguration |', '  Where-Object IPv4DefaultGateway).IPv4Address.IPAddress'].join('\n'),
      does: "It starts the container and prints the PC's IP address.",
    },
  };

  // An IPv4 address: four numbers from 0 to 255, with dots between them.
  private static readonly IPV4 = /^(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}$/;

  // An IPv6 address, loosely: hex digits, with at least two colons.
  private static readonly IPV6 = /^(?=.*:.*:)[0-9a-f:]+$/i;

  // A computer's name on the network, such as build-box.local.
  private static readonly NAME = /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)*$/i;

  // What's wrong with address as a host's IP address, or nothing when it's fine. A
  // computer's name on the network, such as build-box.local, is fine too, but one of
  // only numbers and dots must be four numbers, as it's an IP address with a slip in it.
  static problemWith(address: string): string | undefined {
    const trimmed = address.trim();
    if (!trimmed) return "Give the computer's IP address.";
    const fine = /^[\d.]+$/.test(trimmed) ? HostSetup.IPV4.test(trimmed) : HostSetup.IPV6.test(trimmed) || HostSetup.NAME.test(trimmed);
    return fine ? undefined : 'Write it as four numbers with dots between them, such as 192.168.1.20.';
  }
}
