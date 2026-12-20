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
  // What the snippet does, and what to do first, in a sentence or two.
  does: string;
};

// How the Add a host popup (AddHostDialog) sets up a new host: the systems a host may
// run, and for each the snippet to paste on it (snippet). The snippet starts the app's
// container there from the image GitHub publishes, as host/CLAUDE.md starts it, so change
// the two together, after taking away one it ran before, whose volumes stay. Then it lets
// the app in, as the user asked and as the security review laid out: it puts the app's
// own public key in the host's authorized keys with restrict, which turns off
// forwarding, terminals and ~/.ssh/rc, and a command, so the key runs the app's connect
// command (CONNECT) and nothing else, whatever's asked; on Linux, through sudo, with a
// rule that allows that one command, rather than the docker group, which would give the
// login root. Last, it prints the line to paste in the popup's last step (see HostLine):
// the user to sign in as, the computer's address on its own network and the one the
// internet sees, and its SSH key, which the app then trusts alone there. Each line is
// short enough for the popup to show whole but the key's, and the snippet goes on the
// clipboard on one line (oneLine).
export class HostSetup {
  // The container's image, as GitHub publishes it (see "Versions" in host/CLAUDE.md):
  // the newest version, which a host keeps until its container is made again.
  static readonly IMAGE = 'ghcr.io/floqix/floqix:latest';

  // The one command the app's key runs on a host: it joins the host server in the app's
  // container (see host/CLAUDE.md), after docker's own path.
  static readonly CONNECT = 'exec -i floqix host-server connect';

  // What tells the computer's address to the internet, as it sees it: AWS's, which any
  // computer can ask, for a host on AWS or anywhere else on the internet.
  private static readonly PUBLIC_IP = 'https://checkip.amazonaws.com';

  // The systems, in the order their tiles show.
  static readonly SYSTEMS: readonly HostSystem[] = ['linux', 'macos', 'windows'];

  static readonly GUIDES: Record<HostSystem, SystemGuide> = {
    linux: {
      name: 'Linux',
      needs: 'Installs Docker for you',
      machine: 'computer',
      pasteInto: 'a terminal',
      shell: 'Terminal',
      desktop: false,
      does: "It installs Docker if it isn't there, starts the container, lets this app in to the container alone, and prints the line to paste below.",
    },
    macos: {
      name: 'macOS',
      needs: 'With Docker Desktop',
      machine: 'Mac',
      pasteInto: 'Terminal',
      shell: 'Terminal',
      desktop: true,
      does: 'Turn on Remote Login first, in System Settings › General › Sharing. It starts the container, lets this app in to the container alone, and prints the line to paste below.',
    },
    windows: {
      name: 'Windows',
      needs: 'With Docker Desktop',
      machine: 'PC',
      pasteInto: 'PowerShell, run as administrator,',
      shell: 'PowerShell',
      desktop: true,
      does: "It starts the container, turns on the PC's SSH server, lets this app in to the container alone, and prints the line to paste below.",
    },
  };

