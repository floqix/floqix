// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the Node.js that runs the host server on a Linux host, a copy of its own that
// the host downloads from nodejs.org as the app sets it up (see LinuxSetup). It's a release
// of Node 24, the long-term support version, rather than of 26, which the container has, as
// nodejs.org's builds of 26 need a library, libatomic.so.1, that many Linux distributions
// don't install. "On a Linux host" in host/CLAUDE.md, at the repository's root, says how to
// change it.

// The architectures a host may have, as nodejs.org names them.
type Architecture = 'x64' | 'arm64';

// nodejs.org's build of the release for an architecture, a .tar.gz: the SHA-256 checksum it
// published for it, and its size, in bytes; and the architecture's usual name.
type NodeBuild = { arch: Architecture; archName: string; sha256: string; size: number };

export class NodeRelease {
  static readonly VERSION = '24.24.0';

  private static readonly BUILDS: readonly NodeBuild[] = [
    { arch: 'x64', archName: 'x86-64', sha256: 'dde10a3a9dc4b3a942ecd0aef322dd9ed3ad869eebe7988cfba8101efd6ea937', size: 58_536_341 },
    { arch: 'arm64', archName: 'ARM64', sha256: 'b6f6681e3560e4d61ffbcd6686e25640624276f4b6b28015647bbeee0fb9a5a8', size: 58_151_492 },
  ];

  // The build for a host of architecture arch, as the host names it, or undefined when
  // there's none for it.
  static buildFor(arch: string | undefined) {
    return NodeRelease.BUILDS.find((build) => build.arch === arch);
  }
}