  // The snippet that sets up a host on system and lets in the app's public key (appKey,
  // as AppKey gives it: "ssh-ed25519 AAAA… floqix-app"), which has a line of its own, the
  // one too long for the popup to show whole.
  static snippet(system: HostSystem, appKey: string) {
    if (system === 'linux') {
      return [
        'command -v docker >/dev/null ||',
        '  curl -fsSL https://get.docker.com | sudo sh',
        'sudo docker rm -f floqix >/dev/null 2>&1',
        HostSetup.run('sudo ', '\\'),
        'U=$(id -un); D=$(command -v docker)',
        `C="$D ${HostSetup.CONNECT}"`,
        'echo "$U ALL=(root) NOPASSWD: $C" |',
        '  sudo tee /etc/sudoers.d/floqix >/dev/null',
        'sudo chmod 440 /etc/sudoers.d/floqix',
        ...HostSetup.authorize('sudo -n $C', appKey),
        "L=$(hostname -I | cut -d' ' -f1)",
        ...HostSetup.printLine(),
      ].join('\n');
    }
    if (system === 'macos') {
      return [
        'docker rm -f floqix >/dev/null 2>&1',
        HostSetup.run('', '\\'),
        'U=$(id -un); D=$(command -v docker)',
        `C="$D ${HostSetup.CONNECT}"`,
        ...HostSetup.authorize('$C', appKey),
        'L=$(ipconfig getifaddr en0 || ipconfig getifaddr en1)',
        ...HostSetup.printLine(),
      ].join('\n');
    }
    return [
      'docker rm -f floqix *> $null',
      HostSetup.run('', '`'),
      "$n = 'OpenSSH.Server~~~~0.0.1.0'",
      'if (-not (Get-Service sshd -EA 0)) {',
      '  Add-WindowsCapability -Online -Name $n }',
      'Start-Service sshd',
      'Set-Service sshd -StartupType Automatic',
      '$s = "$env:ProgramData\\ssh"',
      '$f = "$s\\administrators_authorized_keys"',
      `$c = 'docker ${HostSetup.CONNECT}'`,
      `$k = '${appKey}'`,
      '$k = "restrict,command=""$c"" $k"',
      'if (-not ((Get-Content $f -EA 0) -contains $k)) {',
      '  Add-Content -LiteralPath $f $k }',
      'icacls.exe $f /inheritance:r `',
      "  /grant '*S-1-5-32-544:F' /grant '*S-1-5-18:F' | Out-Null",
      '$g = Get-NetIPConfiguration |',
      '  Where-Object IPv4DefaultGateway',
      '$l = @($g.IPv4Address.IPAddress)[0]',
      `$u = '${HostSetup.PUBLIC_IP}'`,
      "$p = try { (irm $u).Trim() } catch { '' }",
      `$h = (Get-Content "$s\\ssh_host_ed25519_key.pub") -split ' '`,
      '"$env:USERNAME@$l,$p $($h[0]) $($h[1])"',
    ].join('\n');
  }

  // docker run, as host/CLAUDE.md starts the container, an argument or two a line, each
  // line but the last ending in the shell's mark that the command goes on: \, or
  // PowerShell's backtick.
  private static run(sudo: string, goesOn: string) {
    return [
      `${sudo}docker run -d --name floqix ${goesOn}`,
      `  --restart unless-stopped ${goesOn}`,
      `  -v floqix-claude:/home/claude/.claude ${goesOn}`,
      `  -v floqix-workspace:/workspace ${goesOn}`,
      `  -v floqix-server:/var/lib/host-server ${goesOn}`,
      `  ${HostSetup.IMAGE}`,
    ].join('\n');
  }

  // The lines that let appKey in on a Linux or a Mac to run command alone, in a shell
  // where $C is the connect command at docker's path: its line goes in
  // ~/.ssh/authorized_keys once, with the folder and the file as sshd wants them,
  // readable by their owner alone.
  private static authorize(command: string, appKey: string) {
    return [
      'mkdir -p ~/.ssh && chmod 700 ~/.ssh',
      `K='${appKey}'`,
      `K="restrict,command=\\"${command}\\" $K"`,
      'grep -qxF "$K" ~/.ssh/authorized_keys 2>/dev/null ||',
      '  echo "$K" >> ~/.ssh/authorized_keys',
      'chmod 600 ~/.ssh/authorized_keys',
    ];
  }

  // The lines that print, on a Linux or a Mac, the line to paste in the popup (see
  // HostLine), in a shell where $U is the user and $L the address on its own network.
  private static printLine() {
    return [`P=$(curl -fsS ${HostSetup.PUBLIC_IP})`, "H=$(cut -d' ' -f1,2 /etc/ssh/ssh_host_ed25519_key.pub)", 'echo "$U@$L,$P $H"'];
  }

  // Text from a snippet, the whole of one or what's selected in it, on one line, as it
  // goes on the clipboard, since many terminals stop to ask before they paste a line
  // break, some even one at the end (see the popup's CLAUDE.md). A line that starts with
  // spaces goes on from the one before, so it joins that one after a space, in place of
  // the shell's mark that the command goes on where that one ends in it. A line at the
  // edge is a command of its own, so it follows the one before after a semicolon, which
  // runs it next in each of these shells, as a new line does. The spaces at each line's
  // ends go, as do lines with nothing on them.
  static oneLine(text: string): string {
    let joined = '';
    for (const line of text.split(/\r?\n/)) {
      const words = line.trim();
      if (!words) continue;
      if (!joined) joined = words;
      else if (/^\s/.test(line)) joined = `${joined.replace(/ [\\`]$/, '')} ${words}`;
      else joined = `${joined}; ${words}`;
    }
    return joined;
  }
}
